"""Detect chroma-green device screens in a generated plate.
Outputs: <name>_plate.png (despilled, screens kept green-free/black), <name>_mask{i}.png (screen alpha),
and prints JSON with the 4 corners (TL,TR,BR,BL) of each screen for perspective mapping."""
import sys, json, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src).astype(np.float32)
b, g, r = img[...,0], img[...,1], img[...,2]
greenness = g - np.maximum(r, b)
key = (greenness > 60).astype(np.uint8) * 255
key = cv2.morphologyEx(key, cv2.MORPH_OPEN, np.ones((3,3),np.uint8))
n, lab, stats, _ = cv2.connectedComponentsWithStats(key)
screens = []
H, W = key.shape
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 0.01 * H * W: continue
    m = (lab == i).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15,15),np.uint8))
    cnts,_ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cnts, key=cv2.contourArea)
    hull = cv2.convexHull(c)
    eps = 0.02 * cv2.arcLength(hull, True)
    approx = cv2.approxPolyDP(hull, eps, True).reshape(-1, 2).astype(float)
    # pick 4 corners: extremes along diagonals
    s = approx.sum(1); d = approx[:,0] - approx[:,1]
    rect = cv2.minAreaRect(hull)
    box = cv2.boxPoints(rect)
    screens.append(dict(area=int(stats[i, cv2.CC_STAT_AREA]), approx=approx.round(1).tolist(), minAreaRect=[list(rect[0]), list(rect[1]), rect[2]], box=box.round(1).tolist()))
    # feathered mask, slightly dilated to cover green fringe
    md = cv2.dilate(m, np.ones((5,5),np.uint8))
    md = cv2.GaussianBlur(md, (3,3), 0)
    cv2.imwrite(f"{out}_mask{len(screens)}.png", md)
# despill everything outside screens; inside screens -> near black (replaced later)
allm = np.zeros((H,W), np.uint8)
for k in range(len(screens)): allm = np.maximum(allm, cv2.imread(f"{out}_mask{k+1}.png", 0))
spill = np.clip(greenness, 0, None)
g2 = np.where(g > np.maximum(r, b), np.maximum(r, b) + 0.0*spill, g)
plate = img.copy(); plate[...,1] = g2
a = (allm.astype(np.float32)/255)[...,None]
plate = plate*(1-a) + np.array([18,16,16],np.float32)*a
cv2.imwrite(f"{out}_plate.png", np.clip(plate,0,255).astype(np.uint8))
print(json.dumps(screens, indent=1))
