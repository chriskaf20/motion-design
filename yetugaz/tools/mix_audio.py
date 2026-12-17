#!/usr/bin/env python3
"""YetuGaz 30 s — deterministic audio mix.

Reads picture timing from src/timeline.json (frames @ 60 fps), places every music and SFX cue
sample-accurately, and writes:
  public/audio/mix.wav          full mix, -16 LUFS integrated, true peak <= -1 dBTP
  public/audio/music_only.wav   music stem (same gain as the mix)
  public/audio/sfx_only.wav     SFX stem   (same gain as the mix)
  docs/07_AUDIO_CUE_SHEET.md    cue sheet generated from the same list (single source of truth)

All sources are ElevenLabs generations made for this film (audio/source/, see docs/03_ASSET_INVENTORY.md).
Usage: python3 -I tools/mix_audio.py   (run from the project root)
"""
import json
import os
import sys

import librosa
import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "audio", "source")
SR = 48000
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
FPS = TL["fps"]
DUR = TL["durationInFrames"] / FPS
EV = TL["events"]
SC = TL["scenes"]
N = int(round(DUR * SR))
TARGET_LUFS = -16.0
TP_CEIL = -1.0
SFX_BUS_DB = 4.5     # SFX bus vs music bed (ad mix: effects forward, music under)
VO_BUS_DB = 4.5      # VO bus trim (VO is peak-normalised to -3 dBFS before this)
MUSIC_DUCK_DB = -8.0  # v1.2: denser VO, so a lighter duck keeps the bed driving
SFX_DUCK_DB = -6.0   # SFX under speech


def fr(frames):
    return frames / FPS


_cache = {}


def load(name, tempo=1.0):
    """Load a source MP3. tempo != 1: pitch- and formant-preserving time-stretch (Rubber Band via ffmpeg)."""
    key = (name, tempo)
    if key not in _cache:
        path = os.path.join(SRC, *name.split("/")) + ".mp3"
        if tempo != 1.0:
            import subprocess, tempfile
            with tempfile.TemporaryDirectory() as td:
                out = os.path.join(td, "t.wav")
                subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", path, "-af",
                                f"rubberband=tempo={tempo}:pitchq=quality:formant=preserved:transients=mixed",
                                "-ar", str(SR), out], check=True)
                y, _ = librosa.load(out, sr=SR, mono=False)
        else:
            y, _ = librosa.load(path, sr=SR, mono=False)
        if y.ndim == 1:
            y = np.stack([y, y])
        _cache[key] = y.astype(np.float64)
    return _cache[key]


def db(x):
    return 10 ** (x / 20)


CUES = []  # (stem, id, file, comp_time, note)


def place(bus, stem, name, at, *, src_in=0.0, anchor=0.0, length=None, gain=0.0, peak=None,
          fade_in=0.004, fade_out=0.02, rate=1.0, tempo=1.0, pan=0.0, note=""):
    """Place `name` so that source time `src_in + anchor` lands on comp time `at`.
    peak: normalise the used segment to this peak dBFS before `gain`. rate: varispeed (pitch+time).
    tempo: time-stretch with pitch kept; src_in/anchor/length stay in ORIGINAL source seconds."""
    y = load(name, tempo)
    if tempo != 1.0:
        src_in, anchor = src_in / tempo, anchor / tempo
        length = None if length is None else length / tempo
    if rate != 1.0:
        y = np.stack([librosa.resample(c, orig_sr=SR * rate, target_sr=SR) for c in y])
        src_in, anchor = src_in / rate, anchor / rate
    a = int(round(src_in * SR))
    seg = y[:, a:] if length is None else y[:, a:a + int(round(length * SR))]
    seg = seg.copy()
    if peak is not None:
        seg *= db(peak) / (np.max(np.abs(seg)) + 1e-12)
    seg *= db(gain)
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    if fi:
        seg[:, :fi] *= np.linspace(0, 1, fi) ** 2
    if fo:
        seg[:, -fo:] *= np.linspace(1, 0, fo) ** 2
    if pan:
        seg[0] *= np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
        seg[1] *= np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    start = int(round((at - anchor) * SR))
    s0, d0 = max(0, start), max(0, -start)
    n = min(seg.shape[1] - d0, N - s0)
    if n > 0:
        bus[:, s0:s0 + n] += seg[:, d0:d0 + n]
    CUES.append((stem, name, at, note))


def keystroke_grains():
    """Single key hits cut from the two typing takes at their onsets (40 ms each, peak-normalised)."""
    grains = []
    for name in ("typing_a", "typing_b"):
        y = load(name)
        mono = y.mean(axis=0)
        ons = librosa.onset.onset_detect(y=mono.astype(np.float32), sr=SR, units="samples", backtrack=True)
        for o in ons:
            g = y[:, o:o + int(0.045 * SR)].copy()
            if g.shape[1] < int(0.045 * SR):
                continue
            g /= np.max(np.abs(g)) + 1e-12
            g[:, -int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))
            grains.append(g)
    return grains


def build():
    music = np.zeros((2, N))
    sfx = np.zeros((2, N))
    s = lambda k: fr(SC[k][0])  # scene in-point (s)

    # ── MUSIC ──────────────────────────────────────────────────────────────
    # Intro: tension bed that builds and cuts to silence at 4.01 s (its own hard stop) = S03 in-point.
    place(music, "music", "M_intro_a", 0.0, src_in=0.01, length=7.0, peak=-9.0, fade_out=1.5,
          note="Tension build; its built-in cut lands on S03 (gas runs out)")
    # Main: 120 BPM groove. Downbeat at source 11.51 s → S05 ignition (9.0 s). Final hit at source 31.51 s → S12 (29.0 s).
    place(music, "music", "M_main_b", s("S05"), src_in=11.50, anchor=0.01, peak=-6.0, fade_in=0.003, fade_out=0.45,
          note="Drop on the logo ignition; 10 bars later its final hit lands on the end card")

    # ── SFX ────────────────────────────────────────────────────────────────
    place(sfx, "sfx", "charcoal_b", 0.0, src_in=0.3, length=2.1, peak=-8, fade_in=0.08, fade_out=0.4, pan=-0.15, note="Charcoal crackle under S01")
    place(sfx, "sfx", "whoosh_b", s("S02"), anchor=0.25, peak=-13, note="Cut S01→S02")
    # hot plate: skip the file's start transient; its switch-off clunk (src 2.07 s) on the power-off frame.
    place(sfx, "sfx", "hotplate_off_a", fr(EV["s02_power_off"]), src_in=0.3, anchor=1.77, peak=-10, fade_in=0.15, fade_out=0.3, note="Coil hum + switch-off clunk on the power-off frame")
    place(sfx, "sfx", "gas_out_a", fr(EV["s03_flame_out"]), anchor=0.24, peak=-11, fade_out=0.6, length=1.8, note="Last puff of gas on the flame-out")
    place(sfx, "sfx", "riser_b", s("S04"), anchor=1.48, peak=-16, fade_in=0.2, note="Soft rise into the search scene")

    # Search bar: one key per typed character (S04 is the only character-by-character text in the film).
    grains = keystroke_grains()
    rng = np.random.default_rng(7)
    q = "Où puis-je trouver du gaz livré à domicile ?"
    t0, step = EV["s04_type_start"], EV["s04_type_frames_per_char"]
    for i, ch in enumerate(q[: EV["s04_query_len"]]):
        g = grains[int(rng.integers(len(grains)))]
        at = fr(t0 + i * step) + rng.uniform(-0.004, 0.004)
        lvl = -24 if ch in "  " else -19 + rng.uniform(-2.5, 1.0)
        pos = int(round(at * SR))
        sfx[:, pos:pos + g.shape[1]] += g * db(lvl) * (0.8 if ch == " " else 1.0)
    CUES.append(("sfx", "typing_a/b (grains)", fr(t0), f"{EV['s04_query_len']} keystrokes, 1 per character every {step} frames"))
    for k, f_ in enumerate(EV["s04_chips"]):
        place(sfx, "sfx", "pop_b", fr(f_), anchor=0.02, peak=-20, rate=1.0 + 0.06 * k, note=f"Suggestion chip {k + 1}")
    place(sfx, "sfx", "ping_a", fr(EV["s04_enter"]), anchor=0.13, peak=-14, note="Send / Enter")
    place(sfx, "sfx", "riser_a", s("S05"), anchor=1.48, peak=-13, fade_in=0.3, note="Riser into the reveal")
    place(sfx, "sfx", "ignition_b", fr(EV["s05_ignition"]), anchor=0.093, peak=-9, fade_out=0.5, note="Burner ignition = logo flame ignites")

    for k, f_ in enumerate(EV["s06_lands"]):  # 6 kg, 12 kg, 35 kg: smaller bottle, higher pitch
        place(sfx, "sfx", "land_b", fr(f_), anchor=0.04, peak=-12 + k, rate=[1.12, 1.06, 1.0][k], pan=[-0.3, 0.0, 0.3][k], note=f"Bottle {['6', '12', '35'][k]} kg lands")
    for k, scene in enumerate(["S06", "S07", "S08", "S09", "S10", "S11"]):
        place(sfx, "sfx", "whoosh_a" if k % 2 else "whoosh_b", s(scene) - 0.03, anchor=0.25, peak=-17, pan=0.2 if k % 2 else -0.2, note=f"Transition into {scene}")
    place(sfx, "sfx", "clicks_b", fr(EV["s07_kit_clicks"]), anchor=0.09, peak=-17, length=1.2, fade_out=0.2, note="Kit parts click together")
    for k, f_ in enumerate(EV["s07_checks"]):
        place(sfx, "sfx", "pop_a", fr(f_), anchor=0.02, peak=-17, rate=1.0 + 0.05 * k, note=f"Checklist tick {k + 1}")
    place(sfx, "sfx", "ambience_b", s("S08"), length=3.0, peak=-24, fade_in=0.4, fade_out=0.8, note="Doorstep exterior air")
    for k, f_ in enumerate(EV["s09_tiles"]):
        place(sfx, "sfx", "pop_b", fr(f_), anchor=0.02, peak=-21, rate=1.1 + 0.04 * k, note=f"Service tile {k + 1}")
    place(sfx, "sfx", "mouse_a", fr(EV["s09_tap"]), anchor=0.02, peak=-15, rate=1.3, note="Screen tap")
    place(sfx, "sfx", "pop_a", fr(EV["s09_bubble"]), anchor=0.02, peak=-15, rate=0.9, note="Order message bubble")
    place(sfx, "sfx", "mouse_a", fr(EV["s10_click"]), anchor=0.02, peak=-12, note="Click on yetugaz.com")
    for k, f_ in enumerate(EV["s11_tiles"]):
        place(sfx, "sfx", "pop_a", fr(f_), anchor=0.02, peak=-15, rate=1.2 + 0.08 * k, note=f"Value tile {k + 1}")
    place(sfx, "sfx", "riser_a", fr(EV["s12_logo"]), anchor=1.48, peak=-14, fade_in=0.3, note="Riser into the end card")
    place(sfx, "sfx", "ignition_a", fr(EV["s12_logo"]), anchor=0.02, peak=-12, fade_out=0.4, note="Flame ignites on the music's final hit")
    place(sfx, "sfx", "kalimba_a", fr(EV["s12_logo"]) + 0.05, anchor=0.03, peak=-11, note="Sonic logo")

    # master fade on the last 0.4 s (picture holds on the end card)
    tail = int(0.4 * SR)
    for bus in (music, sfx):
        bus[:, -tail:] *= np.linspace(1, 0, tail) ** 1.5
    return music, sfx


# ── VOICE-OVER ─────────────────────────────────────────────────────────────
# Voice: ElevenLabs library voice "Tony - Punchy Ad & Social Voice" (fr, light African accent), model eleven_v4.
# Brand spelled « Yétou Gaz » in the prompts so it is said ye-tou gaz (client correction, v1.2).
# Each take is cut at word boundaries (word timings returned by the generator, audio/source/vo/_takes_meta.json),
# played 1.10x faster with pitch and formants preserved, and the anchored word is placed on its picture event.
# Tuple: (file, src_in, src_out, anchor_word_time, comp_time, text) — src times in the ORIGINAL take.
VO_VOICE = "Tony - Punchy Ad & Social Voice (fsYODoWLWYJ5ai6CAN3M) · eleven_v4 · played at 1.10x"
VO_TEMPO = 1.10


def vo_plan():
    ev = lambda k: fr(EV[k])
    sc = lambda k: fr(SC[k][0])
    T = VO_TEMPO
    lands = [fr(x) + 0.06 for x in EV["s06_lands"]]  # word just after the thud: impact leads, voice follows
    s06_tail = lands[2] + (2.40 - 1.40) / T + 0.06
    s07_b = sc("S07") + 0.40 + (0.86 - 0.06) / T + 0.12
    s08_a = sc("S08") + 0.62
    s08_b = s08_a + (1.98 - 0.24) / T + 0.10
    return [
        ("VO_N01_a", 0.06, 1.62, 0.08, ev("s01_text") - 0.05, "Fatigué de la fumée du charbon ?"),
        ("VO_N02_a", 0.06, 2.42, 1.92, ev("s02_power_off"), "Les plaques électriques… et les coupures de courant ?"),
        ("VO_N03_b", 0.13, 1.62, 0.52, ev("s03_flame_out") + 0.05, "Et plus de gaz en pleine cuisson ?"),
        ("VO_N04_b", 0.13, 2.42, 0.15, sc("S04") + 0.10, "Vous cherchez du gaz, livré directement chez vous ?"),
        ("VO_N05_a", 0.06, 3.40, 0.08, sc("S05") + 0.12, "La solution, c'est Yétou Gaz ! La flamme de chez nous."),
        ("VO_N06_b", 0.14, 0.64, 0.16, lands[0], "6,"),
        ("VO_N06_b", 0.70, 1.12, 0.72, lands[1], "12,"),
        ("VO_N06_b", 1.38, 2.40, 1.40, lands[2], "35 kilos :"),
        ("VO_N06_b", 2.67, 4.42, 2.69, s06_tail, "pour la maison comme pour les pros."),
        ("VO_N07_b", 0.06, 0.86, 0.08, sc("S07") + 0.40, "Des kits complets :"),
        ("VO_N07_b", 1.16, 3.72, 1.20, s07_b, "réchaud, tuyau, détendeur… prêts à brancher !"),
        ("VO_N08_b", 0.24, 1.98, 0.28, s08_a, "Votre recharge, livrée en express,"),
        ("VO_N08_b", 2.70, 4.12, 2.72, s08_b, "à Lubumbashi et Kolwezi !"),
        ("VO_N09_a", 0.06, 2.82, 0.96, ev("s09_bubble") + 0.10, "Commandez en un seul message, et payez à la livraison."),
        ("VO_N10_a", 0.05, 1.58, 0.07, sc("S10") + 0.50, "Tout est sur Yétou Gaz point com !"),
        ("VO_N11_b", 0.13, 2.10, 0.15, EV["s11_tiles"][0] / FPS, "Rapide, fiable, sécurisé."),
        ("VO_N12_b", 0.19, 1.30, 0.21, fr(EV["s12_logo"]) + 0.02, "Yétou Gaz !"),
    ]


def build_vo():
    vo = np.zeros((2, N))
    for name, a, b, anchor, at, text in vo_plan():
        place(vo, "vo", "vo/" + name, at, src_in=a, length=b - a, anchor=anchor - a, tempo=VO_TEMPO,
              fade_in=0.012, fade_out=0.04, note=f"« {text} »")
    vo *= db(-3.0) / (np.max(np.abs(vo)) + 1e-12)
    return vo


def duck_curve(vo, depth_db, attack=0.04, release=0.35, lookahead=0.06):
    """Side-chain gain from the VO envelope: depth_db under speech, smooth attack/release, slight look-ahead."""
    env = np.abs(vo).max(axis=0)
    w = int(0.02 * SR)
    env = np.sqrt(np.convolve(env ** 2, np.ones(w) / w, mode="same"))
    key = np.clip((20 * np.log10(env + 1e-9) + 50) / 20, 0, 1)  # -50 dB → 0, -30 dB → 1
    la = int(lookahead * SR)
    key = np.concatenate([key[la:], np.zeros(la)])
    a_up, a_dn = np.exp(-1 / (attack * SR)), np.exp(-1 / (release * SR))
    from scipy.signal import lfilter
    # fast attack / slow release follower (two passes approximated by max of filtered curves)
    up = lfilter([1 - a_up], [1, -a_up], key)
    dn = lfilter([1 - a_dn], [1, -a_dn], np.maximum(key, up))
    k = np.clip(np.maximum(up, dn), 0, 1)
    return db(depth_db * k)


def true_peak_db(x):
    up = resample_poly(x, 4, 1, axis=1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def limiter(x, ceiling_db, look=0.003, release=0.08):
    """Look-ahead peak limiter on a 4x-oversampled detector (keeps true peak under the ceiling)."""
    c = db(ceiling_db)
    up = np.max(np.abs(resample_poly(x, 4, 1, axis=1)), axis=0).reshape(-1, 4).max(axis=1)[: x.shape[1]]
    need = np.minimum(1.0, c / np.maximum(up, 1e-12))
    la = int(look * SR)
    # look-ahead: minimum over the next `la` samples
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(need, size=2 * la + 1, origin=0)
    a = np.exp(-1 / (release * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else a * cur + (1 - a) * v
        out[i] = cur
    return x * out


def master(x, meter):
    """Normalise to TARGET_LUFS, then true-peak limit if needed. Returns (out, gain, pre_limit_tp, limited)."""
    gain = db(TARGET_LUFS - meter.integrated_loudness(x.T))
    y = x * gain
    tp = true_peak_db(y)
    limited = tp > TP_CEIL - 0.1
    if limited:
        y = limiter(y, TP_CEIL - 0.3)
        y *= db(TARGET_LUFS - meter.integrated_loudness(y.T))
        y = limiter(y, TP_CEIL - 0.3)
    return y, gain, tp, limited


def main():
    meter = pyln.Meter(SR)
    music, sfx = build()
    sfx *= db(SFX_BUS_DB)
    vo = build_vo() * db(VO_BUS_DB)
    tail = int(0.08 * SR)
    vo[:, -tail:] *= np.linspace(1, 0, tail)

    # Version without VO (v1.0 balance): music + SFX only
    novo, _, _, _ = master(music + sfx, meter)

    # VO version: music ducked under speech, SFX lightly ducked
    music_d = music * duck_curve(vo, MUSIC_DUCK_DB)
    sfx_d = sfx * duck_curve(vo, SFX_DUCK_DB)
    mix, gain, tp, limited = master(music_d + sfx_d + vo, meter)
    music_d, sfx_d, vo = music_d * gain, sfx_d * gain, vo * gain

    out = os.path.join(ROOT, "public", "audio")
    os.makedirs(out, exist_ok=True)
    for name, x in (("mix", mix), ("mix_noVO", novo), ("music_only", music_d), ("sfx_only", sfx_d), ("vo_only", vo)):
        sf.write(os.path.join(out, f"{name}.wav"), x.T.astype(np.float32), SR, subtype="PCM_24")
    report = {
        "mix_lufs": round(meter.integrated_loudness(mix.T), 2),
        "mix_true_peak_dbtp": round(true_peak_db(mix), 2),
        "mix_noVO_lufs": round(meter.integrated_loudness(novo.T), 2),
        "mix_noVO_true_peak_dbtp": round(true_peak_db(novo), 2),
        "music_lufs": round(meter.integrated_loudness(music_d.T), 2),
        "sfx_lufs": round(meter.integrated_loudness(sfx_d.T), 2),
        "vo_lufs": round(meter.integrated_loudness(vo.T), 2),
        "pre_limit_true_peak": round(tp, 2),
        "limiter_engaged": bool(limited),
        "music_duck_db": MUSIC_DUCK_DB,
        "duration_s": DUR,
        "cues": len(CUES),
    }
    json.dump(report, open(os.path.join(out, "mix_report.json"), "w"), indent=2)
    print(json.dumps(report, indent=2))
    write_cue_sheet(report)


def write_cue_sheet(report):
    tc = lambda t: f"{int(t // 1):02d}:{int(round((t % 1) * FPS)):02d}"
    rows = sorted(CUES, key=lambda c: c[2])
    lines = [
        "# 07 — Audio cue sheet (generated by tools/mix_audio.py — do not edit by hand)",
        "",
        f"Film: YetuGaz 30 s · {TL['durationInFrames']} frames @ {FPS} fps · 48 kHz / 24-bit · French VO: {VO_VOICE}.",
        f"Master: integrated {report['mix_lufs']} LUFS · true peak {report['mix_true_peak_dbtp']} dBTP (target -16 LUFS / -1 dBTP).",
        f"No-VO version (mix_noVO.wav): {report['mix_noVO_lufs']} LUFS · {report['mix_noVO_true_peak_dbtp']} dBTP.",
        f"Stems: music_only (ducked {report['music_duck_db']} dB under VO), sfx_only and vo_only carry the same master gain as mix.wav"
        + (" (mix.wav additionally passes a true-peak limiter, so stems sum to the mix within limiter gain reduction)." if report["limiter_engaged"] else " and sum exactly to it."),
        "",
        "Timecode = seconds:frames (60 fps). All sources: ElevenLabs generations made for this production (licence per the account's plan terms).",
        "",
        "| # | TC | Stem | Source | Cue |",
        "|---|----|------|--------|-----|",
    ]
    for i, (stem, name, at, note) in enumerate(rows, 1):
        lines.append(f"| {i} | {tc(at)} | {stem} | {name} | {note} |")
    open(os.path.join(ROOT, "docs", "07_AUDIO_CUE_SHEET.md"), "w").write("\n".join(lines) + "\n")


if __name__ == "__main__":
    sys.exit(main())
