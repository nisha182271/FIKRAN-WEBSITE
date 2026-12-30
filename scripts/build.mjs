import { access, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "dist");
const config = JSON.parse(await readFile(resolve(root, "site-config.json"), "utf8"));
const productionUrl = new URL(config.productionUrl);

if (
  productionUrl.protocol !== "https:" ||
  !productionUrl.pathname.endsWith("/") ||
  productionUrl.search ||
  productionUrl.hash
) {
  throw new Error("site-config.json productionUrl must be an HTTPS URL ending in a path slash, without a query or fragment.");
}

if (/localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(productionUrl.hostname)) {
  throw new Error("site-config.json productionUrl cannot point to localhost.");
}

const publicBaseUrl = `${productionUrl.origin}${productionUrl.pathname.replace(/\/+$/, "")}`;
const publicSiteUrl = `${publicBaseUrl}/`;
const sourceHtml = await readFile(resolve(root, "index.html"), "utf8");
const sourceScript = await readFile(resolve(root, "script.js"), "utf8");

if (/noindex|nofollow/i.test(sourceHtml)) {
  throw new Error("Remove accidental noindex/nofollow directives before building the public website.");
}

if ((sourceHtml.match(/<h1(?:\s|>)/gi) || []).length !== 1) {
  throw new Error("The homepage must contain exactly one H1.");
}

function assertAppsScriptEnquiryForm(html, source) {
  const enquiryForm = html.match(
    /<form\b(?=[^>]*\bname="fikran-enquiry")(?=[^>]*\bmethod="post")(?=[^>]*\baction="https:\/\/script\.google\.com\/macros\/s\/[^"]+\/exec")(?=[^>]*\btarget="enquiry-response-frame")[^>]*>[\s\S]*?<\/form>/i
  );
  if (!enquiryForm) {
    throw new Error(`${source} must contain the POST "fikran-enquiry" form targeting its deployed Apps Script endpoint and response iframe.`);
  }
  if (/\bdata-netlify(?:\s*=|\s|>)/i.test(enquiryForm[0]) || /\bname="form-name"/i.test(enquiryForm[0])) {
    throw new Error(`${source} must not retain Netlify-specific form attributes or fields.`);
  }

  for (const field of [
    "fullName",
    "email",
    "company",
    "phone",
    "address",
    "service",
    "preferredContact",
    "projectDetails",
    "website",
  ]) {
    if (!new RegExp(`\\bname="${field}"`).test(enquiryForm[0])) {
      throw new Error(`${source} is missing the "${field}" enquiry field.`);
    }
  }

  if (!/\<iframe\b(?=[^>]*\bname="enquiry-response-frame")/i.test(enquiryForm[0])) {
    throw new Error(`${source} is missing the named iframe target for Apps Script responses.`);
  }
}

assertAppsScriptEnquiryForm(sourceHtml, "index.html");

function assertAppsScriptSubmissionHandler(script, source) {
  for (const [requirement, pattern] of [
    ["the Apps Script response iframe", /iframe\[name='enquiry-response-frame'\]/],
    ["source-window verification for iframe messages", /event\.source !== responseFrame\.contentWindow/],
    [
      "HTTPS allowlisting for Apps Script and googleusercontent.com subdomains",
      /const isAllowedResponseOrigin = \(origin\) =>[\s\S]*responseOrigin\.protocol === "https:"[\s\S]*responseOrigin\.hostname === "script\.google\.com"[\s\S]*responseOrigin\.hostname\.endsWith\("\.googleusercontent\.com"\)[\s\S]*!isAllowedResponseOrigin\(event\.origin\)/,
    ],
    ["backend message source and status validation", /response\.source !== "FIKRAN_ENQUIRY"[\s\S]*response\.status !== "success"[\s\S]*response\.status !== "error"/],
    ["a pending-request timeout", /responseTimeoutMs[\s\S]*window\.setTimeout/],
    ["a native POST into the response iframe", /HTMLFormElement\.prototype\.submit\.call\(contactForm\)/],
  ]) {
    if (!pattern.test(script)) {
      throw new Error(`${source} is missing ${requirement} for Apps Script enquiry submissions.`);
    }
  }
}

assertAppsScriptSubmissionHandler(sourceScript, "script.js");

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
  structuredDataMatch[1].replaceAll("__PRODUCTION_URL__", publicBaseUrl)
);
const structuredTypes = structuredData["@graph"].map((item) => item["@type"]);
if (!structuredTypes.includes("Organization") || !structuredTypes.includes("WebSite")) {
  throw new Error("JSON-LD must include Organization and WebSite structured data.");
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${publicSiteUrl}</loc>\n  </url>\n</urlset>\n`;
const html = sourceHtml.replaceAll("__PRODUCTION_URL__", publicBaseUrl);
const robots = (await readFile(resolve(root, "robots.txt"), "utf8")).replaceAll(
  "__PRODUCTION_URL__",
  publicBaseUrl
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
assertAppsScriptEnquiryForm(
  await readFile(resolve(output, "index.html"), "utf8"),
  "dist/index.html"
);
assertAppsScriptSubmissionHandler(
  await readFile(resolve(output, "script.js"), "utf8"),
  "dist/script.js"
);
for (const [, assetPath] of html.matchAll(/\b(?:src|href)="([^"]+)"/gi)) {
  if (assetPath.startsWith("/")) {
    throw new Error(`Absolute root asset path does not support the GitHub Pages repository subpath: ${assetPath}`);
  }
  if (!assetPath.startsWith("./")) continue;

  const localPath = resolve(output, decodeURIComponent(assetPath.slice(2)));
  if (!localPath.startsWith(`${output}${process.platform === "win32" ? "\\" : "/"}`)) {
    throw new Error(`Asset path escapes the generated site directory: ${assetPath}`);
  }
  try {
    await access(localPath);
  } catch {
    throw new Error(`Generated site is missing a referenced asset: ${assetPath}`);
  }
}
await writeFile(resolve(output, "robots.txt"), robots);
await writeFile(resolve(output, "sitemap.xml"), sitemap);
await writeFile(resolve(root, "sitemap.xml"), sitemap);

if (productionUrl.hostname.endsWith(".example")) {
  console.warn("Build uses the reserved placeholder domain. Set site-config.json before deployment.");
}

console.log(`Production site built in dist/ for ${publicSiteUrl}`);
