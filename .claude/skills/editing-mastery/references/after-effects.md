# Adobe After Effects — complete working reference

Expressions and scripting live in `ae-expressions.md`.

## 1. Project structure

- **Composition** (Ctrl/Cmd+N): set resolution, fps (match delivery: 30 for social, 24/25 for film/TV, 60 for UI), duration, background. *Composition Settings* Ctrl/Cmd+K. 9:16 = 1080×1920.
- **Precompose** (Ctrl/Cmd+Shift+C): group layers into a nested comp. "Move all attributes" keeps effects inside; "Leave all attributes" keeps them outside. *Collapse transformations* (☀ switch) keeps vector sharpness and 3D through precomps.
- **Layers**: footage, solid (Ctrl+Y), **adjustment layer** (Ctrl+Alt+Y — effects apply to everything below), **null object** (Ctrl+Alt+Shift+Y — controller for parenting), **shape**, **text**, **camera**, **light**, **guide layer** (not rendered).
- **Parenting**: pick-whip a layer to a parent; children inherit position/scale/rotation (not opacity). Rig with nulls.
- **Switches**: shy, solo, lock, collapse, quality, effects on/off, frame blending, **motion blur**, adjustment, **3D**.
- **Organize**: label colors, folders (Comps / Footage / Precomps / Solids), *Reduce Project*, *Collect Files*.

## 2. Keyframes, timing, graph editor

- **Transform shortcuts**: `A` anchor, `P` position, `S` scale, `R` rotation, `T` opacity, `U` animated properties, `UU` modified properties, `E` effects, `M` masks, `EE` expressions. Shift+letter adds to the reveal.
- `Alt+Shift+P/S/R/T` adds a keyframe. `J/K` previous/next keyframe. `Page Up/Down` frame step; `Shift+Page` 10 frames. `B/N` work area. `Ctrl+D` duplicate, `Ctrl+Shift+D` split layer, `Alt+[ / Alt+]` trim, `[ / ]` move in/out point to playhead. `Ctrl+Alt+F` fit to comp. `Ctrl+Alt+Home` center anchor. `Y` pan-behind (anchor) tool. `;` zoom timeline.
- **Easy Ease** `F9`; ease in `Shift+F9`; ease out `Ctrl+Shift+F9`. **Keyframe velocity** (Ctrl+Shift+K): influence 33 % default; 70–90 % = snappy "pro" ease.
- **Graph editor** (Shift+F3): *Speed graph* (velocity over time — a tall narrow peak = fast snap, long tail = smooth settle) vs *Value graph* (shape of the motion). For a modern UI ease: outgoing influence ~80 %, incoming ~90 % (≈ `expo.out`). **Separate dimensions** (right-click Position) to curve X and Y independently.
- **Spatial interpolation**: bezier vs linear motion paths (Ctrl+click a keyframe to toggle); *Roving* keyframes (time smoothing between keys).
- **Hold keyframes** (Ctrl+Alt+H) for stepped/"stop-motion" animation.
- **Time**: *Time Remapping* (Ctrl+Alt+T) — keyframe time itself for speed ramps; *Time Stretch*; *Frame Blending* (pixel motion) or *Timewarp* effect for smooth slow-mo; *Freeze frame* (right-click → Time → Freeze Frame).
- **Motion blur**: layer switch + comp switch; Comp settings → Advanced: shutter angle 180°, samples 16 (64 for final). *Pixel Motion Blur* or *CC Force Motion Blur* for footage/precomps; RSMB plugin is the classic.
- **Sequence layers** (Animation → Keyframe Assistant → Sequence Layers) with overlap = cross-dissolves/staggers. *Exponential Scale* for zoom that feels linear.

## 3. Masks, mattes, blending

- **Masks**: pen `G`, shapes `Q`. Modes: Add, Subtract, Intersect, Difference; **feather** (F), **expansion**, **opacity**, *mask path* keyframes (animate shape). Variable-width feather with the feather tool.
- **Track mattes** (AE 2023+: pick any layer in the *Track Matte* column): **Alpha** / **Alpha inverted** / **Luma** / **Luma inverted**. Use for text reveals, liquid wipes, image-in-text.
- **Preserve underlying transparency** (T switch) — layer only shows where the layer below has alpha (shine passes over text).
- **Blend modes**: Add/Screen (light), Multiply (shadow/texture), Overlay/Soft light (contrast), Difference (alignment check, graphic looks), Stencil/Silhouette alpha/luma (cut through all layers below), Classic color dodge/burn.
- **Set Matte** effect, **Simple/Matte Choker**, **Refine Soft/Hard Matte**, **Roto Brush 3** (Alt+W; paint subject, propagate, *Freeze* to cache), **Content-Aware Fill** (remove objects in video).

## 4. Shape layers (vector animation)

- Contents: Rectangle, Ellipse, Polystar, Path, Fill, Stroke (dashes, caps, taper), **Gradient fill/stroke**.
- **Path operators**: **Trim Paths** (draw-on lines: Start/End/Offset; *Trim multiple shapes: individually* for staggered strokes), **Repeater** (copies with transform offsets: radial bursts, grids), **Offset Paths**, **Merge Paths** (boolean), **Wiggle Paths** (organic jitter), **Zig Zag** (waves/saw), **Pucker & Bloat**, **Round Corners**, **Twist**, **Wiggle Transform**.
- Classic builds: line burst (ellipse stroke + Trim End 0→100 then Start 0→100, Repeater ×8 rotation 45°), loading spinner (Trim + Offset rotation), liquid blob (Wiggle Paths + Gaussian blur + Levels choke = gooey), morphing icons (paste paths as keyframes on one Path property).
- *Create Shapes from Vector Layer* converts Illustrator art (keep AI layers separated).

## 5. Text

- Source text keyframes, paragraph & character panels, **per-character 3D**.
- **Text animators** (Animate ▸ Position/Scale/Opacity/Rotation/Fill/Tracking/Blur…) + **Range selector** (Start/End/Offset, Units: index or %, Based on: characters / words / lines, *Shape*: square/ramp/triangle/round/smooth, *Ease high/low*, *Randomize order*) + **Wiggly selector** + **Expression selector**.
- Recipes: typewriter (Opacity 0 + Range Start 0→100 with *Shape square* smoothness 0); slide-up per word (Position y 100 + Opacity 0, Based on words, Offset −100→100, ease high 100); tracking-in (Tracking −30→0); blur-in (Blur 30, Opacity 0).
- **Animation presets** (Effects & Presets → Animation Presets → Text) — browse with Bridge.
- Auto-sizing boxes with `sourceRectAtTime()` (see expressions).
- **Essential Graphics** → export **MOGRT** for Premiere (exposed text/color/sliders, responsive design: time protection for in/out).

## 6. 3D

- Enable 3D switch; **camera** (Ctrl+Alt+Shift+C: 35 mm/50 mm presets, depth of field: focus distance, aperture, blur level), **lights** (point, spot, ambient, parallel; layers *Accepts lights/Casts shadows*).
- **Renderers**: Classic 3D, **Advanced 3D** (AE 2023+, supports 3D models GLB/OBJ, environment lights, realistic shadows), Cinema 4D (extrusion of text/shapes).
- Rig the camera to a null (parent) for orbit/dolly; animate the null, not the camera.
- **3D Camera Tracker** (track footage → right-click track points → *Create Text and Camera* / *Create Solid and Camera*), **Mocha AE** (planar tracking for screen replacement, export corner pin), **Track Motion** (point tracker, 1/2/4-point corner pin), **Warp Stabilizer** (Smooth motion 5–15 %, method Subspace Warp; *Detailed analysis*).
- Pseudo-3D parallax from a photo: cut layers in Photoshop (fill holes with Content-Aware Fill), import as comp with layers, enable 3D, spread in Z, animate the camera.

## 7. Essential effects (Effects & Presets panel; double-click to apply)

| Category | Effects and what they're for |
|---|---|
| Blur & sharpen | **Gaussian Blur** (repeat edge pixels!), **Camera Lens Blur** (bokeh, depth maps), **Directional Blur** (whip), **CC Radial Blur** (zoom/spin), **Radial Blur**, Fast Box Blur, Bilateral, **Unsharp Mask** |
| Color correction | **Lumetri Color**, **Curves**, **Levels**, Hue/Saturation (Colorize), Tint, Tritone, **Colorama** (gradient map / cycling), Channel Mixer, Change to Color, Leave Color, Exposure, Vibrance, Black & White, Selective Color, **Color Balance (HLS)** |
| Generate | Gradient Ramp, 4-Color Gradient, Fill, Stroke (on masks), **Audio Spectrum/Waveform**, Grid, Checkerboard, **CC Light Sweep** (shine), **Lens Flare**, Fractal, Write-on, Vegas (light trails along edges), Beam, Ellipse, Cell Pattern |
| Distort | **Turbulent Displace** (organic warp, heat), **Displacement Map**, **Wave Warp**, Bulge, **Mesh Warp**, Liquify, Polar Coordinates, Optics Compensation (fisheye), **Transform** (motion blur on transforms via shutter angle), Offset (scrolling loops), Corner Pin, CC Bend It, CC Page Turn, Ripple, Twirl, Detail-preserving Upscale |
| Noise & grain | **Fractal Noise** (clouds, smoke, textures, luma mattes — animate Evolution, enable Cycle Evolution for loops), Add Grain / Match Grain, Noise, Median, Remove Grain |
| Stylize | **Glow** (threshold, radius, intensity; stack 2–3 for bloom), **Motion Tile** (mirror edges for shakes/zoom outs), Find Edges, Mosaic, Posterize, Scatter, Brush Strokes, Cartoon, Roughen Edges, Threshold, CC Glass, Emboss |
| Time | **Echo** (trails), **Posterize Time** (choppy 12 fps look), **Time Displacement**, Pixel Motion Blur, Timewarp, CC Wide Time, Time Difference |
| Transition | **Linear Wipe**, **Radial Wipe**, **Gradient Wipe** (luma image transitions), Block Dissolve, Card Wipe, CC Glass Wipe, Iris Wipe, Venetian Blinds, CC Image Wipe, CC Twister |
| Keying | **Keylight (1.2)** (screen color → screen gain/balance → Screen Matte view: clip black/white, shrink/grow → despill), Key Cleaner, Advanced Spill Suppressor, Linear color key |
| Simulation | **CC Particle World**, Particle Playground, Shatter, **CC Ball Action**, CC Rainfall/Snowfall, CC Star Burst, CC Pixel Polly, Card Dance, Foam |
| Perspective | **Drop Shadow**, Bevel Alpha, CC Cylinder/Sphere, 3D Glasses (anaglyph), Radial Shadow |
| Channel | Set Matte, Shift Channels (RGB split prep), Invert, Minimax (choke/grow), Calculations |

### Recipes
- **RGB split / chromatic aberration**: duplicate layer ×3 → *Shift Channels* (keep R / G / B only) → blend Add/Screen → offset R −6 px, B +6 px (wiggle on beats). Or Video Copilot free *VC Color Vibrance*/Saber, or CC Split.
- **Glitch**: Displacement Map with a blocky Fractal Noise (Noise type: Block, contrast 400) precomp + RGB split + *Posterize Time* 12 + Venetian Blinds/Offset slices, toggled with hold keyframes.
- **Shake**: Null with `wiggle(15, 30)` on position, parent the footage, *Motion Tile* (output width/height 120 %, *Mirror edges*) to avoid borders; or *Transform* effect with shutter angle for blur.
- **Whip pan**: 6-frame position move with 180° motion blur + *Directional Blur* (angle 90°, length 80) keyframed up then down; cut in the middle of the blur.
- **Zoom transition**: adjustment layer → Transform scale 100→400 % (clip A end) / 400→100 (clip B start), CC Radial Blur (Fading Zoom) amount 0→60→0, Motion Tile mirror edges.
- **Light leak**: Fractal Noise (colorized via Colorama/Tritone orange-magenta) + Gaussian blur 200 + blend Screen/Add, animate evolution & offset.
- **Neon glow text**: Text → Glow (radius 15) + Glow (radius 60) + Glow (radius 200, threshold 40 %) on top, color via Fill; or Deep Glow plugin.
- **Gooey/liquid**: shapes → Gaussian blur 30 → *Simple Choker* or Levels (input black 120, white 140) on adjustment.
- **Film look**: Lumetri (creative LUT), Add Grain (preset Kodak 5218, intensity 0.5), vignette, Halation (Glow on highlights tinted red), Gate weave (wiggle(1,2) on position), 2.39:1 mask.
- **Particle burst**: CC Particle World (Birth rate 5 → 0 after 3 frames, velocity 1.5, gravity 0.2, particle type Faded Sphere) or Trapcode Particular.
- **Shine sweep on logo**: CC Light Sweep (direction 30°, width 60, intensity 80) center keyframed across.
- **Counter**: Text source with slider expression (see expressions).
- **Write-on signature**: Mask path on the stroke → Stroke effect (*Paint style: On original*/Reveal original) End 0→100, or Shape Trim Paths.

## 8. Popular plugins & scripts (know what they do)

Red Giant / Maxon: **Trapcode Particular** (particles), **Form**, **Shine** (light rays), **Mir**, **Universe** (transitions, glitch, text), **Magic Bullet Looks** (grading). Video Copilot: **Element 3D**, **Optical Flares**, **Saber** (free — energy, neon, outlines). **Deep Glow** (physically-based glow). **Boris FX Sapphire** & **Mocha Pro**. **RSMB** (motion blur), **Twixtor** (slow motion). Scripts/extensions: **Motion 4** / **Motion Bro** (presets manager), **Flow** (graph-curve editor), **Ease and Wizz**, **Duik Angela** (character rigging, IK), **Joysticks 'n Sliders** (face rigs), **Overlord** (Illustrator ⇄ AE), **Animation Composer**, **Newton** (2D physics), **Plexus** (network lines), **Lockdown** (warp tracking), **BG Renderer MAX**, **Bodymovin/LottieFiles** (Lottie export).

## 9. Character & puppet animation

**Puppet Position Pin** tool (Ctrl+P): pins → animate; *Starch* (stiff areas), *Bend* & *Advanced* pins; mesh expansion/triangles. Rig limbs as separate layers parented at joints; IK with Duik. Secondary motion via inertial bounce or `valueAtTime` delays.

## 10. Rendering & delivery

- **Render Queue** (Ctrl+M): Output Module H.264 (AE 2023+ native), ProRes 422 HQ / 4444 (with alpha), PNG sequence (alpha), Animated GIF via AME. *Render Settings*: Best, full res, motion blur on.
- **Adobe Media Encoder** (Ctrl+Alt+M): presets for YouTube/Instagram, watch folders, multiple outputs.
- **Multi-Frame Rendering** (Preferences → Memory & Performance), **Cache** (disk cache on SSD), preview at Half/Quarter res, *Fast previews* off for accuracy; Space or numpad `0` plays a cached preview.
- **Lottie**: Bodymovin export (shape layers, simple masks, trim paths, text as glyphs or fonts; avoid effects, blend modes, expressions with time/random unless supported).
- **Templates**: Essential Graphics → MOGRT; AE templates (Envato/Motion Array) — swap placeholders in "Edit" comps, change colors via a Control layer, render from the "Render" comp.

## 11. Performance tips
Precompose heavy effects and pre-render (Composition → Pre-render) with proxies; turn off effects with `fx` switch while animating; lower resolution; use adjustment layers instead of repeating the same effect; purge memory (Edit → Purge → All Memory & Disk Cache) when previews break.
