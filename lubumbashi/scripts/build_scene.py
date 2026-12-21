"""Construit les données 3D de Lubumbashi pour la page three.js.

Entrées (data/raw) : extraits Overture (bâtiments, routes, eau), relief Terrarium z13, mosaïque satellite z17.
Sorties (public/data) :
  terrain.bin        hauteurs du sol (Float32, grille de 25 m, mètres au-dessus de DATUM)
  buildings.bin      blocs de bâtiments par tuiles de 500 m (positions, hauteur, couleur de toit, délai d'apparition)
  map_<c>_<r>.png    routes (R), eau (G), voies ferrées (B) pour chaque dalle de sol
  scene.json         index des tuiles, repères, statistiques
"""
import json, math, os, sys, hashlib
import numpy as np, pyarrow.parquet as pq, pyarrow.compute as pc, shapely, mapbox_earcut as earcut
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from geo import *

OUT = "public/data"; os.makedirs(OUT, exist_ok=True)
STEP = 25.0                                   # pas de la grille du terrain
CHUNK = 500.0                                 # tuiles de bâtiments

# ---------------------------------------------------------------- relief
dem = np.load("data/raw/dem_z13.npy").astype(np.float64); dm = json.load(open("data/raw/dem_z13.json"))
def dem_sample(lon, lat):
    n = 2 ** dm["z"]
    mx = ((lon + 180) / 360 * n - dm["x0"]) * 256 - 0.5
    lr = np.radians(lat)
    my = ((1 - np.log(np.tan(lr) + 1 / np.cos(lr)) / math.pi) / 2 * n - dm["y0"]) * 256 - 0.5
    x0 = np.clip(np.floor(mx).astype(int), 0, dem.shape[1] - 2); y0 = np.clip(np.floor(my).astype(int), 0, dem.shape[0] - 2)
    fx, fy = mx - x0, my - y0
    return (dem[y0, x0] * (1 - fx) * (1 - fy) + dem[y0, x0 + 1] * fx * (1 - fy)
            + dem[y0 + 1, x0] * (1 - fx) * fy + dem[y0 + 1, x0 + 1] * fx * fy)

NX = int(round((X1 - X0) / STEP)) + 1; NZ = int(round((Z1 - Z0) / STEP)) + 1
gx = X0 + np.arange(NX) * STEP; gz = Z0 + np.arange(NZ) * STEP
GX, GZ = np.meshgrid(gx, gz)
lon, lat = to_lonlat(GX, GZ)
terr = dem_sample(lon, lat)
# léger lissage (le relief source a une maille de ~19 m, crénelée)
def blur(a, sigma):
    r = int(3 * sigma); k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    a = np.pad(a, r, mode="edge")
    a = np.apply_along_axis(lambda v: np.convolve(v, k, "valid"), 0, a)
    return np.apply_along_axis(lambda v: np.convolve(v, k, "valid"), 1, a)
terr = blur(terr, 1.2)
terr_rel = (terr - DATUM).astype(np.float32)
terr_rel.tofile(f"{OUT}/terrain.bin")
print("terrain", NX, NZ, float(terr.min()), float(terr.max()), file=sys.stderr)

def ground(x, z):
    fx = np.clip((np.asarray(x) - X0) / STEP, 0, NX - 1.001); fz = np.clip((np.asarray(z) - Z0) / STEP, 0, NZ - 1.001)
    i, j = fx.astype(int), fz.astype(int); u, v = fx - i, fz - j
    t = terr_rel
    return t[j, i] * (1 - u) * (1 - v) + t[j, i + 1] * u * (1 - v) + t[j + 1, i] * (1 - u) * v + t[j + 1, i + 1] * u * v

# ---------------------------------------------------------------- satellite (couleur des toits)
sat_meta = np.load("data/raw/sat_mosaic_meta.npy"); SZ, STX0, STY0, SW, SH = [int(v) for v in sat_meta]
Image.MAX_IMAGE_PIXELS = None
sat = np.asarray(Image.open("data/raw/sat_mosaic_z17.jpg").convert("RGB"))
def sat_px(x, z):
    lo, la = to_lonlat(np.asarray(x), np.asarray(z)); n = 2 ** SZ
    mx = ((lo + 180) / 360 * n - STX0) * 256
    lr = np.radians(la)
    my = ((1 - np.log(np.tan(lr) + 1 / np.cos(lr)) / math.pi) / 2 * n - STY0) * 256
    return np.clip(mx.astype(int), 0, SW - 1), np.clip(my.astype(int), 0, SH - 1)

# ---------------------------------------------------------------- repères (grands endroits)
def ll(lat, lon): x, z = to_xz(lon, lat); return x, z
LANDMARKS = [  # id, nom, sous-titre, lat, lon, noms de bâtiments à mettre en valeur
    (1, "La Poste", "Centre-ville · place de la Poste", -11.66630, 27.48500, []),
    (2, "Cathédrale Saints-Pierre-et-Paul", "Commune de Lubumbashi", -11.66572, 27.47978, ["Cathédrale Saints-Pierre-et-Paul"]),
    (3, "Gouvernorat du Haut-Katanga", "Centre administratif", -11.66651, 27.47834, ["Gouvernorat du Haut-Katanga"]),
    (4, "Gare de Lubumbashi", "Chemins de fer · SNCC", -11.66632, 27.49034, []),
    (5, "La grande cheminée", "Usine Gécamines", -11.68150, 27.47063, []),
    (6, "Le terril", "Montagne de scories · Gécamines", -11.68569, 27.47131, []),
    (7, "Stade TP Mazembe", "Kamalondo", -11.67840, 27.48928, ["Stade T.P. MAZEMBE"]),
    (8, "Basilique Sainte-Marie", "Commune Kenya", -11.70146, 27.48349, ["Basilique Sainte-Marie"]),
    (9, "Stade Kibassa Maliba", "Commune Kenya", -11.70458, 27.48402, []),
    (10, "Golf Club de Lubumbashi", "Quartier Golf", -11.64866, 27.45370, []),
    (11, "Pullman Grand Karavia", "Hôtel · Golf", -11.65228, 27.45532, ["Hotel Karavia"]),
    (12, "Université de Lubumbashi", "UNILU · campus de Kasapa", -11.61450, 27.48150,
         ["Faculté des Lettres", "Faculté des Sciences économiques", "Faculté de Médecine", "Faculté de Droit",
          "Faculté de Polytechnique", "home 10 olivier mkg", "ISTM LUBUMBASHI"]),
    (13, "Aéroport international de la Luano", "FBM", -11.58795, 27.53131, ["LUBuMBASHI INTERNATIONAL AIRPORT (FBM)"]),
    (14, "Zoo de Lubumbashi", "Jardin zoologique", -11.66870, 27.47423, []),
    (15, "Musée national de Lubumbashi", "Avenue Kasavubu", -11.64940, 27.47690, []),
    (16, "Assemblée provinciale", "Haut-Katanga", -11.64934, 27.47943, ["Assemblee Provincial"]),
]
# hauteurs imposées (m) pour les édifices connus
FORCED_H = {"Cathédrale Saints-Pierre-et-Paul": 19, "Gouvernorat du Haut-Katanga": 15, "Basilique Sainte-Marie": 17,
            "Hotel Karavia": 19, "Stade T.P. MAZEMBE": 17, "LUBuMBASHI INTERNATIONAL AIRPORT (FBM)": 12,
            "Assemblee Provincial": 12, "Bâtiment du 30 Juin": 14, "Gécamines": 22, "TRH building": 24,
            "Cloud9 Hotel Lubumbashi": 18, "Immeuble Elegance": 13}

# ---------------------------------------------------------------- bâtiments
t = pq.read_table("data/raw/overture_building.parquet", columns=["id", "names", "height", "num_floors", "class", "subtype", "geometry", "bbox", "sources"])
bb = t.column("bbox").combine_chunks()
cx = (pc.struct_field(bb, "xmin").to_numpy() + pc.struct_field(bb, "xmax").to_numpy()) / 2
cy = (pc.struct_field(bb, "ymin").to_numpy() + pc.struct_field(bb, "ymax").to_numpy()) / 2
bx, bz = to_xz(cx, cy)
keep = (bx > X0 + 20) & (bx < X1 - 20) & (bz > Z0 + 20) & (bz < Z1 - 20)
t = t.filter(pa_mask := __import__("pyarrow").array(keep))
print("bâtiments dans la zone", t.num_rows, file=sys.stderr)

geoms = shapely.from_wkb(t.column("geometry").to_numpy(zero_copy_only=False))
def proj(c):
    return np.column_stack([(c[:, 0] - LON0) * KX, (c[:, 1] - LAT0) * KY])   # (x, nord) : orientation géographique conservée
geoms = shapely.transform(geoms, proj)
names = [(n or {}).get("primary") if n else None for n in t.column("names").to_pylist()]
H_data = t.column("height").to_numpy(zero_copy_only=False).astype(float)
F_data = t.column("num_floors").to_numpy(zero_copy_only=False).astype(float)
cls = t.column("class").to_pylist(); sub = t.column("subtype").to_pylist()
ids = t.column("id").to_pylist()
src = [s[0]["dataset"] if s else "?" for s in t.column("sources").to_pylist()]

geoms = shapely.make_valid(shapely.simplify(geoms, 0.45))
parts, owner = shapely.get_parts(geoms, return_index=True)
poly_mask = shapely.get_type_id(parts) == 3
parts, owner = parts[poly_mask], owner[poly_mask]
parts = shapely.orient_polygons(parts, exterior_cw=False)
areas = shapely.area(parts)
ok = areas > 10
parts, owner, areas = parts[ok], owner[ok], areas[ok]
print("polygones", len(parts), file=sys.stderr)

def rnd(s, k=0):
    return int(hashlib.md5(f"{s}{k}".encode()).hexdigest()[:8], 16) / 0xFFFFFFFF

# repères : bâtiments à mettre en valeur
lm_of = {}
name_to_lm = {}
for lid, nm, st, la, lo, bnames in LANDMARKS:
    for b in bnames: name_to_lm[b] = lid
cent = shapely.centroid(parts); pcx, pcn = shapely.get_x(cent), shapely.get_y(cent)
pcz = -pcn
# bâtiments sans nom : le plus grand bâtiment proche du point du repère (Poste, gare, cheminée…)
for lid, nm, st, la, lo, bnames in LANDMARKS:
    if bnames or lid in (5, 6, 9, 10, 14, 15): continue
    x, z = to_xz(lo, la)
    d = np.hypot(pcx - x, pcz - z)
    cand = np.where(d < 45)[0]
    if len(cand):
        k = cand[np.argmax(areas[cand])]
        lm_of[k] = lid
        print(f"repère {nm}: bâtiment {areas[k]:.0f} m² à {d[k]:.0f} m", file=sys.stderr)

def height_of(i, b, area, x, z):
    nm = names[b]
    if nm in FORCED_H: return FORCED_H[nm]
    h, f = H_data[b], F_data[b]
    if not np.isnan(f) and f > 0: return float(min(f * 3.4, 45))
    if not np.isnan(h) and h > 0: return float(min(h, 30))
    r = rnd(ids[b])
    c = cls[b] or ""; s = sub[b] or ""
    if area < 40:   base = 2.7 + 0.6 * r
    elif area < 120: base = 3.0 + 1.4 * r
    elif area < 300: base = 3.6 + 2.6 * r
    elif area < 1000: base = 5.0 + 4.0 * r
    elif area < 3000: base = 7.0 + 5.0 * r
    else: base = 8.0 + 6.0 * r
    if c in ("church", "cathedral") or s == "religious": base = max(base, 8 + 5 * r)
    if s == "industrial" or c in ("industrial", "warehouse", "hangar"): base = max(base, 8 + 5 * r)
    # centre-ville (quadrillage colonial autour de la Poste) : bâtiments à étages
    dc = math.hypot(x - 0, z - 0)
    if dc < 1500 and area > 150:
        boost = 1.0 + 1.6 * (1 - dc / 1500) * rnd(ids[b], 7) ** 1.5
        base *= boost
    return float(min(base, 40))

# couleurs de toit : médiane des pixels satellite à l'intérieur de l'emprise (échantillons sur une grille 3×3)
minx, minn, maxx, maxn = [shapely.bounds(parts)[:, i] for i in range(4)]
samples = []
for fx in (0.3, 0.5, 0.7):
    for fn in (0.3, 0.5, 0.7):
        sx = minx + (maxx - minx) * fx; sn = minn + (maxn - minn) * fn
        px, py = sat_px(sx, -sn)
        samples.append(sat[py, px].astype(np.float32))
roof = np.median(np.stack(samples), axis=0)               # (N, 3)

chunks = {}
stats_src = {}
for i in range(len(parts)):
    b = owner[i]; poly = parts[i]
    rings = [np.asarray(poly.exterior.coords)[:-1]] + [np.asarray(r.coords)[:-1] for r in poly.interiors]
    rings = [r for r in rings if len(r) >= 3]
    if not rings: continue
    x, z = pcx[i], pcz[i]
    area = areas[i]
    h = height_of(i, b, area, x, z)
    lid = name_to_lm.get(names[b], lm_of.get(i, 0))
    base = float(ground(x, z))
    # délai d'apparition : distance au centre + bruit
    delay = min(1.0, math.hypot(x, z) / 9500) * 0.82 + rnd(ids[b], 3) * 0.18
    key = (int((x - X0) // CHUNK), int((z - Z0) // CHUNK))
    ch = chunks.setdefault(key, {"pos": [], "h": [], "col": [], "info": [], "idx": [], "n": 0})
    n0 = ch["n"]
    flat = np.vstack(rings)
    m = len(flat)
    # sommets : anneau bas (0..m-1) puis anneau haut (m..2m-1)
    P = np.zeros((2 * m, 3), np.float32)
    P[:, 0] = np.tile(flat[:, 0], 2); P[:, 2] = -np.tile(flat[:, 1], 2); P[:, 1] = base
    Hh = np.zeros(2 * m, np.float32); Hh[m:] = h
    rc = roof[i]
    col = np.tile(np.array([rc[0], rc[1], rc[2], lid], np.uint8), (2 * m, 1))
    info = np.tile(np.array([int(delay * 255), int(rnd(ids[b], 5) * 255), min(255, int(area / 20)), 0], np.uint8), (2 * m, 1))
    tri = []
    # murs
    off = 0
    for r in rings:
        k = len(r)
        a = np.arange(k) + off; bnext = (np.arange(k) + 1) % k + off
        tb, tbn = a + m, bnext + m
        tri.append(np.column_stack([a, bnext, tbn]).ravel()); tri.append(np.column_stack([a, tbn, tb]).ravel())
        off += k
    # toit (earcut, trous compris)
    ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
    rt = earcut.triangulate_float64(flat.astype(np.float64), ends).reshape(-1, 3)
    # orientation : les triangles du toit doivent être anti-horaires dans le plan (x, nord)
    p = flat
    if len(rt):
        sa = (p[rt[:, 1], 0] - p[rt[:, 0], 0]) * (p[rt[:, 2], 1] - p[rt[:, 0], 1]) - (p[rt[:, 2], 0] - p[rt[:, 0], 0]) * (p[rt[:, 1], 1] - p[rt[:, 0], 1])
        rt[sa < 0] = rt[sa < 0][:, [0, 2, 1]]
        tri.append((rt + m).ravel())
    idx = np.concatenate(tri).astype(np.uint32) + n0
    ch["pos"].append(P); ch["h"].append(Hh); ch["col"].append(col); ch["info"].append(info); ch["idx"].append(idx)
    ch["n"] += 2 * m
    stats_src[src[b]] = stats_src.get(src[b], 0) + 1

# écriture : un seul fichier binaire, tuiles concaténées
index = []
with open(f"{OUT}/buildings.bin", "wb") as f:
    for (cxk, czk), ch in sorted(chunks.items()):
        P = np.vstack(ch["pos"]); Hh = np.concatenate(ch["h"]); C = np.vstack(ch["col"]); I = np.vstack(ch["info"])
        idx = np.concatenate(ch["idx"])
        big = ch["n"] > 65535
        idx = idx.astype(np.uint32 if big else np.uint16)
        e = {"cx": cxk, "cz": czk, "verts": int(ch["n"]), "tris": int(len(idx) // 3), "u32": bool(big)}
        for name, arr in (("pos", P.astype(np.float32)), ("h", Hh.astype(np.float32)), ("col", C), ("info", I), ("idx", idx)):
            pad = (-f.tell()) % 4
            if pad: f.write(b"\0" * pad)
            e[name] = f.tell(); f.write(arr.tobytes())
        e["y0"] = float(P[:, 1].min()); e["y1"] = float((P[:, 1] + Hh).max())
        index.append(e)
tot_v = sum(e["verts"] for e in index); tot_t = sum(e["tris"] for e in index)
print("tuiles", len(index), "sommets", tot_v, "triangles", tot_t, file=sys.stderr)

# ---------------------------------------------------------------- carte : routes, eau, rail
MPX = 1600
seg = pq.read_table("data/raw/overture_segment.parquet", columns=["geometry", "subtype", "class", "names"])
sg = shapely.transform(shapely.from_wkb(seg.column("geometry").to_numpy(zero_copy_only=False)), proj)
s_sub = seg.column("subtype").to_pylist(); s_cls = seg.column("class").to_pylist()
ROADW = {"motorway": (16, 255), "trunk": (15, 255), "primary": (13, 255), "secondary": (11, 230), "tertiary": (9, 210),
         "residential": (6.5, 170), "unclassified": (6, 160), "living_street": (5, 150), "service": (4.5, 120),
         "track": (3.5, 90), "unknown": (4, 100), "pedestrian": (4, 110), "footway": (1.8, 60), "path": (1.6, 55),
         "steps": (1.5, 50), "cycleway": (2, 60), "bridleway": (1.6, 50)}
road_km = 0.0
wat = pq.read_table("data/raw/overture_water.parquet", columns=["geometry", "subtype", "class", "names"])
wg = shapely.transform(shapely.from_wkb(wat.column("geometry").to_numpy(zero_copy_only=False)), proj)
w_cls = wat.column("class").to_pylist(); w_names = [(n or {}).get("primary") if n else None for n in wat.column("names").to_pylist()]
for r in range(ROWS):
    for c in range(COLS):
        S = 2  # suréchantillonnage puis réduction (anticrénelage)
        W_ = MPX * S
        ims = [Image.new("L", (W_, W_), 0) for _ in range(3)]
        drs = [ImageDraw.Draw(im) for im in ims]
        tx0, tz0 = X0 + c * TILE_M, Z0 + r * TILE_M
        sc = W_ / TILE_M
        def pix(coords):
            return [((x - tx0) * sc, (-nn - tz0) * sc) for x, nn in coords]
        box = shapely.box(tx0 - 50, -(tz0 + TILE_M + 50), tx0 + TILE_M + 50, -(tz0 - 50))
        for g, s, k in zip(sg, s_sub, s_cls):
            if not shapely.intersects(g, box): continue
            if s == "rail":
                drs[2].line(pix(g.coords), fill=255, width=max(1, int(3.2 * sc)))
            elif s == "road":
                w, v = ROADW.get(k or "unknown", (4, 100))
                drs[0].line(pix(g.coords), fill=v, width=max(1, int(w * sc)), joint="curve")
        for g, k in zip(wg, w_cls):
            if not shapely.intersects(g, box): continue
            gt = g.geom_type
            if gt in ("Polygon", "MultiPolygon"):
                for p in shapely.get_parts(g):
                    drs[1].polygon(pix(p.exterior.coords), fill=255)
            elif gt in ("LineString", "MultiLineString"):
                w = {"river": 13, "canal": 8, "stream": 6, "drain": 3, "ditch": 2.5}.get(k, 4)
                for p in shapely.get_parts(g):
                    drs[1].line(pix(p.coords), fill=255, width=max(1, int(w * sc)), joint="curve")
        rgb = Image.merge("RGB", [im.resize((MPX, MPX), Image.LANCZOS) for im in ims])
        rgb.save(f"{OUT}/map_{c}_{r}.png", optimize=True)
        print("carte", c, r, file=sys.stderr)
for g, s, k in zip(sg, s_sub, s_cls):
    if s == "road" and k not in ("footway", "path", "steps", "cycleway", "bridleway"): road_km += g.length / 1000

# rivières principales (pour le tracé animé) : polylignes simplifiées
rivers = {}
for g, k, nm in zip(wg, w_cls, w_names):
    if nm in ("Lubumbashi", "Kafubu") and g.geom_type.endswith("LineString"):
        for p in shapely.get_parts(shapely.simplify(g, 6)):
            rivers.setdefault(nm, []).append([[round(x, 1), round(-n, 1)] for x, n in p.coords])

# ---------------------------------------------------------------- index de la scène
lms = []
for lid, nm, st, la, lo, bnames in LANDMARKS:
    x, z = to_xz(lo, la)
    lms.append({"id": lid, "name": nm, "sub": st, "lat": la, "lon": lo, "x": round(x, 1), "z": round(z, 1), "y": round(float(ground(x, z)), 1)})
scene = {
    "origin": {"lat": LAT0, "lon": LON0}, "datum": DATUM, "tile": TILE_M, "cols": COLS, "rows": ROWS,
    "x0": X0, "z0": Z0, "x1": X1, "z1": Z1,
    "terrain": {"nx": NX, "nz": NZ, "step": STEP, "min": float(terr.min()), "max": float(terr.max())},
    "chunk": CHUNK, "chunks": index, "landmarks": lms, "rivers": rivers,
    "stats": {"buildings": int(sum(stats_src.values())), "sources": stats_src, "road_km": round(road_km),
              "with_height": int(np.sum(~np.isnan(H_data) | ~np.isnan(F_data))), "verts": tot_v, "tris": tot_t,
              "elev_min": float(terr.min()), "elev_max": float(terr.max())},
}
json.dump(scene, open(f"{OUT}/scene.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(scene["stats"], ensure_ascii=False), file=sys.stderr)
