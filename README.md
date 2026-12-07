# Team Connect Games

Six quick-fire icebreaker games for the start of a team meeting: Zoom Out, Emoji Decoder,
Higher or Lower, Odd One Out, Draw It Back and Famous Features (guess the celebrity from
just their eyes, smile or forehead). One person hosts and shares their screen;
everyone else calls out answers or types them in the meeting chat.

The whole app is a single self-contained file, `public/index.html`. It has no build step,
no dependencies and makes no network requests, so it works both:

- **hosted** on Cloudflare Pages (or any static host), and
- **offline**: download `public/index.html` and open it straight from disk.

## Deploying to Cloudflare Pages

### Option A: connect this Git repo (redeploys automatically on every push)

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pick this repository and the branch you want to publish.
3. Build settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `public`
4. **Save and Deploy**. The site appears at `https://<project-name>.pages.dev`.

`wrangler.toml` already sets the output directory to `public`, so Cloudflare picks that up too.

### Option B: direct upload (no Git)

- **Dashboard:** Workers & Pages → Create → Pages → **Upload assets**, then drag in the
  `public` folder.
- **Command line:** `npx wrangler pages deploy public --project-name team-connect-games`

## Notes

- `public/_headers` adds security headers. The Content-Security-Policy blocks all outside
  requests. If you turn on Cloudflare **Web Analytics** for the site, its injected script
  will be blocked by this policy. Either leave analytics off, or add
  `https://static.cloudflareinsights.com` to `script-src` and
  `https://cloudflareinsights.com` to a `connect-src` directive in both `_headers` and the
  `<meta http-equiv="Content-Security-Policy">` tag in `index.html`.
- The site is public to anyone with the link. To limit it to your organisation, put the
  Pages project behind **Cloudflare Access** (Zero Trust → Access → Applications).
- The no-repeat history and settings live in each browser's local storage, separately for
  the hosted site and for the offline file.
- **Host answers** (press **A**) opens a pop-up. Allow pop-ups for the site the first time.
  Share only the game window in Zoom/Teams so the answers stay private.

## Photos and credits

Zoom Out and Famous Features use freely licensed photos from Wikimedia Commons, embedded in the
page so it still works offline (they make up most of the file's ~8 MB). Each photo's author and
licence show on the reveal and in **Settings → Photo credits**. To add or change photos, see
`tools/zoom/README.md` and `tools/celebs/README.md`. Zoom Out can switch back to the emoji set
(or a mix) in Settings.

## 🎄 Christmas mode

Press **C** on the home screen (or the 🎄 button, or Settings) to switch every game to Christmas
content: Christmas movie, song and tradition emoji puzzles, Christmas odd-one-outs, two Higher or
Lower decks (Christmas song and film years), Christmas drawings, Christmas Zoom Out photos, and
Christmas film and song stars in Famous Features. The theme turns red, green and gold, snow falls
on the menu screens (never during play), and reveals jingle. Settings lets you choose Christmas
items only or Christmas mixed with the regular items, and turn the snow off. The Christmas text
content lives in the `XMAS_…` arrays in `index.html`; the Christmas photos are built with
`SET=xmas` (see the tools READMEs).

## Famous Features flow and scoring

Each face plays itself on a fixed timeline, one stage per feature (20 seconds each by default,
so at most 60 seconds a face; change it in Settings):

| Stage | Shows | Points |
|---|---|---|
| 1 | 🧠 Forehead, then hint 1 (birth decade) and hint 2 (nationality) | 10 → 9 → 8 |
| 2 | 😁 Smile (−2), then hint 3 (known for) | 6 → 5 |
| 3 | 👀 Eyes (−3), then hint 4 (strongest clue) | 2 → 1 |

Press **Y** the moment someone gets it; **Space** skips straight to the next clue if the room is
stuck. A correct answer always scores at least 1, and any correct answer keeps the streak going.
The **10 faces** and **15 faces** challenges run a stopwatch instead of a countdown, and the
wrap-up shows the score (e.g. 7 / 10), average guess time, fastest guess and total time. The
timings and point costs are in the `FF_…` and `FEATURES` settings near the game's code.

## Editing content

All game content lives in clearly labelled arrays near the top of the `<script>` in
`public/index.html` (`EMOJI_PUZZLES`, `ZOOM_ITEMS`, `HIGHER_LOWER_DECKS`, `ODD_ONE_OUT`,
`DRAWINGS`, `CELEBRITIES`, `ZOOM_PHOTOS`). Each has a short format note above it. Push the change and Cloudflare
redeploys (Option A), or re-upload the folder (Option B).
