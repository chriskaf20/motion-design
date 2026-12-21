"""Repère local commun : mètres, origine place de la Poste. x = est, z = sud (convention three.js, y = haut)."""
import math
LAT0, LON0 = -11.6660, 27.4850
KX = 111320.0 * math.cos(math.radians(LAT0))
KY = 110590.0
# Monde : 3 colonnes × 4 rangées de dalles de sol de 3 750 m
TILE_M, COLS, ROWS = 3750.0, 3, 4
X0, Z0 = -5250.0, -9400.0                 # coin nord-ouest
X1, Z1 = X0 + COLS * TILE_M, Z0 + ROWS * TILE_M
DATUM = 1250.0                             # altitude ramenée à y = 0

def to_xz(lon, lat):
    return (lon - LON0) * KX, -(lat - LAT0) * KY

def to_lonlat(x, z):
    return LON0 + x / KX, LAT0 - z / KY

def merc(lon, lat, zoom):
    n = 2 ** zoom
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y
