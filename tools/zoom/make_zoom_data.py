"""Write the Zoom Out photos into public/index.html.

Replaces the code between the @@ZOOMPHOTOS-START/END@@ and @@ZOOMIMAGES-START/END@@
markers with the photos listed in zoom_meta2.json and the images in zoom_out/*.webp.
Run fetch_zoom.py, then prep_zoom.py, then this script (see README.md).
"""
import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import base64, json, re, sys

page = sys.argv[1] if len(sys.argv) > 1 else "../../public/index.html"
meta = json.load(open(f"zoom_meta2{SFX}.json"))
q = lambda v: json.dumps(v, ensure_ascii=False)
rows, imgs = [], []
for x in meta:
    rows.append("  {" + ", ".join([f"a:{q(x['a'])}", f"photo:{q(x['slug'])}", f"focus:{q(x['focus'])}",
                                   f"credit:{q(x['artist'] + ' · ' + x['lic'])}", f"src:{q(x['src'])}"]) + "},")
    b64 = base64.b64encode(open(f"zoom_out/{x['slug']}.webp", "rb").read()).decode()
    imgs.append(f'  {q(x["slug"])}: "data:image/webp;base64,{b64}",')

html = open(page, encoding="utf-8").read()
def swap(html, tag, body):
    pat = re.compile(r"(/\* @@%s-START@@ \*/\n).*?(/\* @@%s-END@@ \*/)" % (tag, tag), re.S)
    assert pat.search(html), "marker missing: " + tag
    return pat.sub(lambda m: m.group(1) + body + "\n" + m.group(2), html, count=1)
html = swap(html, TAG + "ZOOMPHOTOS", f"const {PRE}ZOOM_PHOTOS = [\n" + "\n".join(rows) + "\n];")
html = swap(html, TAG + "ZOOMIMAGES", f"const {PRE}ZOOM_IMAGES = {{\n" + "\n".join(imgs) + "\n};")
open(page, "w", encoding="utf-8").write(html)
print(f"wrote {len(rows)} Zoom Out photos into {page}")
