# Changelog — YetuGaz 30 s (Atlas Africa Group)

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
