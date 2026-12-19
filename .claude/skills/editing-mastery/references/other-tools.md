# Other tools — Premiere Pro, DaVinci Resolve, Alight Motion, Illustrator, Figma, Blender, Lottie, Canva

## Premiere Pro (editing hub)
- **Workflow**: Import/ingest → *Sequence from clip* (matches settings) → rough cut (J-K-L shuttle, `I`/`O`, `,` insert, `.` overwrite) → fine cut (Ripple `B`, Rolling `N`, Slip `Y`, Slide `U`, Razor `C`, Ctrl+K add edit at playhead, `Q`/`W` ripple trim to playhead) → audio → color → graphics → export (Ctrl+M / Export tab).
- **Text-based editing** (transcribe, delete words in the transcript = cut), **Auto Reframe** sequence for 9:16, **Scene Edit Detection**, **Remix** (fit music length), **Enhance Speech**, **Auto Ducking** (Essential Sound → Music → Ducking), **Generative Extend** (AI extra frames), **Morph Cut** (smooth jump cuts in interviews), **Warp Stabilizer**, **Ultra Key** (green screen), **Lumetri Color** (Basic, Creative LUT, Curves incl. Hue vs Sat, Color Wheels & Match, HSL Secondary, Vignette), **adjustment layers**, **nested sequences**, **Essential Graphics** & MOGRTs, captions (Speech to Text → caption track styles), **Time Remapping** (speed keyframes on the clip, drag apart for smooth ramps), **Optical Flow** time interpolation.
- Transitions: Cross Dissolve (Ctrl+D), Dip to Black/White, Film Dissolve, Morph Cut, Push, Slide, Iris; *Immersive* (VR) and third-party (Film Impact). Custom transition: adjustment layer across the cut with Transform effect (scale/position + shutter angle) + Gaussian blur.
- **Dynamic Link** with AE (Replace with After Effects Composition) — edits update live.
- Export: H.264 *Match Source – High Bitrate*, VBR 2-pass, target 10–16 Mb/s for 1080p; ProRes for masters.

## DaVinci Resolve (free + Studio)
- **Pages**: Media → **Cut** (fast social edits, source tape, sync bin) → **Edit** (classic NLE) → **Fusion** (node compositing/motion graphics) → **Color** (grading) → **Fairlight** (audio) → **Deliver**.
- **Color page (node-based)** — standard node tree: 1 Denoise (Studio) → 2 **CST**/input transform (camera log → DaVinci Wide Gamut / Intermediate) → 3 Exposure/WB (Offset, Lift/Gamma/Gain wheels or HDR wheels) → 4 Contrast & pivot (Curves) → 5 Saturation/HSL secondaries (Qualifier picker, Hue vs Hue/Sat/Lum curves) → 6 Skin (qualify + window) → 7 **Power Windows** (circle/linear/curve; track with the Tracker) for relighting → 8 Look/LUT (on a node at reduced *Key Output Gain*) → 9 Output CST (→ Rec.709 Gamma 2.4) → Film grain, Halation, Glow (OFX, Studio).
- Node types: Serial (Alt+S), Parallel (Alt+P), Layer (Alt+L), Outside node (Alt+O). **Magic Mask** (AI person/object isolation, Studio), **Color Match** with chart, **Shot Match**, **Gallery stills** + split wipe to compare, **Groups** (pre/post clip grades), **Remote grades**, Color Warper, Scopes (waveform, parade, vectorscope with skin-tone line).
- **Fusion basics**: MediaIn → nodes → MediaOut. Key nodes: Background, **Merge** (stack; blend modes), Transform, **Text+** (with Follower for per-char animation), Blur, Glow, Mask (Rectangle/Ellipse/Polygon/B-Spline), Tracker, Planar Tracker, Particles (pEmitter → pRender), 3D (Shape3D, Renderer3D, Camera3D). Keyframes in Spline editor; expressions via `time` and `Point(x,y)`; Macros for reusable titles.
- Edit page tools: **Speed Warp** (AI slow-mo, Studio), retime curve, *Smart Reframe*, *Voice Isolation*, *Auto subtitles* (Studio), *Dynamic Zoom* (Ken Burns), Effects library (OpenFX), compound and adjustment clips.
- Deliver: YouTube/TikTok presets, H.264/H.265, quality "Restrict to" 12–20 Mb/s for 1080p.

## Alight Motion (mobile AE-like)
Layers (shape, text, media, group), keyframes per property with **graph/easing editor** (bezier per keyframe), parenting, masking (alpha/luma by group), **effects** (Shake, Glow, Swing, Wave warp, Motion blur, Velocity "Flicker", Chromatic aberration, Displacement, Color correction, Gradient), blend modes, text animators, **presets**/projects shared via links or XML (common in "edit" culture), 60 fps exports. Velocity edits: *Time remap*-like via speed keyframes; shake presets added on a group above the footage.

## Adobe Illustrator (vector assets for motion)
Pen (P), Shape Builder (Shift+M), Pathfinder, Image Trace, Recolor Artwork, Global swatches, Appearance panel (multiple fills/strokes), Width tool (Shift+W), Blend tool (W) for steps, Repeat (radial/grid/mirror), **Generative Recolor/Vectors** (Firefly), Artboards, Export for Screens (SVG/PNG). For AE: one object per layer (*Release to Layers*), outline strokes only if needed, save .ai → import as composition. For web: SVG export with *Presentation attributes*, minify, keep IDs for animation.

## Figma (UI/motion prototyping)
Auto layout, components & variants, **Smart Animate** (matches layers by name between frames: position/scale/rotation/opacity), interactive components, easing presets incl. spring (Gentle, Quick, Bouncy, Slow) and custom bezier, prototype after-delay triggers for auto-playing sequences. Export to Lottie/AE via plugins (AEUX, LottieFiles), or hand off CSS values.

## Blender (3D for motion design)
Object/Edit mode (Tab), G/R/S grab/rotate/scale (+X/Y/Z axis), `I` insert keyframe, Graph editor (`T` interpolation, `V` handles), Dope Sheet, **Geometry Nodes** (procedural), modifiers (Array, Bevel, Solidify, Subdivision, Boolean, Displace), Eevee (real-time) vs Cycles (path tracing), HDRI world lighting, Camera depth of field, Compositor (glare, lens distortion), Grease Pencil (2D in 3D). Export PNG sequence with alpha (RGBA, Film → Transparent) to composite in AE/CapCut; GLB for AE Advanced 3D and the web (three.js).

## Lottie / Bodymovin
JSON vector animations for apps and web (lottie-web, dotLottie). Supported: shape layers, solids, precomps, masks (add/subtract), track mattes, trim paths, transform, parenting, text (glyphs). Weak/unsupported: most effects, blend modes, layer styles, expressions with heavy functions. Keep under ~200 KB, 30/60 fps, test in LottieFiles preview. In code: `lottie.loadAnimation({ container, path, renderer: 'svg', loop, autoplay })`, seek with `anim.goToAndStop(frame, true)` (fits this repo's seek-based renderer).

## Canva
Templates, Brand Kit, Magic Animate (auto animation styles per page), page transitions (Dissolve, Slide, Circle wipe, Match & move = Smart-Animate-like), element animations (Rise, Pan, Fade, Pop, Wipe, Tumble, Breathe, Baseline, Drift, Neon, Typewriter, Ascend, Shift, Merge, Block, Burst, Bounce, Roll, Skate, Stomp), custom animation paths (drag element), video editor with beat sync, background remover (Pro), Magic Studio AI. Good for quick branded posts; export MP4/GIF/PNG/PDF.

## Picking the right tool
| Need | Best tool |
|---|---|
| Fast trendy social edit on phone, templates, auto captions | CapCut (Alight Motion for keyframe control) |
| Long-form edit, multicam, team workflows | Premiere Pro or Resolve Edit page |
| Pro color grading | DaVinci Resolve |
| Motion graphics, kinetic type, compositing, VFX | After Effects (Resolve Fusion as free alternative) |
| Image editing, thumbnails, retouch, composites | Photoshop |
| Logos, icons, vector illustration | Illustrator / Figma |
| 3D objects, product renders | Blender (or Cinema 4D) |
| Code-driven, data-driven, reproducible videos; batch personalisation | This repo: HTML + GSAP → `scripts/render.mjs`, or Remotion/HyperFrames |
