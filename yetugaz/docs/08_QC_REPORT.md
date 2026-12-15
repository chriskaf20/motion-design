# 08 — QC report · YetuGaz 30 s · v1.0 (no VO)

Master: `out/YetuGaz_30s_FR_noVO_v1.0.mp4`. It is not in git: at about 150 MB it exceeds GitHub's 100 MB file limit. It is delivered directly and can be re-rendered from source with the command below.

## Technical (measured on the delivered file, `tools/qc_final.sh`)
| Check | Spec | Result |
|---|---|---|
| Resolution / frame rate | 1920×1080, 60 fps | 1920×1080, 60/1 — **pass** |
| Frame count / duration | 1800 f / 30.000 s | 1800 f / 30.000 s — **pass** |
| Video codec | H.264 High, ~40 Mb/s | H.264 High, 39.7 Mb/s — **pass** |
| Pixel format / colour | yuv420p, BT.709, limited range | yuv420p, bt709 primaries/transfer/matrix, tv range — **pass** (v1.0 first pass was yuvj420p; re-rendered) |
| Audio | AAC-LC 48 kHz stereo 320 kb/s | as spec — **pass** |
| Loudness | −16 LUFS integrated (web/social) | −16.0 LUFS, LRA 7.5 LU — **pass** |
| True peak | ≤ −1 dBTP | −1.3 dBTP — **pass** (look-ahead TP limiter engaged ~2 dB on the mix only) |
| Black frames (≥0.1 s) | none | none — **pass** |
| Frozen picture (≥0.6 s) | none | none — **pass** (a 0.67 s hold in S04 before Enter was fixed with a slow push-in) |
| A/V sync (SFX transient vs picture event) | ±3 frames | Enter ping +0.7 f, ignition +2.5 f (attack precedes peak), bottle land −1.6 f, end hit −0.8 f — **pass** |

## Brand & content compliance
- [x] Official lockup « yetu Gaz » + flame. Shown untouched; the animation layers are a lossless split of the official file (recombination diff = 0). No recolour, no distortion, no ®.
- [x] yetugaz.com on screen (S10, S12). Phone +243 963 274 444 (S12), taken from the production site.
- [x] No prices anywhere: captures were price-masked at DOM level and the S04 and S09 copy carries no price. The 150 000 T claim is not used.
- [x] Claims, all present on the production site: livraison express · Lubumbashi · Kolwezi · 15 000+ foyers servis · paiement à la livraison · 6/12/35 kg · kits (réchaud, tuyau, détendeur, accessoires) · pre-filled order message.
- [x] No third-party UI recreated: neutral search bar, neutral message bubble, generic cursor. No platform logos.
- [x] No emojis. All icons are the custom line set drawn for the film.
- [x] Text motion: only the S04 search bar types character by character. All other text reveals by word or by group.
- [x] French typography: accents, « » and narrow no-break space before ? and ! verified on all frames.
- [x] Title-safe margins (96/64 px) respected on all scenes.
- [x] Live-site header bug: `mobile_hero` is not used anywhere (S09 uses the kits capture only).

## Creative QC (per scene, stills at in/mid/out + 2 fps sheet of the master)
| Scene | Notes |
|---|---|
| S01 | Veo charcoal plate, push-in, « Fatigué ? » + brush underline. OK |
| S02 | Still + code coil glow / heat shimmer, power-off dim on cue. OK |
| S03 | Veo flame edit (utensil frames removed), crossed-flame icon, cut to paper. OK |
| S04 | Typed query (44 chars, 3 f/char), chips on beat, push-in, Enter bloom → S05. OK |
| S05 | Flame ignites on the drop (9.0 s), wordmark wipe, headline. Ribbon moved clear of « La ». OK |
| S06 | Official GLB bottles fall onto plinths on 3 beats, dolly/orbit, shadows. OK (render ~2.2 s/frame, swangle CPU) |
| S07 | Product photo slide-in, 4 ticks on beat. OK |
| S08 | Doorstep plate push + warm sweep, right-aligned copy. OK |
| S09 | Phone rise, 4 tiles, tap ripple, order bubble revealed by group. OK |
| S10 | URL group wipe, cursor glide + click on cue. OK |
| S11 | 3 value tiles on beat, icons stroke on. OK |
| S12 | Flame ignites on the music's final hit, tagline by word, contact line, hold. OK |

## Known limitations / notes for the client
1. S06 plinths are CG in a photographic room. Contact shadows are real-time and the perspective is matched by eye. It reads well in motion.
2. G4 (delivery): the generated cylinder's collar differs slightly from the real product. It is on screen for about 3 s at mid distance.
3. VO is not recorded. The music leaves midrange space. Re-run `tools/mix_audio.py` with a VO bus (ducking) once a voice is approved. A cloned voice requires the speaker's written consent.
4. Remotion licence: the client confirmed company coverage. Add the licence key to the config when it is supplied.

## Reproduce
```bash
npm i
python3 -I tools/mix_audio.py            # audio: mix + stems + cue sheet
npx remotion render YetuGaz-30s out/YetuGaz_30s_FR_noVO_v1.0.mp4 --props='{"audio":"mix"}' \
  --codec=h264 --video-bitrate=40M --pixel-format=yuv420p --color-space=bt709 \
  --audio-codec=aac --audio-bitrate=320k --jpeg-quality=95 --gl=swangle
tools/qc_final.sh out/YetuGaz_30s_FR_noVO_v1.0.mp4
```
