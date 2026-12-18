# Tristan Lagura — Portfolio

Personal portfolio of Tristan Lagura, general virtual assistant and teacher.

Live site: https://tristanlagura2005-oss.github.io/tristan-lagura-portfolio/

It is a static site: plain HTML, CSS, and a small vanilla JavaScript file. There is no build step, no framework, no tracking, and no external requests. The Bricolage Grotesque and Figtree fonts (SIL Open Font License) are self-hosted.

## Structure

```text
index.html            Single-page portfolio
404.html              Not-found page (works at any depth under the subpath)
robots.txt, sitemap.xml
.nojekyll             Serve files as-is on GitHub Pages
assets/
  css/styles.css
  js/main.js          Mobile menu, case-study dialogs, and the product-sorting field
  fonts/              Bricolage Grotesque and Figtree + license
  img/                Hero, profile, project, teaching, and social images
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
- **Still to add:** these are not shown on the site until the real content exists.
  - A quote from the manager at Vcita, and one from a freelance client, each with permission (add a References section).
  - Shopify case study: a manager-approved statement or a live collection link.
  - Automation case study: a sanitized code sample, or a before-and-after of a batch job.
  - Promotional graphics case study: links to where each graphic is used on the live store, if permitted.
  - Teaching case study: a short quote from the cooperating teacher or demonstration panel, with permission.
  - Admin case study: a sanitized page from the 10-page research report.
  - A marketing sample: a social post, caption set, mockup, or short video ad.
- **CV:** replace `assets/docs/tristan-lagura-cv.pdf`, keeping the file name.
- **Images:** export sanitized copies only (no account details, customer data, or private URLs), as JPG and WebP, and keep `width`/`height` attributes accurate.
- **Classroom photos:** blur every recognizable learner before adding a photo to `assets/img/teaching/`. Never commit the originals.
- **URL change:** update the canonical, Open Graph, Twitter, and JSON-LD URLs in `index.html`, plus `robots.txt` and `sitemap.xml`.
