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

Famous Features uses freely licensed photos from Wikimedia Commons, embedded in the page so it
still works offline (they make up most of the file's ~2.8 MB). Each photo's author and licence
show on the reveal and in **Settings → Photo credits**. To add or change celebrities, see
`tools/celebs/README.md`.

## Editing content

All game content lives in clearly labelled arrays near the top of the `<script>` in
`public/index.html` (`EMOJI_PUZZLES`, `ZOOM_ITEMS`, `HIGHER_LOWER_DECKS`, `ODD_ONE_OUT`,
`DRAWINGS`, `CELEBRITIES`). Each has a short format note above it. Push the change and Cloudflare
redeploys (Option A), or re-upload the folder (Option B).
