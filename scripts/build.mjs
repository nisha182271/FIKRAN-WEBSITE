import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "dist");
const config = JSON.parse(await readFile(resolve(root, "site-config.json"), "utf8"));
const productionUrl = new URL(config.productionUrl);

if (productionUrl.protocol !== "https:" || productionUrl.pathname !== "/" || productionUrl.search || productionUrl.hash) {
  throw new Error("site-config.json productionUrl must be an HTTPS origin without a path, query, or fragment.");
}

if (/localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(productionUrl.hostname)) {
  throw new Error("site-config.json productionUrl cannot point to localhost.");
}

const origin = productionUrl.origin;
const sourceHtml = await readFile(resolve(root, "index.html"), "utf8");
const sourceScript = await readFile(resolve(root, "script.js"), "utf8");

if (/noindex|nofollow/i.test(sourceHtml)) {
  throw new Error("Remove accidental noindex/nofollow directives before building the public website.");
}

if ((sourceHtml.match(/<h1(?:\s|>)/gi) || []).length !== 1) {
  throw new Error("The homepage must contain exactly one H1.");
}

function assertNetlifyEnquiryForm(html, source) {
  const enquiryForm = html.match(
    /<form\b(?=[^>]*\bname="fikran-enquiry")(?=[^>]*\bdata-netlify="true")(?=[^>]*\bmethod="post")(?=[^>]*\baction="\/")[^>]*>[\s\S]*?<\/form>/i
  );
  if (!enquiryForm || !/\bname="form-name"\s+value="fikran-enquiry"/i.test(enquiryForm[0])) {
    throw new Error(`${source} must contain the POST Netlify Forms "fikran-enquiry" form and hidden form-name field.`);
  }

  for (const field of [
    "name",
    "email",
    "company",
    "phone",
    "address",
    "service",
    "preferred-contact",
    "message",
  ]) {
    if (!new RegExp(`\\bname="${field}"`).test(enquiryForm[0])) {
      throw new Error(`${source} is missing the "${field}" enquiry field.`);
    }
  }
}

assertNetlifyEnquiryForm(sourceHtml, "index.html");

function assertNetlifySubmissionHandler(script, source) {
  for (const [requirement, pattern] of [
    ["a POST to the form action", /fetch\(requestUrl\.href,\s*\{\s*method:\s*"POST"/],
    ["a URL-encoded FormData payload", /new URLSearchParams\(formData\)\.toString\(\)/],
    ["HTTP response status handling", /!response\.ok/],
    ["redirect target handling", /response\.redirected/],
    ["response body diagnostics", /await response\.text\(\)/],
    ["HTML not-found response detection", /responseLooksLikeNotFound/],
    ["an unprocessed-form detection guard", /netlifyMarkerStillPresent/],
  ]) {
    if (!pattern.test(script)) {
      throw new Error(`${source} is missing ${requirement} for Netlify enquiry submissions.`);
    }
  }
}

assertNetlifySubmissionHandler(sourceScript, "script.js");

const elementIds = new Set(
  [...sourceHtml.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])
);
for (const [, target] of sourceHtml.matchAll(/\bhref="#([^"]+)"/g)) {
  if (!elementIds.has(target)) {
    throw new Error(`Homepage contains a broken in-page link: #${target}`);
  }
}
for (const image of sourceHtml.matchAll(/<img\b[^>]*>/gi)) {
  if (!/\balt\s*=/.test(image[0])) {
    throw new Error("Every homepage image must have an alt attribute.");
  }
}

for (const required of [
  'rel="canonical"',
  'name="description"',
  'property="og:title"',
  'name="twitter:card"',
  'type="application/ld+json"',
  'alt=""',
]) {
  if (!sourceHtml.includes(required)) {
    throw new Error(`Homepage is missing required SEO or accessibility markup: ${required}`);
  }
}

const structuredDataMatch = sourceHtml.match(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i
);
if (!structuredDataMatch) {
  throw new Error("Homepage is missing its JSON-LD structured data.");
}
const structuredData = JSON.parse(
  structuredDataMatch[1].replaceAll("__PRODUCTION_URL__", origin)
);
const structuredTypes = structuredData["@graph"].map((item) => item["@type"]);
if (!structuredTypes.includes("Organization") || !structuredTypes.includes("WebSite")) {
  throw new Error("JSON-LD must include Organization and WebSite structured data.");
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${origin}/</loc>\n  </url>\n</urlset>\n`;
const html = sourceHtml.replaceAll("__PRODUCTION_URL__", origin);
const robots = (await readFile(resolve(root, "robots.txt"), "utf8")).replaceAll(
  "__PRODUCTION_URL__",
  origin
);

if (/__PRODUCTION_URL__/.test(html + robots + sitemap)) {
  throw new Error("A production URL placeholder was not replaced.");
}

await mkdir(output, { recursive: true });
for (const file of ["index.html", "styles.css", "script.js", "favicon.svg"]) {
  await cp(resolve(root, file), resolve(output, file));
}
await cp(resolve(root, "assets"), resolve(output, "assets"), { recursive: true });
await cp(resolve(root, "public", "images"), resolve(output, "images"), { recursive: true });
await writeFile(resolve(output, "index.html"), html);
assertNetlifyEnquiryForm(
  await readFile(resolve(output, "index.html"), "utf8"),
  "dist/index.html"
);
assertNetlifySubmissionHandler(
  await readFile(resolve(output, "script.js"), "utf8"),
  "dist/script.js"
);
await writeFile(resolve(output, "robots.txt"), robots);
await writeFile(resolve(output, "sitemap.xml"), sitemap);
await writeFile(resolve(root, "sitemap.xml"), sitemap);

if (productionUrl.hostname.endsWith(".example")) {
  console.warn("Build uses the reserved placeholder domain. Set site-config.json before deployment.");
}

console.log(`Production site built in dist/ for ${origin}`);
