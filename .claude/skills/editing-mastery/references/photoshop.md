# Adobe Photoshop — complete working reference

## 1. Document setup
- New (Ctrl/Cmd+N): screen work in **RGB, 8-bit, sRGB**, 72 ppi (ppi is irrelevant on screen — pixels matter); print in CMYK/Adobe RGB at 300 ppi. Use **16-bit** for heavy grading (no banding).
- Common sizes: 1080×1920 (Story/Reel/TikTok cover), 1080×1350 (IG portrait feed), 1080×1080, 1280×720 / 1920×1080 (YouTube thumbnail ≥ 1280×720), 2560×1440 (YT banner; safe 1546×423).
- **Artboards** for multi-size campaigns; *Export → Artboards to files*.
- Non-destructive by default: **Smart Objects**, **adjustment layers**, **masks**, **smart filters**. Destructive edits only on duplicates.

## 2. Shortcuts that matter
`V` move, `M` marquee, `L` lasso, `W` object/quick selection/magic wand, `C` crop, `I` eyedropper, `J` healing family, `B` brush, `S` clone, `E` eraser, `G` gradient/paint bucket, `O` dodge/burn/sponge, `P` pen, `T` type, `U` shapes, `H` hand, `Z` zoom, `X` swap colors, `D` default colors, `[ ]` brush size, `Shift+[ ]` hardness, `1–0` opacity of tool/layer.
Ctrl+J duplicate layer/selection, Ctrl+G group, Ctrl+E merge down, **Ctrl+Alt+Shift+E stamp visible**, Ctrl+T free transform (Ctrl-drag corner = distort, right-click = warp/perspective), Ctrl+Alt+G clipping mask, Ctrl+Shift+I invert selection, Ctrl+D deselect, Ctrl+I invert pixels/mask, Shift+F5 fill (Content-Aware), Ctrl+Shift+Alt+S save for web (legacy), Ctrl+Alt+Z / Ctrl+Z step back, Alt-click mask = view mask, Shift-click mask = disable, `\` mask overlay.

## 3. Layers & masks
- **Layer mask** (paint black = hide, white = show, gray = partial; soft brush 0 % hardness, flow 10–20 % for blends). **Vector mask** (pen path). **Clipping mask** (layer shows only inside the one below — adjustment affecting only one layer, image inside text).
- **Fill & opacity**: *Fill* ignores layer styles (glass text: Fill 0 %, style on).
- **Blend If** (Layer Style → Blending Options): hide dark/light pixels of this/underlying layer; Alt-split the slider for smooth transitions (blend skies, add texture only in mids).
- **Layer comps** to store variants; **linked smart objects** for reusable assets.

## 4. Blend modes (groups and math, a,b ∈ [0,1]; a = base, b = blend layer)
- **Darken group** (white disappears): Darken `min(a,b)`, **Multiply** `a·b`, Color Burn `1-(1-a)/b`, Linear Burn `a+b-1`, Darker Color.
- **Lighten group** (black disappears): Lighten `max(a,b)`, **Screen** `1-(1-a)(1-b)`, Color Dodge `a/(1-b)`, **Linear Dodge (Add)** `a+b`, Lighter Color.
- **Contrast group** (50 % gray disappears): **Overlay** (a<.5 ? 2ab : 1-2(1-a)(1-b)), **Soft Light**, Hard Light (Overlay with a/b swapped), Vivid Light, Linear Light, Pin Light, Hard Mix.
- **Inversion**: Difference `|a-b|`, Exclusion, Subtract, Divide.
- **Component**: Hue, Saturation, **Color** (colorize keeping luminosity), **Luminosity** (sharpen/grade without color shift).
- Uses: Screen for light leaks/fire/smoke/lens flares on black; Multiply for shadows/paper textures; Overlay/Soft light for dodge & burn and texture; Color for colorizing; Luminosity for sharpening layers. Same modes exist in CSS `mix-blend-mode` and canvas `globalCompositeOperation`.

## 5. Selections & cut-outs
- **Select Subject** (Select menu / contextual task bar; *Cloud* mode = better detail), **Object Selection** tool (box or hover-to-select), **Quick Selection**, **Magic Wand** (tolerance, contiguous), **Color Range** (skin tones, highlights/shadows/midtones), **Focus Area**, **Select Sky**, **Remove Background** (quick action → mask).
- **Pen tool** for product edges (paths → Ctrl+Enter selection, feather 0.5 px).
- **Select and Mask** (Ctrl+Alt+R): *Refine Hair*, Refine Edge brush over hair, Smart Radius, Shift Edge −10 to −20 % to kill halos, Decontaminate Colors, output to new layer with mask.
- Hair on busy backgrounds: Channels — duplicate the most contrasted channel, Levels/Curves to push to black/white, paint the rest, Ctrl-click channel to load.
- **Sky Replacement** (Edit menu): shift edge, fade edge, lighting/color harmonization.

## 6. Adjustment layers (non-destructive color)
**Curves** (S-curve contrast; per channel: R up in highlights + B down = warm; lift black point for matte/film fade), **Levels**, **Hue/Saturation** (target a color range with the hand tool; *Colorize*), **Color Balance** (shadows/midtones/highlights), **Selective Color** (refine skin: Reds → Cyan −, Yellow −), **Vibrance**, **Black & White** (channel-based conversion), **Photo Filter**, **Channel Mixer** (monochrome/IR looks), **Gradient Map** (duotone; at 10–20 % opacity in Soft Light for grading), **Color Lookup** (LUTs: .cube/.3dl/.look; also *Export Color Lookup Tables* to make a LUT for CapCut/Premiere/Resolve), Exposure, Posterize, Threshold, Invert, Solid Color/Gradient/Pattern fill layers.

**Export a LUT for video**: build a stack of adjustment layers on a frame grab → File → Export → **Color Lookup Tables** → .cube (Grid points 33/64) → import in CapCut (Adjust → LUT), Premiere (Lumetri Creative), Resolve, AE (Lumetri / Apply Color LUT).

## 7. Retouching
- **Spot Healing** (Content-Aware, `J`), **Healing Brush** (Alt-click source), **Patch** tool, **Clone Stamp** (Sample: Current & Below on an empty layer), **Remove tool** (AI, paint over object), **Content-Aware Fill** (workspace with sampling area), **Generative Fill** (select → prompt or empty prompt to remove), **Generative Expand** (crop beyond canvas), **Generate Image/Background** (Firefly; results have content credentials; usage of generative credits).
- **Frequency separation** (skin, keep texture): duplicate layer twice → lower = *Low* → Gaussian Blur radius until pores vanish (4–8 px @ 4k) → upper = *High* → Image → Apply Image: Layer Low, Blending **Subtract**, Scale 2, Offset 128 (8-bit; 16-bit: Add, Invert, Scale 2, Offset 0) → blend mode **Linear Light** → retouch tone/color on Low (mixer brush/lasso + blur), texture on High (healing/clone).
- **Dodge & burn**: new layer → fill 50 % gray → mode Overlay/Soft Light → soft white/black brush 3–8 % opacity; or two Curves layers (bright & dark) with black masks and paint white.
- **Liquify** (Ctrl+Shift+X): Face-Aware Liquify sliders; Forward Warp with large brush, low pressure; freeze mask.
- **Neural Filters**: Skin Smoothing, Smart Portrait, Colorize, Depth Blur, Super Zoom, JPEG artifact removal, Harmonization, Style transfer (availability varies).
- **Sharpening**: last step on a stamped layer: *Filter → Other → High Pass* (radius 1–3 px) in Overlay/Soft Light, or Smart Sharpen (Remove Lens blur, reduce noise).
- **Camera Raw Filter** (Ctrl+Shift+A): full Lightroom-style basic panel, HSL, color grading wheels, masks (subject/sky/background AI), **Denoise**, lens profiles, presets.

## 8. Filters
Blur Gallery (**Field, Iris, Tilt-Shift, Path, Spin** blur), Gaussian/Motion/Radial/Surface/Lens blur, **Add Noise** (Gaussian, monochromatic — film grain on a gray Overlay layer), **Displace** (wrap textures/flags onto shapes with a grayscale PSD map), Distort (Wave, Ripple, Polar coordinates, Twirl, Pinch, Spherize, Shear), **Lens Correction**, Render (Clouds, Difference clouds, Lens flare, Lighting effects, Fibers, Flame, Tree, Picture frame), Pixelate (Mosaic, Color halftone, Crystallize), Stylize (Find edges, Oil paint, Wind, Emboss, Extrude), **Filter Gallery** (artistic), **Vanishing Point** (perspective clone), **Adaptive Wide Angle**. Apply to a Smart Object = editable **smart filters** with their own mask and blend mode.

## 9. Layer styles (double-click the layer)
Bevel & Emboss (Inner bevel, Smooth/Chisel, contour + texture), Stroke (outside/inside, gradient), Inner Shadow, Inner Glow, Satin, Color/Gradient/Pattern Overlay, Outer Glow, Drop Shadow (multiple instances with `+`). *Global light*. Copy/paste styles via right-click; save in Styles panel; *Create Layers* to rasterize style effects.

### Text effect recipes
- **Gold**: Gradient overlay (#8A6E2F → #F5E08A → #B8862E → #F9EBB2 → #7A5A1E, angle 90, reflected), Bevel (Inner, Smooth, depth 150, size 8, gloss contour Ring), Inner glow (Screen, #FFF6C8), Drop shadow; add a sparkle brush on top.
- **Neon**: Text white, Outer Glow (Screen, color, size 20), second Outer Glow via duplicate layer size 80, inner glow color, background dark brick + soft light; flicker in Timeline.
- **3D extrude** (3D menu was removed in 2023-24): duplicate shape → nudge 1 px down/right with Ctrl+Alt+T repeated (Ctrl+Alt+Shift+T) 20×, merge back layers, darken, or build it in Illustrator/Blender/Adobe Dimension/Substance.
- **Chrome/Y2K**: Gradient map grays + Bevel with Ring contour + Satin, Curves with a wavy curve.
- **Text behind object**: Select Subject → Ctrl+J subject → move text between background and subject copy.
- **Glitch**: duplicate → Layer style → Advanced Blending: uncheck G and B channels on one copy, nudge 10 px; second copy uncheck R; rectangular marquee slices moved left/right; add scanlines pattern overlay.
- **Double exposure**: portrait (Select Subject, white bg) + landscape clipped or in Screen mode, mask with Levels-boosted portrait luminance, Gradient Map unify.
- **Dispersion**: Liquify a copy stretched → masks with a square/particle brush (black on subject mask, white on stretched mask).
- **Duotone**: Gradient Map (dark color → light color) over B&W.
- **Mockups**: Smart object placeholder + *Displace* map + Multiply shadow layer + highlights in Screen; Perspective warp (Edit → Perspective Warp) for packaging.

## 10. Thumbnail formula (YouTube/social covers)
Face with clear emotion (cut out, rim light stroke 8–15 px white/yellow + outer glow), ≤ 4 words in heavy sans (Impact/Anton/Montserrat Black/Bebas), high-contrast complementary colors, saturated background with depth (blur + vignette), arrows/circles, sharpen + Camera Raw clarity/texture, check readability at 160 px wide. Export 1280×720 JPG < 2 MB.

## 11. Animation in Photoshop
- **Timeline** (Window → Timeline): *Frame Animation* (GIF: each frame = layer visibility; Tween to auto-generate in-betweens; frame delay 0.04 s ≈ 25 fps) or *Video Timeline* (keyframe position/opacity/style per layer, video layers).
- Export GIF: File → Export → Save for Web (Legacy) → GIF 128 colors, Diffusion dither, Forever loop. Export video: File → Export → Render Video (H.264).
- Prep for AE: name layers, keep elements separated, fill behind cut-outs with Content-Aware Fill, save PSD → AE import *Composition – Retain Layer Sizes*.

## 12. Automation
- **Actions** (Alt+F9): record steps → *File → Automate → Batch* on a folder; *Image Processor* (resize/convert batch); **Droplets**; conditional actions; *Variables* + Data Sets (Image → Variables) for templated graphics from CSV (e.g. 100 personalised cards).
- **Scripting**: ExtendScript `.jsx` (File → Scripts → Browse) or **UXP** scripts `.psjs` / plugins (modern API, `require('photoshop')`).

```js
// ExtendScript: export every top-level layer as PNG (hiding others)
var doc = app.activeDocument, out = Folder.selectDialog("Export folder");
var vis = []; for (var i = 0; i < doc.layers.length; i++) { vis[i] = doc.layers[i].visible; doc.layers[i].visible = false; }
for (var i = 0; i < doc.layers.length; i++) {
  doc.layers[i].visible = true;
  var o = new ExportOptionsSaveForWeb(); o.format = SaveDocumentType.PNG; o.PNG8 = false;
  doc.exportDocument(new File(out + "/" + doc.layers[i].name + ".png"), ExportType.SAVEFORWEB, o);
  doc.layers[i].visible = false;
}
for (var i = 0; i < doc.layers.length; i++) doc.layers[i].visible = vis[i];
```

```js
// UXP (.psjs): resize active document to 1080 wide
const { app, core } = require("photoshop");
await core.executeAsModal(async () => {
  const d = app.activeDocument; const h = Math.round(d.height * 1080 / d.width);
  await d.resizeImage(1080, h);
}, { commandName: "Resize to 1080" });
```

## 13. Export
**Export As** (Ctrl+Alt+Shift+W): PNG (transparency), JPG quality 80–90 for web, WebP, SVG not for raster; *Convert to sRGB* checked; *Quick Export as PNG*. Save PSD (or PSB > 2 GB / 30 000 px). For print: PDF/X, CMYK conversion at the end with soft-proof (View → Proof Setup).

## 14. Web/code equivalents (to rebuild PS looks in this repo)
- Blend modes → CSS `mix-blend-mode` / canvas `globalCompositeOperation`.
- Adjustments → CSS `filter` (brightness, contrast, saturate, hue-rotate, grayscale, sepia, blur, drop-shadow) or SVG `feColorMatrix` / `feComponentTransfer` (curves via `tableValues`), duotone via `feComponentTransfer`.
- Masks → CSS `mask-image` (gradients/PNG), `clip-path` (shapes), SVG `<mask>`.
- Layer styles → `box-shadow`/`text-shadow` (glows, multiple stacked), `-webkit-text-stroke`, `background-clip: text` (gradient/gold/image text).
- Noise/grain → SVG `feTurbulence` (type fractalNoise, baseFrequency .8) in Overlay.
