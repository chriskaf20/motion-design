---
name: editing-mastery
description: Expert reference for video editing and motion/graphic design tools — CapCut (animations, effects, filters, transitions, templates, speed curves, keyframes, masks, captions, trends like velocity edits), After Effects (compositions, graph editor, expressions, effects, plugins, tracking, 3D, scripting), Photoshop (layers, masks, blend modes, selections, retouching, generative tools, layer styles, actions/scripting), plus Premiere Pro, DaVinci Resolve, Alight Motion, Illustrator, Blender, Lottie. Use whenever the user names one of these tools, asks "how do I do X in CapCut/AE/PS", wants an AE expression or Photoshop script, wants a CapCut-style/AE-style effect, transition or template recreated, or wants a look (grade, glitch, VHS, glow, velocity edit) built in this repo's HTML/GSAP → MP4 pipeline or with ffmpeg.
---

# Editing & motion-design mastery

Two jobs, always both available:

1. **Teach / instruct** — give exact, step-by-step instructions for the user's app (menu path, parameter, value, shortcut). Prefer concrete numbers over vague advice ("Scale keyframe 100 % → 115 % over 6 frames, ease-out graph" not "add a zoom").
2. **Build it in code** — recreate the effect here: HTML/CSS/SVG animated by a seekable GSAP timeline, rendered frame by frame with `scripts/render.mjs`, finished with ffmpeg. The ready-made library is `src/fx/fx.js` (see `references/code-recipes.md`).

## Which reference to read

| Question is about… | Read |
|---|---|
| CapCut (mobile, desktop, web): animations, effects, filters, transitions, text, templates, speed, keyframes, masks, AI tools, trend recipes | `references/capcut.md` |
| After Effects: workflow, graph editor, shape/text layers, effects, plugins, tracking, 3D, rendering | `references/after-effects.md` |
| After Effects expressions & ExtendScript (copy-paste ready) | `references/ae-expressions.md` |
| Photoshop: layers, blend modes, selections, adjustments, retouching, generative, styles, text effects, actions, scripting | `references/photoshop.md` |
| Premiere Pro, DaVinci Resolve, Alight Motion, Illustrator, Figma, Blender, Lottie, Canva | `references/other-tools.md` |
| Recreating any of the above in this repo (GSAP/CSS/SVG/canvas/ffmpeg), `src/fx/fx.js` API, ffmpeg recipes | `references/code-recipes.md` |

Read only the files the request needs. For timing/easing theory, the `motion-design` skill complements this one.

## Universal craft rules (apply in every tool)

- **Cut on the beat or on action.** Transitions land on a downbeat; effects (shake, flash, zoom punch) start *on* the beat frame, not after it.
- **Easing.** Entrances ease-out (decelerate in), exits ease-in, moves ease-in-out. Linear only for constant motion (scrolling, rotation loops, time remap holds).
- **Durations at 30 fps.** Micro accents 4–8 frames (0.13–0.27 s); transitions 8–15 frames (0.27–0.5 s); text entrances 12–20 frames; holds ≥ 1.5 s for anything that must be read (≈ 3 words/s).
- **Motion blur** sells fast moves: 180° shutter (blur ≈ half the per-frame displacement). In CapCut, add the "Motion blur" effect or blur on the transition; in AE enable the layer switch + comp switch.
- **Overshoot sparingly.** One overshoot per beat (`back.out(1.4–1.8)`, AE inertial bounce, CapCut "Bounce" graph).
- **Hierarchy & safe zones.** Vertical 9:16 social: keep text out of the top ~220 px and bottom ~380 px at 1080×1920 (UI overlays), and away from the right edge (buttons).
- **Color first, then effects.** Correct (exposure, white balance) → match shots → creative grade/LUT → grain/vignette last.
- **Loudness.** Social delivery ≈ −14 LUFS integrated, true peak ≤ −1 dBTP; dialog sits above music by ~10–15 dB (duck music under voice).
- **Export.** H.264 high profile, yuv420p, `+faststart`; 1080×1920 30 fps for TikTok/Reels/Shorts; 8–16 Mb/s is plenty at 1080p; upload at the native fps of the edit.

## Honesty rules

- App menus move between versions and regions (CapCut renames effects often; Pro-only items vary). Give the category + what it looks like + the manual fallback, and say when a name may differ.
- Claude cannot click inside CapCut/AE/Photoshop from this cloud container. It can: write AE expressions, ExtendScript/JSX and Photoshop scripts/actions the user runs; produce assets (PNG/SVG/MP4/LUT .cube/Lottie JSON); or build the whole edit in code here.
- Never reproduce a copyrighted template pixel-for-pixel or ship paid plugin/preset content; recreate the *technique*.
