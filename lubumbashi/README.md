# Lubumbashi — carte des bâtiments et vidéo 3D, à partir de données ouvertes

Deux réalisations à partir des mêmes données gratuites :

1. **La carte web `site/`** : une carte de Lubumbashi où **chaque bâtiment a sa fiche** (507 704 bâtiments),
   pour aider les habitants et les visiteurs à se repérer.
2. **La vidéo `out/lubumbashi-3d-voix.mp4`** : la ville reconstruite en 3D et la visite des grands endroits (voir plus bas).

## La carte web (`site/`)

- **Chaque bâtiment** : touchez-le pour voir sa fiche : avenue la plus proche, quartier (et sous-quartier), commune,
  surface au sol, hauteur (mesurée ou estimée), niveaux, type quand il est connu, lieux qui s'y trouvent, et un
  **code d'adresse Plus Code** (ex. `8FMP+F2G`) qui marche aussi dans Google Maps, et **les services les plus proches**
  (santé, école, église, transport, banque, commerce, restaurant, hôtel).
- **Itinéraires à pied et en voiture**, calculés dans la page sans service extérieur : départ et arrivée par recherche, en
  touchant la carte ou « Ma position », étapes rue par rue, distance et durée ; sens uniques connus respectés, voies privées évitées.
- **3 circuits de visite** : le centre-ville à pied, le sud (cuivre, football, Kenya) et le nord (Golf, musée, université).
- **« Mes lieux »** : favoris gardés sur l'appareil (localStorage).
- **Noms ajoutés par les habitants** : dans l'artefact claude.ai seulement, les personnes invitées comme contributeurs peuvent
  nommer un bâtiment sans nom (base partagée de l'artefact, collection `noms`) ; ailleurs, la fonction reste masquée.
- **Recherche** : lieux (1 517), avenues (2 316 noms), quartiers, communes, et codes Plus Code. Accents et abréviations
  (« av. », « blvd »…) acceptés.
- **Catégories** : à visiter, églises, écoles, santé, hôtels, restaurants, commerces, banques, administration, sport,
  transport, services ; filtre par commune.
- **16 grands endroits** avec une courte description (la Poste, la cathédrale, le gouvernorat, la gare, la grande cheminée,
  le terril, le stade TP Mazembe, la basilique Sainte-Marie, l'UNILU, l'aéroport de la Luano, le zoo, le musée…).
- **Répertoire** des 7 communes et 412 quartiers et sous-quartiers, avec le nombre de bâtiments.
- **Vue 3D** des bâtiments, thème clair ou sombre, **satellite** et **ma position** (sur un site public en https).
- Liens directs : `#b-8FMPF2G` (un bâtiment, code sans le « + »), `#visite-7`, `#commune-3`, `#quartier-12`, `#avenue-40`,
  `#categorie-sante`, `#repertoire`, `#circuit-1`, `#trajet-8FMPF2J-8FCQJPR-pied` (ou `-voiture`).
- Fonctionne sans serveur particulier : fichiers statiques seulement (≈ 39 Mo, dont 37 Mo de tuiles), chargées au fur et à mesure.

Limites honnêtes : la plupart des bâtiments **n'ont ni nom ni type** dans les données ouvertes ; les hauteurs sont
**estimées** sauf quand elles sont connues ; les lieux viennent d'Overture Maps et peuvent être incomplets ou anciens.
Les durées de trajet supposent 4,5 km/h à pied et des vitesses moyennes par type de rue en voiture, sans embouteillages.
Pour corriger ou compléter : [OpenStreetMap](https://www.openstreetmap.org/#map=14/-11.664/27.479), puis reconstruire le site.

### Construire et servir le site

```bash
# depuis lubumbashi/ : données brutes (data/raw, non versionnées)
python3 scripts/fetch_overture.py buildings/type=building transportation/type=segment base/type=water \
    base/type=land_use base/type=infrastructure places/type=place divisions/type=division divisions/type=division_area

# tuiles + index de recherche (≈ 75 s). tippecanoe et tile-join (https://github.com/felt/tippecanoe) dans le PATH
# ou dans $TIPPECANOE_DIR ; $GLYPHS_DIR = dossier des polices Noto Sans (« Noto Sans Regular/0-255.pbf »…,
# https://github.com/protomaps/basemaps-assets/tree/main/fonts), à donner une fois pour créer site/data/glyphs
TIPPECANOE_DIR=… GLYPHS_DIR=… python3 scripts/build_site.py

# plan des rues pour les itinéraires (≈ 5 s) → site/data/route.json
python3 scripts/build_route.py

# essai local
python3 -m http.server 8090 --directory site     # puis ouvrir http://localhost:8090/
```

Organisation : `scripts/build_site.py` (fiche de chaque bâtiment, communes et quartiers, avenues, lieux, tuiles
vectorielles, index), `scripts/build_route.py` (réseau des rues : 50 706 nœuds, 62 101 tronçons, 4 006 km), `site/index.html`,
`site/style.css`, `site/app.js` (carte [MapLibre GL JS](https://maplibre.org) 5.24.1, BSD-3, chargée depuis unpkg.com),
`site/router.js` (calcul d'itinéraire A* dans le navigateur), `site/data/` (généré : `index.json`, `route.json`, tuiles `t/`,
polices `glyphs/`).
Les tuiles sont des MVT compressées en gzip, rangées en base64 dans des fichiers `.json` (une tuile par fichier jusqu'au
niveau 14, quatre par fichier au niveau 15) pour que le site marche sur n'importe quel hébergement statique.

## La vidéo

Vidéo motion design (16:9, 1920×1080, 30 i/s, 2 min 13 s, voix off et sous-titres en français) :
Lubumbashi reconstruite en 3D à partir de cartes et de données gratuites, puis visite des grands endroits de la ville.

**Fichier final : `out/lubumbashi-3d-voix.mp4`**

### Déroulé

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
- **Communes et quartiers** : Overture Maps (divisions administratives).
- **Polices des étiquettes** : Noto Sans (SIL Open Font License).
- **Voix off** : synthèse locale [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), voix française `ff_siwis`.

Les hauteurs des bâtiments sont **estimées** (surface, quartier, distance au centre-ville) sauf pour les 41 qui en ont une
dans les données et quelques repères fixés à la main ; les monuments sont des **modèles simplifiés** (blocs extrudés,
cheminée cylindrique). La vidéo n'est donc pas un relevé exact de la ville.

### Fabrication de la vidéo

Tout se lance depuis `lubumbashi/`. Python 3 (numpy, pyarrow, shapely ≥ 2, mapbox_earcut, Pillow), Node 18+,
Playwright avec Chromium, ffmpeg.

```bash
# 1. Données brutes (data/raw, ~180 Mo, non versionnées)
python3 scripts/fetch_overture.py buildings/type=building transportation/type=segment base/type=water base/type=land_use base/type=infrastructure places/type=place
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

### Organisation de la vidéo

- `scripts/geo.py` — repère local en mètres (origine place de la Poste ; x vers l'est, z vers le sud), emprise des dalles.
- `scripts/fetch_*.py` — téléchargement des données ; `scripts/build_scene.py` — maillages, couleurs de toits, hauteurs, repères.
- `public/scene.js` — scène three.js (sol avec relief, routes, eau et satellite dans le shader ; bâtiments qui « poussent »,
  surlignage des repères, ombres, brume).
- `public/main.js` — chronologie GSAP de toute la vidéo (caméra, étapes, sous-titres, épingles) ; `window.seek(t)` pour le rendu.
- `public/test.html` — banc d'essai pour régler un plan à la main.
- `scripts/render.mjs` — rendu headless reprenable (les images déjà faites dans `frames/seq` sont gardées).
