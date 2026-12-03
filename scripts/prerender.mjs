// Pre-renders every route from src/app/routes.tsx into its own static HTML file,
// then writes sitemap.xml from the same route list.
// Runs after `vite build` (client) and `vite build --ssr src/entry-server.tsx --outDir dist-ssr`.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE = "https://www.usdcrecertification.com";
const root = process.cwd();
const distDir = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const { render, routes } = await import(
  pathToFileURL(path.join(ssrDir, "entry-server.js")).href
);
const template = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
const routesByPath = new Map(routes.map((route) => [route.path, route]));
if (routesByPath.size !== routes.length) throw new Error("Duplicate page paths in the sitemap");

const escapeAttr = (value) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Replaces the content of a <meta name="..."> or <meta property="..."> tag.
function setMeta(html, key, value) {
  const pattern = new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`);
  return html.replace(pattern, (_, start, end) => `${start}${escapeAttr(value)}${end}`);
}

function pageStructuredData(route, url, language) {
  const entities = [];
  const business = { "@id": `${SITE}/#usdc-consulting` };

  if (route.breadcrumbs) {
    entities.push({
      "@type": "BreadcrumbList",
      itemListElement: route.breadcrumbs.map(({ label, href }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: label,
        item: `${SITE}${href}`,
      })),
    });
  }
  if (route.structuredData?.type === "article") {
    entities.push({
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      mainEntityOfPage: url,
      headline: route.structuredData.headline,
      description: route.description,
      inLanguage: language,
      author: business,
      publisher: business,
    });
  }
  if (route.structuredData?.type === "service") {
    entities.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: route.structuredData.name,
      description: route.description,
      url,
      provider: business,
      areaServed: { "@type": "AdministrativeArea", name: route.structuredData.area },
    });
  }

  return entities.length
    ? JSON.stringify({ "@context": "https://schema.org", "@graph": entities }).replace(/</g, "\\u003c")
    : null;
}

function buildPage(route) {
  const url = `${SITE}${route.path}`;
  const body = render(route.path);

  let html = template.replace(
    /<div id="root">[\s\S]*?<\/div>(?=\s*(?:<script|<\/body>))/,
    () => `<div id="root">${body}</div>`
  );
  if (!html.includes(body) && body.length > 0) {
    throw new Error(`Failed to inject rendered body for ${route.path}: #root not found in template`);
  }
  const language = route.language ?? "en";
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${language}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeAttr(route.title)}</title>`);
  html = html.replace(
    /(<link rel="canonical" href=")[^"]*(")/,
    (_, start, end) => `${start}${url}${end}`
  );
  html = setMeta(html, "description", route.description);
  html = setMeta(html, "og:title", route.title);
  html = setMeta(html, "og:description", route.description);
  html = setMeta(html, "og:url", url);
  html = setMeta(html, "og:type", route.structuredData?.type === "article" ? "article" : "website");
  html = setMeta(html, "og:locale", language === "es" ? "es_US" : "en_US");
  html = setMeta(html, "twitter:title", route.title);
  html = setMeta(html, "twitter:description", route.description);
  html = setMeta(html, "twitter:url", url);
  if (route.alternate) {
    const alternate = routesByPath.get(route.alternate.path);
    if (alternate?.alternate?.path !== route.path || alternate.language !== route.alternate.language) {
      throw new Error(`Missing reciprocal language alternate for ${route.path}`);
    }
    const tags = [route, alternate].map(
      ({ path, language }) => `<link rel="alternate" hreflang="${language}" href="${SITE}${path}" />`
    );
    html = html.replace("</head>", () => `  ${tags.join("\n    ")}\n  </head>`);
  }
  const data = pageStructuredData(route, url, language);
  if (data) {
    html = html.replace("</head>", () => `  <script type="application/ld+json">${data}</script>\n  </head>`);
  }
  return html;
}

for (const route of routes) {
  const outFile =
    route.path === "/"
      ? path.join(distDir, "index.html")
      : path.join(distDir, `${route.path.slice(1)}.html`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, buildPage(route), "utf8");
  console.log(`prerendered ${route.path} -> ${path.relative(root, outFile)}`);
}

const urls = routes
  .map(
    (route) => `  <url>
    <loc>${SITE}${route.path}</loc>
  </url>`
  )
  .join("\n");
fs.writeFileSync(
  path.join(distDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
  "utf8"
);
console.log(`sitemap.xml written with ${routes.length} URL(s)`);

fs.rmSync(ssrDir, { recursive: true, force: true });
