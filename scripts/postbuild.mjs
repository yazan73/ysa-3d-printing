// Runs after the build: 404 page for the host, sitemap.xml and robots.txt.
import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const DIST = path.resolve("dist");
const SITE = (process.env.VITE_SITE_URL || process.env.URL || "http://localhost:4173").replace(/\/$/, "");

// 1. /404/index.html -> /404.html (hosts serve this for unknown addresses).
const nf = path.join(DIST, "404", "index.html");
if (existsSync(nf)) {
  const html = (await readFile(nf, "utf8")).replace("<html ", '<html data-fallback="404" ');
  await writeFile(path.join(DIST, "404.html"), html);
}

// 2. Collect every pre-rendered page.
async function pages(dir, base = "") {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (["assets", "images", "fonts", "brand", "orders"].includes(entry.name)) continue;
    const rel = `${base}/${entry.name}`;
    if (existsSync(path.join(dir, entry.name, "index.html"))) out.push(rel);
    out.push(...(await pages(path.join(dir, entry.name), rel)));
  }
  return out;
}
const all = ["/", ...(await pages(DIST))].filter((p) => !/\/404$/.test(p) && !/design-system/.test(p));
const strip = (p) => (p === "/en" ? "/" : p.startsWith("/en/") ? p.slice(3) : p);
const loc = (lang, p) => `${SITE}${lang === "en" ? (p === "/" ? "/en" : `/en${p}`) : p}`;
const unique = [...new Set(all.map(strip))].sort();
const today = new Date().toISOString().slice(0, 10);
const urls = unique.flatMap((p) =>
  ["ar", "en"].map(
    (lang) => `  <url>
    <loc>${loc(lang, p)}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="ar" href="${loc("ar", p)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${loc("en", p)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc("ar", p)}"/>
    <priority>${p === "/" ? "1.0" : p.startsWith("/product/") ? "0.6" : "0.8"}</priority>
  </url>`,
  ),
);
await writeFile(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);
await writeFile(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /design-system\nDisallow: /en/design-system\n\nSitemap: ${SITE}/sitemap.xml\n`);

const size = async (f) => ((await stat(f)).size / 1024).toFixed(0);
console.log(`postbuild: ${unique.length * 2} pages in sitemap, 404.html ${existsSync(path.join(DIST, "404.html")) ? (await size(path.join(DIST, "404.html"))) + " KB" : "MISSING"}, site url ${SITE}`);
