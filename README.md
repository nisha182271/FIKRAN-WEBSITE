# FIKRAN — Official Website

The official FIKRAN website: a responsive, single-page presentation of the company, its philosophy, capabilities, innovation practice and contact route.

## Production build

This site uses native HTML, CSS and JavaScript. Node.js is required for the dependency-free production build.

## GitHub Pages deployment

The production build is configured for `https://nisha182271.github.io/FIKRAN-WEBSITE/`. Relative asset paths preserve the repository subpath, and the generated canonical/social metadata, sitemap and robots sitemap URL use that target.

The workflow in `.github/workflows/deploy.yml` builds `dist/` with `npm run build` and publishes it to GitHub Pages on pushes to `main` or manual workflow dispatch. In repository settings, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The first deployment may require enabling Pages for the repository.

Run the production build locally with:

```powershell
npm run build
```

The build validates page metadata, the Google Apps Script enquiry form, and all local asset references in `dist/`.

## Local preview

To preview the production output locally after building:

```powershell
python -m http.server 4173 --directory dist
```

Then open `http://localhost:4173`. Local preview URLs are not written into the sitemap or canonical metadata.

## Files

- `index.html` — page structure, content and SEO metadata
- `styles.css` — responsive visual system and motion
- `script.js` — mobile navigation, reveal effects and enquiry handling
- `favicon.svg` — browser icon
- `assets/fikran-emblem.png` — supplied FIKRAN emblem used in the header
- `public/images/founder.webp` — supplied founder photograph, copied to `dist/images/founder.webp` during the production build
- `site-config.json` — the single production-origin setting; replace its placeholder before deployment
- `robots.txt` — public crawler access policy and sitemap location template
- `sitemap.xml` — generated homepage sitemap
- `scripts/build.mjs` — validates SEO essentials and generates the deployable static site in `dist/`

The enquiry form posts to the Google Apps Script Web App configured in the form's `action` attribute. The script runs the request in a hidden iframe and accepts only a `FIKRAN_ENQUIRY` success/error message from that iframe on a Google Apps Script origin. Verify the deployed Web App and its message response before relying on live submissions. The existing Netlify deployment configuration is retained separately.
