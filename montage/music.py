#!/usr/bin/env python3
"""Musique originale 45 s, 100 BPM, synthétisée (numpy) et calée sur le montage.

Piano + piano électrique (FM) + nappe + basse + kick/clap/shaker, réverbération par convolution.
Grille : 1 temps = 0,6 s. Coupes du montage (en temps) : 0 6 12 20 26 32 36 42 46 50 54 58 61 67 75.
Usage : python3 montage/music.py out/musique.wav
"""
import sys, wave
import numpy as np

SR, BPM = 48000, 100
BEAT = 60 / BPM
TOTAL = 45.0
N = int(SR * TOTAL) + SR * 3            # marge pour les queues de réverbération
rng = np.random.default_rng(7)
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda b: b * BEAT                   # temps (s) d'un temps musical

def buf(): return np.zeros((N, 2))
def add(bus, x, t, pan=0.0, g=1.0):
    i = int(round(t * SR)); x = x[: max(0, N - i)]
    if x.ndim == 1: x = np.stack([x * np.sqrt(0.5 - pan / 2), x * np.sqrt(0.5 + pan / 2)], 1)
    bus[i:i + len(x)] += x * g

def fft_filter(x, lo=None, hi=None, order=2):
    """Filtre statique (passe-haut lo / passe-bas hi) appliqué dans le domaine fréquentiel."""
    n = len(x); X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(n, 1 / SR)[:, None] if x.ndim == 2 else np.fft.rfftfreq(n, 1 / SR)
    H = np.ones_like(f)
    if lo: H = H * (1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order)))
    if hi: H = H / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(X * H, n, axis=0)

# ───────── Instruments ─────────
def piano(m, dur, vel=0.7):
    f0 = mid(m); n = int(SR * (dur + 1.8)); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, 14):
        fk = k * f0 * np.sqrt(1 + 0.00035 * k * k)
        if fk > SR / 2.2: break
        a = (1 / k ** 1.25) * (vel ** (0.4 + 0.25 * k))
        d = np.exp(-t * (0.9 + 0.55 * k) * (f0 / 262) ** 0.35)
        for det in (-0.6, 0.6):                                   # deux cordes légèrement désaccordées
            y += a * d * np.sin(2 * np.pi * fk * (1 + det / 1730) * t + rng.random() * 6.28)
    y *= np.minimum(1, t / 0.004)
    rel = np.clip(1 - (t - dur) / 0.35, 0, 1); y *= np.where(t > dur, rel, 1)
    y[: int(0.004 * SR)] += rng.normal(0, 0.05, int(0.004 * SR)) * vel   # attaque du marteau
    return y * vel * 0.18

def epiano(m, dur, vel=0.6):
    f0 = mid(m); n = int(SR * (dur + 0.6)); t = np.arange(n) / SR
    idx = 1.6 * np.exp(-t * 7) + 0.25
    y = np.sin(2 * np.pi * f0 * t + idx * np.sin(2 * np.pi * f0 * t))
    y += 0.12 * np.sin(2 * np.pi * 7.02 * f0 * t) * np.exp(-t * 18)  # « tine »
    env = np.minimum(1, t / 0.003) * np.exp(-t * 1.8)
    env *= np.where(t > dur, np.clip(1 - (t - dur) / 0.15, 0, 1), 1)
    return y * env * vel * 0.12

def pad(ms, dur, vel=0.5):
    n = int(SR * (dur + 1.2)); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for m in ms:
        for c, det in ((0, -7), (0, 3), (1, 7), (1, -3)):
            f = mid(m) * 2 ** (det / 1200)
            out[:, c] += 2 * ((f * t + rng.random()) % 1) - 1
    env = np.minimum(1, t / 0.9) * np.where(t > dur, np.clip(1 - (t - dur) / 1.1, 0, 1), 1)
    return fft_filter(out, hi=1400, order=2) * env[:, None] * vel * 0.03 / len(ms) ** 0.5

def bass(m, dur, vel=0.8):
    f0 = mid(m); n = int(SR * (dur + 0.08)); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f0 * t) + 0.25 * np.sin(4 * np.pi * f0 * t) + 0.08 * np.sin(6 * np.pi * f0 * t)
    env = np.minimum(1, t / 0.006) * (0.75 + 0.25 * np.exp(-t * 8))
    env *= np.where(t > dur, np.clip(1 - (t - dur) / 0.06, 0, 1), 1)
    return y * env * vel * 0.30

def kick(vel=1.0):
    n = int(SR * 0.5); t = np.arange(n) / SR
    f = 46 + 95 * np.exp(-t * 28); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5)
    y[: 120] += rng.normal(0, 0.25, 120) * np.linspace(1, 0, 120)
    return np.tanh(1.6 * y) * vel * 0.55

def clap(vel=1.0):
    n = int(SR * 0.35); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    env = sum(np.where(t >= o, np.exp(-(t - o) * (180 if o < 0.02 else 16)), 0) for o in (0, 0.009, 0.018, 0.027))
    return fft_filter(nz * env, lo=900, hi=4200, order=2) * vel * 0.16

def shaker(vel=1.0, open_=False):
    n = int(SR * (0.16 if open_ else 0.06)); t = np.arange(n) / SR
    return fft_filter(rng.normal(0, 1, n), lo=6500, order=3) * np.exp(-t * (22 if open_ else 70)) * vel * 0.07

def noise_riser(beats):
    n = int(SR * T(beats)); t = np.arange(n) / SR; p = t / t[-1]
    x = fft_filter(rng.normal(0, 1, (n, 2)), lo=1800, order=2)
    return x * (p ** 2.5)[:, None] * 0.028

def crash():
    n = int(SR * 2.2); t = np.arange(n) / SR
    return fft_filter(rng.normal(0, 1, (n, 2)), lo=4500, order=2) * np.exp(-t * 2.2)[:, None] * 0.03

# ───────── Harmonie (la mineur, élégant) ─────────
AM9  = [57, 60, 64, 67, 71]; FMA9 = [53, 57, 60, 64, 67]; CAD9 = [55, 60, 62, 64, 67]; G6 = [55, 59, 62, 64, 69]
PROG = [(AM9, 33), (FMA9, 29), (CAD9, 36), (G6, 31)]           # 1 accord par mesure, à partir du temps 6
def chord_at(b): return (FMA9, 29) if b < 6 else PROG[int((b - 6) // 4) % 4]

piano_b, ep_b, pad_b, bass_b, drum_b, fx_b = buf(), buf(), buf(), buf(), buf(), buf()
DROP, BREAK, REDROP, OUTRO, END = 6, 54, 61, 67, 75

# Intro : nappe + accord + arpège montant qui mène au « drop » (première entrée sous l'arche)
add(pad_b, pad(FMA9, T(6), 0.9), 0)
for m in FMA9: add(piano_b, piano(m, T(2), 0.42), 0, pan=(m - 60) / 30)
for k, m in enumerate([65, 69, 72, 76, 79, 81, 84, 88]):
    add(piano_b, piano(m, T(1.5), 0.30 + 0.03 * k), T(2 + k * 0.5), pan=(m - 76) / 25)
add(fx_b, noise_riser(4), T(2))

# Corps : nappe et piano électrique sur la grille d'accords
for bar in range(int((OUTRO - DROP) / 4) + 1):
    b0 = DROP + bar * 4
    if b0 >= OUTRO: break
    ch, root = chord_at(b0)
    add(pad_b, pad(ch, T(4), 1.25 if BREAK <= b0 < REDROP else 0.6), T(b0))
    for off, d, v in ((0, 1.2, .55), (1.5, .6, .4), (2.75, .9, .45)):
        if b0 + off < OUTRO:
            for m in ch[1:]: add(ep_b, epiano(m + 12 if off else m, T(d), v), T(b0 + off), pan=(m - 62) / 20)
    if not (BREAK <= b0 < REDROP):
        for off, iv, d in ((0, 0, .45), (.75, 0, .2), (1.5, 7, .3), (2, 0, .45), (2.75, 12, .2), (3.5, 7, .3)):
            if b0 + off < OUTRO: add(bass_b, bass(root + iv, T(d)), T(b0 + off))

# Mélodie de piano (motif simple, registre aigu), à partir du temps 26 puis pendant la pause
MOTIF = {0: [(0, 76), (1, 79), (1.5, 81), (3, 79)], 1: [(0, 77), (1, 76), (2.5, 72)],
         2: [(0, 76), (1, 74), (1.5, 72), (3, 74)], 3: [(0, 71), (1.5, 74), (2.5, 76)]}
for bar in range(30):
    b0 = 26 + bar * 4
    if b0 >= OUTRO: break
    for off, m in MOTIF[int((b0 - 6) // 4) % 4]:
        add(piano_b, piano(m, T(1.2), 0.68 if BREAK <= b0 < REDROP else 0.5), T(b0 + off), pan=0.15)

# Batterie (avec « ducking » sidechain de la nappe et de la basse)
kicks = []
for b in np.arange(DROP, OUTRO, 1.0):
    if BREAK <= b < REDROP: continue
    add(drum_b, kick(1.0 if b % 4 == 2 else 0.92), T(b)); kicks.append(T(b))
    if b >= 14 and b % 2 == 1: add(drum_b, clap(), T(b), pan=-0.05)
for b in np.arange(DROP, OUTRO, 0.25):
    acc = [0.55, 0.25, 0.9, 0.35][int(round((b % 1) * 4)) % 4]
    if BREAK <= b < REDROP - 1 and b % 1: continue
    add(drum_b, shaker(acc), T(b), pan=0.35 if int(b * 4) % 2 else -0.35)
    if b >= 26 and abs(b % 1 - 0.5) < 1e-6 and not (BREAK <= b < REDROP): add(drum_b, shaker(0.8, True), T(b), pan=0.25)
for b in (DROP, 20, 42, REDROP): add(fx_b, crash(), T(b))
add(fx_b, noise_riser(2), T(18)); add(fx_b, noise_riser(4), T(REDROP - 4))

t_ax = np.arange(N) / SR; duck = np.ones(N)
for k in kicks:
    i = int(k * SR); seg = t_ax[i:i + int(0.35 * SR)] - k
    duck[i:i + len(seg)] = np.minimum(duck[i:i + len(seg)], 1 - 0.55 * np.exp(-seg / 0.11))
pad_b *= duck[:, None]; bass_b *= duck[:, None] ** 1.5; ep_b *= (0.4 + 0.6 * duck)[:, None]

# Fin : accords de piano qui résonnent (dernier plan, elle repart vers l'arche)
for m in [41] + FMA9: add(piano_b, piano(m, T(4), 0.5), T(OUTRO), pan=(m - 60) / 30)
for m in [45] + AM9 + [76]: add(piano_b, piano(m, T(5), 0.55), T(71), pan=(m - 60) / 30)
add(pad_b, pad(FMA9, T(4), 0.7), T(OUTRO)); add(pad_b, pad(AM9, T(5), 0.7), T(71))

# ───────── Mixage ─────────
bass_b = fft_filter(bass_b, lo=30, hi=900)
dry = piano_b * 1.0 + ep_b * 0.9 + pad_b * 1.0 + bass_b * 1.0 + drum_b * 1.0 + fx_b * 1.0
send = piano_b * 0.45 + ep_b * 0.35 + pad_b * 0.4 + drum_b * 0.08 + fx_b * 0.3
ir_n = int(SR * 2.4); ti = np.arange(ir_n) / SR
ir = rng.normal(0, 1, (ir_n, 2)) * np.exp(-ti / 0.42)[:, None]; ir[: int(0.02 * SR)] = 0
ir = fft_filter(ir, lo=200, hi=6000); ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(N + ir_n)))
wet = np.fft.irfft(np.fft.rfft(send, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N] * 0.9
mix = dry + wet
mix = mix[: int(SR * TOTAL)]
fade = np.ones(len(mix)); fo = int(SR * 1.2); fade[-fo:] = np.linspace(1, 0, fo) ** 2
mix *= fade[:, None]
mix = np.tanh(mix / np.abs(mix).max() * 1.4) / np.tanh(1.4) * 0.89

out = sys.argv[1] if len(sys.argv) > 1 else 'out/musique.wav'
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('musique →', out)
