"""Square-crop each photo, pick up to 3 detailed zoom starting points, save WebP and review sheets.

overrides.json (optional), keyed by slug:
  {"slug": {"drop": true}}                      leave this photo out
  {"slug": {"a": "New answer"}}                 rename the answer
  {"slug": {"cx": 0.5, "cy": 0.6}}              move the square crop's centre (fractions of the photo)
  {"slug": {"focus": [[0.4, 0.5], [0.6, 0.3]]}} set the zoom starting points by hand (fractions of the square)
  {"slug": {"dropfocus": [2]}}                  drop automatic starting points by position (0, 1, 2)
"""
import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import json, os
import cv2
import numpy as np
from PIL import Image, ImageDraw

SIZE, Q, ZMAX = 768, 38, 4.5
meta = json.load(open(f"zoom_meta{SFX}.json"))
over = json.load(open(f"overrides{SFX}.json")) if os.path.exists(f"overrides{SFX}.json") else {}
os.makedirs("zoom_out", exist_ok=True)
keep, tiles = [], []
for x in meta:
    o = over.get(x["slug"], {})
    if o.get("drop"): continue
    if "a" in o: x["a"] = o["a"]
    im = Image.open(f"zoom_raw/{x['slug']}.img").convert("RGB"); W, H = im.size; s = min(W, H)
    cx, cy = o.get("cx", .5) * W, o.get("cy", .5) * H
    l = int(min(max(cx - s / 2, 0), W - s)); t = int(min(max(cy - s / 2, 0), H - s))
    sq = im.crop((l, t, l + s, t + s)).resize((SIZE, SIZE), Image.LANCZOS)
    sq.save(f"zoom_out/{x['slug']}.webp", quality=Q, method=6)
    if "focus" in o:
        focus = o["focus"]
    else:  # local detail = standard deviation of brightness in a small window; avoid the outer edges
        g = np.asarray(sq.convert("L").resize((128, 128)), dtype=np.float32)
        m = cv2.blur(g, (11, 11)); m2 = cv2.blur(g * g, (11, 11))
        sd = np.sqrt(np.clip(m2 - m * m, 0, None)); sd[:24, :] = sd[-24:, :] = 0; sd[:, :24] = sd[:, -24:] = 0
        focus = []
        for _ in range(3):
            y, xx = np.unravel_index(np.argmax(sd), sd.shape)
            if sd[y, xx] <= 0: break
            focus.append([round(xx / 128, 3), round(y / 128, 3)])
            sd[max(0, y - 30):y + 30, max(0, xx - 30):xx + 30] = 0  # keep the points apart
    if "dropfocus" in o: focus = [f for i, f in enumerate(focus) if i not in o["dropfocus"]]
    x["focus"] = focus
    keep.append(x)
    # review: what players see first (the tightest zoom) at each starting point
    row = [sq.resize((150, 150))]
    for fx, fy in focus:
        w = SIZE / ZMAX; l2 = min(max(fx * SIZE - w / 2, 0), SIZE - w); t2 = min(max(fy * SIZE - w / 2, 0), SIZE - w)
        row.append(sq.crop((int(l2), int(t2), int(l2 + w), int(t2 + w))).resize((150, 150)))
    tile = Image.new("RGB", (4 * 152, 166), "white")
    for i, r in enumerate(row): tile.paste(r, (i * 152, 0))
    ImageDraw.Draw(tile).text((2, 152), x["slug"], fill="black"); tiles.append(tile)
json.dump(keep, open(f"zoom_meta2{SFX}.json", "w"), ensure_ascii=False, indent=1)
per = 30
for p in range(0, len(tiles), per):
    sheet = Image.new("RGB", (2 * 612, 15 * 168), "white")
    for i, t in enumerate(tiles[p:p + per]): sheet.paste(t, ((i // 15) * 612, (i % 15) * 168))
    sheet.save(f"review{SFX}_focus_{p // per}.jpg", quality=80)
total = sum(os.path.getsize(f"zoom_out/{x['slug']}.webp") for x in keep)
print(len(keep), "photos,", round(total / 1e6, 2), "MB")
