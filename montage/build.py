#!/usr/bin/env python3
"""Montage 45 s (1080x1920, 30 i/s) à partir des clips de la soirée.

Étapes : 1) chaque plan : découpe, stabilisation (vidstab), ralenti (60 i/s → images réelles),
débruitage, agrandissement 2× suréchantillonné + zoom lent (Ken Burns) ; 2) assemblage sur la grille
de la musique (coupes sur les temps, fondus) + étalonnage + titres + grain + musique.

Usage : python3 montage/build.py --src DOSSIER_CLIPS --music musique.mp3 --titles frames/montage/titles.mov
        [--bpm 100 --offset 0.0] [--only-segments]
"""
import argparse, json, os, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument('--src', required=True)            # dossier contenant v01.mov … v11.mov
ap.add_argument('--music')
ap.add_argument('--titles')                        # calque titres (ProRes 4444 avec alpha)
ap.add_argument('--bpm', type=float, default=100)
ap.add_argument('--offset', type=float, default=0.0)   # premier temps fort de la musique (s)
ap.add_argument('--out', default='out/montage-soiree-45s.mp4')
ap.add_argument('--work', default='frames/montage')
ap.add_argument('--only-segments', action='store_true')
ap.add_argument('--reuse', action='store_true')        # réutilise les plans déjà rendus
a = ap.parse_args()
os.makedirs(a.work, exist_ok=True); os.makedirs(os.path.dirname(a.out), exist_ok=True)
BEAT = 60 / a.bpm
FPS, W, H = 30, 1080, 1920

# (clip, début source, vitesse, durée en temps musicaux, zoom début → fin, transition vers ce plan)
SEGS = [
    ('v06',  0.40, 1.00, 6, (1.00, 1.07), None),            # l'arche, vide — titre
    ('v06',  4.70, 0.70, 6, (1.04, 1.10), ('fade', 0.5)),   # entrée 1 (ralenti)
    ('v09',  3.00, 0.60, 8, (1.10, 1.03), None),            # entrée robe émeraude (ralenti)
    ('v08',  6.80, 1.00, 6, (1.02, 1.09), ('fadewhite', 0.4)),  # le trio
    ('v10',  7.40, 0.80, 6, (1.08, 1.02), None),            # entrée 3
    ('v10', 21.60, 1.00, 4, (1.03, 1.09), None),            # sourire
    ('v11',  2.60, 0.75, 6, (1.02, 1.08), None),            # entrée 4
    ('v07',  1.40, 0.80, 4, (1.09, 1.03), None),            # robe sous l'arche
    ('v02',  4.40, 1.00, 4, (1.04, 1.10), ('fade', 0.3)),   # selfie de groupe
    ('v05',  2.30, 0.80, 4, (1.03, 1.08), None),            # entrée 5
    ('v07', 26.00, 1.00, 4, (1.08, 1.02), None),            # le couple
    ('v09', 18.70, 0.90, 3, (1.02, 1.07), None),            # gros plan sourire
    ('v07', 38.40, 0.90, 6, (1.02, 1.08), ('fadewhite', 0.4)),  # la bande avance
    ('v11', 18.20, 0.50, 8, (1.00, 1.08), None),            # elle repart vers l'arche — fin
]

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(' '.join(cmd), '\n', r.stderr[-3000:]); sys.exit(1)

# ───────── 1) Plans ─────────
segfiles, durs, tails = [], [], []
for i, (clip, ss, spd, beats, (z0, z1), _) in enumerate(SEGS):
    nxt = SEGS[i + 1][5] if i + 1 < len(SEGS) else None
    tail = nxt[1] if nxt else 0.0                       # poignée de fin pour le fondu suivant
    out_d = beats * BEAT + tail
    src_d = out_d * spd + 0.5                           # marge pour la stabilisation
    src = os.path.join(a.src, clip + '.mov')
    trf = os.path.join(a.work, f's{i:02d}.trf')
    f = os.path.join(a.work, f's{i:02d}.mp4')
    if a.reuse and os.path.exists(f):
        segfiles.append(f); durs.append(beats * BEAT); tails.append(tail); continue
    run(['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-t', str(src_d), '-i', src,
         '-vf', f'vidstabdetect=shakiness=6:accuracy=15:result={trf}', '-f', 'null', '-'])
    D = out_d
    Z = f'({z0}+({z1}-{z0})*(0.5-0.5*cos(PI*min(t/{D},1))))'   # zoom adouci (ease in-out)
    vf = ','.join([
        f'vidstabtransform=input={trf}:smoothing=14:optzoom=1:interpol=bicubic',
        f'setpts=(PTS-STARTPTS)/{spd}', f'fps={FPS}',
        'hqdn3d=1.5:1.5:4:4',
        f"scale=w='2*trunc({2*W}*{Z}/2)':h='2*trunc({2*W}*{Z}*832/464/2)':eval=frame:flags=lanczos",
        f'crop={2*W}:{2*H}', f'scale={W}:{H}:flags=lanczos', 'setsar=1',
    ])
    run(['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-t', str(src_d), '-i', src, '-vf', vf, '-t', f'{out_d:.4f}',
         '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '10', '-pix_fmt', 'yuv420p', f])
    segfiles.append(f); durs.append(beats * BEAT); tails.append(tail)
    print(f'plan {i + 1:2d}/{len(SEGS)}  {clip} {ss:6.2f}s ×{spd}  → {beats * BEAT:.2f}s')

total = sum(durs)
json.dump({'beat': BEAT, 'cuts': [round(sum(durs[:k]), 4) for k in range(len(durs) + 1)]},
          open(os.path.join(a.work, 'cuts.json'), 'w'), indent=1)
print(f'durée totale {total:.2f}s')
if a.only_segments: sys.exit(0)

# ───────── 2) Assemblage ─────────
inputs, fc = [], []
for f in segfiles: inputs += ['-i', f]
TB = f'settb=1/{FPS},setpts=PTS-STARTPTS'               # même base de temps partout (exigé par xfade)
for k in range(len(SEGS)): fc.append(f'[{k}:v]fps={FPS},{TB}[n{k}]')
cur, T = '[n0]', durs[0]
for k in range(1, len(SEGS)):
    tr = SEGS[k][5]; lab = f'[j{k}]'
    if tr: fc.append(f'{cur}[n{k}]xfade=transition={tr[0]}:duration={tr[1]}:offset={T:.4f},settb=1/{FPS}{lab}')
    else:  fc.append(f'{cur}[n{k}]concat=n=2:v=1:a=0,settb=1/{FPS}{lab}')
    cur, T = lab, T + durs[k]

# Étalonnage « soirée » : contraste doux, noirs profonds, peau chaude, émeraude riche, vignette
grade = ','.join([
    'eq=contrast=1.06:saturation=1.08:gamma=0.98',
    "curves=master='0/0.02 0.25/0.22 0.5/0.5 0.78/0.80 1/0.98'",
    'colorbalance=rs=0.02:bs=-0.03:rm=0.03:gm=0.0:bm=-0.02:rh=0.02:bh=-0.02',
    'unsharp=5:5:0.45:5:5:0.0',
    'vignette=angle=PI/5:mode=forward',
])
fc.append(f'{cur}{grade}[g]')
n = len(SEGS); last = '[g]'
if a.titles:
    inputs += ['-i', a.titles]
    fc.append(f'[{n}:v]{TB},format=yuva444p10le[t];[g][t]overlay=0:0:shortest=0:format=auto[gt]'); last = '[gt]'; n += 1
fc.append(f"{last}noise=alls=3:allf=t,fade=t=in:st=0:d=0.4,fade=t=out:st={total - 0.7:.3f}:d=0.7,format=yuv420p[v]")
maps = ['-map', '[v]']
if a.music:
    inputs += ['-i', a.music]
    fc.append(f'[{n}:a]atrim=start={a.offset}:duration={total},asetpts=PTS-STARTPTS,'
              f'afade=t=in:st=0:d=0.05,afade=t=out:st={total - 1.6:.3f}:d=1.6,loudnorm=I=-14:TP=-1.5:LRA=9,'
              f'aresample=48000[a]')
    maps += ['-map', '[a]']
run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc), *maps, '-t', f'{total:.3f}',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '16M', '-bufsize', '32M', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
     '-r', str(FPS), '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', a.out])
print('vidéo →', a.out)
