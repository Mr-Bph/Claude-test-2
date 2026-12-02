"""Find each celebrity's Wikipedia lead photo, check its Commons licence, download a thumbnail."""
import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import json, os, time, re, html, urllib.parse, urllib.request

UA = "TeamConnectGamesBuild/1.0 (party-game asset build script)"
OUT = "celeb_raw"
os.makedirs(OUT, exist_ok=True)
FREE = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+)", re.I)


def get(url, tries=8):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                time.sleep(4 + i * 4); continue
            raise
    raise RuntimeError("gave up: " + url)


def api(host, params):
    params.update(format="json", formatversion="2")
    return json.loads(get(f"https://{host}/w/api.php?" + urllib.parse.urlencode(params)))


celebs = json.load(open(f"celebs{SFX}.json"))
titles = [c["w"] for c in celebs]
norm, redir, pimg = {}, {}, {}
for i in range(0, len(titles), 40):
    q = api("en.wikipedia.org", {"action": "query", "titles": "|".join(titles[i:i + 40]), "prop": "pageimages", "piprop": "name", "redirects": "1"})
    if "query" not in q: print(q); raise SystemExit(1)
    norm.update({x["from"]: x["to"] for x in q["query"].get("normalized", [])})
    redir.update({x["from"]: x["to"] for x in q["query"].get("redirects", [])})
    pimg.update({p["title"]: p.get("pageimage") for p in q["query"]["pages"]})
    time.sleep(2)
for c in celebs:
    t = norm.get(c["w"], c["w"]); t = redir.get(t, t)
    c["file"] = pimg.get(t)
time.sleep(2)

files = [c["file"] for c in celebs if c["file"]]
meta = {}
for i in range(0, len(files), 40):
    chunk = files[i:i + 40]
    q = api("commons.wikimedia.org", {"action": "query", "titles": "|".join("File:" + f for f in chunk), "prop": "imageinfo",
                                     "iiprop": "url|extmetadata|size", "iiurlwidth": "900"})
    nmap = {x["from"]: x["to"] for x in q["query"].get("normalized", [])}
    for p in q["query"]["pages"]:
        if "imageinfo" in p:
            meta[p["title"]] = p["imageinfo"][0]
    for f in chunk:
        t = nmap.get("File:" + f, "File:" + f)
        if t in meta: meta["File:" + f] = meta[t]
    time.sleep(2)

strip = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()
result = []
for c in celebs:
    ii = meta.get("File:" + (c["file"] or ""))
    if not ii:
        print("NO IMAGE", c["n"]); continue
    em = ii.get("extmetadata", {})
    lic = strip(em.get("LicenseShortName", {}).get("value"))
    if not FREE.match(lic):
        print("SKIP licence", c["n"], lic); continue
    slug = re.sub(r"[^a-z0-9]+", "-", c["n"].lower()).strip("-")
    path = f"{OUT}/{slug}.jpg"
    if not os.path.exists(path):
        open(path, "wb").write(get(ii["thumburl"].split("?")[0].replace("https://thumb.wikimedia.org/", "https://upload.wikimedia.org/")))
        time.sleep(1.5)
    c.update(slug=slug, lic=lic, licurl=em.get("LicenseUrl", {}).get("value", ""),
             artist=strip(em.get("Artist", {}).get("value"))[:120] or "Unknown",
             src=ii["descriptionurl"])
    result.append(c)
    print("ok", c["n"], "|", lic, "|", c["artist"][:50])
json.dump(result, open(f"celeb_meta{SFX}.json", "w"), ensure_ascii=False, indent=1)
print(len(result), "of", len(celebs))
