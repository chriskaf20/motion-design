# After Effects expressions & scripting — copy-paste library

Alt/Option-click a property's stopwatch to add an expression. JavaScript engine (Project Settings → Expressions → JavaScript; default since AE 16.0). `value` = the property's keyframed value; `time` in seconds; `thisComp.frameDuration` = 1/fps.

## Motion basics

```js
// Random jitter: wiggle(frequency per second, amplitude in px/deg/%)
wiggle(3, 25)

// Wiggle only X (position)
w = wiggle(4, 40); [w[0], value[1]]

// Smooth wiggle that loops every N seconds
freq = 1; amp = 60; loopTime = 4;
t = time % loopTime;
w1 = wiggle(freq, amp, 1, .5, t);
w2 = wiggle(freq, amp, 1, .5, t - loopTime);
linear(t, 0, loopTime, w1, w2)

// Shake that decays (impact hit starting at layer in-point)
t = time - inPoint; amp = 40 * Math.exp(-6 * t);
wiggle(18, amp)

// Constant rotation (degrees per second)
time * 90

// Loops after the last keyframe
loopOut("cycle")      // also "pingpong", "offset" (accumulate), "continue" (keep velocity)
loopIn("cycle")       // before the first keyframe
loopOut("cycle", 2)   // loop only the last 2 keyframes

// Sine oscillation (bob)
value + [0, Math.sin(time * 2 * Math.PI * 0.5) * 20]
```

## Inertial bounce / overshoot (classic)

```js
amp = .06; freq = 3; decay = 7;
n = 0;
if (numKeys > 0) { n = nearestKey(time).index; if (key(n).time > time) n--; }
t = (n == 0) ? 0 : time - key(n).time;
if (n > 0 && t < 1) {
  v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t);
} else value;
```

## Elastic pop-in (no keyframes needed)

```js
t = time - inPoint; freq = 2.5; decay = 6;
s = (t < 0) ? 0 : 100 * (1 - Math.cos(freq * t * 2 * Math.PI) * Math.exp(-decay * t));
[s, s]
```

## Squash & stretch on a bouncing layer (Scale)

```js
spd = length(position.velocity); k = clamp(spd / 3000, 0, .25);
[value[0] * (1 + k), value[1] * (1 - k)]
```

## Mapping & interpolation

```js
linear(t, tMin, tMax, v1, v2)   // map with clamping (also ease, easeIn, easeOut)
// Drive opacity from a slider: 0–100 slider → 20–100 % opacity
s = effect("Slider Control")("Slider"); linear(s, 0, 100, 20, 100)
clamp(value, 0, 100)
// Fade in/out 0.5 s at layer edges (Opacity)
fade = .5; Math.min(linear(time, inPoint, inPoint + fade, 0, 100), linear(time, outPoint - fade, outPoint, 100, 0))
```

## Delays, offsets, follow-the-leader

```js
// Follow layer above with delay per layer index (Position)
d = .08 * (index - 1);
thisComp.layer(1).transform.position.valueAtTime(time - d)

// Stagger copies of the same animation (duplicate layer; keyframes on first)
leader = thisComp.layer("Leader"); leader.transform.position.valueAtTime(time - (index - leader.index) * 0.1)

// Offset rotation per duplicate (radial copies)
(index - 1) * 360 / 12
```

## Text

```js
// Counter (Source Text) driven by a slider
n = effect("Slider Control")("Slider"); Math.round(n).toLocaleString()  // "1,234" (JS engine)
// With decimals and prefix
"$" + effect("Slider Control")("Slider").value.toFixed(2)

// Typewriter with blinking cursor (Source Text); speed = chars/sec
spd = 18; s = value; n = Math.floor((time - inPoint) * spd);
cur = (Math.floor(time * 2) % 2) ? "|" : " ";
s.substr(0, n) + (n < s.length ? cur : "")

// Time display mm:ss
t = Math.floor(time); m = Math.floor(t / 60); s = t % 60; m + ":" + (s < 10 ? "0" : "") + s

// Change text style via expression (AE 17+)
style.setFontSize(80).setFillColor([1, .8, .2])
```

### Expression selector (Text animator → Add → Selector → Expression)
```js
// Wave per character (Amount drives e.g. Position y in the animator)
Math.sin(time * 6 + textIndex * .5) * 100
// Random per-character flicker (0/100)
seedRandom(textIndex, true); random() > .5 ? 100 : 0
```

## Auto-resizing box behind text (`sourceRectAtTime`)

On a shape layer's Rectangle **Size**:
```js
r = thisComp.layer("Title").sourceRectAtTime(time, false); pad = [40, 20];
[r.width + pad[0] * 2, r.height + pad[1] * 2]
```
On the Rectangle **Position**:
```js
L = thisComp.layer("Title"); r = L.sourceRectAtTime(time, false);
fromComp(L.toComp([r.left + r.width / 2, r.top + r.height / 2]))
```

## Space & geometry

```js
// Keep stroke width constant while scaling (Stroke Width)
value / length(toComp([0, 0]), toComp([0.7071, 0.7071])) || 0.001

// Orient a 2D layer toward another (Rotation)
p = thisComp.layer("Target").position - position; radiansToDegrees(Math.atan2(p[1], p[0]))

// 3D layer always faces the camera: Orientation
lookAt(position, thisComp.activeCamera.position)

// Distance-based scale (closer to "Mouse" null = bigger)
d = length(position, thisComp.layer("Mouse").position);
s = linear(d, 0, 400, 150, 100); [s, s]

// Circle path (Position)
r = 300; spd = 1; c = [thisComp.width / 2, thisComp.height / 2];
c + [Math.cos(time * spd * 2 * Math.PI), Math.sin(time * spd * 2 * Math.PI)] * r
```

## Randomness

```js
seedRandom(index, true);        // timeless = same value every frame
random(50, 150)                 // number, or random([0,0],[1920,1080]) for arrays
gaussRandom(0, 1)
noise(time * 2) * 100           // Perlin noise -1..1
// Choppy random every N frames (posterize)
posterizeTime(12); wiggle(4, 30)
```

## Markers & audio

```js
// Trigger an animation at each layer marker (e.g. Scale pop on beats)
n = 0; if (marker.numKeys > 0) { n = marker.nearestKey(time).index; if (marker.key(n).time > time) n--; }
t = (n == 0) ? 99 : time - marker.key(n).time;
s = 100 + 20 * Math.exp(-8 * t) * Math.cos(t * 30); [s, s]

// Audio-reactive scale: Animation → Keyframe Assistant → Convert Audio to Keyframes, then
a = thisComp.layer("Audio Amplitude").effect("Both Channels")("Slider");
s = linear(a, 0, 20, 100, 130); [s, s]
```

## Color

```js
hexToRgb("#E2BD68")                // returns [r,g,b,a] 0–1 (AE 16.1+)
// Cycle hue
hslToRgb([(time * .1) % 1, .7, .5, 1])
// Pull color from a control layer
thisComp.layer("CONTROLS").effect("Brand Color")("Color")
```

## Rigging helpers
- **Slider/Angle/Point/Color/Checkbox/Layer/Dropdown controls** (Effects → Expression Controls) on a "CONTROLS" null; pick-whip properties to them.
- **Dropdown Menu Control** (AE 17+): `effect("Style")("Menu").value` returns 1-based index.
- Turn off an expression without deleting it: click the `=` toggle. Convert to keyframes: Animation → Keyframe Assistant → Convert Expression to Keyframes.

## ExtendScript (.jsx) — automate AE (File → Scripts → Run Script File)

```js
// Create a 9:16 comp with a centered text layer and a bounce scale
app.beginUndoGroup("Make title");
var comp = app.project.items.addComp("Title 9x16", 1080, 1920, 1, 10, 30);
var t = comp.layers.addText("HELLO");
var doc = t.property("Source Text").value;
doc.fontSize = 160; doc.fillColor = [1, 1, 1]; doc.justification = ParagraphJustification.CENTER_JUSTIFY;
t.property("Source Text").setValue(doc);
var s = t.property("Transform").property("Scale");
s.setValueAtTime(0, [0, 0]); s.setValueAtTime(0.4, [110, 110]); s.setValueAtTime(0.6, [100, 100]);
for (var k = 1; k <= s.numKeys; k++) s.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER);
comp.openInViewer();
app.endUndoGroup();
```

```js
// Batch: add every selected footage item to the render queue as H.264-ready comps
app.beginUndoGroup("Batch comps");
var sel = app.project.selection;
for (var i = 0; i < sel.length; i++) if (sel[i] instanceof FootageItem) {
  var c = app.project.items.addComp(sel[i].name, sel[i].width, sel[i].height, 1, sel[i].duration, sel[i].frameRate || 30);
  c.layers.add(sel[i]); app.project.renderQueue.items.add(c);
}
app.endUndoGroup();
```

Useful API objects: `app.project.activeItem` (current comp), `comp.layers.addSolid(color, name, w, h, pixelAspect)`, `layer.Effects.addProperty("ADBE Gaussian Blur 2")`, `prop.expression = "wiggle(2,20)"`, `layer.setParentWithJump(null)`, `comp.layer(i)`, `app.project.renderQueue.render()`. Match names: `ADBE Transform Group`, `ADBE Position`, `ADBE Scale`, `ADBE Rotate Z`, `ADBE Opacity`, `ADBE Glo2` (Glow), `ADBE Fill`, `ADBE Drop Shadow`.

## Debugging
- Error banner at the bottom of the comp → click to expand. Common: "Expected array" (Position wants `[x,y]`), using `thisLayer` vs `thisComp.layer()`, legacy-only syntax (`if` without `else` returning nothing → JS engine needs an explicit value: `if (a) b; else value;`).
- Expressions on many layers are slow → bake (Convert Expression to Keyframes) before final render.
