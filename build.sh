#!/usr/bin/env bash
# Build public/index.html (one self-contained page) from src/, then embed the photo data.
#   src/site       page shell, CSS and the game engine/UI
#   src/content    questions, puzzles, decks, Christmas content, Team Streak teammates
#   src/characters teammate configs for the rigged characters
#   src/rig        rig (draws a character) + puppet (animates it with GSAP)
#   src/games      the newer mini games (Spot the Difference, Name Five, Guess the Year)
#   src/scenes     Team Streak worlds (stage.js = shared scene kit + default scene)
#   src/vendor     GSAP and the Fredoka display font (inlined: the site's CSP only allows inline scripts and data: fonts)
# Photo data needs tools/celebs/celeb_out and tools/zoom/zoom_out (see their READMEs).
set -euo pipefail
cd "$(dirname "$0")"
out=public/index.html
{
  # head.html carries a placeholder for the embedded display font (the CSP blocks font requests)
  python3 - <<'PYF'
import base64
css = open("src/site/head.html").read()
font = base64.b64encode(open("src/vendor/fonts/fredoka-latin.woff2", "rb").read()).decode()
print(css.replace("/*@FREDOKA@*/", font), end="")
PYF
  printf '<script>\n'; cat src/vendor/gsap-3.14.2.min.js; printf '\n</script>\n'
  printf '<script>\n"use strict";\n'
  cat src/content/games.js src/content/decks-drawings.js src/content/christmas.js src/content/team-streak.js \
      src/content/spot-the-difference.js src/content/spot-photos.js src/content/top-five.js src/content/guess-year.js \
      src/characters/people.js src/rig/rig.js src/rig/puppet.js \
      src/scenes/stage.js src/scenes/golf.js src/scenes/hyrox.js src/scenes/dogshow.js src/scenes/merch.js src/scenes/gin.js src/scenes/collect.js src/scenes/screens.js \
      src/content/photo-lists.js src/site/app.js src/games/spot.js src/games/top-five.js src/games/guess-year.js
  printf '</script>\n'
  cat src/site/tail.html
} > "$out"
PY=${PYTHON:-python3}
(cd tools/celebs && $PY make_celeb_data.py && SET=xmas $PY make_celeb_data.py)
(cd tools/zoom && $PY make_zoom_data.py && SET=xmas $PY make_zoom_data.py)
echo "Built $out ($(du -h "$out" | cut -f1))"
