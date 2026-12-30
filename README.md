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

The build validates page metadata, the Netlify form markup, and all local asset references in `dist/`.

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

The enquiry form remains configured for Netlify Forms, but GitHub Pages does not process Netlify submissions. The form intentionally reports that the service is unavailable unless Netlify is the host and has processed the form. No enquiry submission service has been connected or verified for GitHub Pages.
