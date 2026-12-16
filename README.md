# Tristan Lagura — Portfolio

Personal portfolio of Tristan Lagura, Digital Marketing & E-Commerce Virtual Assistant.

Live site: https://tristanlagura2005-oss.github.io/tristan-lagura-portfolio/

It is a static site: plain HTML, CSS, and a small vanilla JavaScript file. There is no build step, no framework, no tracking, and no external requests. The Unbounded and Figtree fonts (SIL Open Font License) are self-hosted.

## Structure

```text
index.html            Single-page portfolio
404.html              Not-found page (works at any depth under the subpath)
robots.txt, sitemap.xml
.nojekyll             Serve files as-is on GitHub Pages
assets/
  css/styles.css
  js/main.js          Mobile menu and case-study dialogs
  fonts/              Unbounded and Figtree variable fonts + license
  img/                Profile, project, teaching, and social images (JPG + WebP)
  docs/               CV PDF
```

All paths are relative, so the site works from the `/tristan-lagura-portfolio/` subpath, a custom domain, or a local folder.

## Run locally

From the folder that contains this repository's folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/tristan-lagura-portfolio/` (the repository folder must be named `tristan-lagura-portfolio` to match the live subpath). Opening `index.html` directly also works.

## Deploy

GitHub Pages, deploying from a branch:

1. Repository **Settings → Pages**.
2. **Source:** Deploy from a branch. **Branch:** `main`, folder `/ (root)`.
3. Save. Pushing to `main` republishes the site.

## Editing content

- **Text and case studies:** `index.html`. Each case study is a `<dialog class="case">` inside the Work section. Without JavaScript the same content shows inline, so nothing is duplicated.
- **Missing content:** search `index.html` for `data-placeholder`. Each one marks a spot waiting for a real quote, link, or file. Replace the placeholder block, or delete it, before sharing widely.
- **CV:** replace `assets/docs/tristan-lagura-cv.pdf`, keeping the file name.
- **Images:** export sanitized copies only (no account details, customer data, or private URLs), as JPG and WebP, and keep `width`/`height` attributes accurate.
- **URL change:** update the canonical, Open Graph, Twitter, and JSON-LD URLs in `index.html`, plus `robots.txt` and `sitemap.xml`.
