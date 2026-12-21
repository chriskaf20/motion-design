"""Voix off féminine (FR) — synthèse locale Kokoro (voix ff_siwis), calée sur les sous-titres de public/main.js.

Modèle : kokoro-v1.0.onnx + voices-v1.0.bin
  (https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)
Usage  : python3 scripts/voiceover.py <dossier du modèle>
Entrée : out/lubumbashi-3d.mp4 (rendu muet de scripts/render.mjs)
Sortie : audio/voix-off.wav puis out/lubumbashi-3d-voix.mp4
"""
import re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
M = Path(sys.argv[1])
k = Kokoro(str(M / "kokoro-v1.0.onnx"), str(M / "voices-v1.0.bin"))
SR, DUR = 24000, 133.0

# (début en s, fin du sous-titre en s, texte dit, vitesse) — mêmes repères que CAPS dans public/main.js
LINES = [
    (0.6,   3.0,   "Voici Lubumbashi.", 0.92),
    (3.3,   7.7,   "Trois cent trente-six mille bâtiments, quatre mille kilomètres de routes… reconstruits en trois D.", 1.05),
    (8.4,   10.2,  "Et tout part de données gratuites.", 1.0),
    (10.3,  14.0,  "Open Street Map pour les contours, la NASA pour le relief, et le satellite.", 1.1),
    (14.55, 16.5,  "On peut construire n'importe quelle ville.", 1.0),
    (16.65, 18.4,  "Nous, on a choisi la nôtre.", 0.95),
    (19.0,  22.2,  "Point de départ : la place de la Poste.", 0.95),
    (22.95, 25.9,  "Étape un : le sol. La NASA donne la forme du terrain,", 1.0),
    (26.05, 29.9,  "de mille cent quatre-vingt-huit à mille trois cent trente-deux mètres d'altitude.", 1.0),
    (31.05, 33.0,  "Étape deux : l'eau et les routes.", 0.95),
    (33.15, 37.8,  "La Lubumbashi, la Kafubu… puis chaque rue de la ville.", 0.95),
    (39.05, 41.0,  "Étape trois : les bâtiments.", 0.95),
    (41.25, 46.6,  "Chaque contour est lu… puis élevé en bloc.", 0.92),
    (48.05, 50.0,  "Étape quatre : les hauteurs.", 0.95),
    (50.15, 53.8,  "À peine quarante et un bâtiments ont une hauteur connue.", 1.0),
    (54.05, 57.8,  "Alors on l'estime : selon la taille, le quartier, et le centre-ville.", 1.0),
    (58.65, 60.7,  "Étape cinq : la photo satellite.", 0.95),
    (60.85, 65.6,  "Elle habille le sol… et donne sa couleur à chaque toit.", 0.95),
    (66.35, 69.3,  "Étape six : les grands endroits.", 0.95),
    (70.25, 74.3,  "La Poste, au cœur du centre-ville.", 0.95),
    (75.35, 79.8,  "La cathédrale Saints-Pierre-et-Paul, et le gouvernorat.", 0.95),
    (80.85, 84.8,  "La gare de Lubumbashi.", 0.95),
    (85.85, 88.5,  "La grande cheminée de la Gécamines…", 0.95),
    (88.65, 92.8,  "et le terril, la montagne noire de la ville.", 0.95),
    (93.85, 97.8,  "Le stade Tépé Mazembe, à Kamalondo.", 0.95),
    (98.85, 103.8, "À la Kenya, la basilique Sainte-Marie, et le stade Kibassa Maliba.", 1.0),
    (104.85, 109.3, "Le golf, et l'hôtel Pullman Grand Karavia.", 0.95),
    (110.35, 114.3, "L'université de Lubumbashi.", 0.95),
    (115.35, 119.8, "Et l'aéroport international de la Luano.", 0.95),
    (120.85, 123.6, "Lubumbashi, capitale du cuivre.", 0.9),
    (123.85, 127.6, "Reconstruite en trois D, à partir de données ouvertes.", 0.95),
]

# prononciation locale des noms propres
FIX = [("lybœ̃baʃˈi", "lubumbaʃˈi"), ("kafybˈy", "kafubˈu"), ("mazˈɑ̃b", "mazɛmbˈe"), ("lyanˈo", "luanˈo"),
       ("pyllmˈɑ̃", "pulmˈan"), ("lybœ̃baʃi", "lubumbaʃi")]

def phon(text):
    p = k.tokenizer.phonemize(text, "fr-fr")
    p = re.sub(r"\((en|fr)\)", "", p)  # marqueurs de changement de langue
    for a, b in FIX: p = p.replace(a, b)
    return p

def say(text, speed):
    a, sr = k.create(phon(text), voice="ff_siwis", speed=speed, lang="fr-fr", is_phonemes=True)
    assert sr == SR
    nz = np.flatnonzero(np.abs(a) > 0.01)
    a = a[max(0, nz[0] - 600): nz[-1] + 2400]  # rognage des silences
    a[-1200:] *= np.linspace(1, 0, 1200, dtype=np.float32)
    return a

mix = np.zeros(int(SR * DUR), dtype=np.float32)
for i, (t, end, text, speed) in enumerate(LINES):
    limit = (LINES[i + 1][0] - 0.12) if i + 1 < len(LINES) else DUR - 0.5
    a = say(text, speed)
    while t + len(a) / SR > limit and speed < 1.2:  # accélère un peu si la phrase déborde sur la suivante
        speed = round(speed + 0.05, 2); a = say(text, speed)
    flag = "  << DÉBORDE" if t + len(a) / SR > limit else ""
    print(f"{t:6.2f} → {t + len(a) / SR:6.2f}  (sous-titre → {end:6.2f}, v {speed:.2f})  {text}{flag}")
    i0 = int(t * SR); mix[i0:i0 + len(a)] += a[: len(mix) - i0]
mix *= 0.89 / np.abs(mix).max()
(ROOT / "audio").mkdir(exist_ok=True)
sf.write(ROOT / "audio/voix-off.wav", mix, SR)

src, dst = ROOT / "out/lubumbashi-3d.mp4", ROOT / "out/lubumbashi-3d-voix.mp4"
if src.exists():
    # le rendu maître (CRF 18) pèse ~550 Mo : réencodage H.264 en deux passes à ~5,4 Mb/s (~95 Mo) pour l'envoi
    v = ["-c:v", "libx264", "-preset", "slow", "-b:v", "5400k", "-maxrate", "9000k", "-bufsize", "12000k",
         "-pix_fmt", "yuv420p", "-passlogfile", "/tmp/lubumbashi-x264"]
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), *v, "-pass", "1", "-an", "-f", "null", "-"], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-i", str(ROOT / "audio/voix-off.wav"), *v, "-pass", "2",
        "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(dst)], check=True)
    print("→", dst)
else:
    print("(rendu muet absent : seule la piste audio/voix-off.wav a été écrite)")
