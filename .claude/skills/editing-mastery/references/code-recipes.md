# Building CapCut / AE / Photoshop looks in code (this repo)

Pipeline: HTML/CSS/SVG scene → one paused GSAP timeline → `window.seek(t)` → `scripts/render.mjs` screenshots every frame (Playwright) → ffmpeg H.264. Any page that sets `window.seek` (returning **nothing** — Playwright serializes return values and hangs on a timeline object), `window.DURATION` and `window.READY` can be rendered:

```bash
node scripts/render.mjs --src src/fx/showreel.html --out out/fx-showreel.mp4   # full video
node scripts/render.mjs --src src/fx/showreel.html --at 2.6,9.2,14.6           # control stills → frames/stills
```

Determinism rules: no `Math.random()` (use `FX.rng(seed)` / `FX.noise1(seed)`), no CSS animations/transitions, no `Date.now()`; time-based state goes through tweens or `FX.drive`. Do a dry-run pass `for (t=0..DUR) tl.seek(t)` after building (see `src/fx/showreel.js`).

## `src/fx/fx.js` API (`window.FX`, needs GSAP)

Live demo of everything: `src/fx/showreel.html` → `out/fx-showreel.mp4`.

| Call | CapCut equivalent | AE equivalent |
|---|---|---|
| `FX.shake(tl, cam, t, {dur, amp, rot, freq, decay, seed, zoom})` | Effects › Shake / Vibrate | `wiggle()` with decay + Motion Tile |
| `FX.punch(tl, el, t, {scale, dur})` | Scale keyframe punch on the beat | Scale keys + elastic/inertial bounce |
| `FX.flash(tl, overlay, t, {dur, color, peak, blend})` | Flash / White flash | White solid opacity 0→100→0 |
| `FX.blurPulse(tl, el, t, {dur, max})` | Effects › Blur | Gaussian Blur keyframes |
| `FX.dirBlur(el, 'x'|'y')` → `set(amount)` | Motion blur | Directional Blur |
| `FX.rgbSplit(tl, el, t, {dur, amount, freq, seed})` | RGB split / Chromatic | Shift Channels ×3 + Add |
| `FX.glitch(tl, el, t, {dur, amount, rgb, seed, steps})` | Glitch / Digital noise | Displacement Map (block Fractal Noise) + RGB split + Posterize Time |
| `FX.tr.whip(tl, A, B, cut, {dur, dir, cam})` | Transitions › Swipe / Whip | Position + Directional Blur |
| `FX.tr.zoom(tl, A, B, cut, {dur, s, cam})` | Pull in / Zoom in | Transform scale + CC Radial Blur |
| `FX.tr.spin(tl, A, B, cut, {dur, deg, cam})` | Rotate / Spin | Rotation + blur |
| `FX.tr.glitch(tl, A, B, cut, {dur, cam})` | Glitch transition | Hold-key flicker + displacement |
| `FX.tr.flash(tl, A, B, cut, {dur, ov})` | Flash / Flash white | Cut under a white solid |
| `FX.tr.circle(tl, A, B, cut, {dur, x, y})` | Mask › Circle / Circle transition | Iris Wipe / mask expansion |
| `FX.tr.push(tl, A, B, cut, {dur, dir, cam})` | Slide / Push up | Position + motion blur |
| `FX.tr.dissolve(tl, A, B, cut, {dur})` | Mix / Dissolve | Cross dissolve (opacity) |
| `FX.grain(tl, parent, from, to, {opacity, fps, freq, blend})` | Adjust › Grain | Add Grain / Noise |
| `FX.lightLeak(tl, parent, t, {dur, peak, hue})` | Light › Light leak | Fractal Noise colorized + Screen |
| `FX.letterbox(tl, parent, t, {dur, bar, out})` | Cinema / 2.35 bars | Black solids / mask |
| `FX.vignette(parent, strength)` | Adjust › Vignette | Lumetri vignette / ellipse mask |
| `FX.vhs(tl, el, parent, from, to, {lines, rgb, seed})` | Retro › VHS | Venetian Blinds + Shift Channels + wiggle |
| `FX.text.typewriter(tl, el, t, {cps, cursor})` | Text › Typewriter | Range selector, Opacity, square shape |
| `FX.text.popUp(tl, el, t, {stagger, dur, by})` | Text › Pop up | Scale animator + overshoot |
| `FX.text.rise(tl, el, t, {stagger, dur})` | Text › Rise / Slide up | Position animator per word + track matte |
| `FX.text.wave(tl, chars, t, dur, {amp, speed, phase})` | Loop › Wave | Expression selector `Math.sin(time+textIndex)` |
| `FX.text.karaoke(tl, el, t, {wps, color, scale})` | Auto-caption word highlight | Per-word fill animator / markers |
| `FX.text.count(tl, el, t, dur, from, to, {fmt})` | — | Slider → Source Text |
| `FX.speedRamp(tl, childTl, t, dur, speeds, onUpdate)` | Speed › Curve (velocity edit) | Time Remapping |
| `FX.kenBurns(tl, el, t, dur, {from, to, x, y})` | Combo › Zoom / keyframe push-in | Scale/position keys |
| `FX.drive(tl, t, dur, fn(progress, localTime))` | — | Any expression of `time` |
| `FX.prep(clips)` | — | — (hides clips so `autoAlpha` reverts correctly when seeking) |

Conventions: put clips in a `#cam` wrapper (camera effects target `cam`, transitions target clips), overlays (flash, grain, leak, bars) on the stage *outside* `#cam` so the shake does not move them. `FX.setFilter(el, key, value)` composes several CSS/SVG filters on one element.

## CSS / SVG equivalents cheat-sheet

| Tool feature | Web equivalent |
|---|---|
| Blend modes (PS/AE/CapCut) | `mix-blend-mode: multiply | screen | overlay | soft-light | hard-light | color-dodge | color-burn | difference | exclusion | hue | saturation | color | luminosity | plus-lighter` |
| Adjustments | `filter: brightness() contrast() saturate() hue-rotate() grayscale() sepia() invert() blur() drop-shadow()` |
| Curves / duotone / gradient map | SVG `feComponentTransfer` (`type="table" tableValues="…"` per channel), `feColorMatrix` |
| Channel mixer / color matrix LUT-ish | `feColorMatrix type="matrix"` (5×4) |
| Turbulent displace / heat haze | `feTurbulence` → `feDisplacementMap` (animate `baseFrequency` or `seed`) |
| Masks / track mattes | `mask-image` (alpha/luma via `mask-mode: luminance`), `clip-path`, SVG `<mask>` |
| Layer styles: glow, stroke, shadow | stacked `text-shadow`/`box-shadow`, `-webkit-text-stroke` + `paint-order: stroke fill`, `filter: drop-shadow()` |
| Gradient/gold/image text | `background: …; background-clip: text; color: transparent` |
| Trim paths / write-on | SVG `stroke-dasharray` = length, tween `stroke-dashoffset` length → 0 (`path.getTotalLength()`) |
| Repeater | JS loop cloning with incremental transform |
| 3D layers / camera | CSS `perspective` on parent + `transform-style: preserve-3d`, `rotateX/Y`, `translateZ`; or three.js |
| Motion blur | SVG `feGaussianBlur stdDeviation="x 0"` proportional to velocity (`FX.dirBlur`), or render at 4× fps and blend frames with ffmpeg `tmix` |
| Particles | canvas 2D with seeded RNG, state computed from `t` (closed-form) — never integrate frame-to-frame |
| Lottie | `lottie-web` with `goToAndStop(t*fps, true)` inside `seek` |
| Easing presets | AE Easy Ease ≈ `power1.inOut`; snappy 80 % influence ≈ `expo.out`; CapCut "ease in/out" graphs ≈ `power2`; bounce/overshoot ≈ `back.out(1.7)` / `elastic.out(1,.5)`; CSS `cubic-bezier()` ≈ GSAP `CustomEase` |

## ffmpeg recipes (post-production on any MP4)

```bash
# Built-in transitions between two clips (offset = when the transition starts in clip 1)
ffmpeg -i a.mp4 -i b.mp4 -filter_complex "xfade=transition=slideleft:duration=0.5:offset=4.5,format=yuv420p" out.mp4
#   transitions: fade fadeblack fadewhite dissolve wipeleft/right/up/down slideleft/right/up/down smoothleft/…
#   circleopen circleclose circlecrop rectcrop radial pixelize hblur zoomin distance diagtl/tr/bl/br
#   hlslice hrslice vuslice vdslice squeezeh squeezev fadegrays horzopen/close vertopen/close …
#   (audio: acrossfade=d=0.5)

# Apply a LUT (.cube exported from Photoshop/Resolve)
ffmpeg -i in.mp4 -vf "lut3d=look.cube" -c:a copy out.mp4

# Quick grades
ffmpeg -i in.mp4 -vf "eq=contrast=1.12:saturation=0.9:gamma=0.97,colorbalance=rs=.05:bs=-.06:rh=.04:bh=-.05" out.mp4
ffmpeg -i in.mp4 -vf "curves=preset=vintage" out.mp4          # presets: vintage, cross_process, darker, lighter, increase_contrast, strong_contrast, negative…

# Film grain + vignette
ffmpeg -i in.mp4 -vf "noise=alls=12:allf=t+u,vignette=PI/5" out.mp4

# RGB split / chromatic aberration
ffmpeg -i in.mp4 -vf "rgbashift=rh=-6:bh=6" out.mp4

# Speed: 2x faster (video + audio), smooth slow motion (optical-flow-like interpolation)
ffmpeg -i in.mp4 -filter_complex "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2.0[a]" -map "[v]" -map "[a]" fast.mp4
ffmpeg -i in.mp4 -vf "setpts=2.5*PTS,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:vsbmc=1" slowmo.mp4

# Ken Burns on a photo (5 s, 30 fps, slow push-in)
ffmpeg -loop 1 -i photo.jpg -vf "scale=2160:-2,zoompan=z='min(zoom+0.0008,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1080x1920:fps=30" -t 5 -pix_fmt yuv420p kb.mp4

# Green screen key over a background
ffmpeg -i bg.mp4 -i green.mp4 -filter_complex "[1:v]chromakey=0x00FF00:0.12:0.08[k];[0:v][k]overlay=shortest=1" out.mp4

# Blur-fill 16:9 → 9:16 (CapCut canvas blur)
ffmpeg -i in.mp4 -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30[bg];[0:v]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2" out.mp4

# Burn subtitles (.srt or styled .ass)
ffmpeg -i in.mp4 -vf "subtitles=subs.srt:force_style='FontName=Montserrat,FontSize=16,Bold=1,Outline=3,Alignment=2,MarginV=120'" out.mp4

# Stabilize (two passes with vidstab, if compiled in) or deshake
ffmpeg -i in.mp4 -vf vidstabdetect=result=t.trf -f null - && ffmpeg -i in.mp4 -vf vidstabtransform=input=t.trf:smoothing=20,unsharp out.mp4

# Mix music under voice with ducking, then normalize to -14 LUFS
ffmpeg -i video.mp4 -i music.mp3 -filter_complex "[1:a]volume=0.8[m];[m][0:a]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=400[md];[0:a][md]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=11[a]" -map 0:v -map "[a]" -c:v copy out.mp4

# Delivery (social)
ffmpeg -i master.mov -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -movflags +faststart -c:a aac -b:a 192k final.mp4
```

## Beat-syncing code animations
1. Get beat times: tap them in CapCut/Audacity and copy, or detect with Python `librosa.beat.beat_track` / `aubio beat` (install on demand).
2. Store as an array `BEATS = [0.52, 1.04, …]` and place every cut/punch/flash on `BEATS[i]` (transition `cut` = beat).
3. Add audio at encode time: `ffmpeg -i video.mp4 -i song.mp3 -c:v copy -c:a aac -shortest out.mp4`.
