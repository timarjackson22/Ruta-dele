#!/usr/bin/env python3
"""Profe's photo faces for the video call (v381).

Inputs (kept in the repo): tools/vcphoto/faces/<key>.jpg (the six portraits, sharpened ×4 with Real-ESRGAN and
saved at 1024 px) and tools/vcphoto/landmarks.json (478 MediaPipe Face Mesh points per face, x/y/z normalised).
Output: tools/vcphoto_data.js = window.PV_PHOTO = { "p:luis": { img, bg, th, v, t, w, … }, … }.

The mesh: the 478 face points (MediaPipe order, so the page can name them by index) + rings around the face that move
with the head (hair, ears, neck) + a grid over the rest of the picture (background, shoulders) that stays still.
Constrained Delaunay (the `triangle` package) keeps triangles inside the face oval, the lips and the eyes, and leaves the
inside of the lips as a hole: that is where the page draws the inside of the mouth when it opens.
Embed: python3 tools/patch_vcphoto.py index.html"""
import base64, io, json, math, os, sys
import numpy as np
from PIL import Image, ImageFilter
import triangle

HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ["p:luis", "p:diego", "p:mateo", "p:ana", "p:sofia", "p:carmen"]  # grid order: top row men, bottom row women
OVAL = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
LIPO = [61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]
LIPI = [78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]
UPI = [191,80,81,82,13,312,311,310,415]; LOI = [324,318,402,317,14,87,178,88,95]
EYEL = [33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7]
EYER = [263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249]

def b64(im, q, fmt="JPEG"):
    b = io.BytesIO(); im.save(b, fmt, quality=q, optimize=True, progressive=True); return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()

def build(i, key, L):
    im = Image.open(os.path.join(HERE, "faces", key[2:] + ".jpg")).convert("RGB")
    P = np.array(L, dtype=float)  # 478 × (x, y, z)
    # the inside of the lips must be a real (non-empty) polygon: closed mouths get a hair-thin gap
    gap = P[14, 1] - P[13, 1]
    if gap < 0.004:
        d = (0.004 - gap) / 2
        for k in UPI: P[k, 1] -= d * (1 - abs(P[k, 0] - P[13, 0]) / max(1e-6, abs(P[78, 0] - P[13, 0])) * 0.6)
        for k in LOI: P[k, 1] += d * (1 - abs(P[k, 0] - P[14, 0]) / max(1e-6, abs(P[78, 0] - P[14, 0])) * 0.6)
    F = P[152, 1] - P[10, 1]
    cx, cy = (P[234, 0] + P[454, 0]) / 2, (P[10, 1] + P[152, 1]) / 2
    V = [list(p) for p in P]; W = [1.0] * len(P)
    ring = [P[k] for k in OVAL]
    def add(x, y, z, w):
        if not (-0.001 <= x <= 1.001 and -0.001 <= y <= 1.001): return
        x = min(1, max(0, x)); y = min(1, max(0, y))
        for q in V:
            if (q[0] - x) ** 2 + (q[1] - y) ** 2 < 0.012 ** 2: return
        V.append([x, y, z]); W.append(w)
    # rings around the face: they turn with the head (hair, ears, jaw line); below the chin less (the neck bends)
    for sc, z, wtop, wbot in ((1.12, 0.03, 1.0, 0.75), (1.32, 0.05, 0.95, 0.35), (1.6, 0.06, 0.7, 0.08)):
        for p in ring:
            x, y = cx + (p[0] - cx) * sc, cy + (p[1] - cy) * sc
            below = max(0.0, min(1.0, (y - P[152, 1]) / (0.3 * F)))
            add(x, y, z, wtop * (1 - below) + wbot * below)
    # the rest of the picture: still, with a soft hand-off near the head
    n = 14
    for gy in range(n + 1):
        for gx in range(n + 1):
            x, y = gx / n, gy / n
            d = math.hypot((x - cx) / (0.62 * F), (y - cy) / (0.75 * F))
            if d < 1.15: continue
            w = max(0.0, 1.0 - (d - 1.15) / 0.9) * (0.55 if y < P[152, 1] else 0.12)
            add(x, y, 0.0, round(w, 3))
    V = np.array(V)
    segs = []
    for loop in (OVAL, LIPO, LIPI, EYEL, EYER):
        segs += [[loop[k], loop[(k + 1) % len(loop)]] for k in range(len(loop))]
    hole = [(P[13, 0] + P[14, 0]) / 2, (P[13, 1] + P[14, 1]) / 2]
    T = triangle.triangulate({"vertices": V[:, :2], "segments": np.array(segs), "holes": np.array([hole])}, "pc")
    assert len(T["vertices"]) == len(V), ("triangle added points", key, len(T["vertices"]), len(V))
    tris = T["triangles"].tolist()
    # small pictures: the face for the chat and settings (a circle) and a blurred copy for behind the call
    Wd, Hd = im.size
    fx0, fx1, fy0, fy1 = P[234, 0] * Wd, P[454, 0] * Wd, P[10, 1] * Hd, P[152, 1] * Hd
    s = max(fx1 - fx0, fy1 - fy0) * 1.55; mx, my = (fx0 + fx1) / 2, (fy0 + fy1) / 2 - 0.04 * Hd
    th = im.crop((int(mx - s / 2), int(my - s / 2), int(mx + s / 2), int(my + s / 2))).resize((160, 160), Image.LANCZOS)
    bg = im.resize((48, 48), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
    r4 = lambda a: [round(float(x), 4) for x in a]
    top = np.asarray(im.resize((64, 64), Image.LANCZOS))[:6].reshape(-1, 3).mean(0) / 255  # the wall above the head
    wall = [round(float(x), 3) for x in top]
    return {"img": b64(im, 84), "bg": b64(bg, 70), "th": b64(th, 82),
            "v": r4(V[:, :2].ravel()), "z": r4(V[:, 2]), "w": [round(float(x), 3) for x in W],
            "t": [k for tr in tris for k in tr], "n": len(V), "wall": wall}

def main():
    L = json.load(open(os.path.join(HERE, "landmarks.json")))
    out = {k: build(i, k, L[i]) for i, k in enumerate(KEYS)}
    js = "/* ==VCPHOTO-DATA (v381)== generated by tools/vcphoto/build.py — do not edit */\nwindow.PV_PHOTO = " + json.dumps(out, separators=(",", ":")) + ";\n/* ==/VCPHOTO-DATA== */\n"
    open(os.path.join(HERE, "..", "vcphoto_data.js"), "w").write(js)
    print("vcphoto_data.js", len(js) // 1024, "KB;", {k: (v["n"], len(v["t"]) // 3) for k, v in out.items()})

if __name__ == "__main__":
    main()
