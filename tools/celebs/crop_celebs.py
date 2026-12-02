"""Locate the face in each photo (OpenCV face detection, not recognition), derive eyes / smile /
forehead boxes, crop to head-and-shoulders, and draw a review sheet."""
import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import json, os, cv2
from PIL import Image, ImageDraw, ImageFont

meta = json.load(open(f"celeb_meta{SFX}.json"))
over = json.load(open(f"overrides{SFX}.json")) if os.path.exists(f"overrides{SFX}.json") else {}
D = cv2.data.haarcascades
face_c = [cv2.CascadeClassifier(D + n) for n in ("haarcascade_frontalface_default.xml", "haarcascade_frontalface_alt2.xml")]
eye_c = cv2.CascadeClassifier(D + "haarcascade_eye.xml")
os.makedirs("celeb_out", exist_ok=True)
tiles = []
done = []  # only people whose face was found
for c in meta:
    img = cv2.imread(f"celeb_raw/{c['slug']}.jpg"); H, W = img.shape[:2]
    gray = cv2.equalizeHist(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY))
    faces = []
    for fc in face_c:
        faces = fc.detectMultiScale(gray, 1.08, 5, minSize=(W // 10, W // 10))
        if len(faces): break
    o = over.get(c["slug"], {})
    if "face" in o: fx, fy, fw, fh = [v * (W if i % 2 == 0 else H) for i, v in enumerate(o["face"])]
    elif len(faces): fx, fy, fw, fh = max(faces, key=lambda f: f[2] * f[3])
    else: print("NO FACE", c["n"]); continue
    # eye line from the eye detector, when it finds two eyes in the upper face
    roi = gray[int(fy):int(fy + fh * .6), int(fx):int(fx + fw)]
    eyes = sorted(eye_c.detectMultiScale(roi, 1.1, 6, minSize=(int(fw * .1), int(fw * .1))), key=lambda e: -e[2])[:2]
    ey = fy + (sum(e[1] + e[3] / 2 for e in eyes) / 2 if len(eyes) == 2 else fh * .40)
    ey = fy + fh * o.get("eye", (ey - fy) / fh)
    my = fy + fh * o.get("mouth", .80)
    boxes = {
        "eyes": (fx + fw * .02, ey - fh * .15, fw * .96, fh * .28),
        "mouth": (fx + fw * .18, my - fh * .13, fw * .64, fh * .24),
        "forehead": (fx + fw * .06, fy - fh * .24, fw * .88, (ey - fh * .16) - (fy - fh * .24)),
    }
    # head-and-shoulders crop, portrait 4:5
    cw = fw * 1.75; ch = cw * 1.25; cx = fx + fw / 2; cy = fy + fh * .55
    x0 = max(0, min(W - cw, cx - cw / 2)) if cw < W else 0; y0 = max(0, min(H - ch, cy - ch / 2)) if ch < H else 0
    cw = min(cw, W); ch = min(ch, H)
    crop = Image.open(f"celeb_raw/{c['slug']}.jpg").convert("RGB").crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch)))
    crop = crop.resize((560, round(560 * crop.height / crop.width)), Image.LANCZOS)
    crop.save(f"celeb_out/{c['slug']}.webp", quality=74, method=6)
    crop.save(f"celeb_out/{c['slug']}.jpg", quality=80)
    c["box"] = {k: [round((b[0] - x0) / cw, 3), round((b[1] - y0) / ch, 3), round(b[2] / cw, 3), round(b[3] / ch, 3)] for k, b in boxes.items()}
    c["facebox"] = [round((fx - fw * .08 - x0) / cw, 3), round((fy - fh * .3 - y0) / ch, 3), round(fw * 1.16 / cw, 3), round(fh * 1.42 / ch, 3)]
    t = crop.resize((480, round(480 * crop.height / crop.width))); d = ImageDraw.Draw(t)
    for k, col in (("eyes", "red"), ("mouth", "lime"), ("forehead", "cyan")):
        b = c["box"][k]; d.rectangle([b[0] * 480, b[1] * t.height, (b[0] + b[2]) * 480, (b[1] + b[3]) * t.height], outline=col, width=3)
    d.rectangle([0, 0, 480, 26], fill="black"); d.text((6, 6), f"{c['slug']}  eyes:{'det' if len(eyes) == 2 else 'est'}", fill="white")
    tiles.append(t.resize((240, round(240 * t.height / 480))))
    done.append(c)
json.dump(done, open(f"celeb_meta2{SFX}.json", "w"), ensure_ascii=False, indent=1)
cols = 8; th = max(t.height for t in tiles); rows = (len(tiles) + cols - 1) // cols
for part in range(0, rows, 4):
    sheet = Image.new("RGB", (cols * 242, 4 * (th + 2)), "white")
    for i, t in enumerate(tiles[part * cols:(part + 4) * cols]):
        sheet.paste(t, ((i % cols) * 242, (i // cols) * (th + 2)))
    sheet.save(f"review{SFX}_{part // 4}.jpg", quality=85)
print(len(tiles), "cropped")
