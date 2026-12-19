/* FX — CapCut / After Effects style effects for seekable GSAP timelines.
   Every effect is added to a timeline at an absolute time and is a pure function of time,
   so frame-by-frame rendering (scripts/render.mjs → window.seek) is deterministic in any order.
   Reference & mapping to CapCut/AE: .claude/skills/editing-mastery/references/code-recipes.md */
(() => {
const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

/* ───────── Deterministic randomness ───────── */
const rng = (seed = 1) => () => {                       // mulberry32
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// smooth 1-D value noise in [-1,1] (like AE wiggle / noise())
const noise1 = (seed = 1) => {
  const r = rng(seed), lat = Array.from({ length: 512 }, () => r() * 2 - 1);
  return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const a = lat[((i % 512) + 512) % 512], b = lat[(((i + 1) % 512) + 512) % 512]; return a + (b - a) * u; };
};

/* ───────── Shared SVG <defs> for filters ───────── */
let defs;
const getDefs = () => {
  if (defs) return defs;
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('width', 0); s.setAttribute('height', 0);
  s.style.position = 'absolute';
  defs = document.createElementNS(NS, 'defs'); s.appendChild(defs); document.body.appendChild(s);
  return defs;
};
const filter = (markup, region = '-20% -20% 140% 140%') => {
  const id = 'fx' + (++uid), [x, y, w, h] = region.split(' ');
  const f = document.createElementNS(NS, 'filter');
  Object.entries({ id, x, y, width: w, height: h, 'color-interpolation-filters': 'sRGB' }).forEach(([k, v]) => f.setAttribute(k, v));
  f.innerHTML = markup; getDefs().appendChild(f);
  return { id, url: `url(#${id})`, el: f, q: (s) => f.querySelector(s) };
};

/* Driver: a tween on a dummy object whose onUpdate receives (progress 0→1, localTime).
   GSAP renders it whenever the playhead enters, leaves or jumps over it, so state stays exact. */
const drive = (tl, at, dur, fn) => {
  const o = { p: 0 };
  tl.fromTo(o, { p: 0 }, { p: 1, duration: dur, ease: 'none', immediateRender: false,
    onUpdate: () => fn(o.p, o.p * dur), onStart: () => fn(o.p, o.p * dur), onComplete: () => fn(1, dur),
    onReverseComplete: () => fn(0, 0) }, at);
};
const bell = (p) => Math.sin(Math.PI * Math.min(Math.max(p, 0), 1)) ** 2;   // 0 → 1 → 0

/* Per-element filter stack: several effects can share one element (blur + rgb split…) */
const stacks = new WeakMap();
const setFilter = (el, key, value) => {
  let st = stacks.get(el); if (!st) { st = {}; stacks.set(el, st); }
  if (value) st[key] = value; else delete st[key];
  el.style.filter = Object.values(st).join(' ') || '';
};

/* Full-frame overlay layer (flash, leaks, grain, bars…) */
const overlay = (parent, css = {}) => {
  const d = document.createElement('div');
  Object.assign(d.style, { position: 'absolute', inset: '0', pointerEvents: 'none', opacity: '0' }, css);
  parent.appendChild(d); return d;
};

/* ═════════ Camera / impact effects (apply to a "camera" wrapper around the clips) ═════════ */

// CapCut "Shake" / AE wiggle with decay. Scale slightly up so edges never show.
const shake = (tl, el, at, { dur = .35, amp = 38, rot = 1.6, freq = 30, decay = 1.6, seed = 7, zoom = 1.06 } = {}) => {
  const r = rng(seed), n = Math.max(2, Math.round(dur * freq)), kf = [];
  for (let i = 1; i <= n; i++) {
    const k = (1 - i / n) ** decay;
    kf.push({ x: (r() * 2 - 1) * amp * k, y: (r() * 2 - 1) * amp * k, rotation: (r() * 2 - 1) * rot * k, duration: dur / n, ease: 'sine.inOut' });
  }
  kf.push({ x: 0, y: 0, rotation: 0, duration: .001 });
  tl.to(el, { keyframes: kf }, at);
  if (zoom !== 1) tl.to(el, { scale: zoom, duration: dur * .15, ease: 'power2.out' }, at)
    .to(el, { scale: 1, duration: dur * .85, ease: 'power2.inOut' }, at + dur * .15);
};

// Scale punch on the beat (CapCut keyframe zoom / AE marker-triggered bounce)
const punch = (tl, el, at, { scale = 1.12, dur = .45 } = {}) => {
  tl.to(el, { scale, duration: dur * .18, ease: 'power2.out' }, at)
    .to(el, { scale: 1, duration: dur * .82, ease: 'elastic.out(1, .55)' }, at + dur * .18);
};

// White (or colored) flash — CapCut "Flash", AE solid + opacity
const flash = (tl, ov, at, { dur = .32, color = '#fff', peak = 1, blend = 'normal' } = {}) => {
  tl.set(ov, { backgroundColor: color, mixBlendMode: blend }, at - .001)
    .fromTo(ov, { opacity: 0 }, { opacity: peak, duration: dur * .22, ease: 'power1.in', immediateRender: false }, at - dur * .22)
    .to(ov, { opacity: 0, duration: dur * .78, ease: 'power2.out' }, at);
};

// Blur pulse (CapCut "Blur" effect)
const blurPulse = (tl, el, at, { dur = .4, max = 18 } = {}) =>
  drive(tl, at, dur, (p) => setFilter(el, 'blur', p > 0 && p < 1 ? `blur(${(bell(p) * max).toFixed(2)}px)` : ''));

// Directional (motion) blur — AE Directional Blur / CapCut "Motion blur"
const dirBlur = (el, axis = 'x') => {
  const f = filter('<feGaussianBlur stdDeviation="0 0" edgeMode="duplicate"/>', '-5% -5% 110% 110%');
  const g = f.q('feGaussianBlur');
  return (amount) => { g.setAttribute('stdDeviation', axis === 'x' ? `${amount} 0` : `0 ${amount}`);
    setFilter(el, 'dblur', amount > .3 ? f.url : ''); };
};

// RGB split / chromatic aberration (CapCut "RGB split", AE Shift Channels ×3 + Add)
const rgbFilter = () => {
  const f = filter(`
    <feOffset in="SourceGraphic" dx="0" dy="0" result="ro" class="r"/>
    <feColorMatrix in="ro" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="R"/>
    <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="G"/>
    <feOffset in="SourceGraphic" dx="0" dy="0" result="bo" class="b"/>
    <feColorMatrix in="bo" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="B"/>
    <feBlend in="R" in2="G" mode="screen" result="RG"/><feBlend in="RG" in2="B" mode="screen"/>`, '-5% -5% 110% 110%');
  const r = f.q('.r'), b = f.q('.b');
  return { f, set: (dx, dy = 0) => { r.setAttribute('dx', -dx); r.setAttribute('dy', -dy); b.setAttribute('dx', dx); b.setAttribute('dy', dy); } };
};
const rgbSplit = (tl, el, at, { dur = .5, amount = 14, freq = 20, seed = 3 } = {}) => {
  const { f, set } = rgbFilter(), n = noise1(seed);
  drive(tl, at, dur, (p, t) => {
    const on = p > 0 && p < 1; const a = on ? amount * bell(p) * (0.6 + 0.4 * n(t * freq)) : 0;
    set(a.toFixed(2), (a * .25 * n(t * freq + 50)).toFixed(2)); setFilter(el, 'rgb', on ? f.url : '');
  });
};

// Digital glitch: block slices (displacement by random bands) + RGB split, stepped at 15 fps
const glitch = (tl, el, at, { dur = .5, amount = 90, rgb = 18, seed = 11, steps = 15 } = {}) => {
  const r = rng(seed), PAT = 8;
  const maps = Array.from({ length: PAT }, () => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 960;
    const g = c.getContext('2d'); g.fillStyle = 'rgb(128,128,0)'; g.fillRect(0, 0, 4, 960);
    for (let y = 0; y < 960;) { const h = 6 + r() * 90;
      if (r() < .32) { g.fillStyle = `rgb(${Math.round(r() * 255)},128,0)`; g.fillRect(0, y, 4, h); } y += h; }
    return c.toDataURL();
  });
  const f = filter(`
    <feImage preserveAspectRatio="none" result="map" class="m"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="d" class="d"/>
    <feOffset in="d" dx="0" result="ro" class="r"/>
    <feColorMatrix in="ro" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="R"/>
    <feColorMatrix in="d" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="G"/>
    <feOffset in="d" dx="0" result="bo" class="b"/>
    <feColorMatrix in="bo" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="B"/>
    <feBlend in="R" in2="G" mode="screen" result="RG"/><feBlend in="RG" in2="B" mode="screen"/>`, '0 0 100% 100%');
  const m = f.q('.m'), d = f.q('.d'), ro = f.q('.r'), bo = f.q('.b');
  drive(tl, at, dur, (p) => {
    const on = p > 0 && p < 1, k = Math.floor(p * dur * steps), rr = rng(seed * 97 + k);
    const hit = on && rr() < .8;                                   // some steps are clean → flicker
    m.setAttribute('href', maps[k % PAT]);
    d.setAttribute('scale', hit ? (amount * (0.4 + rr() * .6)).toFixed(1) : 0);
    const s = hit ? rgb * (0.5 + rr()) : 0; ro.setAttribute('dx', -s); bo.setAttribute('dx', s);
    setFilter(el, 'glitch', on ? f.url : '');
  });
};

/* ═════════ Transitions: A = outgoing clip, B = incoming clip, `at` = cut time ═════════ */
const W = () => 1080, H = () => 1920;
// Incoming clips must start explicitly hidden: GSAP autoAlpha records the *opacity* as its start
// value, so a clip hidden only by CSS `visibility` would come back visible when seeking backwards.
const prep = (B) => { gsap.utils.toArray(B).forEach((b) => { if (!b._fxPrepped) { gsap.set(b, { autoAlpha: 0 }); b._fxPrepped = true; } }); };
const swap = (tl, A, B, at) => { tl.set(B, { autoAlpha: 1 }, at).set(A, { autoAlpha: 0 }, at); };

const tr = {
  // Whip pan / swipe: both clips travel side by side (like a real camera pan) with a
  // directional-blur peak in the middle, so no frame is ever empty
  whip(tl, A, B, at, { dur = .45, dir = 1, cam } = {}) {
    prep(B); const h = dur / 2, d = W() * dir;
    tl.set(B, { autoAlpha: 1 }, at - h)
      .fromTo(A, { x: 0 }, { x: -d, duration: dur, ease: 'expo.inOut', immediateRender: false }, at - h)
      .fromTo(B, { x: d }, { x: 0, duration: dur, ease: 'expo.inOut', immediateRender: false }, at - h)
      .set(A, { autoAlpha: 0 }, at + h);
    const blur = dirBlur(cam, 'x'); drive(tl, at - h, dur, (p) => blur(p > 0 && p < 1 ? bell(p) * 110 : 0));
  },
  // Zoom in / "Pull in": A scales up into B, which settles from zoomed-in, with blur
  zoom(tl, A, B, at, { dur = .5, s = 2.6, cam } = {}) { prep(B);
    const h = dur / 2;
    tl.fromTo(A, { scale: 1 }, { scale: s, duration: h, ease: 'power3.in', immediateRender: false }, at - h)
      .fromTo(B, { scale: s }, { scale: 1, duration: h, ease: 'power3.out', immediateRender: false }, at);
    swap(tl, A, B, at); blurPulse(tl, cam, at - h, { dur, max: 26 });
  },
  // Spin: rotate out / rotate in with blur (CapCut Camera › Rotate)
  spin(tl, A, B, at, { dur = .55, deg = 140, cam } = {}) { prep(B);
    const h = dur / 2;
    tl.fromTo(A, { rotation: 0, scale: 1 }, { rotation: deg, scale: 2.3, duration: h, ease: 'power3.in', immediateRender: false }, at - h)
      .fromTo(B, { rotation: -deg, scale: 2.3 }, { rotation: 0, scale: 1, duration: h, ease: 'power3.out', immediateRender: false }, at);
    swap(tl, A, B, at); blurPulse(tl, cam, at - h, { dur, max: 22 });
  },
  // Glitch cut with flicker between clips
  glitch(tl, A, B, at, { dur = .5, cam } = {}) { prep(B);
    const h = dur / 2, r = rng(5);
    for (let t = -h; t < h; t += 1 / 15) { const showB = t >= 0 ? r() < .8 : r() < .3;
      tl.set(B, { autoAlpha: showB ? 1 : 0 }, at + t).set(A, { autoAlpha: showB ? 0 : 1 }, at + t); }
    swap(tl, A, B, at + h);
    glitch(tl, cam, at - h, { dur });
  },
  // Flash cut (white peak exactly on the cut)
  flash(tl, A, B, at, { dur = .4, ov } = {}) { prep(B); swap(tl, A, B, at); flash(tl, ov, at, { dur }); },
  // Circle (iris) reveal — CapCut Mask › Circle, AE Iris Wipe / mask expansion
  circle(tl, A, B, at, { dur = .7, x = '50%', y = '55%' } = {}) { prep(B);
    tl.set(B, { autoAlpha: 1 }, at)
      .fromTo(B, { clipPath: `circle(0% at ${x} ${y})` }, { clipPath: `circle(92% at ${x} ${y})`, duration: dur, ease: 'power3.inOut', immediateRender: false }, at)
      .set(A, { autoAlpha: 0 }, at + dur).set(B, { clipPath: 'none' }, at + dur);
  },
  // Push (slide both) with vertical motion blur
  push(tl, A, B, at, { dur = .6, dir = 1, cam } = {}) { prep(B);
    const h = H() * dir;
    tl.set(B, { autoAlpha: 1 }, at)
      .fromTo(A, { y: 0 }, { y: -h, duration: dur, ease: 'expo.inOut', immediateRender: false }, at)
      .fromTo(B, { y: h }, { y: 0, duration: dur, ease: 'expo.inOut', immediateRender: false }, at)
      .set(A, { autoAlpha: 0 }, at + dur);
    const blur = dirBlur(cam, 'y'); drive(tl, at, dur, (p) => blur(p > 0 && p < 1 ? bell(p) * 60 : 0));
  },
  // Cross dissolve (CapCut Mix)
  dissolve(tl, A, B, at, { dur = .6 } = {}) { prep(B);
    tl.set(B, { autoAlpha: 0 }, at - .001).to(B, { autoAlpha: 1, duration: dur, ease: 'sine.inOut' }, at).set(A, { autoAlpha: 0 }, at + dur);
  },
};

/* ═════════ Looks / overlays ═════════ */

// Animated film grain (CapCut Adjust › Grain, AE Add Grain). Renders at half res for speed.
const grain = (tl, parent, from, to, { opacity = .14, fps = 24, freq = .9, blend = 'overlay' } = {}) => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 540 960'); s.setAttribute('preserveAspectRatio', 'none');
  Object.assign(s.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: blend, opacity });
  const f = filter(`<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="1" stitchTiles="stitch" class="t"/>
    <feColorMatrix type="saturate" values="0"/>`, '0 0 100% 100%');
  const rect = document.createElementNS(NS, 'rect');
  Object.entries({ width: 540, height: 960, filter: f.url }).forEach(([k, v]) => rect.setAttribute(k, v));
  s.appendChild(rect); parent.appendChild(s);
  const t = f.q('.t');
  drive(tl, from, to - from, (p, lt) => t.setAttribute('seed', 1 + Math.floor(lt * fps)));
  return s;
};

// Light leak (Screen blend warm gradients drifting) — CapCut Light › Light leak, AE Fractal Noise + Screen
const lightLeak = (tl, parent, at, { dur = 1.6, peak = .85, hue = 'warm' } = {}) => {
  const c = hue === 'warm' ? ['rgba(255,140,40,.95)', 'rgba(255,60,90,.8)', 'rgba(255,220,120,.9)']
                           : ['rgba(80,160,255,.9)', 'rgba(170,80,255,.8)', 'rgba(120,255,230,.8)'];
  const ov = overlay(parent, { mixBlendMode: 'screen',
    background: `radial-gradient(40% 30% at 20% 30%, ${c[0]}, transparent 70%), radial-gradient(35% 40% at 80% 60%, ${c[1]}, transparent 70%), radial-gradient(30% 25% at 50% 85%, ${c[2]}, transparent 70%)`,
    filter: 'blur(40px)' });
  tl.fromTo(ov, { opacity: 0, xPercent: -18, scale: 1.2 }, { opacity: peak, xPercent: 0, duration: dur * .4, ease: 'sine.out', immediateRender: false }, at)
    .to(ov, { opacity: 0, xPercent: 18, duration: dur * .6, ease: 'sine.in' }, at + dur * .4);
  return ov;
};

// Cinematic letterbox bars (2.35:1 look) — CapCut "Cinema" effect, AE masks/solids
const letterbox = (tl, parent, at, { dur = .8, bar = 260, out = null } = {}) => {
  const top = overlay(parent, { background: '#000', opacity: '1', bottom: 'auto', height: bar + 'px' });
  const bot = overlay(parent, { background: '#000', opacity: '1', top: 'auto', height: bar + 'px' });
  gsap.set(top, { yPercent: -101 }); gsap.set(bot, { yPercent: 101 });
  tl.to(top, { yPercent: 0, duration: dur, ease: 'power3.inOut' }, at).to(bot, { yPercent: 0, duration: dur, ease: 'power3.inOut' }, at);
  if (out != null) tl.to(top, { yPercent: -101, duration: dur, ease: 'power3.inOut' }, out).to(bot, { yPercent: 101, duration: dur, ease: 'power3.inOut' }, out);
  return [top, bot];
};

const vignette = (parent, strength = .55) =>
  overlay(parent, { opacity: '1', background: `radial-gradient(120% 85% at 50% 50%, transparent 55%, rgba(0,0,0,${strength}) 100%)` });

// VHS: scanlines + slight chroma bleed + jitter (CapCut Retro › VHS)
const vhs = (tl, el, parent, from, to, { lines = .18, rgb = 4, seed = 21 } = {}) => {
  const sl = overlay(parent, { background: `repeating-linear-gradient(0deg, rgba(0,0,0,${lines}) 0 2px, transparent 2px 5px)`, mixBlendMode: 'multiply' });
  tl.set(sl, { opacity: 1 }, from).set(sl, { opacity: 0 }, to);
  const { f, set } = rgbFilter(), n = noise1(seed);
  drive(tl, from, to - from, (p, t) => {
    const on = p > 0 && p < 1; set(on ? (rgb + 2 * n(t * 3)).toFixed(2) : 0);
    setFilter(el, 'vhs', on ? `${f.url} saturate(1.25) contrast(1.08)` : '');
    gsap.set(el, { x: on && n(t * 40 + 9) > .85 ? 6 : 0 });
  });
};

/* ═════════ Text animations ═════════ */

// Split into inline-block spans (chars or words); keeps spaces
const split = (el, by = 'chars') => {
  const text = el.textContent; el.textContent = ''; el.setAttribute('aria-label', text);
  const parts = by === 'words' ? text.split(/(\s+)/) : [...text];
  return parts.map((p) => {
    if (/^\s+$/.test(p)) { el.appendChild(document.createTextNode(p)); return null; }
    const s = document.createElement('span'); s.textContent = p; s.style.display = 'inline-block';
    s.setAttribute('aria-hidden', 'true'); el.appendChild(s); return s;
  }).filter(Boolean);
};

const text = {
  // CapCut "Typewriter": chars appear one by one (+ optional blinking cursor)
  typewriter(tl, el, at, { cps = 18, cursor = true } = {}) {
    const ch = split(el); gsap.set(ch, { opacity: 0 });
    ch.forEach((c, i) => tl.set(c, { opacity: 1 }, at + i / cps));
    if (cursor) { const cu = document.createElement('span'); cu.textContent = '|'; cu.style.cssText = 'display:inline-block;margin-left:.05em;opacity:0';
      el.appendChild(cu); const end = at + ch.length / cps;
      drive(tl, at, end - at + 1.2, (p, t) => { cu.style.opacity = p > 0 && p < 1 && (t < end - at || Math.floor(t * 2.5) % 2 === 0) ? 1 : 0; }); }
    return ch;
  },
  // CapCut "Pop up" / AE scale animator with overshoot
  popUp(tl, el, at, { stagger = .045, dur = .55, by = 'chars' } = {}) {
    const ch = split(el, by);
    tl.from(ch, { scale: 0, y: 60, opacity: 0, duration: dur, ease: 'back.out(2.2)', stagger }, at);
    return ch;
  },
  // Rise per word from a mask (AE range selector, words)
  rise(tl, el, at, { stagger = .08, dur = .8 } = {}) {
    const w = split(el, 'words');
    w.forEach((s) => { const m = document.createElement('span'); m.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:bottom;padding:0 .02em';
      s.parentNode.insertBefore(m, s); m.appendChild(s); });
    tl.from(w, { yPercent: 110, duration: dur, ease: 'expo.out', stagger }, at);
    return w;
  },
  // Loop "Wave": sine offset per char (AE expression selector Math.sin(time + textIndex))
  wave(tl, chars, at, dur, { amp = 14, speed = 6, phase = .55 } = {}) {
    drive(tl, at, dur, (p, t) => chars.forEach((c, i) => gsap.set(c, { yPercent: p > 0 && p < 1 ? Math.sin(t * speed - i * phase) * amp : 0 })));
  },
  // Karaoke / word-by-word highlight (CapCut auto-caption templates)
  karaoke(tl, el, at, { wps = 2.6, color = '#FFD84A', scale = 1.14 } = {}) {
    const w = split(el, 'words'), base = getComputedStyle(el).color;
    w.forEach((s, i) => { const t = at + i / wps;
      tl.to(s, { color, scale, duration: .12, ease: 'power2.out' }, t).to(s, { scale: 1, duration: .25, ease: 'power2.out' }, t + .12)
        .to(s, { color: base, duration: .2 }, t + 1 / wps); });
    return w;
  },
  // Number counter (AE slider → Source Text)
  count(tl, el, at, dur, from, to, { ease = 'power2.out', fmt = (v) => Math.round(v).toLocaleString('fr-FR') } = {}) {
    const o = { v: from }; el.textContent = fmt(from);
    tl.fromTo(o, { v: from }, { v: to, duration: dur, ease, immediateRender: false, onUpdate: () => { el.textContent = fmt(o.v); } }, at);
  },
};

/* ═════════ Time ═════════ */

/* Speed ramp / velocity edit (CapCut Speed › Curve, AE Time Remapping).
   `child` is a paused timeline (the "footage"); `speeds` are evenly spaced speed multipliers
   over the output duration (linear interpolation between them). Returns the source time used. */
const speedRamp = (tl, child, at, dur, speeds, onUpdate) => {
  const N = 600, table = new Float64Array(N + 1), sp = (p) => {
    const x = p * (speeds.length - 1), i = Math.min(Math.floor(x), speeds.length - 2), f = x - i;
    return speeds[i] + (speeds[i + 1] - speeds[i]) * f; };
  for (let i = 1; i <= N; i++) table[i] = table[i - 1] + sp((i - .5) / N) * dur / N;
  drive(tl, at, dur, (p) => { const x = p * N, i = Math.min(Math.floor(x), N - 1), src = table[i] + (table[i + 1] - table[i]) * (x - i);
    child.seek(src, false); if (onUpdate) onUpdate(sp(p), src); });
  return table[N];
};

// Ken Burns push-in / pan (CapCut Combo "Zoom", AE scale keyframes)
const kenBurns = (tl, el, at, dur, { from = 1, to = 1.12, x = 0, y = 0 } = {}) =>
  tl.fromTo(el, { scale: from, x: 0, y: 0 }, { scale: to, x, y, duration: dur, ease: 'sine.inOut', immediateRender: false }, at);

window.FX = { prep, rng, noise1, filter, drive, bell, setFilter, overlay, shake, punch, flash, blurPulse, dirBlur, rgbSplit, glitch,
  tr, grain, lightLeak, letterbox, vignette, vhs, split, text, speedRamp, kenBurns };
})();
