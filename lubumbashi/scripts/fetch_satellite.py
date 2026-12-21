"""Imagerie satellite (Esri World Imagery, z17) puis rééchantillonnage en dalles de sol dans le repère local.
Sortie : data/sat_tiles/*.jpg (tuiles brutes, cache) et public/data/sat_<c>_<r>.jpg (3 200 px, ~1,17 m/px)."""
import io, math, os, sys, urllib.request, concurrent.futures as cf
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from geo import *

Z, PX = 17, 3200
URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
lonW, latN = to_lonlat(X0 - 50, Z0 - 50); lonE, latS = to_lonlat(X1 + 50, Z1 + 50)
tx0, ty0 = map(int, merc(lonW, latN, Z)); tx1, ty1 = map(int, merc(lonE, latS, Z))
tiles = [(x, y) for y in range(ty0, ty1 + 1) for x in range(tx0, tx1 + 1)]
print(len(tiles), "tuiles", file=sys.stderr)

def fetch(t):
    x, y = t; p = f"data/sat_tiles/{Z}_{x}_{y}.jpg"
    if os.path.exists(p) and os.path.getsize(p) > 0: return
    for i in range(5):
        try:
            b = urllib.request.urlopen(urllib.request.Request(URL.format(z=Z, x=x, y=y), headers={"User-Agent": "lubumbashi-3d/1.0"}), timeout=60).read()
            open(p, "wb").write(b); return
        except Exception as e:
            if i == 4: print("échec", t, e, file=sys.stderr)
with cf.ThreadPoolExecutor(8) as ex: list(ex.map(fetch, tiles))

# mosaïque en coordonnées Mercator
W, H = (tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256
mos = Image.new("RGB", (W, H))
for x, y in tiles:
    try: mos.paste(Image.open(f"data/sat_tiles/{Z}_{x}_{y}.jpg").convert("RGB"), ((x - tx0) * 256, (y - ty0) * 256))
    except Exception as e: print("tuile illisible", x, y, e, file=sys.stderr)
mos = np.asarray(mos)
os.makedirs("public/data", exist_ok=True)
for r in range(ROWS):
    for c in range(COLS):
        # centres de pixels de la dalle → lon/lat → pixel Mercator (bilinéaire)
        u = (np.arange(PX) + 0.5) / PX
        xs = X0 + (c + u) * TILE_M; zs = Z0 + (r + u) * TILE_M
        lon = LON0 + xs / KX; lat = LAT0 - zs / KY
        n = 2 ** Z
        mx = ((lon + 180) / 360 * n - tx0) * 256 - 0.5
        lr = np.radians(lat)
        my = ((1 - np.log(np.tan(lr) + 1 / np.cos(lr)) / math.pi) / 2 * n - ty0) * 256 - 0.5
        MX, MY = np.meshgrid(mx, my)
        x0 = np.clip(np.floor(MX).astype(int), 0, W - 2); y0 = np.clip(np.floor(MY).astype(int), 0, H - 2)
        fx = (MX - x0)[..., None]; fy = (MY - y0)[..., None]
        a = mos[y0, x0] * (1 - fx) + mos[y0, x0 + 1] * fx
        b = mos[y0 + 1, x0] * (1 - fx) + mos[y0 + 1, x0 + 1] * fx
        img = (a * (1 - fy) + b * fy).astype(np.uint8)
        Image.fromarray(img).save(f"public/data/sat_{c}_{r}.jpg", quality=86)
        print("dalle", c, r, file=sys.stderr)
np.save("data/raw/sat_mosaic_meta.npy", np.array([Z, tx0, ty0, W, H]))
Image.fromarray(mos).save("data/raw/sat_mosaic_z17.jpg", quality=92)
