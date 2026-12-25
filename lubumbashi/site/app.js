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
const CU = '#c4622d', CU_DARK = '#8e3f17', AJC = '#2f8a63';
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

// couleur éclaircie (part de blanc w), pour que les noms restent lisibles sur le fond sombre
const mix = (c, w) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - w) + 255 * w).toString(16).padStart(2, '0')).join('');
function layers(p) {
  const tone = (c) => (p === PAL.dark ? mix(c, 0.42) : c);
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
    { id: 'tr-gap', type: 'line', source: 'trajet', filter: ['==', ['get', 'r'], 'gap'], layout: { 'line-cap': 'round' },
      paint: { 'line-color': p.soft, 'line-width': 3, 'line-dasharray': [0.1, 2] } },
    { id: 'tr-case', type: 'line', source: 'trajet', filter: ['==', ['get', 'r'], 'ligne'], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': p.halo, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 6, 17, 13], 'line-opacity': 0.95 } },
    ...['voiture', 'pied'].map((m) => ({ id: 'tr-' + m, type: 'line', source: 'trajet', filter: ['all', ['==', ['get', 'r'], 'ligne'], ['==', ['get', 'm'], m]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': CU, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.5, 17, 8], ...(m === 'pied' ? { 'line-dasharray': [0.1, 1.6] } : {}) } })),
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
      paint: { 'text-color': ['match', ['get', 'g'], ...Object.entries(GROUPS).flatMap(([g, v]) => [g, tone(v.color)]), p.label],
        'text-halo-color': p.halo, 'text-halo-width': 1.6 } },
    { id: 'aj-pt', type: 'circle', source: 'ajouts', minzoom: 14, paint: { 'circle-radius': 4.5, 'circle-color': AJC, 'circle-stroke-color': p.halo, 'circle-stroke-width': 1.5 } },
    { id: 'aj-n', type: 'symbol', source: 'ajouts', minzoom: 15.5,
      layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Medium'], 'text-size': 12, 'text-anchor': 'top', 'text-offset': [0, 0.6], 'text-max-width': 9, 'text-optional': true },
      paint: { 'text-color': tone(AJC), 'text-halo-color': p.halo, 'text-halo-width': 1.6 } },
    { id: 'moi', type: 'circle', source: 'moi', paint: { 'circle-radius': 8, 'circle-color': '#2f78b5', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } },
    { id: 'tr-pt', type: 'circle', source: 'trajet', filter: ['==', ['geometry-type'], 'Point'],
      paint: { 'circle-radius': 11, 'circle-color': ['match', ['get', 'r'], 'a', '#1f1a16', CU], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5 } },
    { id: 'tr-t', type: 'symbol', source: 'trajet', filter: ['==', ['geometry-type'], 'Point'],
      layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Medium'], 'text-size': 13, 'text-allow-overlap': true, 'text-ignore-placement': true },
      paint: { 'text-color': '#ffffff' } },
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
      trajet: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
      ajouts: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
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
function clearMarks() { highlight(null); highlightZone(null); highlightStreet(null); sel = null; nav++; VIEW = ''; CUR = null; CURB = null; drawTrip(); }
let hashSelf = '', nav = 0;
function setHash(h) { hashSelf = h; if (location.hash.slice(1) !== h) location.hash = h; }

const panel = $('#panel'), body = $('#panelBody');
let rows = [];
function show(html, opts = {}) {
  body.innerHTML = html; panel.classList.remove('off'); body.scrollTop = 0;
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
const pad = () => {   // place laissée libre par la recherche et le panneau
  if (!isMobile()) return { top: 60, bottom: 60, left: 440, right: 80 };
  const top = Math.min(230, $('#top').getBoundingClientRect().bottom + 26), bottom = innerHeight * 0.46 + 30;
  const k = Math.min(1, innerHeight * 0.84 / (top + bottom));
  return { top: top * k, bottom: bottom * k, left: 34, right: 78 };   // à droite : les boutons 3D et position
};
// flyTo et easeTo laissent leurs marges sur la carte, et fitBounds ajoute les siennes : ne demander que la différence
const fitPad = () => { const p = pad(), c = map.getPadding(); return Object.fromEntries(Object.keys(p).map((k) => [k, p[k] - (c[k] || 0)])); };
function flyTo(lon, lat, zoom = 17.5) { map.flyTo({ center: [lon, lat], zoom: Math.max(zoom, map.getZoom() > zoom ? map.getZoom() : zoom), padding: pad(), speed: 1.6, pitch: is3d ? 55 : 0 }); }
function fit(b) { map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: fitPad(), maxZoom: 17, duration: 900 }); }

// ============================================================ lieux (départ, arrivée, favoris) et codes
function encodePlus(lat, lon) {
  // arrondi avant de tronquer, comme dans scripts/build_site.py : un point posé pile sur une limite garde la même case
  const cell = (v, k) => Math.floor(Math.round(v * k * 1e6) / 1e6);
  let la = cell(Math.min(89.9999999, Math.max(-90, lat)) + 90, 40000), lo = cell(lon + 180, 32000);
  const grid = ALPH[(la % 5) * 4 + (lo % 4)]; la = Math.floor(la / 5); lo = Math.floor(lo / 4);
  let s = '';
  for (let i = 0; i < 5; i++) { s = ALPH[la % 20] + ALPH[lo % 20] + s; la = Math.floor(la / 20); lo = Math.floor(lo / 20); }
  return s.slice(0, 8) + '+' + s.slice(8) + grid;
}
const shortPlus = (lat, lon) => { const c = encodePlus(lat, lon); return c.startsWith(PREFIX) ? c.slice(4) : c; };
const c7 = (pl) => shortPlus(pl.lat, pl.lon).replace('+', '');
const placeB = (p) => { const ll = decodePlus(PREFIX + p.pc), a = AJ.get(p.pc);
  return { k: 'b:' + p.pc, lon: ll.lon, lat: ll.lat, n: p.n || a?.n || `${p.k && p.k !== 1 ? KINDS[p.k] : 'Bâtiment'} ${p.pc}`, sub: [p.s, p.q, p.c].filter(Boolean).join(' · ') }; };
const placeP = (i) => { const p = IX.pois[i]; return { k: `p:${shortPlus(p[4], p[3])} ${p[0]}`, lon: p[3], lat: p[4], n: p[0], sub: [p[2], p[6] || p[7]].filter(Boolean).join(' · ') }; };
const placeL = (l) => ({ k: 'l:' + l.id, lon: l.p[0], lat: l.p[1], n: l.n, sub: 'Lieu à visiter' });
const placeS = (s) => ({ k: `s:${s[0]}|${s[1] || ''}`, lon: s[2], lat: s[3], n: s[0], sub: s[1] ? 'Commune ' + s[1] : 'Avenue' });
const placeZ = (z, com) => ({ k: `z:${z.n}|${com ? '' : z.c}`, lon: z.p[0], lat: z.p[1], n: z.n, sub: com ? 'Commune' : 'Quartier' });
const placeA = (pc) => { const a = AJ.get(pc); return a ? { k: 'b:' + pc, lon: a.lon, lat: a.lat, n: a.n, sub: 'Nom ajouté par un habitant' } : null; };
const placePt = (lon, lat) => { const c = shortPlus(lat, lon); return { k: 'x:' + c, lon, lat, n: 'Point ' + c, sub: 'Choisi sur la carte' }; };
function placeAt(code) {   // bout d'un trajet ouvert par un lien : le lieu connu qui porte exactement ce code
  const l = IX.landmarks.find((x) => shortPlus(x.p[1], x.p[0]) === code);
  const i = l ? -1 : IX.pois.findIndex((p) => shortPlus(p[4], p[3]) === code);
  const ll = decodePlus(PREFIX + code);
  return l ? placeL(l) : i >= 0 ? placeP(i) : placeA(code) || { k: 'x:' + code, lon: ll.lon, lat: ll.lat, n: 'Code ' + code, sub: 'Plus Code' };
}
let CUR = null, CURB = null, VIEW = '';
const goBtns = () => '<button class="btn main" data-go="to">Y aller</button><button class="btn" data-go="from">Partir d\'ici</button>';
const favBtn = () => `<button class="btn" data-fav aria-pressed="${isFav(CUR)}">${isFav(CUR) ? '★ Enregistré' : '☆ Enregistrer'}</button>`;

// ============================================================ lieux à proximité (à vol d'oiseau)
const NEAR_G = ['sante', 'ecole', 'culte', 'transport', 'banque', 'commerce', 'resto', 'hotel'];
function nearbyHtml(lon, lat, b, skip = -1) {
  const best = {};
  IX.pois.forEach((p, i) => {
    if (i === skip || !NEAR_G.includes(p[1]) || (b >= 0 && p[5] === b)) return;
    const d = Math.hypot((p[3] - lon) * 109000, (p[4] - lat) * 110590);
    if (d < 2500 && (!best[p[1]] || d < best[p[1]][0])) best[p[1]] = [d, i];
  });
  const rows = Object.values(best).sort((x, y) => x[0] - y[0]);
  if (!rows.length) return '';
  return `<h3>À proximité</h3><div class="list">${rows.map(([d, i]) => { const p = IX.pois[i];
    return `<button class="row" data-poi="${i}">${ic(p[1])}<span class="t"><b>${esc(p[0])}</b><small>${esc(GROUPS[p[1]].short)} · à ${fmtDist(d)}</small></span></button>`; }).join('')}</div>
    <p class="note">Distances à vol d'oiseau, d'après les lieux connus dans les données ouvertes.</p>`;
}

// ============================================================ itinéraires (calculés dans la page, voir router.js)
const TRIP = { from: null, to: null, mode: 'pied', pick: null, res: null, busy: false, err: '' };
let graphP = null, PICK = [];
function graph() {
  if (!graphP) {
    graphP = fetch(DATA + 'route.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((j) => LshRouter.load(j, gunzip));
    graphP.catch(() => { graphP = null; });
  }
  return graphP;
}
const fmtDist = (m) => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(m < 9500 ? 1 : 0).replace('.', ',')} km`);
const fmtTime = (s) => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
const MODE_TXT = { pied: 'à pied', voiture: 'en voiture' };
const arrow = (a) => `<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${Math.round(Math.max(-150, Math.min(150, a)))}deg)"><path d="M12 3l6.5 7.5H14V21h-4V10.5H5.5z"/></svg>`;
const onStreet = (nm) => {
  if (!nm) return 'une rue sans nom';
  if (/^R?N\s?\d+$/i.test(nm)) return 'la ' + nm;
  const m = nm.match(/^(avenue|av|rue|route|boulevard|chaussée|place|chemin|sentier|pont|square)\.?\s+(.+)$/i);
  if (!m) return `la rue « ${nm} »`;
  const w = m[1].toLowerCase().replace(/^av$/, 'avenue');
  return ({ avenue: "l'", boulevard: 'le ', chemin: 'le ', sentier: 'le ', pont: 'le ', square: 'le ' }[w] || 'la ') + w + ' '
    + m[2].replace(/^(de la |de l['’]|des |du |de |d['’])/i, (x) => x.toLowerCase());
};
function stepText(st, i) {
  const on = onStreet(st.name);
  if (i === 0) return `Partez par ${on}`;
  const A = Math.abs(st.turn), dir = st.turn > 0 ? 'droite' : 'gauche';
  if (A < 25) return `Continuez sur ${on}`;
  if (A < 60) return `Légèrement à ${dir} sur ${on}`;
  if (A < 145) return `Tournez à ${dir} sur ${on}`;
  return `Faites demi-tour sur ${on}`;
}
function fitCoords(cs) {
  if (!cs.length) return;
  let b = [180, 90, -180, -90];
  for (const [x, y] of cs) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
  fit(b);
}
// tracé sur la carte : lignes des trajets, raccords à pied jusqu'à la rue, points numérotés
function drawTrip(legs = [], gaps = [], pts = []) {
  const F = [];
  for (const r of legs) F.push({ type: 'Feature', properties: { r: 'ligne', m: r.mode }, geometry: { type: 'LineString', coordinates: r.coords } });
  for (const g of gaps) F.push({ type: 'Feature', properties: { r: 'gap' }, geometry: { type: 'LineString', coordinates: g } });
  for (const p of pts) F.push({ type: 'Feature', properties: { r: p.r, t: p.t }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } });
  map.getSource('trajet')?.setData({ type: 'FeatureCollection', features: F });
}
function drawCurrentTrip() {
  const { from, to, res } = TRIP, gaps = [];
  if (res && res.gapFrom > 5) gaps.push([[from.lon, from.lat], res.from]);
  if (res && res.gapTo > 5) gaps.push([res.to, [to.lon, to.lat]]);
  drawTrip(res ? [res] : [], gaps, [from && { r: 'a', t: 'A', ...from }, to && { r: 'b', t: 'B', ...to }].filter(Boolean));
}
// la position de l'appareil n'est jamais écrite dans l'adresse de la page
const tripHash = () => (TRIP.from && TRIP.to && TRIP.from.k !== 'moi' && TRIP.to.k !== 'moi' ? `trajet-${c7(TRIP.from)}-${c7(TRIP.to)}-${TRIP.mode}` : 'itineraire');
function showTrip() {
  clearMarks(); setChip(null); VIEW = 'trip';
  if (!TRIP.from || !TRIP.to) TRIP.pick = TRIP.pick && !TRIP[TRIP.pick] ? TRIP.pick : !TRIP.from ? 'from' : 'to';
  renderTrip(); drawCurrentTrip();
  if (TRIP.from && TRIP.to && !TRIP.res) computeTrip();
  else if (TRIP.res) fitCoords(TRIP.res.coords);
  setHash(tripHash());
}
function setEnd(k, pl) {
  const other = k === 'to' ? 'from' : 'to';
  if (TRIP[other]?.k === pl.k) TRIP[other] = null;   // départ et arrivée au même endroit : il faut choisir l'autre bout
  TRIP[k] = pl; TRIP.res = null;
  TRIP.pick = !TRIP.from ? 'from' : !TRIP.to ? 'to' : null;
  drawCurrentTrip(); computeTrip(); setHash(tripHash());
  if (!TRIP.from || !TRIP.to) map.easeTo({ center: [pl.lon, pl.lat], padding: pad(), duration: 600 });
}
async function computeTrip() {
  TRIP.res = null; TRIP.err = '';
  if (!TRIP.from || !TRIP.to) return renderTrip();
  TRIP.busy = true; renderTrip();
  const tk = nav;
  try {
    await graph();
    TRIP.res = LshRouter.route([TRIP.from.lon, TRIP.from.lat], [TRIP.to.lon, TRIP.to.lat], TRIP.mode);
    if (!TRIP.res) TRIP.err = 'Aucun itinéraire trouvé entre ces deux points.';
  } catch { TRIP.err = 'Le plan des rues n’a pas pu se charger. Vérifiez la connexion et réessayez.'; }
  TRIP.busy = false;
  if (tk !== nav || VIEW !== 'trip') return;
  drawCurrentTrip();
  if (TRIP.pick) return;   // on est en train de changer un des deux bouts : ne pas effacer la saisie
  renderTrip();
  if (TRIP.res) fitCoords(TRIP.res.coords.concat([[TRIP.from.lon, TRIP.from.lat], [TRIP.to.lon, TRIP.to.lat]]));
}
const geoOK = () => !!navigator.geolocation && !$('#btnLoc').hidden;
function renderTrip() {
  if (VIEW !== 'trip') return;
  const { from, to, mode, pick, res } = TRIP;
  const end = (k, label) => { const pl = TRIP[k];
    return `<button class="end${pick === k ? ' on' : ''}" data-pick="${k}"><span class="dot ${k}">${k === 'from' ? 'A' : 'B'}</span><span class="t"><small>${label}</small><b>${esc(pl ? pl.n : 'Choisir…')}</b>${pl?.sub ? `<small>${esc(pl.sub)}</small>` : ''}</span></button>`; };
  let out = '';
  if (pick) {
    out = `<div class="picker"><label class="note" for="tripQ">${pick === 'from' ? 'D’où partez-vous ?' : 'Où allez-vous ?'} Cherchez un lieu, une avenue, un quartier ou un code, ou touchez la carte.</label>
      <input id="tripQ" type="search" autocomplete="off" enterkeyhint="search" placeholder="Lieu, avenue, quartier ou code">
      <div class="list" id="tripRes"></div>
      <div class="actions">${geoOK() ? '<button class="btn" data-here>Ma position</button>' : ''}${(pick === 'from' ? from : to) ? '<button class="btn" data-pickcancel>Garder ce lieu</button>' : ''}</div></div>`;
  } else if (TRIP.busy) out = '<p class="note">Calcul de l’itinéraire…</p>';
  else if (TRIP.err) out = `<p class="note">${esc(TRIP.err)}</p>`;
  else if (res) {
    const gm = `https://www.google.com/maps/dir/?api=1${from.k === 'moi' ? '' : `&origin=${from.lat.toFixed(6)},${from.lon.toFixed(6)}`}&destination=${to.lat.toFixed(6)},${to.lon.toFixed(6)}&travelmode=${mode === 'pied' ? 'walking' : 'driving'}`;
    const share = `Itinéraire ${MODE_TXT[mode]} ${from.k === 'moi' ? 'vers' : `de « ${from.n} » à`} « ${to.n} » : ${fmtDist(res.dist)}, environ ${fmtTime(res.time)}. Arrivée : code ${shortPlus(to.lat, to.lon)} Lubumbashi. Google Maps : ${gm}`;
    out = `<div class="big"><div><b>${fmtDist(res.dist)}</b><small>distance</small></div><div><b>${fmtTime(res.time)}</b><small>${mode === 'pied' ? 'à pied' : 'en voiture, sans embouteillages'}</small></div></div>
      <ol class="steps">
        ${res.gapFrom > 30 ? `<li><span class="arrow">${arrow(0)}</span><span class="t"><b>Rejoignez la rue la plus proche</b><small>${fmtDist(res.gapFrom)} à pied</small></span></li>` : ''}
        ${res.steps.map((st, i) => `<li><span class="arrow">${arrow(i ? st.turn : 0)}</span><span class="t"><b>${esc(stepText(st, i))}</b><small>${fmtDist(st.d)}</small></span></li>`).join('')}
        <li><span class="arrow dest"><span class="dot to">B</span></span><span class="t"><b>Arrivée : ${esc(to.n)}</b><small>${res.gapTo > 30 ? `à ${fmtDist(res.gapTo)} de la rue` : esc(to.sub || '')}</small></span></li>
      </ol>
      <div class="actions"><button class="btn" data-copy="${esc(share)}">Partager</button><a class="btn" href="${gm}" target="_blank" rel="noopener">Ouvrir dans Google Maps</a></div>
      <p class="note">Calculé sur les ${fmt(LshRouter.graph.km)} km de rues des données ouvertes${mode === 'voiture' ? ', en respectant les sens uniques connus ; la durée ne compte pas les embouteillages' : ''}. Vérifiez sur place.</p>`;
  } else out = '<p class="note">Choisissez un départ et une arrivée : un lieu, une avenue, un bâtiment touché sur la carte ou un code.</p>';
  show(`${kick('transport', 'Itinéraire')}<h2>Comment y aller</h2>
    <div class="seg" role="group" aria-label="Moyen de déplacement">${['pied', 'voiture'].map((m) => `<button data-mode="${m}" aria-pressed="${mode === m}">${m === 'pied' ? 'À pied' : 'En voiture'}</button>`).join('')}</div>
    <div class="ends">${end('from', 'Départ')}<button class="ghost swap" data-swap aria-label="Inverser le départ et l'arrivée" title="Inverser">⇅</button>${end('to', 'Arrivée')}</div>
    ${out}`, { rows: res ? res.steps.map((st, i) => ({ Étape: stepText(st, i), Distance: fmtDist(st.d) })) : [] });
  if (pick) { const q = $('#tripQ'); q.addEventListener('input', renderPick); if (!isMobile()) q.focus(); }
}
const resIc = (r) => ic(r.g, r.type === 's' ? 'Av' : r.type === 'q' ? 'Q' : r.type === 'c' ? 'C' : r.type === 'code' ? '+' : '');
function renderPick() {
  const v = $('#tripQ')?.value.trim() || '';
  PICK = v ? search(v).slice(0, 8) : [];
  $('#tripRes').innerHTML = !v ? '' : PICK.length ? PICK.map((r, i) => `<button class="row" data-tr="${i}">${resIc(r)}<span class="t"><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></button>`).join('')
    : '<p class="note">Aucun résultat.</p>';
}
function placeOf(r) {
  if (r.type === 'lm') return placeL(r.ref);
  if (r.type === 'p') return placeP(r.ref);
  if (r.type === 's') return placeS(r.ref);
  if (r.type === 'c' || r.type === 'q') return placeZ(r.ref, r.type === 'c');
  if (r.type === 'a') return placeA(r.ref);
  if (r.type === 'code') { const ll = decodePlus(r.ref); return { k: 'x:' + r.name, lon: ll.lon, lat: ll.lat, n: 'Code ' + r.name, sub: 'Plus Code' }; }
  return null;
}
function goTrip(k) {   // depuis une fiche : « Y aller » ou « Partir d'ici »
  if (!CUR) return;
  TRIP[k] = CUR; TRIP.res = null;
  const other = k === 'to' ? 'from' : 'to';
  if (TRIP[other] && TRIP[other].k === CUR.k) TRIP[other] = null;
  TRIP.pick = TRIP[other] ? null : other;
  showTrip();
}

// ============================================================ circuits de visite
const TOURS = [
  { id: 1, n: 'Le centre-ville à pied', mode: 'pied', stops: [4, 1, 2, 3, 14],
    d: 'De la gare au zoo, en passant par la place de la Poste, la cathédrale Saints-Pierre-et-Paul et le gouvernorat.' },
  { id: 2, n: 'Le sud : cuivre, football et la Kenya', mode: 'voiture', stops: [4, 5, 6, 7, 8, 9],
    d: 'La gare, la grande cheminée et le terril, puis le stade TP Mazembe, la basilique Sainte-Marie et le stade Kibassa Maliba. La cheminée et le terril sont sur un site industriel : à regarder depuis la rue.' },
  { id: 3, n: 'Le nord : Golf, musée et université', mode: 'voiture', stops: [11, 10, 15, 16, 12],
    d: 'Le Pullman Grand Karavia et le Golf, le Musée national et l’Assemblée provinciale, puis le campus de l’université.' },
];
async function showTour(t) {
  clearMarks(); setChip(null); VIEW = 'tour';
  const stops = t.stops.map((id) => IX.landmarks.find((l) => l.id === id)).filter(Boolean);
  const head = `${kick('visite', 'Circuit de visite')}<h2>${esc(t.n)}</h2><p class="addr">${esc(t.d)}</p>`;
  show(head + '<p class="note">Calcul du parcours…</p>');
  setHash('circuit-' + t.id);
  drawTrip([], [], stops.map((l, i) => ({ r: 's', t: String(i + 1), lon: l.p[0], lat: l.p[1] })));
  fitCoords(stops.map((l) => l.p));
  const tk = nav;
  let legs;
  try { await graph(); legs = stops.slice(1).map((l, i) => LshRouter.route(stops[i].p, l.p, t.mode)); }
  catch { if (tk === nav) show(head + '<p class="note">Le plan des rues n’a pas pu se charger. Vérifiez la connexion et réessayez.</p>'); return; }
  if (tk !== nav) return;
  const ok = legs.filter(Boolean);
  const dist = ok.reduce((s, r) => s + r.dist, 0), time = ok.reduce((s, r) => s + r.time, 0);
  drawTrip(ok, [], stops.map((l, i) => ({ r: 's', t: String(i + 1), lon: l.p[0], lat: l.p[1] })));
  fitCoords(ok.flatMap((r) => r.coords));
  show(`${head}
    <div class="big"><div><b>${fmtDist(dist)}</b><small>en tout</small></div><div><b>${fmtTime(time)}</b><small>${t.mode === 'pied' ? 'de marche' : 'de route'}</small></div><div><b>${stops.length}</b><small>étapes</small></div></div>
    <ol class="tour">${stops.map((l, i) => `<li><button class="row" data-lm="${l.id}"><span class="ic" style="background:${CU}">${i + 1}</span><span class="t"><b>${esc(l.n)}</b><small>${esc([l.q && 'Quartier ' + l.q, l.c && 'Commune ' + l.c].filter(Boolean).join(' · '))}</small></span></button>
      ${legs[i] ? `<p class="leg">${fmtDist(legs[i].dist)} · ${fmtTime(legs[i].time)} ${MODE_TXT[t.mode]} jusqu'à l'étape ${i + 2}</p>` : ''}</li>`).join('')}</ol>
    <div class="actions"><button class="btn main" data-tourgo="${t.id}">Itinéraire vers l'étape 1</button></div>
    <p class="note">Durées de déplacement seulement, sans le temps passé sur place${t.mode === 'voiture' ? ' ni les embouteillages' : ''}.</p>`,
  { rows: stops.map((l, i) => ({ Étape: i + 1, Lieu: l.n, 'Jusqu’à la suivante': legs[i] ? `${fmtDist(legs[i].dist)}, ${fmtTime(legs[i].time)}` : '' })) });
}

// ============================================================ « Mes lieux » (gardés sur cet appareil seulement)
const FAV_KEY = 'lubumbashi-mes-lieux';
let FAV = [];
try {
  const v = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
  if (Array.isArray(v)) FAV = v.filter((f) => f && typeof f.k === 'string' && typeof f.n === 'string' && Number.isFinite(f.lon) && Number.isFinite(f.lat)).slice(0, 200);
} catch { /* stockage indisponible : la liste reste vide */ }
const isFav = (pl) => !!pl && FAV.some((f) => f.k === pl.k);
function toggleFav() {
  if (!CUR) return;
  const i = FAV.findIndex((f) => f.k === CUR.k);
  if (i >= 0) FAV.splice(i, 1); else FAV.unshift({ k: CUR.k, n: CUR.n, sub: CUR.sub || '', lon: CUR.lon, lat: CUR.lat, t: Date.now() });
  try { localStorage.setItem(FAV_KEY, JSON.stringify(FAV)); } catch { return toast('Impossible d’enregistrer sur cet appareil.'); }
  for (const b of body.querySelectorAll('[data-fav]')) { b.setAttribute('aria-pressed', i < 0); b.textContent = i < 0 ? '★ Enregistré' : '☆ Enregistrer'; }
  toast(i < 0 ? 'Ajouté à « Mes lieux », sur cet appareil.' : 'Retiré de « Mes lieux ».');
}
const favRow = (f, i) => `<button class="row" data-favopen="${i}">${ic('visite', '★')}<span class="t"><b>${esc(f.n)}</b><small>${esc(f.sub || '')}</small></span></button>`;
function openFav(f) {
  const type = f.k[0], id = f.k.slice(2);
  if (type === 'b') return goCode(PREFIX + id);
  if (type === 'l') { const l = IX.landmarks.find((x) => x.id === +id); if (l) return showLandmark(l); }
  if (type === 'p') { const i = IX.pois.findIndex((p) => p[0] === f.n && Math.abs(p[3] - f.lon) < 3e-4 && Math.abs(p[4] - f.lat) < 3e-4); if (i >= 0) return showPoi(i); }
  if (type === 's') { const s = IX.streets.find((x) => placeS(x).k === f.k); if (s) return showStreet(s); }
  if (type === 'z') {
    const c = IX.communes.find((x) => placeZ(x, true).k === f.k); if (c) return showZone(Object.assign(c, { isCommune: true }));
    const q = IX.quartiers.find((x) => placeZ(x).k === f.k); if (q) return showZone(q);
  }
  clearMarks(); flyTo(f.lon, f.lat, 17.5);
}

// ============================================================ noms ajoutés par les habitants (données partagées de la carte)
let DB = null, AJ = new Map(), ajRO = false, DRAFT = null;
const PC_RE = /^[23456789CFGHJMPQRVWX]{4}\+[23456789CFGHJMPQRVWX]{3}$/;
function cleanAj(v) {   // données écrites par d'autres : vérifiées et coupées, jamais du HTML
  if (!v || typeof v.pc !== 'string' || !PC_RE.test(v.pc)) return null;
  const n = String(v.n ?? '').trim().slice(0, 80);
  if (!n) return null;
  const ll = decodePlus(PREFIX + v.pc);
  return { pc: v.pc, n, k: Number.isInteger(v.k) && v.k > 1 && v.k < KINDS.length ? v.k : 0, d: String(v.d ?? '').trim().slice(0, 240), t: +v.t || 0, lon: ll.lon, lat: ll.lat };
}
async function initDb() {
  const use = window.claude?.use;
  if (typeof use !== 'function') return;
  let db = null;
  try { db = await window.claude.use('db'); } catch { return; }
  if (!db) return;
  DB = db;
  try { const u = await window.claude.use('user'); if ((await u?.can('data.write')) === false) ajRO = true; } catch { /* sans réponse : un refus d'écriture décidera */ }
  let sig = '';
  const timer = setTimeout(() => { if (!AJ.size) toast('Les noms ajoutés par les habitants ne sont pas encore joignables.'); }, 10000);
  try {
    db.collection('noms').onSnapshot((snap) => {
      if (!snap.metadata.fromCache) clearTimeout(timer);
      const m = new Map();
      for (const d of snap.docs) { const a = d.exists ? cleanAj(d.data()) : null; if (a) m.set(a.pc, a); }
      const s2 = JSON.stringify([...m.values()]);
      if (s2 === sig) return;
      sig = s2; AJ = m; refreshAjouts();
    }, () => { clearTimeout(timer); });
  } catch { clearTimeout(timer); }
  if (VIEW === 'building' && CURB && !$('#ajForm')) showBuilding(CURB.id, CURB.p);   // fait apparaître le bouton « Ajouter un nom »
}
function refreshAjouts() {
  map.getSource('ajouts')?.setData({ type: 'FeatureCollection', features: [...AJ.values()].map((a) => ({ type: 'Feature', properties: { n: a.n, pc: a.pc }, geometry: { type: 'Point', coordinates: [a.lon, a.lat] } })) });
  if (IX) buildEntries();
  if ($('#ajForm')) return;   // ne jamais reconstruire un formulaire en cours de saisie
  if (VIEW === 'home') showHome();
  else if (VIEW === 'building' && CURB) showBuilding(CURB.id, CURB.p);
}
function ajHtml(p) {
  const a = AJ.get(p.pc);
  if (!DB || (ajRO && !a)) return '';
  return `<div class="aj" id="ajBox">${a ? `<p class="note">Nom ajouté par un habitant${a.t ? ' le ' + new Date(a.t).toLocaleDateString('fr-FR') : ''}.</p>` : '<p class="note">Vous connaissez ce bâtiment ? Ajoutez son nom pour aider les autres habitants.</p>'}
    ${ajRO ? '' : `<button class="btn" data-aj>${a ? 'Corriger ou retirer ce nom' : 'Ajouter un nom'}</button>`}</div>`;
}
function openAjForm(pc, draft) {
  const box = $('#ajBox'); if (!box) return;
  const a = AJ.get(pc) || {}, v = draft || a;
  box.innerHTML = `<form id="ajForm" class="ajf" data-pc="${esc(pc)}">
    <b>Nom de ce bâtiment</b>
    <label>Nom<input id="ajN" maxlength="80" required value="${esc(v.n || '')}" placeholder="Ex. : Marché Mzee Laurent-Désiré Kabila"></label>
    <label>Type<select id="ajK">${KINDS.map((k, i) => (i === 1 ? '' : `<option value="${i}"${+v.k === i ? ' selected' : ''}>${i ? esc(k) : 'Je ne sais pas'}</option>`)).join('')}</select></label>
    <label>Précisions (facultatif)<textarea id="ajD" maxlength="240" rows="2" placeholder="Entrée, repère, horaires…">${esc(v.d || '')}</textarea></label>
    <p class="note">Visible par toutes les personnes qui ont accès à cette carte. N'indiquez ni le nom ni le téléphone d'un particulier.</p>
    <div class="actions"><button class="btn main" type="submit">Enregistrer</button><button class="btn" type="button" data-ajcancel>Annuler</button>${a.n ? '<button class="btn" type="button" data-ajdel>Retirer ce nom</button>' : ''}</div>
  </form>`;
  $('#ajN').focus();
}
async function saveAj(form) {
  const pc = form.dataset.pc, n = $('#ajN').value.trim().slice(0, 80), k = +$('#ajK').value || 0, d = $('#ajD').value.trim().slice(0, 240);
  if (!n || !PC_RE.test(pc)) return;
  const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Enregistrement…';
  const ll = decodePlus(PREFIX + pc);
  try {
    await DB.doc('noms/' + pc.replace('+', '')).set({ pc, n, k, d, lon: +ll.lon.toFixed(6), lat: +ll.lat.toFixed(6), t: Date.now() });
    toast('Merci ! Ce nom s’affiche maintenant sur la carte partagée.');
  } catch (e) { ajFail(e); }
  if (CURB) showBuilding(CURB.id, CURB.p);
}
async function delAj(pc) {
  try { await DB.doc('noms/' + pc.replace('+', '')).delete(); toast('Nom retiré.'); } catch (e) { ajFail(e); }
  if (CURB) showBuilding(CURB.id, CURB.p);
}
function ajFail(e) {
  if (e?.code === 'invalid_argument') { ajRO = true; toast('Vous pouvez voir les noms ajoutés, mais seuls les contributeurs invités peuvent en ajouter.'); }
  else if (e?.code === 'quota_exceeded') toast('La carte ne peut plus enregistrer de nouveaux noms pour le moment.');
  else toast('Enregistrement impossible pour le moment. Réessayez plus tard.');
}
const ajRow = (a) => `<button class="row" data-ajgo="${esc(a.pc)}">${ic('commerce', '✎')}<span class="t"><b>${esc(a.n)}</b><small>${esc([a.k ? KINDS[a.k] : null, a.pc].filter(Boolean).join(' · '))}</small></span></button>`;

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
      <div><small>Hauteur</small><b>${p.hk ? `${String(p.h).replace('.', ',')} m (mesurée)` : `≈ ${String(p.h).replace('.', ',')} m (estimée)`}</b></div>
      <div><small>Niveaux</small><b>${p.hk ? floors : '≈ ' + floors}</b></div>
      <div><small>Type</small><b>${esc(p.k ? kind : 'Non renseigné')}</b></div>
      <div><small>Coordonnées</small><b>${lat}, ${lon}</b></div>
      <div><small>Source du contour</small><b>${esc(SRC[p.src] || 'Inconnue')}</b></div>
    </div>
    ${p.st ? `<p class="note">Fait partie de : <b>${esc(p.st)}</b></p>` : ''}
    ${inside.length ? `<h3>Dans ce bâtiment</h3><div class="list">${inside.map(poiRow).join('')}</div>` : ''}
    <div class="actions">
      ${goBtns()}${favBtn()}
      <button class="btn" data-copy="${esc(p.n ? p.n + ' — ' : '')}${esc(p.pc)} Lubumbashi${addr.length ? ' — ' + esc(addr.join(', ')) : ''} — https://www.google.com/maps/search/?api=1&query=${lat},${lon}">Partager</button>
      <a class="btn" href="https://www.openstreetmap.org/#map=19/${lat}/${lon}" target="_blank" rel="noopener">OpenStreetMap</a>
    </div>` };
}
function showBuilding(id, p) {
  clearMarks(); sel = { id }; highlight(id);
  VIEW = 'building'; CURB = { id, p }; CUR = placeB(p);
  const f = buildingFacts(p, id), a = p.n ? null : AJ.get(p.pc);
  const k = p.k > 1 ? p.k : a?.k || 0;
  const g = { 4: 'culte', 5: 'ecole', 6: 'sante', 9: 'hotel', 10: 'resto', 2: 'commerce', 8: 'admin', 11: 'sport', 12: 'transport' }[k] || 'services';
  show(`${kick(k ? g : 'services', k ? KINDS[k] : 'Bâtiment')}
    <h2>${esc(p.n || a?.n || (p.k && p.k !== 1 ? f.kind : 'Bâtiment sans nom'))}</h2>
    <p class="addr">${esc(f.addr.join(' · '))}</p>
    ${a?.d ? `<p class="note">${esc(a.d)}</p>` : ''}${f.html}
    ${p.n ? '' : ajHtml(p) || '<p class="note">Ce bâtiment n\'a pas encore de nom dans les données ouvertes.</p>'}
    ${nearbyHtml(CUR.lon, CUR.lat, id)}`,
  { rows: [{ Code: p.pc, Nom: p.n || a?.n || '', Adresse: f.addr.join(', '), 'Surface (m²)': p.a, 'Hauteur (m)': p.h }] });
  setHash('b-' + p.pc.replace('+', ''));
  if (DRAFT && DRAFT.pc === p.pc && DB && !ajRO) { openAjForm(p.pc, DRAFT); DRAFT = null; }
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
  VIEW = 'poi'; CUR = placeP(i);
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
      ${f ? `<h3>Le bâtiment</h3><p class="addr">${esc(f.addr.join(' · '))}</p>${f.html}` : `<div class="actions">${goBtns()}${favBtn()}</div>`}
      ${nearbyHtml(lon, lat, b, i)}
      <p class="note">Informations issues d'Overture Maps ; elles peuvent être incomplètes ou anciennes.</p>`,
    { rows: [{ Nom: name, Catégorie: lab, Quartier: q || '', Commune: c || '', Téléphone: tel || '', Adresse: adr || '' }] });
  };
  html();
  if (b >= 0) map.once('idle', html);
  setHash('lieu-' + i);
}
function showLandmark(l) {
  clearMarks(); if (l.b >= 0) { sel = { id: l.b }; highlight(l.b); }
  VIEW = 'landmark'; CUR = placeL(l);
  flyTo(l.p[0], l.p[1], l.id === 12 || l.id === 13 ? 15.6 : 16.8);
  const tk = nav;
  const html = () => {
    if (tk !== nav) return;
    const props = l.b >= 0 ? selectById(l.b) : null;
    const f = props ? buildingFacts(props, l.b) : null;
    show(`${kick('visite', 'Lieu à visiter')}<h2>${esc(l.n)}</h2>
      <p class="addr">${esc([l.q ? 'Quartier ' + l.q : null, l.c ? 'Commune ' + l.c : null].filter(Boolean).join(' · '))}</p>
      <p>${esc(l.d)}</p>
      ${f ? `<h3>Le bâtiment</h3>${f.html}` : `<div class="actions">${goBtns()}${favBtn()}</div>`}
      ${TOURS.filter((t) => t.stops.includes(l.id)).map((t) => `<h3>Sur le circuit</h3><div class="list">${tourRow(t)}</div>`).join('')}
      ${nearbyHtml(l.p[0], l.p[1], l.b)}`,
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
  VIEW = 'zone'; CUR = placeZ(z, t === 'c');
  fit(z.b);
  const inB = (p) => p[3] >= z.b[0] && p[3] <= z.b[2] && p[4] >= z.b[1] && p[4] <= z.b[3];
  const inZone = IX.pois.map((p, i) => [p, i]).filter(([p]) => t === 'c' ? p[7] === z.n : t === 'q' ? p[6] === z.n && p[7] === z.c : p[6] === z.pq && inB(p));
  const subs = t === 'c' ? IX.quartiers.filter((q) => q.c === z.n && !q.pq) : IX.quartiers.filter((q) => q.pq === z.n && q.c === z.c);
  show(`${kick('services', t === 'c' ? 'Commune' : 'Quartier')}<h2>${esc(z.n)}</h2>
    <p class="addr">${esc(t === 'c' ? 'Ville de Lubumbashi' : `${z.pq ? z.pq + ' · ' : ''}Commune ${z.c}`)}</p>
    <div class="big"><div><b>${fmt(z.nb)}</b><small>bâtiments répertoriés</small></div><div><b>${fmt(inZone.length)}</b><small>lieux connus</small></div></div>
    <div class="actions">${goBtns()}${favBtn()}</div>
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
  VIEW = 'street'; CUR = placeS(s);
  const near = IX.pois.map((p, i) => [p, i]).filter(([p]) => p[10] && norm(p[10]).includes(norm(s[0]).replace(/^(avenue|av|rue|route|boulevard) /, '')));
  show(`${kick('services', 'Avenue')}<h2>${esc(s[0])}</h2><p class="addr">${esc(s[1] ? 'Commune ' + s[1] : 'Lubumbashi')}</p>
    <div class="big"><div><b>${fmt(s[5])}</b><small>bâtiments dont c'est l'avenue la plus proche</small></div></div>
    ${near.length ? `<h3>Lieux qui indiquent cette adresse</h3><div class="list">${near.slice(0, 80).map(([, i]) => poiRow(i)).join('')}</div>` : ''}
    <div class="actions">${goBtns()}${favBtn()}</div>`,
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
const tourRow = (t) => `<button class="row" data-tour="${t.id}">${ic('visite', t.id)}<span class="t"><b>${esc(t.n)}</b><small>${t.mode === 'pied' ? 'À pied' : 'En voiture'} · ${t.stops.length} étapes</small></span></button>`;
function showHome() {
  clearMarks(); setChip(null); VIEW = 'home';
  const s = IX.stats;
  const aj = [...AJ.values()].sort((x, y) => y.t - x.t);
  show(`<h2>Toute la ville, bâtiment par bâtiment</h2>
    <p class="addr">Touchez un bâtiment pour voir sa fiche : avenue, quartier, commune, surface, hauteur et code.</p>
    <div class="big"><div><b>${fmt(s.batiments)}</b><small>bâtiments</small></div><div><b>${fmt(s.avenues)}</b><small>avenues</small></div><div><b>${fmt(s.lieux)}</b><small>lieux</small></div></div>
    <div class="actions"><button class="btn main" data-trip>Calculer un itinéraire</button></div>
    ${FAV.length ? `<h3>Mes lieux</h3><div class="list">${FAV.map(favRow).join('')}</div><p class="note">Gardés sur cet appareil seulement.</p>` : ''}
    <h3>Circuits de visite</h3>
    <div class="list">${TOURS.map(tourRow).join('')}</div>
    ${aj.length ? `<h3>Noms ajoutés par les habitants</h3><div class="list">${aj.slice(0, 8).map(ajRow).join('')}</div>` : ''}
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
  for (const a of AJ.values()) add('a', a.n, `Nom ajouté par un habitant${a.k ? ' · ' + KINDS[a.k] : ''} · ${a.pc}`, a.pc, 2.5, 'commerce');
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
  resEl.innerHTML = results.length ? results.map((r, i) => `<li role="option" data-i="${i}" aria-selected="false">${resIc(r)}<span class="t"><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></li>`).join('')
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
  else if (r.type === 'a') goCode(PREFIX + r.ref);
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
  const t = e.target.closest('[data-poi],[data-lm],[data-q],[data-c],[data-copy],[data-go],[data-fav],[data-favopen],[data-trip],[data-tour],[data-tourgo],[data-pick],[data-pickcancel],[data-swap],[data-mode],[data-tr],[data-here],[data-aj],[data-ajcancel],[data-ajdel],[data-ajgo]');
  if (!t) return;
  const d = t.dataset;
  if (d.copy) return copy(d.copy, 'Copié');
  if (d.go) return goTrip(d.go);
  if ('fav' in d) return toggleFav();
  if (d.favopen) return FAV[+d.favopen] && openFav(FAV[+d.favopen]);
  if ('trip' in d) return showTrip();
  if (d.tour) return showTour(TOURS.find((x) => x.id === +d.tour));
  if (d.tourgo) {
    const tour = TOURS.find((x) => x.id === +d.tourgo), l = IX.landmarks.find((x) => x.id === tour.stops[0]);
    Object.assign(TRIP, { from: null, to: placeL(l), mode: tour.mode, pick: 'from', res: null });
    return showTrip();
  }
  if (d.pick) { TRIP.pick = d.pick; return renderTrip(); }
  if ('pickcancel' in d) { TRIP.pick = null; return renderTrip(); }
  if ('swap' in d) {
    [TRIP.from, TRIP.to] = [TRIP.to, TRIP.from]; TRIP.res = null;
    TRIP.pick = !TRIP.from ? 'from' : !TRIP.to ? 'to' : null;
    drawCurrentTrip(); computeTrip(); return setHash(tripHash());
  }
  if (d.mode) { if (TRIP.mode === d.mode) return; TRIP.mode = d.mode; TRIP.res = null; drawCurrentTrip(); computeTrip(); return setHash(tripHash()); }
  if (d.tr) { const pl = PICK[+d.tr] && placeOf(PICK[+d.tr]); return pl && setEnd(TRIP.pick || 'to', pl); }
  if ('here' in d) return hereFor(TRIP.pick || 'from');
  if ('aj' in d) return CURB && openAjForm(CURB.p.pc);
  if ('ajcancel' in d) { DRAFT = null; const box = $('#ajBox'); if (box && CURB) box.outerHTML = ajHtml(CURB.p); return; }
  if ('ajdel' in d) return CURB && delAj(CURB.p.pc);
  if (d.ajgo) return goCode(PREFIX + d.ajgo);
  if (d.poi) showPoi(+d.poi);
  else if (t.dataset.lm) showLandmark(IX.landmarks.find((l) => l.id === +t.dataset.lm));
  else if (t.dataset.q) showZone(IX.quartiers[+t.dataset.q]);
  else if (t.dataset.c) showZone(Object.assign(IX.communes[+t.dataset.c], { isCommune: true }));
});
body.addEventListener('submit', (e) => { if (e.target.id === 'ajForm') { e.preventDefault(); saveAj(e.target); } });
body.addEventListener('keydown', (e) => {
  if (e.target.id === 'tripQ' && e.key === 'Enter') { e.preventDefault(); const pl = PICK[0] && placeOf(PICK[0]); if (pl) setEnd(TRIP.pick || 'to', pl); }
});
function hereFor(k) {
  if (!navigator.geolocation) return toast('Localisation non disponible sur cet appareil.');
  toast('Recherche de votre position…');
  navigator.geolocation.getCurrentPosition((pos) => {
    const lon = pos.coords.longitude, lat = pos.coords.latitude;
    if (lon < 27.25 || lon > 27.72 || lat < -11.86 || lat > -11.46) return toast('Votre position semble hors de Lubumbashi.');
    map.getSource('moi').setData({ type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] } });
    setEnd(k, { k: 'moi', n: 'Ma position', sub: 'Position de cet appareil', lon, lat });
  }, () => toast('Position indisponible : autorisez la localisation ou choisissez un lieu.'), { enableHighAccuracy: true, timeout: 10000 });
}

// ============================================================ clics sur la carte
const CLICKABLE = ['lieux', 'bat', 'bat-3d', 'bati', 'bati-3d'];
map.on('click', (e) => {
  const f = map.queryRenderedFeatures(e.point, { layers: CLICKABLE.filter((l) => map.getLayer(l)) })[0];
  if (VIEW === 'trip' && TRIP.pick) {   // choisir le départ ou l'arrivée en touchant la carte
    const l = f?.layer.id === 'lieux' && f.properties.l ? IX.landmarks.find((x) => x.id === f.properties.l) : null;
    const pl = l ? placeL(l) : f?.layer.id === 'lieux' ? placeP(f.properties.i)
      : (f?.layer.id === 'bat' || f?.layer.id === 'bat-3d') && f.properties.pc ? placeB(f.properties) : placePt(e.lngLat.lng, e.lngLat.lat);
    return setEnd(TRIP.pick, pl);
  }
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
  else if ((m = h.match(/^trajet-([23456789CFGHJMPQRVWX]{7})-([23456789CFGHJMPQRVWX]{7})-(pied|voiture)$/i))) {
    const code = (c) => c.slice(0, 4).toUpperCase() + '+' + c.slice(4).toUpperCase();
    Object.assign(TRIP, { from: placeAt(code(m[1])), to: placeAt(code(m[2])), mode: m[3].toLowerCase(), pick: null, res: null });
    showTrip();
  }
  else if (h === 'itineraire') showTrip();
  else if ((m = h.match(/^circuit-(\d+)$/)) && TOURS.find((t) => t.id === +m[1])) showTour(TOURS.find((t) => t.id === +m[1]));
  else showHome();
}
addEventListener('hashchange', route);

// ============================================================ démarrage
indexP.then((ix) => {
  IX = ix; TILES = new Set(ix.tiles); KINDS = ix.kinds; PREFIX = ix.prefix;
  ix.pois.forEach((p, i) => { if (p[5] >= 0) { const a = POIS_BY_B.get(p[5]) || []; a.push(i); POIS_BY_B.set(p[5], a); } });
  for (const l of ix.landmarks) if (l.b >= 0 && !POIS_BY_B.has(l.b)) POIS_BY_B.set(l.b, []);
  buildEntries();
  initDb();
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
hot?.snapshot?.(() => {
  const f = $('#ajForm');
  return { c: map.getCenter().toArray(), z: map.getZoom(), p: map.getPitch(), b: map.getBearing(), h: location.hash, q: qEl.value,
    aj: f ? { pc: f.dataset.pc, n: $('#ajN').value, k: +$('#ajK').value, d: $('#ajD').value } : null };
});
hot?.ready?.((d) => {
  if (d?.c) map.jumpTo({ center: d.c, zoom: d.z, pitch: d.p, bearing: d.b });
  if (d?.q && !qEl.value) { qEl.value = d.q; $('#clearQ').hidden = false; }
  if (d?.aj && typeof d.aj.pc === 'string') { DRAFT = d.aj; if (CURB && CURB.p.pc === DRAFT.pc && DB && !ajRO) { openAjForm(DRAFT.pc, DRAFT); DRAFT = null; } }
});
}
