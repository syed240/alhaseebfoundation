# Al Haseeb Foundation – site copy

Same pages and URLs as https://al-haseeb-foundation.vercel.app

## Open it (no install)
Double-click **`index.html`**. It opens the copy in `offline/` (use Chrome or Edge).

## Run with a server (exact URLs: `/en`, `/en/about`, `/ur` …)
Double-click `start.bat`, or:

    node server.js

then open http://localhost:5173 (it redirects to `/en`).

## Deploy
Upload this folder as a static site (e.g. Vercel, Netlify). `vercel.json` already
handles the `/` → `/en` redirect and the image URLs.

## Where things are
| What | Where |
|---|---|
| Pages (server URLs) | `en/…/index.html`, `ur/…/index.html` |
| Pages (double-click) | `offline/en/…/index.html`, `offline/ur/…/index.html` |
| Main stylesheet | `_next/static/assets/chunks/*.css` (renamed from `immutable`: Vercel reserves that name) |
| Design polish, footer styling, hover/ambient animations | `overrides.css` (source: `tools/overrides.css`) |
| Scroll animations (sections, cards, footer fade in) | `enhance.js` (source: `tools/enhance.js`) |
| Scripts, fonts | `_next/static/assets/` |
| Images, video | `images/`, `brand/`, `videos/` |
| "Our Team" page (`/en/team`, `/ur/team`) | built by `tools/team-page.js`; its text is in `CONTENT` at the top of that file |
| Refresh everything from the live site | `node tools/mirror.js` |
| Rebuild only `offline/` | `node tools/portable.js` |
| Earlier hand-built version | `v1-handmade/` (standalone `index.html` + `styles.css`) |

This is the built output of the live site, not its source code.
