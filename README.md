# FIKRAN — Official Website

The official FIKRAN website: a responsive, single-page presentation of the company, its philosophy, capabilities, innovation practice and contact route.

## Production build

This site uses native HTML, CSS and JavaScript. Node.js is required for the dependency-free production build.

## Configure the production domain

Before deployment, replace the reserved placeholder URL in `site-config.json` with the verified HTTPS origin where this website will be hosted. Then run the production build:

```powershell
npm run build
```

The build validates the page metadata and crawler directives, then creates `dist/` with the canonical and social URLs, JSON-LD, `sitemap.xml`, `robots.txt` and public images. Deploy the contents of `dist/`; the placeholder domain is intentionally not indexable on the public web.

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

The enquiry form validates required fields in the browser but is not connected to a submission service. Before launch, configure a secure server-side endpoint or trusted form service, then connect it to the form handler. No enquiry is sent until that integration is in place.
