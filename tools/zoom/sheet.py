"""Contact sheet of the downloaded photos (square centre crops), for choosing which to keep."""
import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import json
from PIL import Image, ImageDraw
meta = json.load(open(f"zoom_meta{SFX}.json"))
T, cols = 180, 10
rows = (len(meta) + cols - 1) // cols
sheet = Image.new("RGB", (cols * T, rows * (T + 16)), "white"); d = ImageDraw.Draw(sheet)
for i, x in enumerate(meta):
    im = Image.open(f"zoom_raw/{x['slug']}.img").convert("RGB"); s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2)).resize((T, T))
    sheet.paste(im, ((i % cols) * T, (i // cols) * (T + 16))); d.text(((i % cols) * T + 2, (i // cols) * (T + 16) + T + 2), x["slug"][:28], fill="black")
sheet.save(f"review{SFX}_raw.jpg", quality=80)
