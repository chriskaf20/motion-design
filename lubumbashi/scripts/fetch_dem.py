"""Relief : tuiles d'altitude Terrarium z13 (AWS Open Data « elevation-tiles-prod », SRTM NASA et autres sources).
Sortie : data/raw/terrarium_13_<x>_<y>.png, data/raw/dem_z13.npy (mètres) et data/raw/dem_z13.json (emprise des tuiles).
Usage : python3 scripts/fetch_dem.py   (depuis le dossier lubumbashi/)
"""
import io, json, math, os, urllib.request
import numpy as np
from PIL import Image

Z = 13
W, S, E, N = 27.40, -11.74, 27.56, -11.58  # même zone que fetch_overture.py

def tile(lat, lon):
    n = 2 ** Z
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y

x0, y0 = tile(N, W); x1, y1 = tile(S, E)
xs, ys = range(int(x0), int(x1) + 1), range(int(y0), int(y1) + 1)
os.makedirs("data/raw", exist_ok=True)
rows = []
for y in ys:
    row = []
    for x in xs:
        b = urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png", timeout=30).read()
        open(f"data/raw/terrarium_{Z}_{x}_{y}.png", "wb").write(b)
        a = np.asarray(Image.open(io.BytesIO(b)).convert("RGB")).astype(np.float64)
        row.append(a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768)  # décodage Terrarium
    rows.append(np.hstack(row))
h = np.vstack(rows)
print("altitudes", h.shape, round(h.min()), "→", round(h.max()), "m")
np.save("data/raw/dem_z13.npy", h.astype(np.float32))
json.dump({"z": Z, "x0": xs[0], "y0": ys[0], "nx": len(xs), "ny": len(ys)}, open("data/raw/dem_z13.json", "w"))
