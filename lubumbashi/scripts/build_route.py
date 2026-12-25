"""Graphe des rues pour les itinéraires du site (à pied et en voiture), calculés dans le navigateur.

Entrée  : data/raw/overture_segment.parquet (routes Overture Maps : géométrie, classe, nom, sens unique, revêtement)
Sortie  : site/data/route.json = {"n", "m", "o", "names", "d"} où "d" est un binaire gzip en base64 :
            Int32 dx[n], Int32 dy[n]    coordonnées des nœuds en millionièmes de degré, codées en différences
                                        (première valeur relative à "o" = [lon0, lat0])
            Int32 da[m], Int32 db[m]    arêtes : da = a - a précédent, db = b - a (b suit souvent a)
            Uint16 name[m]              indice dans "names" (0 = sans nom)
            Uint8 cls[m]                classe (CLASSES ci-dessous)
            Uint8 flags[m]              1 = sens unique a → b, 2 = interdit aux voitures, 4 = non revêtu, 8 = voie privée
          La longueur des arêtes se recalcule à partir des coordonnées.
Usage   : python3 scripts/build_route.py   (depuis lubumbashi/)
"""
import base64, gzip, json, math, os, sys
from collections import Counter
import numpy as np, pyarrow.parquet as pq, shapely

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
LAT0 = -11.666
KX, KY = 111320.0 * math.cos(math.radians(LAT0)), 110590.0
CLASSES = ["unknown", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street",
           "service", "track", "path", "footway", "pedestrian", "steps", "cycleway", "motorway"]
FOOT_ONLY = {"path", "footway", "pedestrian", "steps", "cycleway"}
SIMPLIFY_M = 2.0     # tolérance de simplification des tracés (m)


def log(*a): print(*a, file=sys.stderr, flush=True)


def covers_all(r):
    return not r.get("between")


def restrictions(ar):
    """(sens unique a → b, interdit aux voitures, voie privée) d'après access_restrictions, appliqués au tronçon entier."""
    oneway = nocar = private = False
    for r in ar or []:
        if not covers_all(r):
            continue
        w = r.get("when") or {}
        modes = set(w.get("mode") or [])
        if r["access_type"] == "denied" and w.get("heading") == "backward" and (not modes or modes & {"car", "motor_vehicle", "vehicle"}):
            oneway = True
        if r["access_type"] == "denied" and not w.get("heading") and modes & {"car", "motor_vehicle"}:
            nocar = True
        if r["access_type"] == "allowed" and modes and not modes & {"car", "motor_vehicle", "vehicle"} and not w.get("heading"):
            nocar = True    # « réservé aux piétons et vélos »
        if r["access_type"] == "allowed" and "as_private" in (w.get("recognized") or []):
            private = True
    return oneway, nocar, private


def dp(pts, tol):
    """Douglas-Peucker sur un tableau (k, 2) en mètres : indices gardés."""
    keep = np.zeros(len(pts), bool); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        a, b = pts[i], pts[j]; ab = b - a; L = np.hypot(*ab)
        seg = pts[i + 1:j] - a
        d = np.abs(ab[0] * seg[:, 1] - ab[1] * seg[:, 0]) / L if L > 1e-9 else np.hypot(seg[:, 0], seg[:, 1])
        k = int(np.argmax(d))
        if d[k] > tol:
            keep[i + 1 + k] = True; stack += [(i, i + 1 + k), (i + 1 + k, j)]
    return np.flatnonzero(keep)


t = pq.read_table("data/raw/overture_segment.parquet",
                  columns=["id", "geometry", "subtype", "class", "names", "connectors", "access_restrictions", "road_surface", "routes"]).to_pylist()
roads = [r for r in t if r["subtype"] == "road"]
log("tronçons de route", len(roads))

node_of_conn, xs, ys = {}, [], []
def new_node(lon, lat):
    xs.append(int(round(lon * 1e6))); ys.append(int(round(lat * 1e6))); return len(xs) - 1

names, name_ix = [""], {}
EA, EB, EN, EC, EF = [], [], [], [], []
stats = Counter()
for r in roads:
    g = shapely.from_wkb(r["geometry"])
    if g.geom_type != "LineString":
        stats["non-ligne"] += 1; continue
    c = np.asarray(g.coords)[:, :2]
    if len(c) < 2:
        continue
    m = np.column_stack([c[:, 0] * KX, c[:, 1] * KY])
    cum = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(m, axis=0).T))])
    total = cum[-1]
    if total < 0.5:
        continue
    # sommets où se trouvent les connecteurs (jonctions avec d'autres tronçons)
    cuts = {}
    for cc in r["connectors"] or []:
        v = int(np.argmin(np.abs(cum - cc["at"] * total)))
        cuts.setdefault(v, cc["connector_id"])
    cuts.setdefault(0, None); cuts.setdefault(len(c) - 1, None)
    cls = r["class"] if r["class"] in CLASSES else "unknown"
    oneway, nocar, private = restrictions(r["access_restrictions"])
    nocar = nocar or cls in FOOT_ONLY
    surf = [s["value"] for s in r["road_surface"] or [] if covers_all(s)]
    unpaved = bool(surf) and surf[0] in ("unpaved", "dirt", "gravel")
    if not surf and cls in ("residential", "unclassified", "track", "service", "unknown"):
        unpaved = True     # à Lubumbashi, les rues secondaires sans indication sont presque toutes en terre
    nmv = ((r["names"] or {}).get("primary") or "").strip()
    if not nmv:
        nmv = next((x["ref"] for x in r["routes"] or [] if x.get("ref")), "") or ""
    if nmv and nmv not in name_ix:
        name_ix[nmv] = len(names); names.append(nmv)
    ni = name_ix.get(nmv, 0)
    flags = (1 if oneway else 0) | (2 if nocar else 0) | (4 if unpaved else 0) | (8 if private else 0)
    stats["sens unique"] += oneway; stats["sans voiture"] += nocar; stats["voies privées"] += private
    order = sorted(cuts)
    for i0, i1 in zip(order, order[1:]):
        piece = m[i0:i1 + 1]
        keep = dp(piece, SIMPLIFY_M) + i0
        ids = []
        for k, v in enumerate(keep):
            conn = cuts.get(int(v)) if v in cuts else None
            if conn is not None:
                if conn not in node_of_conn:
                    node_of_conn[conn] = new_node(*c[v])
                ids.append(node_of_conn[conn])
            else:   # sommet intermédiaire ou bout de rue sans jonction : nœud propre à ce tronçon
                ids.append(new_node(*c[v]))
        for a, b in zip(ids, ids[1:]):
            if a != b:
                EA.append(a); EB.append(b); EN.append(ni); EC.append(CLASSES.index(cls)); EF.append(flags)
log("nœuds", len(xs), "arêtes", len(EA), dict(stats))

# ne garder que le plus grand ensemble connexe (les morceaux isolés piégeraient les itinéraires)
n = len(xs)
parent = np.arange(n)
def find(i):
    while parent[i] != i:
        parent[i] = parent[parent[i]]; i = parent[i]
    return i
for a, b in zip(EA, EB):
    ra, rb = find(a), find(b)
    if ra != rb: parent[ra] = rb
roots = np.array([find(i) for i in range(n)])
used = np.zeros(n, bool); used[EA] = True; used[EB] = True
main = Counter(roots[used]).most_common(1)[0][0]
keep_n = used & (roots == main)
newid = -np.ones(n, np.int64); newid[keep_n] = np.arange(keep_n.sum())
E = np.array([EA, EB, EN, EC, EF]).T
E = E[keep_n[E[:, 0]]]
E[:, 0] = newid[E[:, 0]]; E[:, 1] = newid[E[:, 1]]
X = np.array(xs)[keep_n]; Y = np.array(ys)[keep_n]
log("plus grand réseau connexe :", len(X), "nœuds,", len(E), "arêtes")

# ordre des arêtes : par nœud de départ (meilleure compression des différences)
E = E[np.lexsort((E[:, 1], E[:, 0]))]
lon0, lat0 = int(X[0]), int(Y[0])
dx = np.diff(np.concatenate([[lon0], X])).astype("<i4"); dy = np.diff(np.concatenate([[lat0], Y])).astype("<i4")
da = np.diff(np.concatenate([[0], E[:, 0]])).astype("<i4"); dbb = (E[:, 1] - E[:, 0]).astype("<i4")
blob = b"".join([dx.tobytes(), dy.tobytes(), da.tobytes(), dbb.tobytes(), E[:, 2].astype("<u2").tobytes(),
                 E[:, 3].astype("u1").tobytes(), E[:, 4].astype("u1").tobytes()])
gz = gzip.compress(blob, 9)
length_km = float(np.sum(np.hypot((X[E[:, 1]] - X[E[:, 0]]) * KX / 1e6, (Y[E[:, 1]] - Y[E[:, 0]]) * KY / 1e6))) / 1000
out = {"n": int(len(X)), "m": int(len(E)), "o": [lon0, lat0], "classes": CLASSES, "km": round(length_km), "names": names,
       "d": base64.b64encode(gz).decode()}
json.dump(out, open("site/data/route.json", "w"), ensure_ascii=False, separators=(",", ":"))
log("site/data/route.json", os.path.getsize("site/data/route.json") // 1024, "Ko (binaire", len(blob) // 1024, "Ko, gzip", len(gz) // 1024, "Ko),",
    len(names) - 1, "noms,", round(length_km), "km de rues")
