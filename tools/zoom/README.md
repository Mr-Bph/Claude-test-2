# Zoom Out: photo tools

These scripts build the real photos used by **Zoom Out** in `public/index.html`.
Answers can be edited by hand in the `ZOOM_PHOTOS` block of `index.html`; you only need
these scripts to add, remove or replace photos.

1. **`fetch_zoom.py`** reads `subjects.json`, takes each Wikipedia article's main photo,
   keeps only CC0, public domain, CC BY and CC BY-SA images, and downloads them.
2. **`sheet.py`** saves `review_raw.jpg`, a contact sheet for choosing which photos to keep.
3. **`prep_zoom.py`** square-crops each photo, picks up to three detailed zoom starting points
   (the busiest, most textured areas), saves small WebP files and `review_focus_*.jpg`
   sheets showing exactly what players see at the tightest zoom.
4. **`make_zoom_data.py`** writes the photos into `public/index.html`, replacing only the
   code between the `@@ZOOMPHOTOS@@` and `@@ZOOMIMAGES@@` markers.

```bash
cd tools/zoom
python3 -m venv .venv && .venv/bin/pip install opencv-python-headless pillow numpy
.venv/bin/python fetch_zoom.py     # needs en.wikipedia.org, commons.wikimedia.org, upload.wikimedia.org
.venv/bin/python sheet.py
.venv/bin/python prep_zoom.py      # then check review_focus_*.jpg
.venv/bin/python make_zoom_data.py
```

## Choosing and fixing photos (`overrides.json`)

Keyed by the file name (the answer in lower case with dashes):

```json
{
  "porcupine":    {"drop": true},
  "passionfruit": {"a": "Passionflower"},
  "uluru":        {"dropfocus": [2]},
  "swiss-cheese": {"focus": [[0.3, 0.62], [0.5, 0.78]]},
  "some-photo":   {"cx": 0.4, "cy": 0.5}
}
```

- `drop`: leave the photo out (diagrams, people in shot, unclear subjects). Also drop photos of a
  pile of the same small object (the close-up shows one whole item, so zooming out adds nothing),
  and subjects most Aussie adults wouldn't name (keep it to common knowledge).
- `a`: rename the answer.
- `dropfocus`: remove automatic starting points by position (0, 1, 2), e.g. ones that land on
  plain sky, a person, or a giveaway like a printed brand name.
- `focus`: set the starting points by hand ([x, y] as fractions of the square photo).
- `cx` / `cy`: move the square crop's centre when the subject is off to one side.

Size vs sharpness is set at the top of `prep_zoom.py` (`SIZE`, `Q`). The defaults (768 px,
WebP quality 38) keep the photos to about 4 MB while staying sharp enough at the closest zoom.

## Licences

Each photo's author and licence show on the reveal and in **Settings → Photo credits**, with
the Commons page. Photos are cropped and resized, which the credit notes.

## Christmas set

Run the same steps with `SET=xmas` in front (e.g. `SET=xmas .venv/bin/python fetch_zoom.py`). They use
`subjects_xmas.json` and `overrides_xmas.json` and fill the `XMAS_ZOOM_PHOTOS` / `XMAS_ZOOM_IMAGES` blocks.
