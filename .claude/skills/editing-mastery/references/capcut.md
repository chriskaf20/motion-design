# CapCut — complete working reference

CapCut exists as **mobile** (iOS/Android), **desktop** (Windows/macOS) and **web**. Desktop has the most precise tools (curves, color wheels, keyframe graphs, camera tracking, multi-track). Names below are the English UI; libraries (effects/filters/transitions/templates) are server-driven, rotate weekly and vary by region and Free/Pro, so describe *category + look* and give a manual fallback when an exact preset may be missing.

---

## 1. Project & interface

- **New project** → import clips/photos (photos default 3–5 s; set default duration in Settings).
- **Ratio** (mobile: bottom bar → *Ratio*; desktop: player → *Ratio*): 9:16 (TikTok/Reels/Shorts), 1:1, 4:5 (feed), 16:9 (YouTube), 2.35:1 (cinematic).
- **Canvas / Background**: color, image, or *blur* (fills empty bars with a blurred copy — 4 blur strengths).
- **Timeline**: main track (magnetic by default — *Main track magnet* toggle on desktop), overlay tracks above (PIP), text/sticker/effect tracks, audio below. Pinch to zoom the timeline; tap a clip to open its tool bar.
- **Desktop shortcuts** (Win / mac): Split `Ctrl/Cmd+B`; Delete `Del`/`Backspace`; Undo `Ctrl/Cmd+Z`; Play `Space`; Mark In/Out `I`/`O`; Frame step `←/→`; Zoom timeline `Ctrl/Cmd +/-`; Select mode `A`, Split mode `B`; Copy/paste attributes: right-click → *Copy attributes* / *Paste attributes* (desktop; mobile has *Copy* → *Paste attributes* on some builds). Keyframe add: the ◆ button next to each parameter.
- **Settings to check before export**: resolution (up to 4K), frame rate (24/25/30/50/60), bitrate (Recommended/Higher), codec (H.264/HEVC), format MP4/MOV; desktop can export audio only or GIF.

## 2. Clip editing tools (tap a clip)

| Tool | What it does / pro tip |
|---|---|
| **Split** | Cut at playhead. Split *on the beat* (see Beats). |
| **Speed → Normal** | 0.1×–100×. *Pitch* toggle keeps voice natural. |
| **Speed → Curve** | Presets: **Montage, Hero, Bullet, Jump cut, Flash in, Flash out**, and **Custom** (drag beats up = faster, down = slower). Toggle **Smooth slow-mo** (optical-flow frame interpolation) for clean slow sections. This is the core of *velocity edits*. |
| **Animations** | *In*, *Out*, *Combo* (loop/combined) — see §4. Drag the duration slider; In+Out together cannot exceed clip length. |
| **Effects** | Video effects / Body effects applied to that clip only (vs. adding from the main *Effects* button, which creates an effect track over everything below it). |
| **Filters / Adjust** | See §6–7. Applying to a clip vs. adding a filter *track* (covers multiple clips). |
| **Mask** | None, Split (linear), Filmstrip/Mirror (band), Circle, Rectangle (with corner radius), Heart, Star; drag to move, pinch to scale/rotate, arrow handle = **feather**, *Invert*. Masks can be keyframed. |
| **Chroma key** | Pick color → *Intensity* (tolerance) + *Shadow*/edge. Use on green screen overlays. |
| **Remove BG / Auto cutout** | AI subject isolation; *Custom removal* brush to refine; **Stroke** option adds an outline. |
| **Overlay** (mobile: *Overlay*; desktop: drag to an upper track) | Picture-in-picture. Combine with **Blend** (blend modes) and **Opacity**. |
| **Blend modes** | Normal, Darken, Screen, Overlay, Multiply, Lighten, Hard light, Soft light, Linear burn, Color burn, Color dodge, Add. Screen/Add for light leaks, flares, fire, dust (black disappears); Multiply for paper/grunge textures (white disappears); Overlay/Soft light for contrast textures. |
| **Freeze** | Creates a still frame (default 3 s) — base of "freeze + outline + text" edits. |
| **Reverse**, **Mirror**, **Rotate**, **Crop** (ratios, free) | Reverse needs processing time on mobile. |
| **Stabilize** | Recommended / Minimal crop / Most stable. |
| **Reduce noise** (audio), **Enhance voice**, **Isolate voice** | Clean dialog. |
| **Extract audio**, **Replace**, **Duplicate**, **Volume** (0–1000 %), **Fade** in/out | Audio fade 0.3–1 s avoids clicks. |
| **Retouch** (face/body/makeup) | Smooth, slim, whiten — use lightly. |
| **Motion tracking** | Mobile: *Tracking* on an overlay/text → draw a box on the target → text/sticker follows. Desktop: *Camera tracking*/stabilization and object tracking for overlays. |
| **Relight**, **Auto reframe**, **Upscale/Enhance quality**, **Frame interpolation** | AI tools (often Pro). |
| **Keyframes** | Position, Scale, Rotation, Opacity, Mask, Filter/Adjust strength, Volume, color… Desktop: select keyframe → **Graphs/ease** presets (ease in, ease out, bounce, custom bezier). Mobile newer builds: tap the keyframe → *Graphs*. |

## 3. Text

- **Add text**: font, size, color, stroke, background (label), shadow, letter/line spacing, alignment, **Curve** (arc text), **Bold/Italic/Underline**.
- **Text templates**: pre-animated title designs (replace words).
- **Text effects / WordArt**: gradients, chrome, neon, 3D-look styles.
- **Bubbles**: speech-bubble frames.
- **Text animations**: *In* (Typewriter, Fade in, Pop up, Zoom in, Slide, Rise, Blur, Wave, Bounce, Spin, Stamp, Sweep/Shine…), *Out* (mirrors), *Loop* (Wave, Shake, Flicker, Pulse, Swing, Typewriter loop, Rainbow…). Speed slider per animation.
- **Auto captions** (Text → *Auto captions*): language detect, speaker split on desktop, caption **templates** (word-by-word highlight "karaoke" styles), *Highlight keywords*, emoji. Edit text in batch view; fix timing by dragging. Auto lyrics for songs.
- **Text-to-speech**: voices per language; apply to captions to generate voice-over tracks.
- **Text behind subject**: duplicate the clip on an overlay → *Remove background* on the top copy → put the text track between the two copies (desktop: drag text below the overlay track; mobile: use *Layer* ordering).

## 4. Animations (clip & photo)

- **In**: Fade in, Zoom in (scale up from small), Zoom out (from large), Slide left/right/up/down, Rotate, Rock/Swing, Shake, Swipe, Wipe, Blur in, Spin, Pull in, Flip/3D rotate, Bounce. Duration 0.3–0.6 s for punchy edits.
- **Out**: mirrored versions.
- **Combo**: continuous movement across the whole clip (Swing, Rotate down, Zoom in/out loop, Shake, Bounce, Squeeze, "Ferris wheel", Wobble). Great for photo slideshows.
- **Manual equivalent (always available, more control)**: Scale keyframe 100 % → 112 % across the clip = Ken Burns push-in; Position keyframes = pan; for a punch-in on the beat: keyframe 100 % at beat−2 frames, 120 % at beat, 105 % at beat+6 frames with an ease-out graph.

## 5. Effects

### Video effects (main *Effects* button → effect track over everything beneath; trim it to the exact beat)
Categories typically include: **Trending, Basic, Party, Dreamy, Retro, Lens/Camera, Light, Glitch, Split screen, Distortion, Comic, Bling/Sparkle, Nature/Weather, Frame/Border, Motion (shake/zoom)**. Commonly used:
- **Basic**: Blur, Zoom lens, Open/close (curtain), Fade in/out, Vignette, Mosaic, Motion blur, Black & white flash.
- **Shake / Vibrate / Camera shake / Earthquake** — impact on beats (keep 4–10 frames).
- **Flash / Strobe / White flash / Exposure flash** — transitions between beats.
- **Glitch / RGB split / Chromatic / Pixel sort / Digital noise / Signal / VHS** — tech & hype edits.
- **Retro**: VHS, 8mm/Super 8, DV cam (timestamp), Old film (scratches, flicker), Film grain, Polaroid frames.
- **Dreamy/Light**: Glow, Soft light/Bloom, Light leak, Lens flare, Sparkles/Stars, Bokeh, Rainbow light, Halation.
- **Lens**: Fisheye, Wide angle distortion, Zoom blur, Tilt-shift, Spin blur, Radial blur.
- **Split screen**: 2/3/4/6/9 tiles of the same clip (Multi-screen), mirrored splits.
- **Party/Bling**: disco lights, confetti, glitter, neon.
- **Comic/Art**: cartoon, sketch, halftone, oil painting, outline.
- **Frame**: film border, camera viewfinder (REC UI), phone frame.

Effect parameters (when the effect exposes them): *Speed, Intensity/Range, Filter strength, Angle*. Effects stack: shake + flash + blur on the same 6 frames = classic "impact" hit.

### Body effects (AI, track the person)
**Edge glow / Neon outline / Outline (stroke color)**, **Clones / Shadow copies / Afterimage (trail)**, **Glitch body**, **Lightning / Energy aura**, **Hearts/Stars around**, **Spotlight**, **Blur background**, **Big head / Slim**. Typical use: freeze frame + Edge glow + text = "player intro" card.

## 6. Filters

Categories rotate but usually: **Featured, Life/Portrait, Food, Landscape/Scenery, Movies/Cinematic, Retro/Film, Night, Black & White, Style**. Each filter has **strength 0–100** (keep 40–70 for natural looks). Desktop and newer mobile builds accept **LUTs** (.cube/.3dl) via Adjust → *LUT*.

Look recipes when the preset is missing (use Adjust):
- **Teal & orange cinematic**: Temperature −8, Tint +3, Contrast +12, Saturation −5, HSL: orange sat +10 / lum +5, blue/aqua hue toward teal, sat +15; Shadows −10; Vignette 15; add 2.35:1 bars.
- **Clean bright (lifestyle/food)**: Exposure +8, Highlights −15, Shadows +15, Brightness +5, Saturation +8, Sharpen 15.
- **Moody dark**: Exposure −10, Contrast +20, Saturation −20, Highlights −20, Fade +10, Temperature −5, Grain 20, Vignette 25.
- **Vintage film**: Fade +20, Temperature +10, Saturation −15, Grain 30, Vignette 20, Curves: lift blacks (S-curve with raised toe), add *Old film* effect at low intensity.
- **B&W punch**: Saturation −100, Contrast +25, Highlights +10, Shadows −10, Grain 15.

## 7. Adjust panel

Brightness, Contrast, Saturation, **Exposure**, Sharpen, Clarity/Structure, **Highlights**, **Shadows**, Whites/Blacks (desktop), **Temperature**, **Tint**, **Hue**, **Fade**, Vignette, Grain, **Light sensation**/Lighting. Desktop adds **HSL** (8 hue bands: hue/sat/lum), **Curves** (RGB + per channel), **Color wheels** (shadows/midtones/highlights/offset), **Color match** (match to a reference clip), **Auto adjust**. Adjust can be a separate **Adjustment track** covering many clips — grade once.

Order of operations: Exposure/WB → contrast/highlights/shadows → HSL/curves → filter/LUT at reduced strength → grain/vignette.

## 8. Transitions

Placed between two clips on the main track (tap the white square at the cut). Duration typically 0.1–1.5 s (long ones eat clip handles). *Apply to all* button.

Common families (names vary):
- **Basic**: Mix/Dissolve, Fade to black (Black fade), White flash (Flash), Blur, Pull in / Pull out (zoom), Slide left/right/up/down, Wipe, Push, Squeeze.
- **Camera**: Zoom in/Zoom out (zoom blur), Rotate/Spin (spin blur), Shake, Swipe/Whip (directional blur), Pull in (dolly), Rotate CW/CCW 3D, Flip, Page turn, Cube.
- **Effects/Glitch**: Glitch, RGB split, Pixelate, Distort, Signal, Strobe.
- **Light**: Light leak, Flare, Burn, Shine, Flash white.
- **Masks/Shapes**: Circle, Heart, Star, Diamond, Ink/Paint, Brush stroke, Liquid, Split-screen slides.
- **Social/Overlays**: Comic, Paper tear, Film roll.

**Match the transition to the motion in the footage**: whip transition when the camera already pans; zoom transition when the camera pushes in; spin when the subject rotates. The cleanest "invisible" transitions are *match cuts* (same shape/position across the cut) and *object wipes* (subject passes the lens → cut on the dark frame).

Manual transitions (any version): overlap the two clips by 6–10 frames on two tracks, keyframe Position/Scale/Opacity/Blur on both + add *Motion blur* effect for 4 frames each side.

## 9. Audio & beats

- **Sounds**: library (TikTok-commercial-safe set for business accounts), favorites, *Extract audio* from a video, record voice-over.
- **Beats / Match**: tap the audio → *Beats* → *Auto generate* (Beat 1 = all beats, Beat 2 = strong beats) or add markers manually while playing. Clips snap to markers → split clips on every marker. Desktop: *Beat detection* on the clip.
- **Voice effects / Voice changer**, **Voice filters**, **Enhance voice**, **Noise reduction**, **Fade in/out**, **Volume keyframes** (ducking), **Loudness normalize** (desktop).
- Ducking manually: on music, keyframe volume 100 % → 25 % 0.2 s before speech, back up after.

## 10. Templates

- **Use a template**: Template tab → pick → *Use template* → select N clips/photos (the template shows how many and their durations) → *Preview* → *Export*. Edit: replace a clip, trim within the slot, change text, *Edit more* (desktop / some builds) opens it as a normal project — only possible on templates that allow it.
- **Find**: search the template name from the TikTok "CapCut · Try this template" link; filter by number of clips and duration.
- **Make your own template**: CapCut's creator program (CapCut *Template creator*/desktop "Publish as template" in eligible regions) — slots = clips the user replaces; lock everything else; keep text editable.
- **Recreate a template manually (no slot limits)**: watch at 0.25×; note per cut: duration (frames), speed curve, animation, effect, transition, text style; build a beat grid first, then clips, then speed, then effects, then text, then grade.

## 11. AI tools (availability varies by region/plan)

Auto captions, Text-to-speech, **Script to video**, **Long video to shorts/Auto cut**, **AI writer**, **Remove background**, **Retouch**, **Relight**, **Auto reframe** (keeps subject centered when changing ratio), **Upscale**, **Frame interpolation / Smooth slow-mo**, **Image to video / AI effects** (animate a photo), **AI avatars**, **Voice cloning / Dubbing/Translate**, **Vocal isolation**, **Background music generator**, **Camera tracking**, **Color match**.

## 12. Trend recipes (step by step)

### Velocity edit (the CapCut signature)
1. Pick a song with clear beats → *Beats* → Auto generate.
2. Place 3–8 s action clips; split at the markers.
3. Each clip: Speed → *Curve* → **Montage** or **Custom**: high points (fast 4–10×) between beats, a low point (0.3–0.5×) right on the beat; enable *Smooth slow-mo*.
4. On each beat frame add *Shake* (6 frames) + *Flash*/exposure flash (3–4 frames) or a scale punch (100→115→103 %).
5. Add *Motion blur* or *Zoom blur* on the fast sections.
6. Grade: contrast +, saturation −, a cool filter; optional *Glow* effect at 20–30 %.
7. Optional: *Freeze frame* on a drop + Edge glow + title.

### 3D zoom / photo parallax
Photo → *Effects* → "3D zoom"/"3D motion" (AI) — or manually: cut out the subject (Remove BG) on an overlay, scale the background 100 → 110 % while the subject goes 100 → 120 % (different speeds = parallax), add slight blur to the background.

### Clone effect
Tripod shot, same scene, person in several positions → stack copies on overlays → masks (Rectangle/Split, feathered) around each copy — or Remove BG on each overlay.

### Freeze + outline + text intro
Split at the pose → *Freeze* (1.5 s) → overlay copy → Remove BG with *Stroke* white → background copy: blur + darken + *Black & white* → name text Pop-up animation → *Shake* + *Flash* at the freeze start.

### Beat-sync photo slideshow
20–40 photos, Beats auto → set each photo to one beat (shorten to marker) → Combo animation or alternating Zoom in/Zoom out In-animations → Flash transition on strong beats → filter for consistency.

### Smooth zoom transition ("zoom in to next clip")
End of clip A: scale 100 → 300 % over 8 frames (ease-in) + *Zoom blur* effect; start of clip B: 300 → 100 % over 8 frames (ease-out) + blur. Or the built-in *Pull in* transition.

### Subtitle/karaoke reel
Auto captions → caption template with word highlight → set max 1–3 words per line for hype edits (desktop *Split captions*), font weight 800+, stroke 6–10 px, position in the middle third.

### Shake on beat (manual, frame exact)
Position keyframes at beat: 0, +1f (+30 px, −20 px), +2f (−25, +15), +3f (+15, −10), +4f (−8, +5), +5f (0,0) with Scale 105 % during the shake to hide edges.

## 13. Exporting for social
1080×1920, 30 fps (or 60 for sports), Recommended/Higher bitrate, H.264. Turn off the CapCut watermark ending (Settings → *Add default ending* off; ending clip can be deleted). For TikTok, uploading direct from CapCut keeps quality; avoid re-compressing via messaging apps.

## 14. Troubleshooting
- Effect only on part of the video → it's an effect *track*; extend it or apply per-clip.
- Black bars → change Canvas to blur or scale the clip (pinch) to fill.
- Template missing "Edit" → creator locked it; recreate manually.
- Choppy slow motion → enable Smooth slow-mo / Frame interpolation, or shoot 60/120 fps.
- Audio out of sync after speed curve → speed curves change duration; re-snap the next clips to beats.
- Exported colors washed out → disable HDR export or match color space; check *Auto adjust* not on.
