if (!self.maplibregl) {
  // la bibliothèque de carte vient d'unpkg.com : sans connexion vers ce site, dire quoi faire au lieu de rester bloqué
  document.getElementById('splashTxt').textContent = 'La carte n’a pas pu se charger (connexion trop faible ou coupée). Rechargez la page pour réessayer.';
  Object.assign(document.getElementById('splashBar').style, { width: '100%', background: '#9c4a1f' });
} else {
// ============================================================ outils
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('fr-FR');
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const DATA = new URL('data/', location.href).href;

const GROUPS = {
  visite: { label: 'Lieux à visiter', short: 'À visiter', color: '#c4622d' },
  culte: { label: 'Églises et lieux de culte', short: 'Églises', color: '#7657b0' },
  ecole: { label: 'Écoles et universités', short: 'Écoles', color: '#2f78b5' },
  sante: { label: 'Santé', short: 'Santé', color: '#d0423b' },
  hotel: { label: 'Hôtels', short: 'Hôtels', color: '#b0437f' },
  resto: { label: 'Restaurants et bars', short: 'Restaurants', color: '#d9821a' },
  commerce: { label: 'Commerces', short: 'Commerces', color: '#2f8a63' },
  banque: { label: 'Banques et finances', short: 'Banques', color: '#1f6f64' },
  admin: { label: 'Administrations et services publics', short: 'Administrations', color: '#56677a' },
  sport: { label: 'Sport et loisirs', short: 'Sport', color: '#4a9238' },
  transport: { label: 'Transport', short: 'Transport', color: '#3b5ca6' },
  services: { label: 'Autres services', short: 'Services', color: '#85796c' },
};
const SRC = { O: 'OpenStreetMap', G: 'Google Open Buildings', M: 'Microsoft ML Buildings' };

// ============================================================ Plus Codes
const ALPH = '23456789CFGHJMPQRVWX';
function decodePlus(code) {
  const c = code.replace('+', '').toUpperCase();
  const res = [20, 1, 0.05, 0.0025, 0.000125];
  let lat = -90, lon = -180, n = Math.min(5, Math.floor(c.length / 2)), sLat = res[n - 1], sLon = res[n - 1];
  for (let p = 0; p < n; p++) { lat += ALPH.indexOf(c[2 * p]) * res[p]; lon += ALPH.indexOf(c[2 * p + 1]) * res[p]; }
  if (c.length > 10) { const d = ALPH.indexOf(c[10]); sLat = res[4] / 5; sLon = res[4] / 4; lat += Math.floor(d / 4) * sLat; lon += (d % 4) * sLon; }
  return { lat: lat + sLat / 2, lon: lon + sLon / 2 };
}
const PLUS_RE = /^([23456789CFGHJMPQRVWX]{4}|[23456789CFGHJMPQRVWX]{8})\+([23456789CFGHJMPQRVWX]{2,3})$/i;

// ============================================================ chargement du répertoire (avec progression)
const splashBar = $('#splashBar'), splashTxt = $('#splashTxt');
async function loadIndex() {
  const r = await fetch(DATA + 'index.json');
  const total = +r.headers.get('content-length') || 0;
  const reader = r.body.getReader(); const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    parts.push(value); got += value.length;
    splashTxt.textContent = `Chargement du répertoire… ${fmt(got / 1024)} Ko`;
    splashBar.style.width = (total ? Math.min(90, 90 * got / total) : Math.min(85, got / 7000)) + '%';
  }
  return JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
}
const indexP = loadIndex();
let IX, TILES, KINDS, PREFIX, POIS_BY_B = new Map();

// ============================================================ tuiles et polices servies depuis les fichiers du site
const cache = new Map();
function bundle(url) {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    cache.set(url, p);
    if (cache.size > 80) cache.delete(cache.keys().next().value);
  }
  return p;
}
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const gunzip = (u8) => (u8[0] === 0x1f && u8[1] === 0x8b
  ? new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : Promise.resolve(u8.buffer));
const EMPTY = () => ({ data: new ArrayBuffer(0) });
maplibregl.addProtocol('lsh', async (params) => {
  await indexP;
  const [z, x, y] = params.url.match(/(\d+)\/(\d+)\/(\d+)/).slice(1).map(Number);
  if (!TILES.has(`${z}/${x}/${y}`)) return EMPTY();
  const file = z === 15 ? `t/15/${x >> 1}-${y >> 1}.json` : `t/${z}/${x}-${y}.json`;
  const s = (await bundle(DATA + file))[`${x}-${y}`];
  return s ? { data: await gunzip(b64(s)) } : EMPTY();
});
const FONTS = { 'Noto Sans Regular': 'regular', 'Noto Sans Medium': 'medium', 'Noto Sans Italic': 'italic' };
const RANGES = new Set(['0-255', '256-511', '512-767', '768-1023', '7680-7935', '8192-8447', '8448-8703']);
maplibregl.addProtocol('lshg', async (params) => {
  const m = decodeURIComponent(params.url).match(/lshg:\/\/([^/]+)\/(\d+-\d+)/);
  const f = m && FONTS[m[1].split(',')[0]];
  if (!f || !RANGES.has(m[2])) return EMPTY();
  const d = await bundle(`${DATA}glyphs/${f}-${m[2]}.json`);
  return d.d ? { data: b64(d.d).buffer } : EMPTY();
});

// ============================================================ couleurs de la carte (jour / nuit)
const PAL = {
  light: { bg: '#f2eee7', park: '#cfe4bf', grass: '#dcead0', farm: '#eae9d3', cem: '#d9e1cf', school: '#f1e4d0', hosp: '#f4dada',
    ind: '#e4dee4', mil: '#e9dfd6', air: '#e2dfe9', water: '#9fcdee', wline: '#7cbae5', wtext: '#356f9f',
    road: '#ffffff', rcase: '#d6cdc0', major: '#f9d47f', mcase: '#d29f45', sec: '#fde6ad', scase: '#dcb867', path: '#bfae99', rail: '#9b9289',
    bati: '#dbd2c5', b: '#ddd4c7', bl: '#c5b9aa', ext: '#e6dfd5', zone: '#9a8673', label: '#3a3029', soft: '#7b6d61', halo: '#ffffff',
    k: { 1: '#e0d7ca', 2: '#f1dcc0', 3: '#e6d8c6', 4: '#d8cbe8', 5: '#cbdcf0', 6: '#f1cfcf', 7: '#d8d4dc', 8: '#d3d9e1', 9: '#e9cfe0', 10: '#f3dbbd', 11: '#d1e5c6', 12: '#cfd8ea' } },
  dark: { bg: '#1e1c1a', park: '#22301f', grass: '#252e21', farm: '#2a2a22', cem: '#252b22', school: '#2f2a23', hosp: '#352526',
    ind: '#29262b', mil: '#2c2723', air: '#28262d', water: '#1d3b55', wline: '#2a5a80', wtext: '#8ec0e8',
    road: '#3b3732', rcase: '#2a2724', major: '#6e5528', mcase: '#4d3b1c', sec: '#5a4a2c', scase: '#3d3220', path: '#5b5147', rail: '#6c645c',
    bati: '#35312d', b: '#37332f', bl: '#4a443e', ext: '#46413b', zone: '#8c7b6b', label: '#e9e1d7', soft: '#b0a497', halo: '#1e1c1a',
    k: { 1: '#3a3530', 2: '#4a3d2c', 3: '#40382f', 4: '#3d3550', 5: '#2f3d50', 6: '#4c2f30', 7: '#38353d', 8: '#343a43', 9: '#4a3343', 10: '#4d3c26', 11: '#33442c', 12: '#303a4d' } },
};
const CU = '#c4622d', CU_DARK = '#8e3f17';
const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
let P = dark() ? PAL.dark : PAL.light;

const kindColor = (p, ext) => ['match', ['get', 'k'], ...Object.entries(p.k).flatMap(([k, c]) => [+k, c]), ext ? p.ext : p.b];
const RW = ['match', ['get', 'c'], ['motorway', 'trunk', 'primary'], 1.7, 'secondary', 1.45, 'tertiary', 1.2,
  ['residential', 'unclassified', 'living_street', 'unknown'], 1, ['service', 'track'], 0.6, 0.45];
const width = (k, add = 0) => ['interpolate', ['exponential', 1.7], ['zoom'], 10, ['*', RW, 0.35 * k], 13, ['+', ['*', RW, 1.3 * k], add * 0.4],
  16, ['+', ['*', RW, 5 * k], add], 19, ['+', ['*', RW, 22 * k], add * 1.5]];
const MAJOR = ['match', ['get', 'c'], ['motorway', 'trunk', 'primary'], true, false];
const SEC = ['match', ['get', 'c'], ['secondary'], true, false];
const PATHS = ['match', ['get', 'c'], ['path', 'footway', 'steps', 'cycleway', 'pedestrian'], true, false];
const LU = (p) => ['match', ['get', 'c'], ['park', 'village_green', 'garden', 'nature_reserve', 'pitch', 'stadium', 'playground', 'track'], p.park,
  ['grass', 'allotments'], p.grass, ['farmland', 'farmyard'], p.farm, 'cemetery', p.cem, ['school', 'education', 'university'], p.school,
  'hospital', p.hosp, ['industrial', 'works', 'brownfield', 'landfill', 'quarry', 'railway', 'construction', 'substation', 'storage_tank'], p.ind,
  ['military', 'barracks'], p.mil, ['apron', 'taxiway'], p.air, ['retail', 'commercial', 'parking'], p.ind, 'rgba(0,0,0,0)'];

function layers(p) {
  const NONE = ['==', ['id'], -1];
  return [
    { id: 'fond', type: 'background', paint: { 'background-color': p.bg } },
    { id: 'sol', type: 'fill', source: 'v', 'source-layer': 'sol', filter: ['!=', ['geometry-type'], 'LineString'], paint: { 'fill-color': LU(p), 'fill-opacity': 0.9 } },
    { id: 'piste', type: 'line', source: 'v', 'source-layer': 'sol', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': p.air, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2, 17, 22] } },
    { id: 'eau', type: 'fill', source: 'v', 'source-layer': 'eau', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': p.water } },
    { id: 'eau-l', type: 'line', source: 'v', 'source-layer': 'eau', filter: ['==', ['geometry-type'], 'LineString'],
      paint: { 'line-color': p.wline, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, ['match', ['get', 'c'], 'river', 1.6, 0.6], 16, ['match', ['get', 'c'], 'river', 7, 2.5]] } },
    { id: 'zone-f', type: 'fill', source: 'v', 'source-layer': 'zones', filter: ['==', 'n', '§'], paint: { 'fill-color': CU, 'fill-opacity': 0.07 } },
    { id: 'sat', type: 'raster', source: 'sat', layout: { visibility: 'none' }, paint: { 'raster-opacity': 1 } },
    { id: 'chemin', type: 'line', source: 'v', 'source-layer': 'routes', minzoom: 14, filter: PATHS,
      paint: { 'line-color': p.path, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 0.8, 18, 2], 'line-dasharray': [2, 1.5] } },
    { id: 'route-c', type: 'line', source: 'v', 'source-layer': 'routes', minzoom: 12, filter: ['!', PATHS], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['case', MAJOR, p.mcase, SEC, p.scase, p.rcase], 'line-width': width(1, 2) } },
    { id: 'route', type: 'line', source: 'v', 'source-layer': 'routes', filter: ['!', PATHS], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['case', MAJOR, p.major, SEC, p.sec, p.road], 'line-width': width(1) } },
    { id: 'route-sel', type: 'line', source: 'v', 'source-layer': 'routes', filter: ['==', 'n', '§'], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': CU, 'line-width': width(1, 3), 'line-opacity': 0.9 } },
    { id: 'rail', type: 'line', source: 'v', 'source-layer': 'rail', paint: { 'line-color': p.rail, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.8, 16, 2.2], 'line-dasharray': [3, 2] } },
    { id: 'bati', type: 'fill', source: 'v', 'source-layer': 'bati', maxzoom: 15, paint: { 'fill-color': p.bati, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13.5, 0, 14.3, 1] } },
    { id: 'bat', type: 'fill', source: 'v', 'source-layer': 'batiments', minzoom: 15, paint: { 'fill-color': kindColor(p), 'fill-outline-color': p.bl } },
    { id: 'bat-l', type: 'line', source: 'v', 'source-layer': 'batiments', minzoom: 16, paint: { 'line-color': p.bl, 'line-width': ['interpolate', ['linear'], ['zoom'], 16, 0.4, 19, 1.2] } },
    { id: 'bati-3d', type: 'fill-extrusion', source: 'v', 'source-layer': 'bati', maxzoom: 15, layout: { visibility: 'none' },
      paint: { 'fill-extrusion-color': p.ext, 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.9 } },
    { id: 'bat-3d', type: 'fill-extrusion', source: 'v', 'source-layer': 'batiments', minzoom: 15, layout: { visibility: 'none' },
      paint: { 'fill-extrusion-color': kindColor(p, true), 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.94, 'fill-extrusion-vertical-gradient': true } },
    { id: 'sel', type: 'fill', source: 'v', 'source-layer': 'batiments', filter: NONE, paint: { 'fill-color': CU, 'fill-opacity': 0.85 } },
    { id: 'sel-z14', type: 'fill', source: 'v', 'source-layer': 'bati', maxzoom: 15, filter: NONE, paint: { 'fill-color': CU } },
    { id: 'sel-l', type: 'line', source: 'v', 'source-layer': 'batiments', filter: NONE, paint: { 'line-color': CU_DARK, 'line-width': 2 } },
    { id: 'sel-3d', type: 'fill-extrusion', source: 'v', 'source-layer': 'batiments', filter: NONE, layout: { visibility: 'none' },
      paint: { 'fill-extrusion-color': CU, 'fill-extrusion-height': ['+', ['get', 'h'], 0.4], 'fill-extrusion-opacity': 1 } },
    ...[['c', 9], ['q', 12], ['s', 14]].map(([t, z]) => ({ id: 'zone-' + t, type: 'line', source: 'v', 'source-layer': 'zones', minzoom: z,
      filter: ['==', ['get', 't'], t], paint: { 'line-color': p.zone, 'line-opacity': t === 'c' ? 0.75 : 0.45, 'line-dasharray': [3, 2],
        'line-width': t === 'c' ? ['interpolate', ['linear'], ['zoom'], 9, 1, 15, 2.4] : 0.9 } })),
    { id: 'zone-sel', type: 'line', source: 'v', 'source-layer': 'zones', filter: ['==', 'n', '§'], paint: { 'line-color': CU, 'line-width': 2.5 } },
    ...['line', 'point'].map((pl) => ({ id: 'eau-n-' + pl, type: 'symbol', source: 'v', 'source-layer': 'eau', minzoom: 13,
      filter: ['all', ['has', 'n'], ['==', ['geometry-type'], pl === 'line' ? 'LineString' : 'Polygon']],
      layout: { 'symbol-placement': pl, 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Italic'], 'text-size': 12, 'symbol-spacing': 400 },
      paint: { 'text-color': p.wtext, 'text-halo-color': p.halo, 'text-halo-width': 1.2 } })),
    { id: 'route-n', type: 'symbol', source: 'v', 'source-layer': 'routes', filter: ['has', 'n'],
      minzoom: 14, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 14, 10.5, 18, 13.5], 'symbol-spacing': 320, 'text-max-angle': 35 },
      paint: { 'text-color': p.soft, 'text-halo-color': p.halo, 'text-halo-width': 1.4 } },
    ...[['c', 9, 14], ['q', 12, 16.5], ['s', 14.2, 24]].map(([t, z0, z1]) => ({ id: 'noms-' + t, type: 'symbol', source: 'v', 'source-layer': 'noms',
      minzoom: z0, maxzoom: z1, filter: ['==', ['get', 't'], t],
      layout: { 'text-field': t === 'c' ? ['upcase', ['get', 'n']] : ['get', 'n'], 'text-font': [t === 's' ? 'Noto Sans Regular' : 'Noto Sans Medium'],
        'text-size': t === 'c' ? ['interpolate', ['linear'], ['zoom'], 10, 12, 13, 16] : t === 'q' ? 13.5 : 11.5,
        'text-letter-spacing': t === 'c' ? 0.12 : 0.02, 'text-padding': 4 },
      paint: { 'text-color': t === 'q' ? p.label : p.soft, 'text-halo-color': p.halo, 'text-halo-width': 1.6 } })),
    { id: 'lieux', type: 'symbol', source: 'v', 'source-layer': 'lieux',
      layout: { 'icon-image': ['concat', 'g-', ['get', 'g']], 'icon-size': ['interpolate', ['linear'], ['zoom'], 13, ['case', ['has', 'l'], 1.05, 0.8], 17, ['case', ['has', 'l'], 1.15, 1]],
        'text-field': ['get', 'n'], 'text-font': ['case', ['has', 'l'], ['literal', ['Noto Sans Medium']], ['literal', ['Noto Sans Regular']]],
        'text-size': ['case', ['has', 'l'], 13.5, 12], 'text-max-width': 9, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'],
        'text-radial-offset': 1.05, 'text-justify': 'auto', 'text-optional': true, 'icon-allow-overlap': false,
        'symbol-sort-key': ['case', ['has', 'l'], 0, ['-', 100, ['get', 'r']]] },
      paint: { 'text-color': ['match', ['get', 'g'], ...Object.entries(GROUPS).flatMap(([g, v]) => [g, v.color]), p.label],
        'text-halo-color': p.halo, 'text-halo-width': 1.6 } },
    { id: 'moi', type: 'circle', source: 'moi', paint: { 'circle-radius': 8, 'circle-color': '#2f78b5', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } },
  ];
}

// ============================================================ icônes des catégories (dessinées, sans fichier image)
function drawIcon(g) {
  const s = 48, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const c = cv.getContext('2d');
  c.fillStyle = GROUPS[g].color; c.strokeStyle = '#fff'; c.lineWidth = 3;
  c.beginPath(); c.arc(24, 24, 21, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
  const P = (d) => { const p = new Path2D(d); return p; };
  ({
    visite: () => c.fill(P('M24 11l3.8 8.2 8.9 1-6.6 6 1.9 8.8L24 30.6l-8 4.4 1.9-8.8-6.6-6 8.9-1z')),
    culte: () => { c.fillRect(21.5, 11, 5, 26); c.fillRect(15, 17, 18, 5); },
    ecole: () => { c.fill(P('M24 13 9 20l15 7 15-7z')); c.fill(P('M15 24v6c0 3 4.5 5 9 5s9-2 9-5v-6l-9 4z')); },
    sante: () => { c.fillRect(21, 13, 6, 22); c.fillRect(13, 21, 22, 6); },
    hotel: () => { c.fillRect(12, 15, 4, 20); c.fillRect(12, 26, 24, 4); c.fillRect(32, 22, 4, 13); c.fillRect(18, 20, 14, 6); c.beginPath(); c.arc(20, 21, 3, 0, 7); c.fill(); },
    resto: () => { c.beginPath(); c.moveTo(18, 12); c.lineTo(18, 36); c.moveTo(14, 12); c.lineTo(14, 19); c.quadraticCurveTo(18, 23, 22, 19); c.lineTo(22, 12); c.moveTo(30, 36); c.lineTo(30, 12); c.quadraticCurveTo(35, 16, 34, 24); c.lineTo(30, 24); c.stroke(); },
    commerce: () => { c.fillRect(13, 19, 22, 17); c.beginPath(); c.arc(24, 19, 5.5, Math.PI, 0); c.stroke(); },
    banque: () => { c.fill(P('M24 11 11 18h26z')); for (const x of [14, 22, 30]) c.fillRect(x, 20, 4, 12); c.fillRect(11, 33, 26, 3); },
    admin: () => { c.fillRect(15, 11, 3, 26); c.fill(P('M18 12h15l-3 5 3 5H18z')); },
    sport: () => { c.beginPath(); c.arc(24, 24, 10, 0, 7); c.stroke(); c.beginPath(); c.moveTo(14, 24); c.lineTo(34, 24); c.moveTo(24, 14); c.quadraticCurveTo(17, 24, 24, 34); c.stroke(); },
    transport: () => c.fill(P('M24 10c1.5 0 2.5 1.4 2.5 3v7l10 6v3l-10-3v6l3 2.5V37L24 35.5 18.5 37v-2.5l3-2.5v-6l-10 3v-3l10-6v-7c0-1.6 1-3 2.5-3z')),
    services: () => { c.fillRect(14, 19, 20, 15); c.strokeRect(20, 14, 8, 5); },
  })[g]();
  return c.getImageData(0, 0, s, s);
}

// ============================================================ carte
const map = new maplibregl.Map({
  container: 'map', center: [27.4790, -11.6655], zoom: 14.6, minZoom: 10, maxZoom: 19.5, maxPitch: 70,
  maxBounds: [[27.25, -11.86], [27.72, -11.46]], attributionControl: false, hash: false,
  style: { version: 8, glyphs: 'lshg://{fontstack}/{range}',
    sources: {
      v: { type: 'vector', tiles: ['lsh://{z}/{x}/{y}'], minzoom: 9, maxzoom: 15, bounds: [27.33, -11.82, 27.62, -11.5],
        attribution: '© <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a> · <a href="https://overturemaps.org">Overture Maps</a> · Google Open Buildings · Microsoft' },
      sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19,
        attribution: 'Imagerie © Esri, Maxar, Earthstar Geographics' },
      moi: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
    },
    layers: layers(P) },
});
map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
map.on('styleimagemissing', (e) => { const g = e.id.slice(2); if (GROUPS[g] && !map.hasImage(e.id)) map.addImage(e.id, drawIcon(g), { pixelRatio: 2 }); });

function applyTheme() {
  P = dark() ? PAL.dark : PAL.light;
  for (const l of layers(P)) for (const [k, v] of Object.entries(l.paint || {})) if (/color/.test(k) && map.getLayer(l.id)) map.setPaintProperty(l.id, k, v);
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

// ============================================================ état, sélection
let sel = null;          // { id } bâtiment sélectionné
let is3d = false;
const NONE = ['==', ['id'], -1];
function highlight(id) {
  const f = id == null ? NONE : ['==', ['id'], id];
  for (const l of ['sel', 'sel-l', 'sel-3d', 'sel-z14']) map.setFilter(l, f);
}
function highlightZone(z) {
  const f = z ? ['all', ['==', ['get', 't'], z.t], ['==', ['get', 'n'], z.n], ...(z.c ? [['==', ['get', 'c'], z.c]] : [])] : ['==', 'n', '§'];
  map.setFilter('zone-sel', f); map.setFilter('zone-f', f);
}
function highlightStreet(name) { map.setFilter('route-sel', name ? ['==', ['get', 'n'], name] : ['==', 'n', '§']); }
function clearMarks() { highlight(null); highlightZone(null); highlightStreet(null); sel = null; nav++; }
let hashSelf = '', nav = 0;
function setHash(h) { hashSelf = h; if (location.hash.slice(1) !== h) location.hash = h; }

const panel = $('#panel'), body = $('#panelBody');
let rows = [];
function show(html, opts = {}) {
  body.innerHTML = html; panel.classList.remove('off'); panel.scrollTop = 0;
  if (opts.full) panel.classList.add('full'); else panel.classList.remove('full');
  rows = opts.rows || [];
}
$('#grab').addEventListener('click', () => panel.classList.toggle('full'));
addEventListener('claude:export', (e) => e.detail?.setRows?.('#panelBody', rows));

const toast = (t) => { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 3800); };
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); } catch { toast('Copie impossible ici : ' + text); }
}
const ic = (g, txt = '') => `<span class="ic" style="background:${GROUPS[g]?.color || '#85796c'}">${txt}</span>`;
const kick = (g, label) => `<span class="kicker"><i style="background:${GROUPS[g]?.color || '#85796c'}"></i>${esc(label)}</span>`;
const isMobile = () => matchMedia('(max-width:720px)').matches;
const pad = () => isMobile() ? { top: 140, bottom: innerHeight * 0.48, left: 30, right: 30 } : { top: 60, bottom: 60, left: 440, right: 80 };
function flyTo(lon, lat, zoom = 17.5) { map.flyTo({ center: [lon, lat], zoom: Math.max(zoom, map.getZoom() > zoom ? map.getZoom() : zoom), padding: pad(), speed: 1.6, pitch: is3d ? 55 : 0 }); }
function fit(b) { map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad(), maxZoom: 17, duration: 900 }); }

// ============================================================ fiche d'un bâtiment
function buildingFacts(p, id) {
  const kind = KINDS[p.k] || 'Bâtiment';
  const ll = decodePlus(PREFIX + p.pc);
  const lat = ll.lat.toFixed(5), lon = ll.lon.toFixed(5);
  const quart = p.sq ? `${p.sq}, ${p.q}` : p.q;
  const addr = [p.s ? `${p.s}${p.sd > 25 ? ` (à ${p.sd} m)` : ''}` : null, quart ? `Quartier ${quart}` : null,
    p.c ? `Commune ${p.c}` : 'Hors des communes connues'].filter(Boolean);
  const floors = Math.max(1, Math.round(p.h / 3.2));
  const inside = POIS_BY_B.get(id) || [];
  return { kind, lat, lon, addr, html: `
    <div class="code"><div><small>Code du bâtiment (Plus Code)</small><b>${esc(p.pc)}</b><small>Valable dans Google Maps : « ${esc(p.pc)} Lubumbashi »</small></div>
      <button class="btn" data-copy="${esc(p.pc)} Lubumbashi">Copier</button></div>
    <div class="facts">
      <div><small>Surface au sol</small><b>${fmt(p.a)} m²</b></div>
      <div><small>Hauteur</small><b>${p.hk ? `${p.h} m (mesurée)` : `≈ ${p.h} m (estimée)`}</b></div>
      <div><small>Niveaux</small><b>${p.hk ? floors : '≈ ' + floors}</b></div>
      <div><small>Type</small><b>${esc(p.k ? kind : 'Non renseigné')}</b></div>
      <div><small>Coordonnées</small><b>${lat}, ${lon}</b></div>
      <div><small>Source du contour</small><b>${esc(SRC[p.src] || 'Inconnue')}</b></div>
    </div>
    ${p.st ? `<p class="note">Fait partie de : <b>${esc(p.st)}</b></p>` : ''}
    ${inside.length ? `<h3>Dans ce bâtiment</h3><div class="list">${inside.map(poiRow).join('')}</div>` : ''}
    <div class="actions">
      <a class="btn main" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" rel="noopener">Itinéraire</a>
      <button class="btn" data-copy="${esc(p.n ? p.n + ' — ' : '')}${esc(p.pc)} Lubumbashi${addr.length ? ' — ' + esc(addr.join(', ')) : ''} — https://www.google.com/maps/search/?api=1&query=${lat},${lon}">Partager</button>
      <a class="btn" href="https://www.openstreetmap.org/#map=19/${lat}/${lon}" target="_blank" rel="noopener">OpenStreetMap</a>
    </div>` };
}
function showBuilding(id, p) {
  clearMarks(); sel = { id }; highlight(id);
  const f = buildingFacts(p, id);
  const g = { 4: 'culte', 5: 'ecole', 6: 'sante', 9: 'hotel', 10: 'resto', 2: 'commerce', 8: 'admin', 11: 'sport', 12: 'transport' }[p.k] || 'services';
  show(`${kick(p.k ? g : 'services', p.k ? f.kind : 'Bâtiment')}
    <h2>${esc(p.n || (p.k && p.k !== 1 ? f.kind : 'Bâtiment sans nom'))}</h2>
    <p class="addr">${esc(f.addr.join(' · '))}</p>${f.html}
    ${p.n ? '' : '<p class="note">Ce bâtiment n\'a pas encore de nom dans les données ouvertes.</p>'}`,
  { rows: [{ Code: p.pc, Nom: p.n || '', Adresse: f.addr.join(', '), 'Surface (m²)': p.a, 'Hauteur (m)': p.h }] });
  setHash('b-' + p.pc.replace('+', ''));
}
// trouve le bâtiment sous un point une fois les tuiles détaillées chargées
function pickAt(lngLat, tries = 0, tk = nav) {
  if (tk !== nav) return;
  const pt = map.project(lngLat);
  const box = [[pt.x - 3, pt.y - 3], [pt.x + 3, pt.y + 3]];
  const f = map.queryRenderedFeatures(box, { layers: ['bat', 'bat-3d'] })[0];
  if (f) return showBuilding(f.id, f.properties);
  if (tries < 6) setTimeout(() => pickAt(lngLat, tries + 1, tk), 500);
  else toast('Aucun bâtiment répertorié à cet endroit.');
}
function selectById(id) {
  const fs = map.querySourceFeatures('v', { sourceLayer: 'batiments', filter: ['==', ['id'], id] });
  if (fs.length) return fs[0].properties;
  return null;
}

// ============================================================ lieux
function poiRow(i) {
  const p = IX.pois[i];
  return `<button class="row" data-poi="${i}">${ic(p[1])}<span class="t"><b>${esc(p[0])}</b><small>${esc([p[2], p[6] || p[7]].filter(Boolean).join(' · '))}</small></span></button>`;
}
function showPoi(i) {
  const p = IX.pois[i];
  const [name, g, lab, lon, lat, b, q, c, tel, web, adr] = p;
  clearMarks(); if (b >= 0) { sel = { id: b }; highlight(b); }
  flyTo(lon, lat, 17.6);
  const tk = nav;
  const html = () => {
    if (tk !== nav) return;
    const props = b >= 0 ? selectById(b) : null;
    const f = props ? buildingFacts(props, b) : null;
    show(`${kick(g, lab)}<h2>${esc(name)}</h2>
      <p class="addr">${esc([q ? 'Quartier ' + q : null, c ? 'Commune ' + c : null].filter(Boolean).join(' · ') || 'Lubumbashi')}</p>
      ${adr ? `<p class="note">Adresse indiquée : ${esc(adr)}</p>` : ''}
      ${tel || web ? `<div class="facts">${tel ? `<div><small>Téléphone</small><b><a href="tel:${esc(tel)}">${esc(tel)}</a></b></div>` : ''}${web ? `<div><small>Site ou page</small><b><a href="${esc(web)}" target="_blank" rel="noopener">Ouvrir</a></b></div>` : ''}</div>` : ''}
      ${f ? `<h3>Le bâtiment</h3><p class="addr">${esc(f.addr.join(' · '))}</p>${f.html}` : `<div class="actions"><a class="btn main" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" rel="noopener">Itinéraire</a></div>`}
      <p class="note">Informations issues d'Overture Maps ; elles peuvent être incomplètes ou anciennes.</p>`,
    { rows: [{ Nom: name, Catégorie: lab, Quartier: q || '', Commune: c || '', Téléphone: tel || '', Adresse: adr || '' }] });
  };
  html();
  if (b >= 0) map.once('idle', html);
  setHash('lieu-' + i);
}
function showLandmark(l) {
  clearMarks(); if (l.b >= 0) { sel = { id: l.b }; highlight(l.b); }
  flyTo(l.p[0], l.p[1], l.id === 12 || l.id === 13 ? 15.6 : 16.8);
  const tk = nav;
  const html = () => {
    if (tk !== nav) return;
    const props = l.b >= 0 ? selectById(l.b) : null;
    const f = props ? buildingFacts(props, l.b) : null;
    show(`${kick('visite', 'Lieu à visiter')}<h2>${esc(l.n)}</h2>
      <p class="addr">${esc([l.q ? 'Quartier ' + l.q : null, l.c ? 'Commune ' + l.c : null].filter(Boolean).join(' · '))}</p>
      <p>${esc(l.d)}</p>
      ${f ? `<h3>Le bâtiment</h3>${f.html}` : `<div class="actions"><a class="btn main" href="https://www.google.com/maps/dir/?api=1&destination=${l.p[1]},${l.p[0]}" target="_blank" rel="noopener">Itinéraire</a></div>`}`,
    { rows: [{ Nom: l.n, Description: l.d, Quartier: l.q || '', Commune: l.c || '' }] });
  };
  html();
  if (l.b >= 0) map.once('idle', html);
  setHash('visite-' + l.id);
}

// ============================================================ zones et avenues
function showZone(z) {
  clearMarks();
  const t = z.isCommune ? 'c' : z.pq ? 's' : 'q';
  highlightZone({ t, n: z.n, c: t === 'c' ? null : z.c });
  fit(z.b);
  const inB = (p) => p[3] >= z.b[0] && p[3] <= z.b[2] && p[4] >= z.b[1] && p[4] <= z.b[3];
  const inZone = IX.pois.map((p, i) => [p, i]).filter(([p]) => t === 'c' ? p[7] === z.n : t === 'q' ? p[6] === z.n && p[7] === z.c : p[6] === z.pq && inB(p));
  const subs = t === 'c' ? IX.quartiers.filter((q) => q.c === z.n && !q.pq) : IX.quartiers.filter((q) => q.pq === z.n && q.c === z.c);
  show(`${kick('services', t === 'c' ? 'Commune' : 'Quartier')}<h2>${esc(z.n)}</h2>
    <p class="addr">${esc(t === 'c' ? 'Ville de Lubumbashi' : `${z.pq ? z.pq + ' · ' : ''}Commune ${z.c}`)}</p>
    <div class="big"><div><b>${fmt(z.nb)}</b><small>bâtiments répertoriés</small></div><div><b>${fmt(inZone.length)}</b><small>lieux connus</small></div></div>
    ${subs.length ? `<h3>${t === 'c' ? 'Quartiers' : 'Sous-quartiers'}</h3><div class="list">${subs.map((q) => zoneRow(q)).join('')}</div>` : ''}
    ${inZone.length ? `<h3>Lieux</h3><div class="list">${inZone.slice(0, 150).map(([, i]) => poiRow(i)).join('')}</div>` : ''}`,
  { rows: inZone.map(([p]) => ({ Nom: p[0], Catégorie: p[2], Quartier: p[6] || '', Commune: p[7] || '' })) });
  setHash((t === 'c' ? 'commune-' : 'quartier-') + (t === 'c' ? IX.communes.indexOf(z) : IX.quartiers.indexOf(z)));
}
function zoneRow(q) {
  const i = IX.quartiers.indexOf(q);
  return `<button class="row" data-q="${i}">${ic('services', esc(q.n[0]))}<span class="t"><b>${esc(q.n)}</b><small>${esc(q.pq ? q.pq + ' · ' + q.c : 'Commune ' + q.c)}</small></span><span class="n">${fmt(q.nb)}</span></button>`;
}
function showStreet(s) {
  clearMarks(); highlightStreet(s[0]); fit(s[4]);
  const near = IX.pois.map((p, i) => [p, i]).filter(([p]) => p[10] && norm(p[10]).includes(norm(s[0]).replace(/^(avenue|av|rue|route|boulevard) /, '')));
  show(`${kick('services', 'Avenue')}<h2>${esc(s[0])}</h2><p class="addr">${esc(s[1] ? 'Commune ' + s[1] : 'Lubumbashi')}</p>
    <div class="big"><div><b>${fmt(s[5])}</b><small>bâtiments dont c'est l'avenue la plus proche</small></div></div>
    ${near.length ? `<h3>Lieux qui indiquent cette adresse</h3><div class="list">${near.slice(0, 80).map(([, i]) => poiRow(i)).join('')}</div>` : ''}
    <div class="actions"><a class="btn main" href="https://www.google.com/maps/dir/?api=1&destination=${s[3]},${s[2]}" target="_blank" rel="noopener">Itinéraire</a></div>`,
  { rows: [{ Avenue: s[0], Commune: s[1] || '', Bâtiments: s[5] }] });
  setHash('avenue-' + IX.streets.indexOf(s));
}

// ============================================================ listes : accueil, catégories, répertoire
let chipOn = null;
function setChip(g) {
  chipOn = g;
  for (const b of document.querySelectorAll('.chip')) b.setAttribute('aria-pressed', b.dataset.g === g);
  map.setFilter('lieux', g && g !== 'zones' ? ['==', ['get', 'g'], g] : null);
}
function showHome() {
  clearMarks(); setChip(null);
  const s = IX.stats;
  show(`<h2>Toute la ville, bâtiment par bâtiment</h2>
    <p class="addr">Touchez un bâtiment pour voir sa fiche : avenue, quartier, commune, surface, hauteur et code.</p>
    <div class="big"><div><b>${fmt(s.batiments)}</b><small>bâtiments</small></div><div><b>${fmt(s.avenues)}</b><small>avenues</small></div><div><b>${fmt(s.lieux)}</b><small>lieux</small></div></div>
    <h3>Lieux à visiter</h3>
    <div class="lm">${IX.landmarks.map((l) => `<button data-lm="${l.id}"><b>${esc(l.n)}</b><small>${esc(l.c ? 'Commune ' + l.c : 'Lubumbashi')}</small></button>`).join('')}</div>
    <h3>Répertoire par commune</h3>
    <div class="list">${IX.communes.map((c, i) => `<button class="row" data-c="${i}">${ic('visite', esc(c.n[0]))}<span class="t"><b>${esc(c.n)}</b><small>Commune</small></span><span class="n">${fmt(c.nb)} bâtiments</span></button>`).join('')}</div>`,
  { rows: IX.landmarks.map((l) => ({ Nom: l.n, Description: l.d, Commune: l.c || '' })) });
  if (location.hash) setHash('');
}
let listLimit = 150;
function showGroup(g, commune = '') {
  clearMarks(); setChip(g);
  if (g === 'zones') return showRepertoire();
  const all = (g === 'visite' ? [] : IX.pois.map((p, i) => [p, i]).filter(([p]) => p[1] === g))
    .sort((a, b) => b[0][11] - a[0][11] || a[0][0].localeCompare(b[0][0], 'fr'));
  const items = all.filter(([p]) => !commune || p[7] === commune);
  const coms = [...new Set(all.map(([p]) => p[7]).filter(Boolean))].sort();
  const lm = g === 'visite' ? IX.landmarks : [];
  const extra = g === 'visite' ? IX.pois.map((p, i) => [p, i]).filter(([p]) => p[1] === 'visite') : [];
  show(`${kick(g, 'Catégorie')}<h2>${esc(GROUPS[g].label)}</h2>
    ${g === 'visite' ? `<div class="lm">${lm.map((l) => `<button data-lm="${l.id}"><b>${esc(l.n)}</b><small>${esc(l.d)}</small></button>`).join('')}</div>
      ${extra.length ? `<h3>Autres sites</h3><div class="list">${extra.map(([, i]) => poiRow(i)).join('')}</div>` : ''}` : `
    <p class="addr">${fmt(items.length)} lieux${commune ? ' dans la commune ' + esc(commune) : ''}</p>
    <select class="sel" id="comSel" aria-label="Filtrer par commune"><option value="">Toutes les communes</option>${coms.map((c) => `<option ${c === commune ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
    <div class="list">${items.slice(0, listLimit).map(([, i]) => poiRow(i)).join('')}</div>
    ${items.length > listLimit ? `<button class="btn" id="more" style="margin-top:8px">Afficher ${fmt(Math.min(150, items.length - listLimit))} de plus</button>` : ''}`}`,
  { full: false, rows: (g === 'visite' ? lm.map((l) => ({ Nom: l.n, Catégorie: 'Lieu à visiter', Commune: l.c || '' })) : items.map(([p]) => ({ Nom: p[0], Catégorie: p[2], Quartier: p[6] || '', Commune: p[7] || '', Téléphone: p[8] || '' }))) });
  $('#comSel')?.addEventListener('change', (e) => { listLimit = 150; showGroup(g, e.target.value); });
  $('#more')?.addEventListener('click', () => { listLimit += 150; showGroup(g, commune); });
  setHash('categorie-' + g);
}
function showRepertoire() {
  clearMarks(); setChip('zones');
  show(`${kick('services', 'Répertoire')}<h2>Communes et quartiers</h2>
    <p class="addr">${fmt(IX.stats.batiments)} bâtiments répartis dans ${IX.communes.length} communes.</p>
    ${IX.communes.map((c, ci) => `<details class="com"><summary>${esc(c.n)}<span>${fmt(c.nb)} bâtiments</span></summary>
      <div class="list"><button class="row" data-c="${ci}">${ic('visite', '◎')}<span class="t"><b>Voir la commune</b><small>Contour et lieux</small></span></button>
      ${IX.quartiers.filter((q) => q.c === c.n && !q.pq).map((q) => zoneRow(q)).join('')}</div></details>`).join('')}`,
  { rows: IX.quartiers.map((q) => ({ Quartier: q.n, 'Fait partie de': q.pq || '', Commune: q.c, Bâtiments: q.nb })) });
  setHash('repertoire');
}

// ============================================================ recherche
let ENTRIES = [];
const ABBR = { av: 'avenue', ave: 'avenue', bd: 'boulevard', bld: 'boulevard', st: 'saint', ste: 'sainte', ets: 'etablissements', univ: 'universite' };
function buildEntries() {
  const E = [];
  const add = (type, name, sub, ref, w, g) => { const k = norm(name); E.push({ type, name, sub, ref, w, g, k, words: k.split(' '), compact: k.replace(/ /g, '') }); };
  for (const l of IX.landmarks) add('lm', l.n, 'Lieu à visiter' + (l.c ? ' · ' + l.c : ''), l, 6, 'visite');
  IX.communes.forEach((c) => add('c', c.n, `Commune · ${fmt(c.nb)} bâtiments`, c, 5, 'visite'));
  IX.quartiers.forEach((q) => add('q', q.n, `Quartier · ${q.pq ? q.pq + ', ' : ''}${q.c}`, q, 4, 'services'));
  IX.pois.forEach((p, i) => add('p', p[0], [p[2], p[6] || p[7]].filter(Boolean).join(' · '), i, 2 + p[11], p[1]));
  IX.streets.forEach((s) => add('s', s[0], `Avenue · ${s[1] || 'Lubumbashi'} · ${fmt(s[5])} bâtiments`, s, 1.5, 'services'));
  ENTRIES = E;
}
function search(qs) {
  const raw = qs.trim();
  const code = raw.replace(/\s+lubumbashi$/i, '').replace(/\s/g, '').toUpperCase();
  const out = [];
  if (PLUS_RE.test(code)) {
    const full = code.indexOf('+') === 4 ? PREFIX + code : code;
    out.push({ type: 'code', name: code, sub: 'Code de localisation (Plus Code)', ref: full, g: 'visite' });
  }
  const toks = norm(raw).split(' ').filter(Boolean).map((t) => ABBR[t] || t);
  if (!toks.length) return out;
  const qn = toks.join(' ');
  const scored = [];
  for (const e of ENTRIES) {
    let ok = true, sc = e.w * 10;
    for (const t of toks) {
      if (e.words.some((w) => w.startsWith(t))) continue;
      if (t.length >= 3 && e.compact.includes(t)) { sc -= 4; continue; }
      ok = false; break;
    }
    if (!ok) continue;
    if (e.k === qn) sc += 60; else if (e.k.startsWith(qn)) sc += 25;
    sc -= e.k.length * 0.15;
    scored.push([sc, e]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  const seen = new Set();
  for (const [, e] of scored) {
    const key = e.type + e.k + e.sub;
    if (seen.has(key)) continue; seen.add(key); out.push(e);
    if (out.length >= 12) break;
  }
  return out;
}
const resEl = $('#results'), qEl = $('#q');
let results = [], cursor = -1;
function renderResults() {
  const v = qEl.value.trim();
  $('#clearQ').hidden = !v;
  if (!v) { resEl.hidden = true; return; }
  results = search(v); cursor = -1;
  resEl.hidden = false;
  resEl.innerHTML = results.length ? results.map((r, i) => `<li role="option" data-i="${i}" aria-selected="false">${ic(r.g, r.type === 's' ? 'Av' : r.type === 'q' ? 'Q' : r.type === 'c' ? 'C' : r.type === 'code' ? '+' : '')}<span class="t"><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></li>`).join('')
    : '<li class="empty">Aucun résultat. Essayez un nom d\'avenue, de quartier, de lieu ou un code comme 8FMP+F2J.</li>';
}
function choose(r) {
  if (!r) return;
  resEl.hidden = true; qEl.blur();
  if (r.type === 'lm') showLandmark(r.ref);
  else if (r.type === 'c') showZone(Object.assign(r.ref, { isCommune: true }));
  else if (r.type === 'q') showZone(r.ref);
  else if (r.type === 'p') showPoi(r.ref);
  else if (r.type === 's') showStreet(r.ref);
  else if (r.type === 'code') goCode(r.ref);
}
function goCode(full) {
  const ll = decodePlus(full);
  clearMarks(); const tk = nav;
  map.flyTo({ center: [ll.lon, ll.lat], zoom: 18, padding: pad(), speed: 1.6 });
  map.once('idle', () => pickAt([ll.lon, ll.lat], 0, tk));
}
qEl.addEventListener('input', renderResults);
qEl.addEventListener('focus', renderResults);
qEl.addEventListener('keydown', (e) => {
  const lis = [...resEl.querySelectorAll('li[data-i]')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (!lis.length) return;
    cursor = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + lis.length) % lis.length;
    lis.forEach((li, i) => li.setAttribute('aria-selected', i === cursor));
    lis[cursor].scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Escape') { resEl.hidden = true; }
});
$('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); choose(results[Math.max(0, cursor)]); });
resEl.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) choose(results[+li.dataset.i]); });
$('#clearQ').addEventListener('click', () => { qEl.value = ''; renderResults(); qEl.focus(); });
document.addEventListener('click', (e) => { if (!e.target.closest('#top')) resEl.hidden = true; });

// délégation des clics du panneau
body.addEventListener('click', (e) => {
  const t = e.target.closest('[data-poi],[data-lm],[data-q],[data-c],[data-copy]');
  if (!t) return;
  if (t.dataset.copy) return copy(t.dataset.copy, 'Copié');
  if (t.dataset.poi) showPoi(+t.dataset.poi);
  else if (t.dataset.lm) showLandmark(IX.landmarks.find((l) => l.id === +t.dataset.lm));
  else if (t.dataset.q) showZone(IX.quartiers[+t.dataset.q]);
  else if (t.dataset.c) showZone(Object.assign(IX.communes[+t.dataset.c], { isCommune: true }));
});

// ============================================================ clics sur la carte
const CLICKABLE = ['lieux', 'bat', 'bat-3d', 'bati', 'bati-3d'];
map.on('click', (e) => {
  const f = map.queryRenderedFeatures(e.point, { layers: CLICKABLE.filter((l) => map.getLayer(l)) })[0];
  if (!f) return;
  if (f.layer.id === 'lieux') {
    if (f.properties.l) return showLandmark(IX.landmarks.find((l) => l.id === f.properties.l));
    return showPoi(f.properties.i);
  }
  if (f.layer.id === 'bat' || f.layer.id === 'bat-3d') return showBuilding(f.id, f.properties);
  // vue d'ensemble (z14) : on s'approche puis on ouvre la fiche
  clearMarks(); highlight(f.id);
  map.flyTo({ center: e.lngLat, zoom: 17, padding: pad(), speed: 1.8 });
  const tk = nav; map.once('idle', () => pickAt(e.lngLat, 0, tk));
});
for (const l of CLICKABLE) {
  map.on('mouseenter', l, () => (map.getCanvas().style.cursor = 'pointer'));
  map.on('mouseleave', l, () => (map.getCanvas().style.cursor = ''));
}

// ============================================================ boutons
$('#btn3d').addEventListener('click', () => {
  is3d = !is3d; $('#btn3d').setAttribute('aria-pressed', is3d);
  for (const l of ['bat-3d', 'bati-3d', 'sel-3d']) map.setLayoutProperty(l, 'visibility', is3d ? 'visible' : 'none');
  for (const l of ['bat', 'bati', 'bat-l', 'sel', 'sel-l', 'sel-z14']) map.setLayoutProperty(l, 'visibility', is3d ? 'none' : 'visible');
  map.easeTo({ pitch: is3d ? 58 : 0, bearing: is3d ? -18 : 0, zoom: is3d ? Math.max(map.getZoom(), 15.6) : map.getZoom(), duration: 900 });
});
let satOn = false;
$('#btnSat').addEventListener('click', () => {
  satOn = !satOn; $('#btnSat').setAttribute('aria-pressed', satOn);
  map.setLayoutProperty('sat', 'visibility', satOn ? 'visible' : 'none');
  map.setPaintProperty('bat', 'fill-opacity', satOn ? 0.25 : 1);
  map.setPaintProperty('bati', 'fill-opacity', satOn ? 0.2 : 1);
  map.setPaintProperty('route', 'line-opacity', satOn ? 0.55 : 1);
  map.setPaintProperty('route-c', 'line-opacity', satOn ? 0.3 : 1);
});
// la vue satellite n'apparaît que si l'imagerie est joignable depuis l'endroit où la page est ouverte
{ const im = new Image(); im.onload = () => ($('#btnSat').hidden = false);
  im.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/15/17453/18885'; }
$('#btnLoc').addEventListener('click', () => {
  if (!navigator.geolocation) return toast('Localisation non disponible sur cet appareil.');
  navigator.geolocation.getCurrentPosition((pos) => {
    const c = [pos.coords.longitude, pos.coords.latitude];
    map.getSource('moi').setData({ type: 'Feature', geometry: { type: 'Point', coordinates: c } });
    map.flyTo({ center: c, zoom: 17, padding: pad() });
  }, () => toast('Position indisponible : autorisez la localisation (elle est bloquée dans certains aperçus).'), { enableHighAccuracy: true, timeout: 10000 });
});
// pas de bouton « ma position » là où la page n'a pas le droit de la demander (cadre intégré, refus enregistré)
{ const off = () => ($('#btnLoc').hidden = true);
  try { const pp = document.permissionsPolicy || document.featurePolicy; if (pp && !pp.allowsFeature('geolocation')) off(); } catch { /* navigateur sans cette API */ }
  if (!navigator.geolocation) off();
  navigator.permissions?.query({ name: 'geolocation' }).then((s) => { if (s.state === 'denied') off(); }, () => {}); }
const about = $('#about');
$('#aboutBtn').addEventListener('click', () => about.showModal?.());

// ============================================================ adresse dans l'URL (#b-…, #lieu-…)
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === hashSelf) return;
  hashSelf = h;
  let m;
  if ((m = h.match(/^b-([23456789CFGHJMPQRVWX]{7})$/i))) goCode(PREFIX + m[1].slice(0, 4) + '+' + m[1].slice(4));
  else if ((m = h.match(/^lieu-(\d+)$/)) && IX.pois[+m[1]]) showPoi(+m[1]);
  else if ((m = h.match(/^visite-(\d+)$/))) { const l = IX.landmarks.find((x) => x.id === +m[1]); if (l) showLandmark(l); }
  else if ((m = h.match(/^quartier-(\d+)$/)) && IX.quartiers[+m[1]]) showZone(IX.quartiers[+m[1]]);
  else if ((m = h.match(/^commune-(\d+)$/)) && IX.communes[+m[1]]) showZone(Object.assign(IX.communes[+m[1]], { isCommune: true }));
  else if ((m = h.match(/^avenue-(\d+)$/)) && IX.streets[+m[1]]) showStreet(IX.streets[+m[1]]);
  else if ((m = h.match(/^categorie-(\w+)$/)) && GROUPS[m[1]]) showGroup(m[1]);
  else if (h === 'repertoire') showRepertoire();
  else showHome();
}
addEventListener('hashchange', route);

// ============================================================ démarrage
indexP.then((ix) => {
  IX = ix; TILES = new Set(ix.tiles); KINDS = ix.kinds; PREFIX = ix.prefix;
  ix.pois.forEach((p, i) => { if (p[5] >= 0) { const a = POIS_BY_B.get(p[5]) || []; a.push(i); POIS_BY_B.set(p[5], a); } });
  for (const l of ix.landmarks) if (l.b >= 0 && !POIS_BY_B.has(l.b)) POIS_BY_B.set(l.b, []);
  buildEntries();
  $('#count').textContent = `${fmt(ix.stats.batiments)} bâtiments répertoriés`;
  $('#aboutStats').textContent = `Ce répertoire compte ${fmt(ix.stats.batiments)} bâtiments, ${fmt(ix.stats.avenues)} noms d'avenues, ${fmt(ix.quartiers.length)} quartiers et ${fmt(ix.stats.lieux)} lieux. ${fmt(ix.stats.hauteur_connue)} bâtiments ont une hauteur mesurée.`;
  $('#chips').innerHTML = [...Object.entries(GROUPS).filter(([g]) => g !== 'services'), ['zones', { short: 'Quartiers', color: '#1f1a16' }]]
    .map(([g, v]) => `<button class="chip" data-g="${g}" aria-pressed="false"><i style="background:${v.color}"></i>${esc(v.short)}</button>`).join('');
  $('#chips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; listLimit = 150; chipOn === b.dataset.g ? showHome() : showGroup(b.dataset.g); });
  splashBar.style.width = '95%'; splashTxt.textContent = 'Préparation de la carte…';
  const start = () => { const sp = $('#splash'); sp.classList.add('done'); setTimeout(() => sp.remove(), 450); hashSelf = '§'; route(); };
  map.loaded() ? start() : map.once('load', start);
}).catch((err) => { splashTxt.textContent = 'Impossible de charger les données : ' + err.message; });

// garde la vue et la fiche ouvertes quand la page est mise à jour
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ c: map.getCenter().toArray(), z: map.getZoom(), p: map.getPitch(), b: map.getBearing(), h: location.hash }));
hot?.ready?.((d) => { if (d?.c) map.jumpTo({ center: d.c, zoom: d.z, pitch: d.p, bearing: d.b }); });
}
