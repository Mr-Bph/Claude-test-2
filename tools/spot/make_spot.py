"""Spot the Difference photo pairs.

Reads puzzles.json, applies each puzzle's edits to its photo in raw/, and writes
src/content/spot-photos.js (SPOT_PHOTOS + SPOT_IMAGES as WebP data URLs).
Also saves out/<id>_grid.png (the working image with a 50 px grid, for placing edits)
and out/<id>_check.png (original | edited, with the answer circles) for review.

    python3 make_spot.py        # needs pillow, numpy, opencv-python-headless
"""
import base64, io, json, os
import numpy as np, cv2
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
JS = os.path.join(HERE, "..", "..", "src", "content", "spot-photos.js")
W, H = 1000, 750          # working size
OW, OH = 800, 600         # size shipped in the page
S = 400 / W               # working pixels -> the game's 400x300 box

def load(p):
    im = Image.open(os.path.join(HERE, "raw", p["raw"])).convert("RGB")
    w, h = im.size
    if w / h > 4 / 3:
        cw = int(h * 4 / 3); x0 = int(np.clip(p.get("cx", .5) * w - cw / 2, 0, w - cw)); im = im.crop((x0, 0, x0 + cw, h))
    else:
        ch = int(w * 3 / 4); y0 = (h - ch) // 2; im = im.crop((0, y0, w, y0 + ch))
    return np.array(im.resize((W, H), Image.LANCZOS))

def feather(shape, box, f=6):
    m = np.zeros(shape[:2], np.float32); x0, y0, x1, y1 = box
    m[y0:y1, x0:x1] = 1
    return cv2.GaussianBlur(m, (0, 0), f)[..., None]

def apply(img, e):
    x0, y0, x1, y1 = e["box"]
    if e["type"] == "hue":
        hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
        hdeg = hsv[..., 0] * 360 / 256; sat = hsv[..., 1] / 255
        lo, hi = e["from_lo"], e["from_hi"]
        sel = ((hdeg >= lo) & (hdeg <= hi)) if lo <= hi else ((hdeg >= lo) | (hdeg <= hi))
        sel &= sat >= e.get("sat", .2)
        box = np.zeros(sel.shape, bool); box[y0:y1, x0:x1] = True; sel &= box
        if "seed" in e:   # only the matching region joined to this point (e.g. a whole roof, not its neighbour)
            n, lab = cv2.connectedComponents(cv2.morphologyEx(sel.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))
            sx, sy = e["seed"]; sel &= lab == lab[sy, sx]
        out = hsv.copy(); out[..., 0][sel] = e["to"] * 256 / 360
        if "satx" in e: out[..., 1][sel] = np.clip(out[..., 1][sel] * e["satx"], 0, 255)   # tone down (a bright green reads as neon)
        if "valx" in e: out[..., 2][sel] = np.clip(out[..., 2][sel] * e["valx"], 0, 255)
        new = cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_HSV2RGB_FULL)
        m = cv2.GaussianBlur(sel.astype(np.float32), (0, 0), 1.2)[..., None]
        return (new * m + img * (1 - m)).astype(np.uint8)
    if e["type"] == "inpaint":
        m = np.zeros(img.shape[:2], np.uint8); m[y0:y1, x0:x1] = 255
        return cv2.inpaint(img, m, 9, cv2.INPAINT_TELEA)
    if e["type"] == "patch":
        # Cover the box with nearby texture (shifted by dx, dy). The mask is a soft-edged ellipse just round the box,
        # and the copy is Poisson-blended (seamlessClone) so its brightness and colour run on from the surroundings:
        # no visible square. "plain": true skips the Poisson step; "rect": true masks the box itself (with "plain",
        # for swapping in a neighbouring object whole); "grow" scales the ellipse (default 1.25).
        dx, dy = e["dx"], e["dy"]; src = np.roll(img, (-dy, -dx), axis=(0, 1))
        w, h = x1 - x0, y1 - y0; f = e.get("feather", max(3, min(w, h) * .08))
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        a, b = w / 2 * e.get("grow", 1.25) + f, h / 2 * e.get("grow", 1.25) + f
        hard = np.zeros(img.shape[:2], np.uint8)
        if e.get("rect"): hard[y0:y1, x0:x1] = 255     # a straight copy of a whole neighbouring object
        else: cv2.ellipse(hard, (int(cx), int(cy)), (int(a), int(b)), 0, 0, 360, color=255, thickness=cv2.FILLED)
        hard[:2], hard[-2:], hard[:, :2], hard[:, -2:] = 0, 0, 0, 0
        if e.get("plain"): out = src
        else:
            ys, xs = np.nonzero(hard); c = ((xs.min() + xs.max() + 1) // 2, (ys.min() + ys.max() + 1) // 2)
            out = cv2.seamlessClone(np.ascontiguousarray(src), img, hard.copy(), c, cv2.NORMAL_CLONE)   # it overwrites the mask
        m = cv2.GaussianBlur(cv2.erode(hard, np.ones((3, 3), np.uint8), iterations=max(1, int(f / 2))).astype(np.float32) / 255, (0, 0), f / 2)[..., None]
        return (out * m + img * (1 - m)).astype(np.uint8)
    raise ValueError(e["type"])

def webp(arr):
    b = io.BytesIO(); Image.fromarray(arr).resize((OW, OH), Image.LANCZOS).save(b, "WEBP", quality=80, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()

def grid(arr):
    g = Image.fromarray(arr); d = ImageDraw.Draw(g)
    for x in range(0, W, 50): d.line([(x, 0), (x, H)], fill=(255, 0, 0) if x % 100 == 0 else (255, 180, 180))
    for y in range(0, H, 50): d.line([(0, y), (W, y)], fill=(255, 0, 0) if y % 100 == 0 else (255, 180, 180))
    return g

cfg = json.load(open(os.path.join(HERE, "puzzles.json")))
meta, images = [], {}
for p in cfg["puzzles"]:
    a = load(p)
    for e in p.get("cleanup", []): a = apply(a, e)   # applied to both photos (e.g. painting out a brand logo); not a difference
    b = a.copy()
    for e in p["edits"]: b = apply(b, e)
    grid(a).save(os.path.join(OUT, p["id"] + "_grid.png"))
    chk = Image.new("RGB", (W * 2 + 20, H), "white"); chk.paste(Image.fromarray(a), (0, 0)); chk.paste(Image.fromarray(b), (W + 20, 0))
    d = ImageDraw.Draw(chk)
    for e in p["edits"]:
        for ox in (0, W + 20): d.ellipse([ox + e["x"] - e["r"], e["y"] - e["r"], ox + e["x"] + e["r"], e["y"] + e["r"]], outline=(255, 120, 0), width=4)
    chk.save(os.path.join(OUT, p["id"] + "_check.png"))
    images[p["id"] + "-a"] = webp(a); images[p["id"] + "-b"] = webp(b)
    meta.append({"id": p["id"], "name": p["name"], "a": p["id"] + "-a", "b": p["id"] + "-b", "credit": p["credit"], "src": p["src"],
                 "diffs": [{"x": round(e["x"] * S, 1), "y": round(e["y"] * S, 1), "r": round(e["r"] * S, 1), "desc": e["desc"]} for e in p["edits"]]})

with open(JS, "w") as f:
    f.write("\n/* =====================================================================\n"
            "   🔎 SPOT THE DIFFERENCE: real photo pairs\n"
            "   Generated by tools/spot/make_spot.py from tools/spot/puzzles.json. Edit puzzles.json\n"
            "   (descriptions are safe to change there) and re-run the script rather than editing this file.\n"
            "   diffs: x, y, r in the game's 400x300 box; desc is what the host sees.\n"
            "   ===================================================================== */\n")
    f.write("const SPOT_PHOTOS = " + json.dumps(meta, ensure_ascii=False, indent=1) + ";\n")
    f.write("const SPOT_IMAGES = " + json.dumps(images) + ";\n")
print("wrote", JS, os.path.getsize(JS) // 1024, "KB")
