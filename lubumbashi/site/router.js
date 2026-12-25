// Itinéraires à pied et en voiture, calculés dans le navigateur sur le graphe des rues de Lubumbashi
// (data/route.json, produit par scripts/build_route.py). Aucun service extérieur.
// API : LshRouter.load(json, gunzip) → graphe ; LshRouter.route(A, B, mode) → trajet ; LshRouter.snap(lon, lat, mode)
self.LshRouter = (() => {
  const LON0 = 27.485, LAT0 = -11.666;
  const KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110590;
  // vitesses moyennes en km/h, sans embouteillages ; les rues en terre sont plus lentes
  const SPEED = { motorway: 60, trunk: 45, primary: 40, secondary: 35, tertiary: 30, unclassified: 24, residential: 22,
    living_street: 12, service: 15, track: 12, unknown: 20 };
  const UNPAVED = 0.7, WALK = 4.5, VMAX = 60, JUNCTION_S = 6, PRIVATE = 6;
  let G = null;

  async function load(json, gunzip) {
    const raw = atob(json.d), bin = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
    const buf = await gunzip(bin);
    const { n, m } = json;
    let o = 0;
    const take = (T, k) => { const a = new T(buf, o, k); o += k * T.BYTES_PER_ELEMENT; return a; };
    const dx = take(Int32Array, n), dy = take(Int32Array, n), da = take(Int32Array, m), db = take(Int32Array, m);
    const nameIx = take(Uint16Array, m), cls = take(Uint8Array, m), flags = take(Uint8Array, m);
    const lon = new Float64Array(n), lat = new Float64Array(n), mx = new Float64Array(n), my = new Float64Array(n);
    let x = json.o[0], y = json.o[1];
    for (let i = 0; i < n; i++) {
      x += dx[i]; y += dy[i];
      lon[i] = x / 1e6; lat[i] = y / 1e6; mx[i] = (lon[i] - LON0) * KX; my[i] = (lat[i] - LAT0) * KY;
    }
    const ea = new Int32Array(m), eb = new Int32Array(m), len = new Float64Array(m), carCost = new Float64Array(m);
    let a = 0;
    const deg = new Int32Array(n + 1);
    for (let e = 0; e < m; e++) {
      a += da[e]; ea[e] = a; eb[e] = a + db[e];
      len[e] = Math.hypot(mx[eb[e]] - mx[a], my[eb[e]] - my[a]);
      const v = (SPEED[json.classes[cls[e]]] || 20) * (flags[e] & 4 ? UNPAVED : 1);
      carCost[e] = len[e] / (v / 3.6);
      deg[a + 1]++; deg[eb[e] + 1]++;
    }
    for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
    const adj = new Int32Array(2 * m), fill = deg.slice(0, n);
    for (let e = 0; e < m; e++) { adj[fill[ea[e]]++] = e << 1; adj[fill[eb[e]]++] = (e << 1) | 1; }
    // grille de 150 m pour retrouver la rue la plus proche d'un point
    const CELL = 150, grid = new Map();
    for (let e = 0; e < m; e++) {
      const x0 = Math.floor(Math.min(mx[ea[e]], mx[eb[e]]) / CELL), x1 = Math.floor(Math.max(mx[ea[e]], mx[eb[e]]) / CELL);
      const y0 = Math.floor(Math.min(my[ea[e]], my[eb[e]]) / CELL), y1 = Math.floor(Math.max(my[ea[e]], my[eb[e]]) / CELL);
      for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
        const k = cx * 100000 + cy; let l = grid.get(k); if (!l) grid.set(k, (l = [])); l.push(e);
      }
    }
    G = { n, m, lon, lat, mx, my, ea, eb, len, carCost, nameIx, cls, flags, off: deg, adj, grid, CELL,
      names: json.names, classes: json.classes, km: json.km };
    return G;
  }

  const allowed = (e, back, car) => !car || (!(G.flags[e] & 2) && !(back && G.flags[e] & 1));
  const cost = (e, car) => (car ? G.carCost[e] : G.len[e] / (WALK / 3.6));
  // pour choisir le chemin, une voie privée pèse plus lourd : on ne la prend qu'au départ ou à l'arrivée
  const weight = (e, car) => cost(e, car) * (G.flags[e] & 8 ? PRIVATE : 1);
  // en voiture, chaque carrefour (3 rues ou plus) fait perdre quelques secondes
  const junction = (v) => (G.off[v + 1] - G.off[v] >= 3 ? JUNCTION_S : 0);

  // rue utilisable la plus proche : arête, position t le long de a → b, distance en mètres
  function snap(lon, lat, mode) {
    const car = mode === 'voiture';
    const px = (lon - LON0) * KX, py = (lat - LAT0) * KY;
    const cx = Math.floor(px / G.CELL), cy = Math.floor(py / G.CELL);
    let best = null;
    for (let r = 0; r < 25; r++) {
      if (best && best.d < (r - 1) * G.CELL) break;
      for (let ix = cx - r; ix <= cx + r; ix++) for (let iy = cy - r; iy <= cy + r; iy++) {
        if (Math.max(Math.abs(ix - cx), Math.abs(iy - cy)) !== r) continue;
        for (const e of G.grid.get(ix * 100000 + iy) || []) {
          if (car && G.flags[e] & 2) continue;
          const ax = G.mx[G.ea[e]], ay = G.my[G.ea[e]], bx = G.mx[G.eb[e]], by = G.my[G.eb[e]];
          const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy;
          const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L2)) : 0;
          const d = Math.hypot(ax + t * vx - px, ay + t * vy - py);
          if (!best || d < best.d) best = { e, t, d };
        }
      }
    }
    if (!best) return null;
    const { e, t } = best;
    best.lon = G.lon[G.ea[e]] + t * (G.lon[G.eb[e]] - G.lon[G.ea[e]]);
    best.lat = G.lat[G.ea[e]] + t * (G.lat[G.eb[e]] - G.lat[G.ea[e]]);
    return best;
  }

  // tas binaire minimal (priorité, nœud)
  function Heap() {
    const k = [], v = [];
    return {
      get size() { return v.length; },
      push(p, x) {
        let i = v.length; k.push(p); v.push(x);
        while (i > 0) { const j = (i - 1) >> 1; if (k[j] <= p) break; k[i] = k[j]; v[i] = v[j]; i = j; }
        k[i] = p; v[i] = x;
      },
      peek() { return k[0]; },
      pop() {
        const top = v[0], lp = k.pop(), lv = v.pop();
        if (v.length) {
          let i = 0; const L = v.length;
          for (;;) {
            let c = 2 * i + 1; if (c >= L) break;
            if (c + 1 < L && k[c + 1] < k[c]) c++;
            if (k[c] >= lp) break;
            k[i] = k[c]; v[i] = v[c]; i = c;
          }
          k[i] = lp; v[i] = lv;
        }
        return top;
      },
    };
  }

  const bearing = (x0, y0, x1, y1) => Math.atan2(x1 - x0, y1 - y0) * 180 / Math.PI;

  // A* entre deux points quelconques (chacun rattaché à la rue la plus proche)
  function route(A, B, mode = 'pied') {
    if (!G) throw new Error('graphe non chargé');
    const car = mode === 'voiture';
    const s = snap(A[0], A[1], mode), t = snap(B[0], B[1], mode);
    if (!s || !t) return null;
    const n = G.n, g = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n);
    const tx = G.mx[G.ea[t.e]] + t.t * (G.mx[G.eb[t.e]] - G.mx[G.ea[t.e]]);
    const ty = G.my[G.ea[t.e]] + t.t * (G.my[G.eb[t.e]] - G.my[G.ea[t.e]]);
    const vmax = (car ? VMAX : WALK) / 3.6;
    const h = (i) => Math.hypot(G.mx[i] - tx, G.my[i] - ty) / vmax;
    const heap = Heap();
    const seed = (node, c) => { if (c < g[node]) { g[node] = c; prev[node] = -2; heap.push(c + h(node), node); } };
    const c0 = weight(s.e, car), c1 = weight(t.e, car);
    if (allowed(s.e, true, car)) seed(G.ea[s.e], s.t * c0);
    if (allowed(s.e, false, car)) seed(G.eb[s.e], (1 - s.t) * c0);
    let best = Infinity, via = -1;
    if (s.e === t.e && (t.t >= s.t ? allowed(s.e, false, car) : allowed(s.e, true, car))) { best = Math.abs(t.t - s.t) * c0; via = -3; }
    const endA = G.ea[t.e], endB = G.eb[t.e];
    while (heap.size) {
      if (heap.peek() >= best) break;
      const u = heap.pop();
      if (done[u]) continue;
      done[u] = 1;
      if (u === endA && allowed(t.e, false, car) && g[u] + t.t * c1 < best) { best = g[u] + t.t * c1; via = u; }
      if (u === endB && allowed(t.e, true, car) && g[u] + (1 - t.t) * c1 < best) { best = g[u] + (1 - t.t) * c1; via = u; }
      for (let k = G.off[u]; k < G.off[u + 1]; k++) {
        const it = G.adj[k], e = it >> 1, back = it & 1;
        if (!allowed(e, back, car)) continue;
        const w = back ? G.ea[e] : G.eb[e];
        const c = g[u] + weight(e, car) + (car ? junction(w) : 0);
        if (c < g[w]) { g[w] = c; prev[w] = it; heap.push(c + h(w), w); }
      }
    }
    if (via === -1) return null;

    // suite des morceaux parcourus : [arête, de t, à t]
    const parts = [];
    if (via === -3) parts.push([s.e, s.t, t.t]);
    else {
      parts.push([t.e, via === endA ? 0 : 1, t.t]);
      let u = via;
      while (prev[u] >= 0) {
        const it = prev[u], e = it >> 1, back = it & 1;
        parts.push(back ? [e, 1, 0] : [e, 0, 1]);
        u = back ? G.eb[e] : G.ea[e];
      }
      parts.push([s.e, s.t, u === G.ea[s.e] ? 0 : 1]);
      parts.reverse();
    }
    const at = (e, f) => [G.lon[G.ea[e]] + f * (G.lon[G.eb[e]] - G.lon[G.ea[e]]), G.lat[G.ea[e]] + f * (G.lat[G.eb[e]] - G.lat[G.ea[e]])];
    const coords = [], legs = [];
    let dist = 0, time = 0;
    for (const [e, f0, f1] of parts) {
      const frac = Math.abs(f1 - f0); if (frac < 1e-9 && parts.length > 1) continue;
      const p0 = at(e, f0), p1 = at(e, f1);
      if (!coords.length) coords.push(p0);
      coords.push(p1);
      const back = f1 < f0;
      const d = G.len[e] * frac, tm = cost(e, car) * frac + (car && frac === 1 ? junction(back ? G.ea[e] : G.eb[e]) : 0);
      dist += d; time += tm;
      const x0 = G.mx[back ? G.eb[e] : G.ea[e]], y0 = G.my[back ? G.eb[e] : G.ea[e]], x1 = G.mx[back ? G.ea[e] : G.eb[e]], y1 = G.my[back ? G.ea[e] : G.eb[e]];
      legs.push({ name: G.nameIx[e], d, tm, b: bearing(x0, y0, x1, y1), p: p0 });
    }
    // étapes : morceaux consécutifs de la même rue ; les petits bouts sans nom rejoignent la rue précédente
    const steps = [];
    for (const l of legs) {
      const last = steps[steps.length - 1];
      if (last && (l.name === last.name || (!l.name && l.d < 40))) { last.d += l.d; last.tm += l.tm; last.bOut = l.b; continue; }
      steps.push({ name: l.name, d: l.d, tm: l.tm, bIn: l.b, bOut: l.b, p: l.p });
    }
    for (let i = steps.length - 2; i >= 0; i--) {   // un bout sans nom suivi de la même rue que la précédente : fusion
      if (i > 0 && !steps[i].name && steps[i].d < 60 && steps[i - 1].name === steps[i + 1].name) {
        steps[i - 1].d += steps[i].d + steps[i + 1].d; steps[i - 1].tm += steps[i].tm + steps[i + 1].tm; steps[i - 1].bOut = steps[i + 1].bOut;
        steps.splice(i, 2); i--;
      }
    }
    steps.forEach((st, i) => {
      st.name = G.names[st.name] || '';
      st.turn = i ? ((st.bIn - steps[i - 1].bOut + 540) % 360) - 180 : null;   // angle du virage, positif à droite
      st.lon = st.p[0]; st.lat = st.p[1]; delete st.p;
    });
    return { mode, coords, dist, time, steps, from: [s.lon, s.lat], to: [t.lon, t.lat], gapFrom: s.d, gapTo: t.d };
  }

  return { load, route, snap, get graph() { return G; } };
})();
