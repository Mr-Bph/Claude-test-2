"""Find each subject's Wikipedia lead photo, keep only freely licensed ones, download it."""
import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import json, os, re, time, html, urllib.parse, urllib.request

UA = "TeamConnectGamesBuild/1.0 (party-game asset build script)"
FREE = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+)", re.I)
os.makedirs("zoom_raw", exist_ok=True)


def get(url, tries=8):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500: time.sleep(4 + i * 4); continue
            raise
    raise RuntimeError("gave up: " + url)


def api(host, params):
    params.update(format="json", formatversion="2")
    return json.loads(get(f"https://{host}/w/api.php?" + urllib.parse.urlencode(params)))


items = json.load(open(f"subjects{SFX}.json"))
titles = [x["w"] for x in items]
norm, redir, pimg = {}, {}, {}
for i in range(0, len(titles), 40):
    q = api("en.wikipedia.org", {"action": "query", "titles": "|".join(titles[i:i + 40]), "prop": "pageimages", "piprop": "name", "redirects": "1"})
    norm.update({x["from"]: x["to"] for x in q["query"].get("normalized", [])})
    redir.update({x["from"]: x["to"] for x in q["query"].get("redirects", [])})
    pimg.update({p["title"]: p.get("pageimage") for p in q["query"]["pages"]})
    time.sleep(2)
for x in items:
    t = norm.get(x["w"], x["w"]); t = redir.get(t, t); x["file"] = pimg.get(t)
files = [x["file"] for x in items if x["file"]]
meta = {}
for i in range(0, len(files), 40):
    chunk = files[i:i + 40]
    q = api("commons.wikimedia.org", {"action": "query", "titles": "|".join("File:" + f for f in chunk), "prop": "imageinfo",
                                     "iiprop": "url|extmetadata|size|mime", "iiurlwidth": "1280"})
    nm = {x["from"]: x["to"] for x in q["query"].get("normalized", [])}
    got = {p["title"]: p["imageinfo"][0] for p in q["query"]["pages"] if "imageinfo" in p}
    for f in chunk:
        t = nm.get("File:" + f, "File:" + f)
        if t in got: meta[f] = got[t]
    time.sleep(2)
strip = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()
out = []
for x in items:
    ii = meta.get(x["file"] or "")
    if not ii: print("NO IMAGE", x["a"]); continue
    if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"): print("SKIP type", x["a"], ii.get("mime")); continue
    em = ii.get("extmetadata", {}); lic = strip(em.get("LicenseShortName", {}).get("value"))
    if not FREE.match(lic): print("SKIP licence", x["a"], lic); continue
    slug = re.sub(r"[^a-z0-9]+", "-", x["a"].lower()).strip("-")
    path = f"zoom_raw/{slug}.img"
    if not os.path.exists(path) or os.path.getsize(path) == 0:
        url = ii.get("thumburl") or ii["url"]
        url = url.split("?")[0].replace("https://thumb.wikimedia.org/", "https://upload.wikimedia.org/")
        open(path, "wb").write(get(url)); time.sleep(1.5)
    x.update(slug=slug, lic=lic, artist=strip(em.get("Artist", {}).get("value"))[:120] or "Unknown", src=ii["descriptionurl"])
    out.append(x)
json.dump(out, open(f"zoom_meta{SFX}.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "of", len(items))
