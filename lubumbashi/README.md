# Lubumbashi en 3D — à partir de données ouvertes

Vidéo motion design (16:9, 1920×1080, 30 i/s, 2 min 13 s, voix off et sous-titres en français) :
Lubumbashi reconstruite en 3D à partir de cartes et de données gratuites, puis visite des grands endroits de la ville.

**Fichier final : `out/lubumbashi-3d-voix.mp4`**

## Déroulé

| Temps | Séquence |
|---|---|
| 0:00 – 0:08 | Ouverture sur le centre-ville, compteur « 336 452 bâtiments » |
| 0:08 – 0:14 | Carte 2D de tous les contours, « 0 $ », sources de données |
| 0:14 – 0:22 | Carte « Claude Code » avec la demande, zoom sur la place de la Poste (11,6660° S · 27,4850° E) |
| 0:22 – 0:30 | Étape 1 — le relief (1 188 → 1 332 m), le terril de la Gécamines |
| 0:30 – 0:38 | Étape 2 — rivières Lubumbashi et Kafubu, puis les 3 928 km de routes |
| 0:38 – 0:47 | Étape 3 — chaque contour de bâtiment est extrudé |
| 0:47 – 0:58 | Étape 4 — hauteurs : 41 connues sur 336 452, le reste estimé |
| 0:58 – 1:06 | Étape 5 — photo satellite au sol et couleur de chaque toit |
| 1:06 – 2:00 | Étape 6 — vue d'ensemble puis visite : la Poste, la cathédrale Saints-Pierre-et-Paul et le gouvernorat, la gare, la grande cheminée et le terril, le stade TP Mazembe, la Kenya (basilique Sainte-Marie, stade Kibassa Maliba), le Golf et le Pullman Grand Karavia, l'université (UNILU), l'aéroport de la Luano |
| 2:00 – 2:08 | Final « Lubumbashi — capitale du cuivre » |
| 2:08 – 2:13 | Générique des sources |

## Sources (toutes gratuites)

- **Bâtiments, routes, eau** : [Overture Maps](https://overturemaps.org) (version 2026-12-16.0), qui réunit
  OpenStreetMap (© contributeurs OSM, licence ODbL), Google Open Buildings et Microsoft ML Buildings.
- **Relief** : tuiles Terrarium (AWS Open Data, issues notamment du SRTM de la NASA).
- **Photo satellite** : Esri World Imagery (Esri, Maxar, Earthstar Geographics).
- **Voix off** : synthèse locale [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), voix française `ff_siwis`.

Les hauteurs des bâtiments sont **estimées** (surface, quartier, distance au centre-ville) sauf pour les 41 qui en ont une
dans les données et quelques repères fixés à la main ; les monuments sont des **modèles simplifiés** (blocs extrudés,
cheminée cylindrique). La vidéo n'est donc pas un relevé exact de la ville.

## Fabrication

Tout se lance depuis `lubumbashi/`. Python 3 (numpy, pyarrow, shapely ≥ 2, mapbox_earcut, Pillow), Node 18+,
Playwright avec Chromium, ffmpeg.

```bash
# 1. Données brutes (data/raw, ~180 Mo, non versionnées)
python3 scripts/fetch_overture.py buildings/building transportation/segment base/water base/land_use base/infrastructure places/place
python3 scripts/fetch_dem.py
python3 scripts/fetch_satellite.py

# 2. Scène 3D (public/data : maillages par tuiles de 500 m, relief, dalles satellite, ~140 Mo, non versionnées)
python3 scripts/build_scene.py

# 3. Aperçu en direct dans le navigateur
node scripts/serve.mjs            # puis ouvrir http://localhost:8080/

# 4. Rendu image par image (WebGL logiciel, ~1,2 s/image, ~80 min pour 3 990 images)
node scripts/render.mjs --workers 2          # → out/lubumbashi-3d.mp4 (muet)
node scripts/render.mjs --at 20,70,115       # images fixes de contrôle dans frames/stills

# 5. Voix off et montage final
python3 scripts/voiceover.py <dossier contenant kokoro-v1.0.onnx et voices-v1.0.bin>   # → out/lubumbashi-3d-voix.mp4
```

## Organisation

- `scripts/geo.py` — repère local en mètres (origine place de la Poste ; x vers l'est, z vers le sud), emprise des dalles.
- `scripts/fetch_*.py` — téléchargement des données ; `scripts/build_scene.py` — maillages, couleurs de toits, hauteurs, repères.
- `public/scene.js` — scène three.js (sol avec relief, routes, eau et satellite dans le shader ; bâtiments qui « poussent »,
  surlignage des repères, ombres, brume).
- `public/main.js` — chronologie GSAP de toute la vidéo (caméra, étapes, sous-titres, épingles) ; `window.seek(t)` pour le rendu.
- `public/test.html` — banc d'essai pour régler un plan à la main.
- `scripts/render.mjs` — rendu headless reprenable (les images déjà faites dans `frames/seq` sont gardées).
