# Changelog — YetuGaz 30 s (Atlas Africa Group)

## v1.2 — Client notes: heavy cylinder, « ye-tou gaz », faster and fuller VO (2026-12-17)
- **S08 delivery plate (G4):** the cylinder was held under one arm, like a light object. The plate is now an image edit of the same scene: he sets the full cylinder down by its collar, arm straight, leaning into the weight. The official polo logo was re-applied with the new `tools/polo_logo.py`. The v1.1 plate is kept as `G4_delivery_v1.png`.
- **Pronunciation:** the brand is spelled « Yétou Gaz » in all TTS prompts (v1.1 used IPA, which was read « jé-tu »).
- **VO rewrite:** 12 lines, now including the search scene. Added context: smoke and power cuts, gas delivered home, 6/12/35 kg for home and pro, kit contents, refill and express delivery in Lubumbashi and Kolwezi, one-message order and payment on delivery. Every fact comes from the site or the screen; still no prices.
- **Pace:** `[energetic]/[excited] [quickly]` delivery, then a 1.10× pitch-preserving stretch (`place(..., tempo=)` in the mixer, Rubber Band). Pauses inside lines tightened at word gaps. Music duck under VO −9.5 → −8 dB.
- Full re-render (picture changed in S08): `YetuGaz_30s_FR_VO_v1.2.mp4`, `YetuGaz_30s_FR_noVO_v1.2.mp4`, a review copy and 5 stems. QC passes (`docs/08_QC_REPORT.md`).

## v1.1 — French voice-over (2026-12-16)
- VO script written to the 12 beats, using only on-screen and site facts (`docs/09_VO_SCRIPT.md`). Voice: ElevenLabs library « Tony – Punchy Ad & Social Voice » (fr, light African accent), `eleven_v4`. « YetuGaz » sent as IPA /jetu ɡaz/.
- 12 lines × 2 takes + 1 faster re-take. Lines are cut at word boundaries and locked to picture events (« 6 / 12 / 35 » on the bottle landings).
- Mixer: VO bus, side-chain ducking (music −9.5 dB, SFX −6 dB), bottle thuds −2 dB. Outputs `mix.wav` (VO), `mix_noVO.wav`, `music_only`, `sfx_only`, `vo_only`.
- Masters remuxed on the v1.0 picture (video stream bit-identical): `YetuGaz_30s_FR_VO_v1.1.mp4` and `YetuGaz_30s_FR_noVO_v1.1.mp4`. `Main` audio prop gains `noVO` and `vo`.

## v1.0 — Animated film + audio (2026-12-15)
- Gate A approved → production.
- `src/timeline.json` is the single source of truth for scene in-points and sync events, shared by picture (`src/lib/anim.ts`) and sound (`tools/mix_audio.py`).
- 12 animated scenes (`src/scenes/S01–S12`), each also a standalone composition (folder "Scenes"). Full film = `YetuGaz-30s` (1800 f @ 60 fps), audio selectable by prop (`mix | music | sfx | none`).
- Motion plates: V1 charcoal and V3 gas flame (Veo 3.1 Fast, image-to-video from approved stills). V2 hot plate rejected (invented flames) → code-driven coil glow + heat shimmer on the G2 still.
- Headline: word-by-word masked rise with highlight-bar wipe. Only the S04 search bar types character by character.
- LogoIgnite: lossless flame/wordmark split of the official lockup; flame ignites on the music downbeat (S05) and the final hit (S12).
- S06: official GLB bottles fall onto plinths on the beat (gravity + damped bounce), camera dolly/orbit, real-time shadows.
- S09: tap ripple + neutral order bubble on the mobile kits capture (`mobile_hero` deliberately unused: live-site header bug).
- Audio: ElevenLabs music (intro + main) and 28 SFX takes. 42 cues placed sample-accurately. Mix at -16 LUFS / ≤ -1 dBTP, with music-only and SFX-only stems. Cue sheet generated (`docs/07`).
- Fixes from motion QC: word-mask slivers before reveal (Headline opacity gate); S05 ribbon moved clear of « La »; S06 bottles no longer pop in mid-air.
- Tools: `tools/qc_stills.mjs` (batch QC stills from one bundle), `tools/mix_audio.py`, `tools/qc_final.sh`.

## v0.4 — Gate A styleframes (2026-12-15)
- Remotion project (`yetugaz/`), brand tokens, easing, fonts, quad/homography helper.
- Components: Headline (highlight bar), Grain/Vignette, Plate, Ribbon, Logo, Icons, Glass, PaperStage, DeviceScreens (keyed matte + matrix3d), Cylinders (official GLB + site material spec).
- 12 styleframes rendered (`styleframes/SF01–SF12.png`) + contact sheet.
- Re-captured mobile kits page (title clear of sticky header).
- Docs: 01 research, 02 art direction, 03 asset inventory, 05 prompts, 06 QC notes.

## v0.3 — Plan aligned to V12 storyboard
- Client decisions logged; V12 timing adopted; deviations table.

## v0.2 — Assets
- Official assets imported from the production site; site captures (prices hidden); generated plates G1–G7; screen keying tool.

## v0.1 — Audit & production plan
