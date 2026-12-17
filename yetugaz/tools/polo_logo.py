"""Replace the generated polo-back logo in a G4 plate with the official logo-white artwork.

Usage: python3 -I tools/polo_logo.py <plate_in.png> <logo-white.png> <out.png> x0 y0 x1 y1 [scale] [dx]
(x0..y1 = search box around the generated logo, in plate pixels)
Steps: detect the generated white print -> inpaint it -> fit the official logo to the
detected print's oriented box -> shade it with the cloth luminance -> blur/grain to sit in fabric.
"""
import sys
import cv2
import numpy as np

src, logo_p, out = sys.argv[1:4]
x0, y0, x1, y1 = map(int, sys.argv[4:8])
SCALE = float(sys.argv[8]) if len(sys.argv) > 8 else 1.0  # optional fine-fit of the official logo
DX = float(sys.argv[9]) if len(sys.argv) > 9 else 0.0
img = cv2.imread(src, cv2.IMREAD_COLOR).astype(np.float32)
H, W = img.shape[:2]

roi = img[y0:y1, x0:x1]
b, g, r = roi[..., 0], roi[..., 1], roi[..., 2]
white = ((b > 125) & (g > 125) & (r > 160) & (np.abs(r - b) < 90)).astype(np.uint8)
white = cv2.morphologyEx(white, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
# keep only print that sits on the red shirt (cream wall also reads as "white")
red = ((r > 110) & (r > 1.6 * g) & (r > 1.6 * b)).astype(np.uint8)
red = cv2.morphologyEx(red, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
cnts, _ = cv2.findContours(red, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
shirt = np.zeros_like(red)
cv2.drawContours(shirt, [max(cnts, key=cv2.contourArea)], -1, 1, thickness=-1)  # fills the letter holes
shirt = cv2.erode(shirt, np.ones((5, 5), np.uint8))
white &= shirt
pts = cv2.findNonZero(white)
(cx, cy), (rw, rh), ang = cv2.minAreaRect(pts)
if rw < rh:  # normalise so width is the long side
    rw, rh, ang = rh, rw, ang + 90
if ang > 45:
    ang -= 90
if ang < -45:
    ang += 90
print(f"print box: centre=({cx + x0:.1f},{cy + y0:.1f}) size=({rw:.1f}x{rh:.1f}) angle={ang:.2f}")

# inpaint the generated print
mask = np.zeros((H, W), np.uint8)
mask[y0:y1, x0:x1] = cv2.dilate(white, np.ones((9, 9), np.uint8)) & cv2.dilate(shirt, np.ones((3, 3), np.uint8))
clean = cv2.inpaint(img.clip(0, 255).astype(np.uint8), mask, 9, cv2.INPAINT_TELEA).astype(np.float32)
# re-texture the inpainted area with fabric-scale noise so it doesn't read as a smear
rng = np.random.default_rng(7)
noise = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.2) * 3.0
m = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 2)
clean += (noise * m)[..., None]

# official logo, scaled to the print's long side, rotated to its angle
la = cv2.imread(logo_p, cv2.IMREAD_UNCHANGED)
alpha = la[..., -1].astype(np.float32) / 255
ys, xs = np.nonzero(alpha > 0.02)
alpha = alpha[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
s = SCALE * rw / alpha.shape[1]
lw, lh = int(round(alpha.shape[1] * s)), int(round(alpha.shape[0] * s))
alpha = cv2.resize(alpha, (lw, lh), interpolation=cv2.INTER_AREA)
print(f"official logo: {lw}x{lh} (detected print {rw:.0f}x{rh:.0f})")
canvas = np.zeros((H, W), np.float32)
M = cv2.getRotationMatrix2D((lw / 2, lh / 2), -ang, 1.0)
M[0, 2] += cx + x0 + DX - lw / 2
M[1, 2] += cy + y0 - lh / 2
canvas = cv2.warpAffine(alpha, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
canvas = cv2.GaussianBlur(canvas, (0, 0), 0.6) * 0.97

# shading: print takes the cloth's light falloff (luminance relative to local mean)
lum = cv2.cvtColor(clean.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
local = cv2.GaussianBlur(lum, (0, 0), 25)
ref = float(np.median(local[mask > 0])) if (mask > 0).any() else 128.0
shade = np.clip(cv2.GaussianBlur(lum, (0, 0), 3) / max(ref, 1), 0.8, 1.04)
ink = np.stack([240 * shade, 246 * shade, 252 * shade], -1)  # warm-lit white ink (BGR)
grain = (rng.normal(0, 2.5, (H, W)).astype(np.float32))[..., None]
res = clean * (1 - canvas[..., None]) + (ink + grain) * canvas[..., None]
cv2.imwrite(out, res.clip(0, 255).astype(np.uint8))
print("wrote", out)
