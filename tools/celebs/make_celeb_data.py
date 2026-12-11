"""Write the Famous Features data into public/index.html.

Replaces the code between the @@CELEBRITIES-START/END@@ and @@PHOTOS-START/END@@
markers with the celebrities in celeb_meta2.json and the photos in celeb_out/*.webp.
Run fetch_celebs.py, then crop_celebs.py, then this script (see README.md).
"""
import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import base64, json, re, sys

page = sys.argv[1] if len(sys.argv) > 1 else "../../public/index.html"
meta = json.load(open(f"celeb_meta2{SFX}.json"))
# hint text comes from celebs*.json (the hand-edited list), so edits there apply without refetching photos
hints = {c["n"]: c for c in json.load(open(f"celebs{SFX}.json"))}
for c in meta:
    h = hints.get(c["n"], {})
    for f in ("b", "c", "k", "m", "x"):
        if f in h: c[f] = h[f]
q = lambda v: json.dumps(v, ensure_ascii=False)
rows = []
photos = []
for c in meta:
    credit = f"{c['artist']} · {c['lic']}"
    rows.append("  {" + ", ".join([
        f"n:{q(c['n'])}", f"b:{c['b']}", f"c:{q(c['c'])}", f"k:{q(c['k'])}", f"m:{q(c.get('m', ''))}", f"x:{q(c['x'])}", f"photo:{q(c['slug'])}",
        f"eyes:{q(c['box']['eyes'])}", f"smile:{q(c['box']['mouth'])}", f"forehead:{q(c['box']['forehead'])}", f"face:{q(c['facebox'])}",
        f"credit:{q(credit)}", f"src:{q(c['src'])}"]) + "},")
    b64 = base64.b64encode(open(f"celeb_out/{c['slug']}.webp", "rb").read()).decode()
    photos.append(f'  {q(c["slug"])}: "data:image/webp;base64,{b64}",')

html = open(page, encoding="utf-8").read()
def swap(html, tag, body):
    pat = re.compile(r"(/\* @@%s-START@@ \*/\n).*?(/\* @@%s-END@@ \*/)" % (tag, tag), re.S)
    assert pat.search(html), "marker missing: " + tag
    return pat.sub(lambda m: m.group(1) + body + "\n" + m.group(2), html, count=1)
html = swap(html, TAG + "CELEBRITIES", f"const {PRE}CELEBRITIES = [\n" + "\n".join(rows) + "\n];")
html = swap(html, TAG + "PHOTOS", f"const {PRE}CELEB_PHOTOS = {{\n" + "\n".join(photos) + "\n};")
open(page, "w", encoding="utf-8").write(html)
print(f"wrote {len(rows)} celebrities into {page}")
