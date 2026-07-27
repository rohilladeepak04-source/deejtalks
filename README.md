# Deej Talks

Official website for **Deej Talks** — a podcast by Daljeet Singh Bedi.

`index.html` is a single self-contained page: all CSS and JavaScript live inside
the file, so there is no build step and no dependencies to install. Open it in a
browser and it works.

## Sections

| Anchor        | What it is                                              |
| ------------- | ------------------------------------------------------- |
| `#top`        | Hero — headline, host photo, main CTAs                  |
| `#why`        | "The Deej Talks Experience" — six-point value grid      |
| `#about`      | Host bio and channel stats                              |
| `#categories` | The kinds of guests the show features                   |
| `#process`    | Six-step timeline from application to published episode |
| `#episodes`   | Featured player + episode cards, synced from YouTube    |
| `#shorts`     | Shorts row                                              |
| `#invite`     | Guest request form                                      |

## Things you may want to change

All of these are near the bottom of `index.html`, inside the `<script>` block:

- **`FEED_URL`** — the YouTube uploads playlist the episode list reads from.
  It uses the `UULF…` playlist ID, which contains long-form uploads only, so
  Shorts never leak into the episode grid.
- **`FALLBACK_EPISODES`** — shown if the feed cannot be reached. Keep at least
  one real episode here.
- **`INVITE_EMAIL`** — the inbox that receives guest requests. The form opens a
  pre-filled email in the visitor's mail client; swap it for a form service
  (Formspree, Google Forms, etc.) if you want submissions stored automatically.

Contact address, social links, and the copyright year are plain HTML in the
footer.

## Publishing

The page is fully static, so any static host works.

**GitHub Pages** — repository *Settings → Pages → Build and deployment*, set
source to *Deploy from a branch*, pick the branch and the `/ (root)` folder.
The site goes live at `https://<user>.github.io/deejtalks/`. To use a custom
domain such as `deejtalks.com`, add it under *Custom domain* and create a file
named `CNAME` in the repository root containing just the domain name.

**Netlify / Vercel / Cloudflare Pages** — connect the repository, leave the
build command empty, and set the publish directory to the repository root.

## Editing locally

```bash
git clone https://github.com/rohilladeepak04-source/deejtalks.git
cd deejtalks
python3 -m http.server 8000   # then open http://localhost:8000
```

Serving over `http://` rather than opening the file directly matters for the
episode sync — `localStorage` and `fetch` behave inconsistently on `file://`
URLs.
