# Deej Talks

Official website for **Deej Talks** — a conversation podcast hosted by
Daljeet Singh Bedi.

A plain multi-page static site. No build step, no dependencies — open any
page in a browser and it works. Shared styling and behaviour live in
`assets/`, so editing one file updates every page at once.

## Pages

| File               | What it is                                                    |
| ------------------ | -------------------------------------------------------------|
| `index.html`        | Home — hero, "why this show", latest episode, host intro     |
| `about.html`        | The host, how episodes are made, who gets featured           |
| `episodes.html`     | Full episode archive, synced from YouTube                    |
| `be-a-guest.html`   | The application process and guest request form               |
| `assets/css/site.css` | All styling — palette and type live as CSS variables at the top |
| `assets/js/site.js` | Nav menu, scroll reveals, YouTube sync, and the guest form    |

## Things you may want to change

Near the top of `assets/js/site.js`:

- **`FEED`** — the YouTube uploads playlist the episode list reads from.
  It uses the `UULF…` playlist ID, which contains long-form uploads only, so
  Shorts never leak into the episode list.
- **`FALLBACK`** — shown if the feed cannot be reached. Keep at least one
  real episode here.
- **`INBOX`** — the address that receives guest requests. The form opens a
  pre-filled email in the visitor's mail client; swap it for a form service
  (Formspree, Google Forms, etc.) if you want submissions stored automatically.

Near the top of `assets/css/site.css`, the `:root` block holds every color and
typeface as a named variable — change a value once and it applies everywhere,
including the dark-band sections and the automatic dark-mode palette.

Contact address, social links, and the footer copy are plain HTML — search
for `hello@deejtalks.com` across the `.html` files to update it everywhere.

## Publishing

The site is fully static, so any static host works.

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

Serving over `http://` rather than opening files directly matters for the
episode sync — `localStorage` and `fetch` behave inconsistently on `file://`
URLs.
