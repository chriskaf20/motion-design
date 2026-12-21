// Lubumbashi en 3D — timeline de la vidéo (1920×1080, 30 i/s).
// window.seek(t) place la vidéo au temps t (en s) et dessine l'image : c'est ce qu'utilise scripts/render.mjs.
import { createScene } from './scene.js';

const W = 1920, H = 1080;
const T = await createScene({ W, H, container: document.getElementById('gl') });
const { U, cam, lmk, groundY } = T;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');

// ------------------------------------------------------------------ état animé (copié dans les uniforms à chaque image)
const st = {
  exag: 1.4, rise: 1, sink: 0, flatH: 3.5, hmix: 1, outline: 0, sat: 1, relief: 0, water: 0.85, roads: 0,
  reveal: 1e5, wreveal: 1e5, glight: 0, hiId: -1, hiId2: -1, hiAmt: 0, green: 0, greenR: 0, dim: 0, night: 0,
  fogN: 1.25, fogF: 4.2,
};
const DAY = new T.THREE.Color('#c4c0bb'), NIGHT = new T.THREE.Color('#1b1630'), tmpC = new T.THREE.Color();
function apply() {
  U.uExag.value = st.exag; U.uRise.value = st.rise; U.uSink.value = st.sink; U.uFlatH.value = st.flatH; U.uHMix.value = st.hmix;
  U.uOutline.value = st.outline; U.uSat.value = st.sat; U.uRelief.value = st.relief; U.uWater.value = st.water;
  U.uRoads.value = st.roads; U.uReveal.value = st.reveal; U.uWaterReveal.value = st.wreveal; U.uGroundLight.value = st.glight;
  U.uHiId.value = st.hiId; U.uHiId2.value = st.hiId2; U.uHiAmt.value = st.hiAmt; U.uGreen.value = st.green; U.uGreenR.value = st.greenR;
  U.uDim.value = st.dim;
  T.fogK.n = st.fogN; T.fogK.f = st.fogF;
  tmpC.copy(DAY).lerp(NIGHT, st.night);
  T.scene.background.copy(tmpC); T.scene.fog.color.copy(tmpC);
}

// ------------------------------------------------------------------ timeline
const tl = gsap.timeline({ paused: true });
const DUR = 133;
const camTo = (at, dur, v, ease = 'power2.inOut') => tl.to(cam, { ...v, duration: dur, ease }, at);
const camSet = (at, v) => tl.set(cam, v, at);
const stTo = (at, dur, v, ease = 'power2.inOut') => tl.to(st, { ...v, duration: dur, ease }, at);
const stSet = (at, v) => tl.set(st, v, at);
const show = (el, at, dur = 0.7, from = { y: 24 }) => tl.fromTo(el, { opacity: 0, ...from }, { opacity: 1, y: 0, x: 0, scale: 1, duration: dur, ease: 'expo.out', immediateRender: false }, at);
const hide = (el, at, dur = 0.35) => tl.to(el, { opacity: 0, duration: dur, ease: 'power2.in' }, at);
const pills = (sel, at, gap = 0.45, out) => {
  $$(`${sel} .pill`).forEach((p, i) => show(p, at + i * gap, 0.6, { x: -30, y: 0 }));
  if (out) hide($$(`${sel} .pill`), out, 0.35);
};
const flash = (at) => { tl.to('#shade', { opacity: 1, duration: 0.25, ease: 'power2.in' }, at - 0.25); tl.to('#shade', { opacity: 0, duration: 0.45, ease: 'power2.out' }, at); };
const L = (id) => lmk[id];

// État initial : ville finie, satellite
camSet(0, { tx: -350, ty: 0, tz: 250, d: 2500, az: -28, el: 29, fov: 36 });

// A. Ouverture (0 – 8)
camTo(0, 8, { d: 6800, el: 40, az: -6, tz: -200 }, 'power1.inOut');
show('#title', 0.35, 1.0);
hide('#title', 3.0, 0.4);
show('#count', 3.25, 0.8);
tl.fromTo('#countN', { textContent: 0 }, { textContent: 336452, duration: 2.6, ease: 'power3.out', immediateRender: false,
  onUpdate() { $('#countN').textContent = fmt(gsap.getProperty('#countN', 'textContent')); } }, 3.3);
hide('#count', 7.6, 0.35);

// B. Données gratuites : carte 2D violette (8 – 14)
flash(8.0);
stSet(8.0, { night: 1, sat: 0, outline: 1, rise: 0, dim: 1, water: 0, hiAmt: 0 });
camSet(8.0, { tx: 400, ty: 0, tz: -1900, d: 14800, az: 0, el: 89.4 });
camTo(8.0, 14.5, { d: 12600 }, 'none');
show('#dollar', 8.3, 0.9);
pills('#pSources', 10.3, 0.42, 13.7);
hide('#dollar', 13.7, 0.35);

// C. Carte Claude Code (14 – 18.5)
tl.to('#shade', { opacity: 0.55, duration: 0.5 }, 14.0);
show('#prompt', 14.1, 0.8, { y: 30, scale: 0.96 });
const PROMPT = 'Construis Lubumbashi en 3D, à partir de cartes et de données gratuites.';
const typer = { n: 0 };
tl.to(typer, { n: PROMPT.length, duration: 2.1, ease: 'none', onUpdate() { $('#ptxt').textContent = PROMPT.slice(0, Math.round(typer.n)); } }, 14.5);
tl.fromTo('#pbar', { width: '0%' }, { width: '100%', duration: 1.7, ease: 'power1.inOut', immediateRender: false }, 16.6);
tl.to('#pcaret', { opacity: 0, duration: 0.01, repeat: 7, yoyo: true, repeatDelay: 0.25 }, 14.4);
hide('#prompt', 18.35, 0.35);
tl.to('#shade', { opacity: 0, duration: 0.5 }, 18.3);

// D. Un point : la Poste (18.5 – 22.5)
camTo(18.5, 3.6, { tx: 0, tz: 33, d: 2600 }, 'power3.inOut');
show('#coords', 19.1, 0.8);
hide('#coords', 22.1, 0.35);
tl.fromTo('#radar', { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: false }, 19.4);
tl.fromTo('#radar .ring', { width: 0, height: 0, opacity: 1 }, { width: 520, height: 520, opacity: 0, duration: 2.2, ease: 'power1.out', stagger: 0.55, repeat: 1, immediateRender: false }, 19.5);
hide('#radar', 22.1, 0.35);

// E. Étape 1 : le sol (22.5 – 30.5)
stTo(22.3, 0.7, { sink: 14 }, 'power2.in');
stTo(22.5, 1.0, { relief: 1, dim: 0, outline: 0 });
stTo(22.8, 3.4, { exag: 2.8 }, 'power2.inOut');
camTo(22.5, 3.4, { tx: -1250, ty: 0, tz: 1750, d: 4300, az: -38, el: 27 }, 'power3.inOut');
camTo(25.9, 4.6, { az: -18, d: 3900 }, 'sine.inOut');
show('#elev', 23.6, 0.8);
pills('#pRelief', 24.4, 0.45, 29.9);
hide('#elev', 29.9, 0.35);

// F. Étape 2 : l'eau et les routes (30.5 – 38.5)
stTo(30.5, 1.4, { relief: 0, glight: 1, exag: 1.4 });
stSet(30.5, { water: 1, wreveal: 0, roads: 1, reveal: 0 });
stTo(31.0, 3.0, { wreveal: 13000 }, 'power1.in');
stTo(33.3, 4.2, { reveal: 16000 }, 'power1.in');
camTo(30.5, 2.2, { tx: -700, tz: 900, d: 7600, az: -16, el: 44 }, 'power3.inOut');
camTo(32.7, 5.8, { az: -2, d: 7000 }, 'sine.inOut');

// G. Étape 3 : les bâtiments (38.5 – 47.5)
stSet(38.4, { rise: 0, hmix: 0, outline: 1 });
stTo(38.5, 0.9, { glight: 0, roads: 0.3, water: 0.75 });
stTo(38.6, 0.9, { sink: 0 }, 'power2.out');
stTo(41.0, 0.8, { outline: 0 });
stTo(41.2, 5.4, { rise: 1 }, 'power1.inOut');
camTo(38.5, 1.6, { tx: -250, ty: 0, tz: 250, d: 2300, az: -32, el: 56 }, 'power3.inOut');
camTo(40.1, 7.4, { d: 3300, el: 31, az: -12 }, 'sine.inOut');
pills('#pBlocks', 39.6, 2.3, 43.6);
pills('#pOrigin', 44.0, 0.4, 47.1);

// H. Étape 4 : les hauteurs (47.5 – 58)
camTo(47.5, 2.0, { tx: -300, ty: 0, tz: -80, d: 1500, az: -36, el: 27 }, 'power3.inOut');
camTo(49.5, 8.5, { az: -14, d: 1350 }, 'sine.inOut');
show('#stat', 49.9, 0.8);
hide('#stat', 53.7, 0.35);
stTo(54.0, 2.6, { hmix: 1 }, 'power2.inOut');
stSet(54.0, { green: 1, greenR: 0 });
stTo(54.0, 2.8, { greenR: 3200 }, 'power1.out');
stTo(57.0, 1.0, { green: 0 });
pills('#pHeights', 54.2, 0.5, 57.6);

// I. Étape 5 : la photo satellite (58 – 66)
camTo(58.0, 1.8, { tx: -350, ty: 0, tz: 50, d: 2300, az: -24, el: 37 }, 'power3.inOut');
camTo(59.8, 6.2, { az: 14, d: 1950 }, 'sine.inOut');
stTo(58.6, 3.0, { sat: 1, night: 0, roads: 0, water: 0.85 }, 'power2.inOut');
pills('#pSat', 59.2, 2.4, 65.4);

// J. Étape 6 : les grands endroits — vue d'ensemble (66 – 69.5)
const OV = { tx: 800, ty: 0, tz: 1250, d: 7700, az: 0, el: 31 };
camTo(66.0, 2.6, OV, 'power3.inOut');
stTo(66.0, 2.6, { fogN: 1.0, fogF: 2.5 });
stTo(69.5, 1.8, { fogN: 1.25, fogF: 4.2 });

// K. Visite
const lastCam = { ...OV };
function fly(at, dur, v, drift, dwell, o = {}) {
  // vol en arc : la caméra prend de la hauteur à mi-chemin si la distance est grande
  const dist = Math.hypot(v.tx - lastCam.tx, v.tz - lastCam.tz);
  const peak = Math.min(o.peak ?? Infinity, Math.max(v.d, lastCam.d, dist * 0.75));
  camTo(at, dur, { tx: v.tx, ty: v.ty, tz: v.tz, az: v.az, el: v.el }, 'power3.inOut');
  if (peak > Math.max(v.d, lastCam.d) * 1.15) {
    tl.to(cam, { d: peak, duration: dur * 0.5, ease: 'power2.out' }, at);
    tl.to(cam, { d: v.d, duration: dur * 0.5, ease: o.descend || 'power2.in' }, at + dur * 0.5);
  } else tl.to(cam, { d: v.d, duration: dur, ease: 'power3.inOut' }, at);
  if (drift) tl.to(cam, { ...drift, duration: dwell, ease: 'sine.inOut' }, at + dur);
  Object.assign(lastCam, v, drift || {});
}
const stop = (at, v, drift, dwell, hi = [-1, -1], fdur = 1.8, o) => {
  fly(at, fdur, v, drift, dwell, o);
  stSet(at + fdur * 0.6, { hiId: hi[0], hiId2: hi[1] });
  tl.fromTo(st, { hiAmt: 0 }, { hiAmt: 0.6, duration: 0.6, immediateRender: false }, at + fdur * 0.6);
  tl.to(st, { hiAmt: 0, duration: 0.4 }, at + fdur + dwell - 0.5);
};
const g = (id) => L(id).y;
stop(69.5, { tx: 0, ty: g(1), tz: 33, d: 640, az: -32, el: 31 }, { az: -12, d: 560 }, 3.2, [1, -1], 1.8);
stop(74.5, { tx: -648, ty: g(2), tz: 10, d: 720, az: -52, el: 30 }, { az: -30, d: 650 }, 3.7, [2, 3], 1.8);
stop(80.0, { tx: 582, ty: g(4), tz: 35, d: 650, az: 22, el: 30 }, { az: 42, d: 580 }, 3.2, [4, -1], 1.8);
// cheminée puis terril
fly(85.0, 1.9, { tx: L(5).x, ty: g(5) + 35, tz: L(5).z, d: 430, az: -62, el: 13 }, { az: -50, d: 400 }, 1.6);
camTo(88.5, 2.2, { tx: -1530, ty: g(6) - 20, tz: 1960, d: 1550, az: -32, el: 25 }, 'power3.inOut');
camTo(90.7, 2.3, { az: -18 }, 'sine.inOut');
Object.assign(lastCam, { tx: -1530, ty: g(6) - 20, tz: 1960, d: 1550, az: -18, el: 25 });
stop(93.0, { tx: L(7).x, ty: g(7), tz: L(7).z, d: 560, az: -20, el: 34 }, { az: 2, d: 520 }, 3.2, [7, -1], 1.8);
stop(98.0, { tx: -136, ty: g(8), tz: 4094, d: 900, az: -16, el: 32 }, { az: 6, d: 820 }, 4.1, [8, -1], 1.9);
stop(104.0, { tx: -3330, ty: g(11), tz: -1720, d: 1150, az: -40, el: 30 }, { az: -20, d: 1050 }, 3.5, [11, -1], 2.0);
stop(109.5, { tx: L(12).x, ty: g(12), tz: L(12).z, d: 1100, az: -22, el: 32 }, { az: -2, d: 1000 }, 3.1, [12, -1], 1.9);
// vue depuis le coin nord-est : l'aéroport au premier plan, la ville derrière
stop(114.5, { tx: 4850, ty: g(13), tz: -8400, d: 1400, az: 150, el: 30 }, { az: 132, d: 1300 }, 3.1, [13, -1], 2.4, { peak: 2600, descend: 'sine.inOut' });

// L. Final (120 – 128)
// coupe vers la vue d'ensemble (depuis le sud), lente montée
flash(120.0);
camSet(120.0, { ...OV, d: 7300, az: -7, el: 29 });
stSet(120.0, { fogN: 1.0, fogF: 2.5 });
camTo(120.0, 8.0, { d: 8300, az: 5, el: 33 }, 'sine.inOut');
show('#endtitle', 121.4, 1.0);
hide('#endtitle', 127.7, 0.4);

// M. Générique (128 – 133)
tl.to('#shade', { opacity: 0.82, duration: 0.8 }, 128.0);
show('#credits', 128.5, 1.0);
tl.to({}, { duration: 0.01 }, DUR - 0.01);

// ------------------------------------------------------------------ sous-titres
const CAPS = [
  [0.5, 3.0, 'Voici *Lubumbashi.*'],
  [3.3, 7.7, '336 452 bâtiments, 3 928 km de routes, deux rivières… *reconstruits en 3D.*'],
  [8.3, 10.2, 'Et tout part de *données gratuites.*'],
  [10.3, 12.2, 'OpenStreetMap et Overture pour *les contours,*'],
  [12.25, 14.0, 'la NASA pour *le relief,* et des *photos satellite.*'],
  [14.4, 16.5, 'Avec ça, on peut construire *n\'importe quelle ville.*'],
  [16.6, 18.4, 'Nous, on a choisi *la nôtre.*'],
  [18.9, 22.2, 'Point de départ : *la place de la Poste.*'],
  [22.9, 25.9, 'Étape 1 : *le sol.* La NASA donne la forme du terrain,'],
  [26.0, 29.9, 'de *1 188* à *1 332 mètres* d\'altitude.'],
  [31.0, 33.0, 'Étape 2 : *l\'eau et les routes.*'],
  [33.1, 37.8, 'La Lubumbashi, la Kafubu… puis *chaque rue de la ville.*'],
  [39.0, 41.0, 'Étape 3 : *les bâtiments.*'],
  [41.2, 46.6, 'Chaque contour est lu… puis *élevé en bloc.*'],
  [48.0, 50.0, 'Étape 4 : *les hauteurs.*'],
  [50.1, 53.8, 'Sur 336 452 bâtiments, à peine *41* ont une hauteur connue.'],
  [54.0, 57.8, 'Alors on l\'estime : selon *la taille,* *le quartier* et *le centre-ville.*'],
  [58.6, 60.7, 'Étape 5 : *la photo satellite.*'],
  [60.8, 65.6, 'Elle habille le sol… et donne *sa couleur à chaque toit.*'],
  [66.3, 69.3, 'Étape 6 : *les grands endroits.*'],
  [70.2, 74.3, '*La Poste,* au cœur du centre-ville.'],
  [75.3, 79.8, '*La cathédrale Saints-Pierre-et-Paul,* et le gouvernorat.'],
  [80.8, 84.8, '*La gare* de Lubumbashi.'],
  [85.8, 88.5, '*La grande cheminée* de la Gécamines…'],
  [88.6, 92.8, '…et *le terril,* la montagne noire de la ville.'],
  [93.8, 97.8, 'Le stade *TP Mazembe,* à Kamalondo.'],
  [98.8, 103.8, 'À la Kenya, *la basilique Sainte-Marie* et le stade Kibassa Maliba.'],
  [104.8, 109.3, '*Le golf,* et l\'hôtel *Pullman Grand Karavia.*'],
  [110.3, 114.3, '*L\'université* de Lubumbashi.'],
  [115.3, 119.8, 'Et *l\'aéroport international* de la Luano.'],
  [120.8, 123.6, 'Lubumbashi, *capitale du cuivre.*'],
  [123.8, 127.6, 'Reconstruite en 3D, à partir de *données ouvertes.*'],
];
const capEl = $('#caption');
const capWords = CAPS.map(([, , txt]) => {
  let on = false;
  return txt.split(' ').map((w) => {
    const start = w.startsWith('*'); if (start) on = true;
    const hl = on; const end = w.endsWith('*') || w.endsWith('*,'); if (end) on = false;
    return { w: w.replace(/\*/g, ''), hl };
  });
});
let capIdx = -2;
function syncCaption(t) {
  const i = CAPS.findIndex(([a, b]) => t >= a - 0.2 && t <= b + 0.2);
  if (i !== capIdx) {
    capIdx = i;
    capEl.innerHTML = i < 0 ? '' : capWords[i].map((x) => `<span class="w${x.hl ? ' hl' : ''}">${x.w}</span>`).join(' ');
  }
  if (i < 0) { capEl.style.opacity = 0; return; }
  const [a, b] = CAPS[i];
  const fi = Math.min(1, (t - (a - 0.2)) / 0.25), fo = Math.min(1, ((b + 0.2) - t) / 0.25);
  capEl.style.opacity = Math.max(0, Math.min(fi, fo));
  capEl.style.transform = `translateX(-50%) translateY(${(1 - Math.min(1, fi)) * 10}px)`;
  const words = capEl.children, n = words.length;
  const p = Math.min(1, (t - a) / Math.max(0.6, (b - a) * 0.72));
  for (let k = 0; k < n; k++) words[k].classList.toggle('on', k < Math.ceil(p * n + 0.001) || t >= b);
}

// ------------------------------------------------------------------ libellés du haut
const TOPS = [
  [8.2, 18.3, 'OVERTURE MAPS · OPENSTREETMAP · <b>TOUS LES CONTOURS</b>', '336 452 CONTOURS'],
  [22.7, 30.3, 'ÉTAPE 1 SUR 6 · <b>LE SOL</b>', 'NASA · SRTM'],
  [30.7, 38.3, 'ÉTAPE 2 SUR 6 · <b>L\'EAU ET LES ROUTES</b>', '3 928 KM DE ROUTES'],
  [38.7, 47.3, 'ÉTAPE 3 SUR 6 · <b>LES BÂTIMENTS</b>', '336 452 BLOCS'],
  [47.7, 57.8, 'ÉTAPE 4 SUR 6 · <b>LES HAUTEURS</b>', '41 HAUTEURS CONNUES'],
  [58.2, 65.8, 'ÉTAPE 5 SUR 6 · <b>LA PHOTO SATELLITE</b>', 'IMAGERIE ESRI · MAXAR'],
  [66.2, 119.8, 'ÉTAPE 6 SUR 6 · <b>LES GRANDS ENDROITS</b>', 'LUBUMBASHI · HAUT-KATANGA'],
];
let topIdx = -2;
function syncTop(t) {
  const i = TOPS.findIndex(([a, b]) => t >= a && t <= b);
  if (i !== topIdx) { topIdx = i; $('#topL').innerHTML = i < 0 ? '' : TOPS[i][2]; $('#topR').innerHTML = i < 0 ? '' : TOPS[i][3]; }
  const o = i < 0 ? 0 : Math.max(0, Math.min(1, (t - TOPS[i][0]) / 0.4, (TOPS[i][1] - t) / 0.3));
  $('#topL').style.opacity = o; $('#topR').style.opacity = o;
}

// ------------------------------------------------------------------ épingles (projetées depuis la 3D)
const TOP_H = { 1: 18, 2: 26, 3: 20, 4: 14, 5: 116, 6: 8, 7: 22, 8: 24, 9: 10, 10: 6, 11: 24, 12: 18, 13: 16, 14: 6, 15: 14, 16: 16 };
const anchor = (id) => {
  const l = L(id);
  const y = id === 6 ? groundY(l.x, l.z) : l.y;
  return [l.x, y, l.z, TOP_H[id] || 10];
};
const RIV = { lub: [-1843, 1194, 'Rivière Lubumbashi'], kaf: [194, 5330, 'Rivière Kafubu'] };
const PINS = [];
const addPin = (key, pos, name, sub, t0, t1, opt = {}) => PINS.push({ key, pos, name, sub, t0, t1, stem: opt.stem ?? 90, small: !!opt.small, side: opt.side || 0 });
addPin('terril1', anchor(6), 'Le terril', 'Gécamines · visible dans le relief', 25.6, 29.9, { stem: 70 });
addPin('lub', [RIV.lub[0], groundY(RIV.lub[0], RIV.lub[1]), RIV.lub[1], 4], RIV.lub[2], 'Cours d\'eau', 32.0, 37.6, { stem: 60 });
addPin('kaf', [RIV.kaf[0], groundY(RIV.kaf[0], RIV.kaf[1]), RIV.kaf[1], 4], RIV.kaf[2], 'Cours d\'eau', 32.6, 37.6, { stem: 60 });
const OVER = [[1, 'Centre-ville', 40], [5, 'Gécamines', 34], [7, 'TP Mazembe', 30], [8, 'Kenya', 34], [11, 'Golf · Karavia', 34], [12, 'UNILU', 34], [13, 'Aéroport de la Luano', 34]];
OVER.filter(([id]) => id !== 13).forEach(([id, nm, stem], k) => addPin('ov' + id, anchor(id), nm, '', 66.8 + k * 0.25, 69.4, { small: true, stem }));
addPin('t1', anchor(1), L(1).name, L(1).sub, 70.6, 74.3);
addPin('t2', anchor(2), 'Cathédrale Sts-Pierre-et-Paul', L(2).sub, 75.6, 79.8, { stem: 120 });
addPin('t3', anchor(3), 'Gouvernorat', 'Haut-Katanga', 76.1, 79.8, { stem: 60 });
addPin('t4', anchor(4), L(4).name, L(4).sub, 81.1, 84.8);
addPin('t5', anchor(5), L(5).name, L(5).sub, 86.0, 92.8, { stem: 50 });
addPin('t6', anchor(6), L(6).name, L(6).sub, 89.6, 92.8, { stem: 60 });
addPin('t7', anchor(7), L(7).name, L(7).sub, 94.1, 97.8);
addPin('t8', anchor(8), L(8).name, L(8).sub, 99.1, 103.8, { stem: 110 });
addPin('t9', anchor(9), L(9).name, L(9).sub, 99.7, 103.8, { stem: 60 });
addPin('t10', anchor(10), 'Golf Club', 'Quartier Golf', 105.6, 109.3, { stem: 60 });
addPin('t11', anchor(11), L(11).name, L(11).sub, 105.1, 109.3, { stem: 110 });
addPin('t12', anchor(12), L(12).name, L(12).sub, 110.6, 114.3);
addPin('t13', anchor(13), 'Aéroport de la Luano', 'International · FBM', 115.6, 119.8);

const pinRoot = $('#pins');
for (const p of PINS) {
  const el = document.createElement('div');
  el.className = 'pin' + (p.small ? ' small' : '');
  el.innerHTML = `<div class="stem" style="height:${p.stem}px"></div><div class="dot"></div><div class="card" style="bottom:${p.stem + 8}px"><div class="nm">${p.name}</div>${p.sub ? `<div class="sb">${p.sub}</div>` : ''}</div>`;
  pinRoot.appendChild(el); p.el = el;
}
const ease = (x) => 1 - Math.pow(1 - x, 3);
function syncPins(t) {
  for (const p of PINS) {
    if (t < p.t0 - 0.05 || t > p.t1 + 0.4) { p.el.style.opacity = 0; continue; }
    const [x, y, z, h] = p.pos;
    const s = T.project(x, y * st.exag + h, z);
    const fi = Math.max(0, Math.min(1, (t - p.t0) / 0.5)), fo = Math.max(0, Math.min(1, (p.t1 + 0.35 - t) / 0.35));
    const vis = s.ok && s.x > -200 && s.x < W + 200 && s.y > -100 && s.y < H + 300;
    p.el.style.opacity = vis ? Math.min(ease(fi), fo) : 0;
    p.el.style.transform = `translate(${s.x}px, ${s.y + (1 - ease(fi)) * 18}px)`;
  }
  // radar sur la Poste
  const r = T.project(0, L(1).y * st.exag, 33);
  $('#radar').style.transform = `translate(${r.x}px, ${r.y}px)`;
}

// ------------------------------------------------------------------ rendu
tl.progress(1).progress(0);
function seek(t) {
  tl.time(Math.min(t, DUR - 0.001));
  apply();
  T.render();
  syncCaption(t); syncTop(t); syncPins(t);
}
window.seek = seek;
window.DUR = DUR;
await document.fonts.ready;
seek(0);
window.READY = true;

// aperçu en direct (sans ?render) : lecture en temps réel, espace = pause, flèches = ±2 s
if (!location.search.includes('render')) {
  let t = parseFloat(new URLSearchParams(location.search).get('t') || '0'), playing = true, last = performance.now();
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') playing = !playing;
    if (e.code === 'ArrowRight') t += 2; if (e.code === 'ArrowLeft') t = Math.max(0, t - 2);
  });
  const loop = (now) => { if (playing) t = (t + (now - last) / 1000) % DUR; last = now; seek(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
