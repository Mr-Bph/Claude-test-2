# Famous Features: photo tools

These scripts build the celebrity data and embedded photos for the **Famous Features** game
in `public/index.html`. You only need them to add, remove or replace celebrities. Hint text
can be edited by hand in the `CELEBRITIES` block of `index.html`.

## What they do

1. **`fetch_celebs.py`** reads `celebs.json` (names and hints), looks up each person's main
   Wikipedia photo, checks its licence on Wikimedia Commons, and downloads it. Only
   CC0, public domain, CC BY and CC BY-SA photos are kept; anything else is skipped.
2. **`crop_celebs.py`** finds the face with OpenCV's built-in face and eye detectors (face
   *detection*, not recognition), works out the eyes / smile / forehead boxes, crops to
   head and shoulders, and saves `review_*.jpg` sheets with the boxes drawn on.
   `windows.py` saves `win_*.jpg` sheets that show each feature window as players will see it.
3. **`make_celeb_data.py`** writes the celebrities and their photos into `public/index.html`,
   replacing only the code between the `@@CELEBRITIES@@` and `@@PHOTOS@@` markers.

## Running them

```bash
cd tools/celebs
python3 -m venv .venv && .venv/bin/pip install opencv-python-headless pillow numpy
.venv/bin/python fetch_celebs.py      # needs en.wikipedia.org, commons.wikimedia.org, upload.wikimedia.org
.venv/bin/python crop_celebs.py
.venv/bin/python windows.py           # then look at review_*.jpg and win_*.jpg
.venv/bin/python make_celeb_data.py   # updates ../../public/index.html
```

Wikimedia rate-limits busy clients; the fetch script pauses and retries automatically.

## Adding a celebrity

Add a line to `celebs.json`:

```json
{"n":"Name","w":"Wikipedia article title","b":1970,"c":"🇦🇺 Australian","k":"🎬 Actor","m":"A notable role or fact","x":"A stronger, final clue"}
```

Hints are shown in order and should get steadily more specific: born decade + `c`, then `k`
(what they do), then `m` (a notable detail that narrows it down without giving it away),
then `x` (close to a giveaway). To change hint text later, edit `celebs.json` and run
`./build.sh`: `make_celeb_data.py` takes hint text from here, so no re-fetch is needed.

Then run the scripts above and check the review sheets. Remove anyone whose photo is a
side-on view, has a microphone over the mouth, or where the face is tiny.

## Fixing a crop

If a box sits in the wrong place, add an entry to `overrides.json`, keyed by the file name
(the name in lower case with dashes). Both values are fractions of the detected face's height:

```json
{"roger-federer": {"eye": 0.30}, "magda-szubanski": {"mouth": 0.70}}
```

`eye` moves the eye line, and `mouth` moves the centre of the smile box.

## Licences

Every photo keeps its author and licence in the game: they show on the reveal and in
**Settings → Photo credits**, with a link to the Commons page. Photos are cropped and
resized, which the credit notes. Keep that credit if you reuse a photo anywhere else.

## Christmas set

Run the same steps with `SET=xmas` in front. They use `celebs_xmas.json` and `overrides_xmas.json`
and fill the `XMAS_CELEBRITIES` / `XMAS_CELEB_PHOTOS` blocks. Regular celebrities who also suit Christmas
are reused through `XMAS_CELEB_REFS` in `index.html`, with a Christmas hint, instead of a second photo.
