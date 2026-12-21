"""Données du site « Lubumbashi Maps » : chaque bâtiment avec sa fiche (commune, quartier, avenue la plus proche,
hauteur, surface, code Plus Code), plus les routes, l'eau, les lieux et les quartiers, en tuiles vectorielles,
et l'index de recherche.

Entrées : data/raw/overture_*.parquet (scripts/fetch_overture.py : buildings, transportation, base, places, divisions)
Outils  : tippecanoe et tile-join (https://github.com/felt/tippecanoe), dans le PATH ou dans $TIPPECANOE_DIR
Sorties : site/data/t/…   tuiles MVT (gzip, en base64 dans des fichiers .json)
          site/data/glyphs/…   polices des étiquettes (si $GLYPHS_DIR est donné)
          site/data/index.json   communes, quartiers, avenues, lieux, grands endroits, statistiques
Usage   : python3 scripts/build_site.py   (depuis lubumbashi/)
"""
import base64, hashlib, json, math, os, shutil, subprocess, sys
from collections import Counter, defaultdict
import numpy as np, pyarrow.parquet as pq, shapely

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
TC = os.environ.get("TIPPECANOE_DIR", "")
BUILD, OUT = "site/build", "site/data"
W, S, E, N = 27.40, -11.74, 27.56, -11.58
LAT0, LON0 = -11.6660, 27.4850
KX, KY = 111320.0 * math.cos(math.radians(LAT0)), 110590.0
os.makedirs(BUILD, exist_ok=True)

def log(*a): print(*a, file=sys.stderr, flush=True)
def metric(g): return shapely.transform(g, lambda c: np.column_stack([(c[:, 0] - LON0) * KX, (c[:, 1] - LAT0) * KY]))
def nm(n): return (n or {}).get("primary") if n else None
def rnd(s, k=0): return int(hashlib.md5(f"{s}{k}".encode()).hexdigest()[:8], 16) / 0xFFFFFFFF

# ---------------------------------------------------------------- Plus Codes (Open Location Code)
ALPH = "23456789CFGHJMPQRVWX"
def plus_code(lat, lon):
    """code à 11 caractères (case d'environ 3 m × 3 m), calcul entier comme la bibliothèque officielle"""
    la = int(math.floor(round((lat + 90) * 25000000, 6))) // 625      # unités de 1/40 000 °
    lo = int(math.floor(round((lon + 180) * 8192000, 6))) // 256       # unités de 1/32 000 °
    g = ALPH[(la % 5) * 4 + lo % 4]
    la //= 5; lo //= 4
    pairs = []
    for _ in range(5):
        pairs.append(ALPH[la % 20] + ALPH[lo % 20]); la //= 20; lo //= 20
    s = "".join(reversed(pairs))
    return s[:8] + "+" + s[8:] + g
assert plus_code(37.42200, -122.08410)[:11] == "849VCWC8+R9" and plus_code(-11.6663, 27.485) == "5GW98FMP+F2J"
PREFIX = plus_code(-11.66, 27.48)[:4]

# ---------------------------------------------------------------- communes et quartiers
hier = {}
for r in pq.read_table("data/raw/overture_division.parquet", columns=["id", "hierarchies"]).to_pylist():
    h = (r["hierarchies"] or [[]])[0]
    hier[r["id"]] = [x["name"] for x in h]
DA_path, DA_geom = [], []
for r in pq.read_table("data/raw/overture_division_area.parquet", columns=["division_id", "geometry"]).to_pylist():
    p = hier.get(r["division_id"])
    if p and len(p) >= 4 and p[2] == "Lubumbashi":     # pays > province > ville > commune > quartier > …
        DA_path.append(p[3:6]); DA_geom.append(shapely.from_wkb(r["geometry"]))
DA_geom = np.array(DA_geom)
DA_depth = np.array([len(p) for p in DA_path]); DA_area = shapely.area(metric(DA_geom))
DA_tree = shapely.STRtree(DA_geom)
log("zones administratives", len(DA_path), Counter(len(p) for p in DA_path))

def locate(points):
    """commune, quartier, sous-quartier pour chaque point (lon/lat)"""
    pi, gi = DA_tree.query(points, predicate="within")
    order = np.lexsort((DA_area[gi], -DA_depth[gi], pi))      # pour chaque point : la zone la plus fine
    pi, gi = pi[order], gi[order]
    first = np.ones(len(pi), bool); first[1:] = pi[1:] != pi[:-1]
    out = [(None, None, None)] * len(points)
    for p, g in zip(pi[first], gi[first]):
        path = DA_path[g]
        out[p] = (path[0], path[1] if len(path) > 1 else None, path[2] if len(path) > 2 else None)
    return out

# ---------------------------------------------------------------- bâtiments
bt = pq.read_table("data/raw/overture_building.parquet",
                   columns=["names", "height", "num_floors", "class", "subtype", "geometry", "sources"])
G = shapely.from_wkb(bt.column("geometry").to_numpy(zero_copy_only=False))
ok = shapely.get_type_id(G) >= 3
bad = ~shapely.is_valid(G)
G[bad] = shapely.make_valid(G[bad])
for i in np.flatnonzero(shapely.get_type_id(G) == 7):       # collections : ne garder que les surfaces
    parts = [g for g in shapely.get_parts(G[i]) if shapely.get_type_id(g) in (3, 6)]
    G[i] = shapely.union_all(parts) if parts else shapely.Polygon()
NB = len(G)
GM = metric(G)
A = shapely.area(GM)
RP = shapely.point_on_surface(G)
rx, ry = shapely.get_x(RP), shapely.get_y(RP)
inbox = (rx > W) & (rx < E) & (ry > S) & (ry < N) & ok & (A >= 4)
log("bâtiments", NB, "gardés", int(inbox.sum()))
B_name = [nm(n) for n in bt.column("names").to_pylist()]
B_cls = bt.column("class").to_pylist(); B_sub = bt.column("subtype").to_pylist()
B_src = [(s[0]["dataset"] if s else "?") for s in bt.column("sources").to_pylist()]
Hd = bt.column("height").to_numpy(zero_copy_only=False).astype(float)
Fd = bt.column("num_floors").to_numpy(zero_copy_only=False).astype(float)

KINDS = ["Bâtiment", "Habitation", "Commerce", "Bureaux et services", "Lieu de culte", "Enseignement", "Santé",
         "Industrie", "Administration", "Hôtel", "Restaurant ou bar", "Sport et loisirs", "Transport", "Annexe", "Agricole"]
CLS_K = {"house": 1, "residential": 1, "detached": 1, "apartments": 1, "hut": 1, "retail": 2, "commercial": 2,
         "supermarket": 2, "office": 3, "church": 4, "cathedral": 4, "mosque": 4, "synagogue": 4, "school": 5,
         "university": 5, "hospital": 6, "industrial": 7, "hangar": 7, "storage_tank": 7, "public": 8, "hotel": 9,
         "stadium": 11, "train_station": 12, "shed": 13, "garage": 13, "roof": 13, "service": 13, "farm_auxiliary": 14, "farm": 14}
SUB_K = {"residential": 1, "education": 5, "industrial": 7, "commercial": 2, "religious": 4, "outbuilding": 13,
         "medical": 6, "agricultural": 14, "transportation": 12, "service": 13, "civic": 8, "entertainment": 11}

# hauteurs : donnée (étages ou hauteur) sinon estimation selon la surface, le type et la distance au centre
FORCED_H = {"Cathédrale Saints-Pierre-et-Paul": 19, "Gouvernorat du Haut-Katanga": 15, "Basilique Sainte-Marie": 17,
            "Hotel Karavia": 19, "Stade T.P. MAZEMBE": 17, "LUBuMBASHI INTERNATIONAL AIRPORT (FBM)": 12,
            "Assemblee Provincial": 12, "Bâtiment du 30 Juin": 14, "Gécamines": 22, "TRH building": 24}
cx_m, cy_m = (rx - LON0) * KX, (ry - LAT0) * KY
H = np.zeros(NB); HK = np.zeros(NB, np.int8)
for i in np.flatnonzero(inbox):
    f, h, a = Fd[i], Hd[i], A[i]
    if B_name[i] in FORCED_H: H[i] = FORCED_H[B_name[i]]; continue
    if f > 0: H[i] = min(f * 3.2, 60); HK[i] = 1; continue
    if h > 0: H[i] = min(h, 60); HK[i] = 1; continue
    r = rnd(i)
    base = (2.8 + 0.5 * r if a < 40 else 3.0 + 1.2 * r if a < 120 else 3.6 + 2.4 * r if a < 300
            else 5.0 + 4.0 * r if a < 1000 else 7.0 + 5.0 * r)
    c, s = B_cls[i] or "", B_sub[i] or ""
    if c in ("church", "cathedral") or s == "religious": base = max(base, 8 + 5 * r)
    if s == "industrial" or c in ("industrial", "hangar"): base = max(base, 8 + 4 * r)
    dc = math.hypot(cx_m[i], cy_m[i])
    if dc < 1500 and a > 150: base *= 1.0 + 1.4 * (1 - dc / 1500) * rnd(i, 7) ** 1.5
    H[i] = min(base, 40)

idx = np.flatnonzero(inbox)
loc = locate(RP[idx])
B_loc = [(None, None, None)] * NB
for j, i in enumerate(idx): B_loc[i] = loc[j]
log("bâtiments situés dans une commune", sum(1 for l in loc if l[0]))

# ---------------------------------------------------------------- lieux (Overture places)
GROUPS = {  # groupe → catégories Overture
    "visite": ["historic_site", "museum", "zoo", "park", "cultural_center", "science_attraction", "arts_and_entertainment", "beach"],
    "culte": ["christian_place_of_worship", "religious_organization", "hindu_place_of_worship"],
    "ecole": ["college_university", "place_of_learning", "education", "elementary_school", "middle_school", "high_school",
              "preschool", "specialty_school", "educational_service", "tutoring_service", "library"],
    "sante": ["hospital", "health_care", "pharmacy_and_drug_store", "diagnostics_imaging_or_lab_service", "dental_clinic",
              "primary_care_or_general_clinic", "specialized_medical_facility"],
    "hotel": ["hotel", "lodging", "private_lodging", "resort"],
    "resto": ["restaurant", "fast_food_restaurant", "casual_eatery", "bar", "lounge", "coffee_shop", "cafe", "food_and_drink",
              "dance_club", "music_venue", "alcoholic_beverage_venue", "brewery"],
    "commerce": ["shopping", "fashion_and_apparel_store", "electronics_store", "hardware_home_and_garden_store",
                 "food_and_beverage_store", "shopping_mall", "warehouse_club_store", "books_music_and_video_store",
                 "vehicle_dealer", "vehicle_parts_store", "specialty_store", "flowers_and_gifts_store", "auto_dealer",
                 "personal_care_and_beauty_store", "sporting_goods_store", "second_hand_store", "wholesaler", "supplier_or_distributor"],
    "banque": ["financial_service", "bank_or_credit_union"],
    "admin": ["government_office", "courthouse", "embassy", "civic_organization", "community_and_government", "public_utility",
              "political_organization", "water_utility_provider", "social_or_community_service"],
    "sport": ["stadium_arena", "sports_and_recreation", "sport_or_fitness_facility", "gym", "swimming_pool", "sport_court",
              "sport_league", "movie_theater", "casino", "arcade"],
    "transport": ["airport", "gas_station", "travel_service", "travel_and_transportation", "automotive_service",
                  "b2b_transportation_and_storage_service", "shipping_or_delivery_service", "rental_service"],
}
CAT_G = {c: g for g, cs in GROUPS.items() for c in cs}
G_KIND = {"culte": 4, "ecole": 5, "sante": 6, "hotel": 9, "resto": 10, "commerce": 2, "banque": 3, "admin": 8,
          "sport": 11, "transport": 12, "services": 3, "visite": 0}
CAT_FR = {"christian_place_of_worship": "Église", "religious_organization": "Organisation religieuse",
          "hindu_place_of_worship": "Temple hindou", "college_university": "Université ou institut supérieur",
          "place_of_learning": "Établissement d'enseignement", "education": "Enseignement", "elementary_school": "École primaire",
          "middle_school": "Collège", "high_school": "École secondaire", "preschool": "École maternelle",
          "specialty_school": "École spécialisée", "library": "Bibliothèque", "restaurant": "Restaurant",
          "fast_food_restaurant": "Restauration rapide", "casual_eatery": "Snack", "bar": "Bar", "lounge": "Lounge",
          "coffee_shop": "Café", "cafe": "Café", "dance_club": "Boîte de nuit", "music_venue": "Salle de concert",
          "hotel": "Hôtel", "lodging": "Hébergement", "private_lodging": "Hébergement", "resort": "Complexe hôtelier",
          "hospital": "Hôpital", "health_care": "Santé", "pharmacy_and_drug_store": "Pharmacie",
          "dental_clinic": "Dentiste", "primary_care_or_general_clinic": "Centre de santé",
          "diagnostics_imaging_or_lab_service": "Laboratoire d'analyses", "shopping": "Commerce",
          "fashion_and_apparel_store": "Mode et vêtements", "electronics_store": "Électronique",
          "hardware_home_and_garden_store": "Quincaillerie", "food_and_beverage_store": "Alimentation",
          "shopping_mall": "Centre commercial", "financial_service": "Services financiers",
          "bank_or_credit_union": "Banque", "government_office": "Administration", "courthouse": "Tribunal",
          "embassy": "Consulat ou ambassade", "civic_organization": "Association", "public_utility": "Service public",
          "social_or_community_service": "Service social", "stadium_arena": "Stade", "sports_and_recreation": "Sport et loisirs",
          "sport_or_fitness_facility": "Salle de sport", "gym": "Salle de sport", "swimming_pool": "Piscine",
          "movie_theater": "Cinéma", "casino": "Casino", "airport": "Aéroport", "gas_station": "Station-service",
          "travel_service": "Agence de voyage", "automotive_service": "Garage automobile", "auto_dealer": "Concessionnaire",
          "historic_site": "Site historique", "museum": "Musée", "zoo": "Zoo", "park": "Parc", "cultural_center": "Centre culturel",
          "professional_service": "Services professionnels", "corporate_or_business_office": "Bureaux d'entreprise",
          "building_or_construction_service": "Construction", "event_or_party_service": "Événementiel",
          "media_service": "Médias", "real_estate_service": "Immobilier", "printing_service": "Imprimerie",
          "wellness_service": "Bien-être", "technical_service": "Services techniques", "home_service": "Services à domicile",
          "personal_or_beauty_service": "Beauté et coiffure", "laundry_service": "Blanchisserie", "manufacturer": "Fabricant",
          "water_utility_provider": "Distribution d'eau", "political_organization": "Organisation politique"}
pl = pq.read_table("data/raw/overture_place.parquet").to_pylist()
P_pt = shapely.from_wkb([r["geometry"] for r in pl])
P_keep = [i for i, r in enumerate(pl) if nm(r["names"]) and (r["confidence"] or 0) >= 0.3
          and W < shapely.get_x(P_pt[i]) < E and S < shapely.get_y(P_pt[i]) < N]
log("lieux", len(pl), "gardés", len(P_keep))
# chaque lieu dans son bâtiment (ou le plus proche à moins de 15 m)
tree_b = shapely.STRtree(GM)
P_ptm = metric(P_pt[P_keep])
P_b = np.full(len(P_keep), -1)
pi, bi = tree_b.query(P_ptm, predicate="within")
for p, b in zip(pi, bi):
    if inbox[b]: P_b[p] = b
miss = np.flatnonzero(P_b < 0)
if len(miss):
    pi, bi = tree_b.query_nearest(P_ptm[miss], max_distance=15)
    for p, b in zip(pi, bi):
        if inbox[b] and P_b[miss[p]] < 0: P_b[miss[p]] = b
P_loc = locate(P_pt[P_keep])
B_poi = defaultdict(list)
pois = []
for j, i in enumerate(P_keep):
    r = pl[i]; cat = r["basic_category"]; g = CAT_G.get(cat, "services")
    lab = CAT_FR.get(cat) or {"services": "Services"}.get(g) or cat
    web = (r["websites"] or [None])[0] or (r["socials"] or [None])[0]
    tel = (r["phones"] or [None])[0]
    adr = ((r["addresses"] or [{}])[0] or {}).get("freeform")
    b = int(P_b[j])
    if b >= 0: B_poi[b].append((r["confidence"] or 0, nm(r["names"]), g))
    c, q, sq = P_loc[j]
    pois.append([nm(r["names"]).strip(), g, lab, round(shapely.get_x(P_pt[i]), 6), round(shapely.get_y(P_pt[i]), 6),
                 b, q, c, tel, web, (adr or "").strip() or None, round(r["confidence"] or 0, 2)])

# sites nommés (hôpital, école, camp, stade…) : les bâtiments à l'intérieur en font partie
lu = pq.read_table("data/raw/overture_land_use.parquet").to_pylist()
SITE_CLS = {"school", "education", "university", "hospital", "religious", "stadium", "military", "barracks", "industrial",
            "cemetery", "park", "pitch", "retail", "commercial", "works", "railway"}
sites = [(nm(r["names"]), shapely.from_wkb(r["geometry"])) for r in lu if nm(r["names"]) and r["class"] in SITE_CLS]
B_site = {}
if sites:
    site_g = np.array([g for _, g in sites])
    pi, gi = shapely.STRtree(site_g).query(RP[idx], predicate="within")
    for p, g in zip(pi, gi): B_site[int(idx[p])] = sites[g][0]
log("bâtiments dans un site nommé", len(B_site))

# ---------------------------------------------------------------- rues
sg = pq.read_table("data/raw/overture_segment.parquet", columns=["geometry", "subtype", "class", "names"]).to_pylist()
S_geom = shapely.from_wkb([r["geometry"] for r in sg])
named = [i for i, r in enumerate(sg) if r["subtype"] == "road" and nm(r["names"])]
SN_m = metric(S_geom[named])
tree_s = shapely.STRtree(SN_m)
bi, si = tree_s.query_nearest(metric(RP[idx]), max_distance=250, all_matches=False)
dist = shapely.distance(metric(RP[idx[bi]]), SN_m[si])
B_street = {}
for b, s, d in zip(bi, si, dist):
    B_street[int(idx[b])] = (nm(sg[named[s]]["names"]).strip(), int(round(d)))
log("bâtiments avec une avenue à moins de 250 m", len(B_street))

# fiches des avenues : regroupées par nom et par commune
mid = shapely.line_interpolate_point(S_geom[named], 0.5, normalized=True)
mid_loc = locate(mid)
st_groups = defaultdict(list)
for k, i in enumerate(named): st_groups[(nm(sg[i]["names"]).strip(), mid_loc[k][0])].append(k)
st_count = Counter()
for b, (s, d) in B_street.items(): st_count[(s, B_loc[b][0])] += 1
streets = []
for (name, com), ks in st_groups.items():
    gs = S_geom[[named[k] for k in ks]]
    longest = ks[int(np.argmax(shapely.length(SN_m[ks])))]
    p = mid[longest]
    bx = shapely.bounds(shapely.union_all(gs))
    streets.append([name, com, round(shapely.get_x(p), 6), round(shapely.get_y(p), 6),
                    [round(v, 5) for v in bx], st_count.get((name, com), 0)])
log("avenues (nom × commune)", len(streets))

# ---------------------------------------------------------------- grands endroits
LANDMARKS = [  # id, nom, description, lat, lon, noms de bâtiments
    (1, "La Poste", "Bâtiment historique de la poste, au cœur du centre-ville, sur la place de la Poste.", -11.66630, 27.48500, []),
    (2, "Cathédrale Saints-Pierre-et-Paul", "Cathédrale catholique de l'archidiocèse de Lubumbashi, au centre-ville.", -11.66572, 27.47978, ["Cathédrale Saints-Pierre-et-Paul"]),
    (3, "Gouvernorat du Haut-Katanga", "Siège du gouvernement provincial du Haut-Katanga.", -11.66651, 27.47834, ["Gouvernorat du Haut-Katanga"]),
    (4, "Gare de Lubumbashi", "Gare principale des chemins de fer (SNCC).", -11.66632, 27.49034, []),
    (5, "La grande cheminée", "Cheminée de l'ancienne fonderie de cuivre de la Gécamines, symbole de la ville minière.", -11.68150, 27.47063, []),
    (6, "Le terril", "Colline de scories accumulées par la fonderie de cuivre, repère du paysage de la ville.", -11.68569, 27.47131, []),
    (7, "Stade TP Mazembe", "Stade du TP Mazembe, l'un des clubs de football les plus titrés d'Afrique.", -11.67840, 27.48928, ["Stade T.P. MAZEMBE"]),
    (8, "Basilique Sainte-Marie", "Basilique catholique de la commune Kenya.", -11.70146, 27.48349, ["Basilique Sainte-Marie"]),
    (9, "Stade Kibassa Maliba", "Stade de football de la commune Kenya.", -11.70458, 27.48402, []),
    (10, "Golf Club de Lubumbashi", "Parcours de golf au bord d'un plan d'eau, dans le quartier Golf.", -11.64866, 27.45370, []),
    (11, "Pullman Grand Karavia", "Grand hôtel près du lac du Golf.", -11.65228, 27.45532, ["Hotel Karavia"]),
    (12, "Université de Lubumbashi", "UNILU, principale université publique de la province (campus de Kasapa).", -11.61450, 27.48150, []),
    (13, "Aéroport international de la Luano", "Aéroport international de Lubumbashi (code FBM).", -11.58795, 27.53131, ["LUBuMBASHI INTERNATIONAL AIRPORT (FBM)"]),
    (14, "Zoo de Lubumbashi", "Jardin zoologique de la ville, près du centre.", -11.66870, 27.47423, []),
    (15, "Musée national de Lubumbashi", "Collections d'histoire et d'art de la région.", -11.64940, 27.47690, []),
    (16, "Assemblée provinciale", "Siège de l'Assemblée provinciale du Haut-Katanga.", -11.64934, 27.47943, ["Assemblee Provincial"]),
]
name_idx = defaultdict(list)
for i in idx:
    if B_name[i]: name_idx[B_name[i]].append(i)
L_pts = shapely.points([[lo, la] for _, _, _, la, lo, _ in LANDMARKS])
L_loc = locate(L_pts)
landmarks = []
for k, (lid, name, desc, la, lo, bn) in enumerate(LANDMARKS):
    b = -1
    for n_ in bn:
        if name_idx.get(n_): b = max(name_idx[n_], key=lambda i: A[i]); break
    if b < 0 and lid not in (6, 10, 12):
        pm = metric(shapely.points(lo, la))
        cand = tree_b.query(shapely.buffer(pm, 45))
        cand = [c for c in cand if inbox[c]]
        if cand: b = max(cand, key=lambda i: A[i] / (1 + shapely.distance(GM[i], pm)))
    if b >= 0: B_poi[b].append((2.0, name, "visite"))
    c, q, sq = L_loc[k]
    landmarks.append({"id": lid, "n": name, "d": desc, "p": [lo, la], "b": int(b), "q": q, "c": c})

# ---------------------------------------------------------------- fiches des bâtiments → GeoJSON pour tippecanoe
SRC = {"OpenStreetMap": "O", "Google Open Buildings": "G", "Microsoft ML Buildings": "M"}
gj = shapely.to_geojson(shapely.set_precision(G, 1e-7))
stats = Counter(); com_count = Counter(); q_count = Counter(); sq_count = Counter()
with open(f"{BUILD}/batiments.geojsonl", "w") as f15, open(f"{BUILD}/bati.geojsonl", "w") as f14:
    for i in idx:
        k = CLS_K.get(B_cls[i] or "", SUB_K.get(B_sub[i] or "", 0))
        name = B_name[i]
        pk = sorted(B_poi.get(i, []), reverse=True)
        if pk:
            name = name or pk[0][1]
            if k in (0, 1) and pk[0][2] in G_KIND and G_KIND[pk[0][2]]: k = G_KIND[pk[0][2]]
        c, q, sq = B_loc[i]
        p = {"h": round(float(H[i]) * 2) / 2, "k": k, "a": int(round(A[i])),
             "pc": plus_code(float(ry[i]), float(rx[i]))[4:], "src": SRC.get(B_src[i], "?")}
        if HK[i]: p["hk"] = 1
        if name: p["n"] = name.strip()
        if i in B_site and B_site[i] != name: p["st"] = B_site[i]
        if i in B_street: p["s"], p["sd"] = B_street[i]
        if c: p["c"] = c
        if q: p["q"] = q
        if sq: p["sq"] = sq
        if len(pk) > 1: p["np"] = len(pk)
        f15.write(f'{{"type":"Feature","id":{i},"properties":{json.dumps(p, ensure_ascii=False)},"geometry":{gj[i]}}}\n')
        f14.write(f'{{"type":"Feature","id":{i},"properties":{{"h":{p["h"]},"k":{k}}},"geometry":{gj[i]}}}\n')
        stats[B_src[i]] += 1; stats["kind_" + KINDS[k]] += 1
        if c: com_count[c] += 1
        if q: q_count[(c, q)] += 1
        if sq: sq_count[(c, q, sq)] += 1
log("fiches écrites", sum(com_count.values()), dict(stats))

# ---------------------------------------------------------------- fond de carte
ROAD_Z = {"motorway": 8, "trunk": 8, "primary": 9, "secondary": 10, "tertiary": 11, "unclassified": 12, "residential": 13,
          "living_street": 13, "service": 14, "pedestrian": 14, "track": 13, "path": 14, "footway": 15, "cycleway": 15,
          "steps": 15, "unknown": 13}
def feat(geom_json, props, minzoom=None, fid=None):
    t = f',"tippecanoe":{{"minzoom":{minzoom}}}' if minzoom is not None else ""
    i = f',"id":{fid}' if fid is not None else ""
    return f'{{"type":"Feature"{i},"properties":{json.dumps(props, ensure_ascii=False)},"geometry":{geom_json}{t}}}\n'
sgj = shapely.to_geojson(S_geom)
with open(f"{BUILD}/routes.geojsonl", "w") as fr, open(f"{BUILD}/rail.geojsonl", "w") as frl:
    for i, r in enumerate(sg):
        if r["subtype"] == "rail": frl.write(feat(sgj[i], {"c": r["class"]}, 10)); continue
        c = r["class"] or "unknown"
        p = {"c": c}
        if nm(r["names"]): p["n"] = nm(r["names"]).strip()
        fr.write(feat(sgj[i], p, ROAD_Z.get(c, 13)))
wt = pq.read_table("data/raw/overture_water.parquet").to_pylist()
with open(f"{BUILD}/eau.geojsonl", "w") as fw:
    for r in wt:
        g = shapely.from_wkb(r["geometry"])
        if shapely.get_type_id(g) == 0: continue
        p = {"c": r["class"]}
        if nm(r["names"]): p["n"] = nm(r["names"]).strip()
        z = 10 if r["class"] in ("river", "lake", "reservoir", "water") else 13
        fw.write(feat(shapely.to_geojson(g), p, z))
with open(f"{BUILD}/sol.geojsonl", "w") as fl:
    for r in lu:
        g = shapely.from_wkb(r["geometry"])
        if shapely.get_type_id(g) not in (3, 6): continue
        p = {"c": r["class"], "s": r["subtype"]}
        if nm(r["names"]): p["n"] = nm(r["names"]).strip()
        fl.write(feat(shapely.to_geojson(g), p, 10))
    for r in pq.read_table("data/raw/overture_infrastructure.parquet").to_pylist():
        if r["class"] in ("apron", "parking", "substation"):
            g = shapely.from_wkb(r["geometry"])
            if shapely.get_type_id(g) in (3, 6): fl.write(feat(shapely.to_geojson(g), {"c": r["class"], "s": r["subtype"]}, 12))
    for r in pq.read_table("data/raw/overture_infrastructure.parquet").to_pylist():
        if r["class"] == "taxiway":
            fl.write(feat(shapely.to_geojson(shapely.from_wkb(r["geometry"])), {"c": "taxiway", "s": "airport"}, 12))

# zones : communes, quartiers et sous-quartiers (contours et étiquettes)
communes, quartiers = [], []
by_com = defaultdict(list)
with open(f"{BUILD}/zones.geojsonl", "w") as fz, open(f"{BUILD}/noms.geojsonl", "w") as fn:
    for k, (path, g) in enumerate(zip(DA_path, DA_geom)):
        d = len(path)
        lp = shapely.point_on_surface(g)
        bx = [round(v, 5) for v in shapely.bounds(g)]
        pt = [round(shapely.get_x(lp), 5), round(shapely.get_y(lp), 5)]
        by_com[path[0]].append(g)
        if d == 1:
            communes.append({"n": path[0], "b": bx, "p": pt, "nb": com_count.get(path[0], 0)})
            fz.write(feat(shapely.to_geojson(g), {"t": "c", "n": path[0]}, 9, fid=k))
            fn.write(feat(shapely.to_geojson(lp), {"t": "c", "n": path[0]}, 10))
        elif d == 2:
            quartiers.append({"n": path[1], "c": path[0], "b": bx, "p": pt, "nb": q_count.get((path[0], path[1]), 0)})
            fz.write(feat(shapely.to_geojson(g), {"t": "q", "n": path[1], "c": path[0]}, 11, fid=k))
            fn.write(feat(shapely.to_geojson(lp), {"t": "q", "n": path[1]}, 12))
        else:
            quartiers.append({"n": path[2], "c": path[0], "pq": path[1], "b": bx, "p": pt,
                              "nb": sq_count.get((path[0], path[1], path[2]), 0)})
            fz.write(feat(shapely.to_geojson(g), {"t": "s", "n": path[2], "c": path[0]}, 13, fid=k))
            fn.write(feat(shapely.to_geojson(lp), {"t": "s", "n": path[2]}, 14))
    # communes sans contour propre (ex. Annexe) : réunion de leurs quartiers
    for c in sorted(set(com_count) - {x["n"] for x in communes}):
        g = shapely.union_all(by_com[c]) if by_com[c] else None
        if g is None or g.is_empty: continue
        lp = shapely.point_on_surface(g)
        communes.append({"n": c, "b": [round(v, 5) for v in shapely.bounds(g)],
                         "p": [round(shapely.get_x(lp), 5), round(shapely.get_y(lp), 5)], "nb": com_count[c]})
        fz.write(feat(shapely.to_geojson(g), {"t": "c", "n": c}, 9, fid=len(DA_path) + len(communes)))
        fn.write(feat(shapely.to_geojson(lp), {"t": "c", "n": c}, 10))
log("communes", len(communes), "quartiers", len(quartiers))

with open(f"{BUILD}/lieux.geojsonl", "w") as fp:
    for j, p in enumerate(pois):
        fp.write(feat(json.dumps({"type": "Point", "coordinates": [p[3], p[4]]}),
                      {"n": p[0], "g": p[1], "i": j, "r": int(p[11] * 100)}, 14 if p[11] >= 0.6 else 15))
    for l in landmarks:
        fp.write(feat(json.dumps({"type": "Point", "coordinates": l["p"]}), {"n": l["n"], "g": "visite", "l": l["id"]}, 11))

# ---------------------------------------------------------------- tuiles
def tc(name): return os.path.join(TC, name) if TC else name
base_layers = ["routes", "rail", "eau", "sol", "zones", "noms", "lieux"]
L = lambda names: sum([["-L", f"{n}:{BUILD}/{n}.geojsonl"] for n in names], [])
common = ["--force", "--no-feature-limit", "--no-tile-size-limit", "--detect-shared-borders", "-q"]
subprocess.run([tc("tippecanoe"), "-o", f"{BUILD}/a.mbtiles", "-Z9", "-z14", *common, *L(base_layers)], check=True)
subprocess.run([tc("tippecanoe"), "-o", f"{BUILD}/b.mbtiles", "-Z14", "-z14", "--force", "-q", "--drop-densest-as-needed",
                "-L", f"bati:{BUILD}/bati.geojsonl"], check=True)
subprocess.run([tc("tippecanoe"), "-o", f"{BUILD}/c.mbtiles", "-Z15", "-z15", *common, "--no-simplification-of-shared-nodes",
                *L(base_layers + ["batiments"])], check=True)
shutil.rmtree(f"{BUILD}/tiles", ignore_errors=True)
subprocess.run([tc("tile-join"), "-e", f"{BUILD}/tiles", "--force", "-pk", "-q",
                f"{BUILD}/a.mbtiles", f"{BUILD}/b.mbtiles", f"{BUILD}/c.mbtiles"], check=True)

# empaquetage : tuiles gzip en base64 dans des .json (z ≤ 14 : un fichier par tuile ; z15 : 4 tuiles par fichier)
shutil.rmtree(f"{OUT}/t", ignore_errors=True)
bundles, have, total = defaultdict(dict), [], 0
for z in sorted(os.listdir(f"{BUILD}/tiles")):
    if not z.isdigit(): continue
    for x in os.listdir(f"{BUILD}/tiles/{z}"):
        for yf in os.listdir(f"{BUILD}/tiles/{z}/{x}"):
            y = yf.split(".")[0]; raw = open(f"{BUILD}/tiles/{z}/{x}/{yf}", "rb").read(); total += len(raw)
            zi, xi, yi = int(z), int(x), int(y)
            key = f"{zi}/{xi >> 1}-{yi >> 1}" if zi == 15 else f"{zi}/{xi}-{yi}"
            bundles[key][f"{xi}-{yi}"] = base64.b64encode(raw).decode()
            have.append(f"{zi}/{xi}/{yi}")
for key, d in bundles.items():
    os.makedirs(os.path.dirname(f"{OUT}/t/{key}.json"), exist_ok=True)
    json.dump(d, open(f"{OUT}/t/{key}.json", "w"), separators=(",", ":"))
log("tuiles", len(have), "fichiers", len(bundles), f"{total / 1e6:.1f} Mo (gzip)")

# ---------------------------------------------------------------- index
stats_out = {"batiments": int(len(idx)), "sources": {k: v for k, v in stats.items() if not k.startswith("kind_")},
             "hauteur_connue": int(HK[idx].sum()), "lieux": len(pois), "avenues": len({s[0] for s in streets}),
             "communes": len(communes), "quartiers": len(quartiers), "routes_km": None}
index = {"prefix": PREFIX, "bounds": [W, S, E, N], "kinds": KINDS, "stats": stats_out, "tiles": sorted(have),
         "communes": sorted(communes, key=lambda c: c["n"]), "quartiers": sorted(quartiers, key=lambda q: (q["c"], q["n"])),
         "landmarks": landmarks, "streets": sorted(streets, key=lambda s: s[0]), "pois": pois}
json.dump(index, open(f"{OUT}/index.json", "w"), ensure_ascii=False, separators=(",", ":"))
log("index.json", os.path.getsize(f"{OUT}/index.json") // 1024, "Ko")

# ---------------------------------------------------------------- polices des étiquettes (Noto Sans, SIL OFL)
# dossiers « Noto Sans Regular/0-255.pbf »… : https://github.com/protomaps/basemaps-assets/tree/main/fonts
GL = os.environ.get("GLYPHS_DIR")
if GL:
    os.makedirs(f"{OUT}/glyphs", exist_ok=True)
    for font, slug in (("Noto Sans Regular", "regular"), ("Noto Sans Medium", "medium"), ("Noto Sans Italic", "italic")):
        for f in sorted(os.listdir(f"{GL}/{font}")):
            raw = open(f"{GL}/{font}/{f}", "rb").read()
            json.dump({"d": base64.b64encode(raw).decode()}, open(f"{OUT}/glyphs/{slug}-{f[:-4]}.json", "w"))
    log("polices", len(os.listdir(f"{OUT}/glyphs")))
