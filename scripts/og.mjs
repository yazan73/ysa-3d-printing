// Social share images (1200 x 630, branded): one default plus one per product.
// WhatsApp and Instagram show these in link previews. Run by `npm run images`.
import { mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import sharp from "sharp";

const OUT = path.resolve("public/images/og");
const W = 1200;
const H = 630;

// Read the catalogue straight from the TypeScript data files.
const tmp = path.resolve("node_modules/.cache/ysa-og-data.mjs");
await mkdir(path.dirname(tmp), { recursive: true });
await build({ entryPoints: ["src/data/products.ts"], bundle: true, format: "esm", platform: "node", outfile: tmp, logLevel: "silent", loader: { ".json": "json" } });
const { products } = await import(pathToFileURL(tmp).href + `?t=${Date.now()}`);
await rm(tmp, { force: true });

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const font = "Segoe UI, Inter, Helvetica, Arial, sans-serif";

function frame(inner) {
  const lines = Array.from({ length: 5 }, (_, i) => `<rect x="80" y="${556 + i * 6}" width="1040" height="1" fill="#2EE6D6" opacity=".22"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D1422"/><stop offset="1" stop-color="#05080F"/></linearGradient>
    <radialGradient id="light" cx=".78" cy=".45" r=".5"><stop offset="0" stop-color="#2EE6D6" stop-opacity=".3"/><stop offset=".6" stop-color="#16B8E8" stop-opacity=".06"/><stop offset="1" stop-color="#05080F" stop-opacity="0"/></radialGradient>
    <linearGradient id="brand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2EE6D6"/><stop offset=".45" stop-color="#16B8E8"/><stop offset="1" stop-color="#2563EB"/></linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#5EEAFF" stroke-opacity=".07"/></pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#light)"/>
  <rect x="0" y="0" width="${W}" height="4" fill="url(#brand)"/><circle cx="1196" cy="2" r="7" fill="#FF7A1A"/>
  ${lines}
  ${inner}
  <text x="150" y="112" font-family="${font}" font-size="30" font-weight="700" fill="#F2F6FA">YSA 3D Printing</text>
  <text x="1120" y="112" text-anchor="end" font-family="${font}" font-size="24" fill="#8190A6">Damascus, Syria</text>
</svg>`;
}

async function render(svg, overlays, file) {
  const logo = await sharp(path.resolve("public/brand/ysa-logo.png")).resize(52, 52).png().toBuffer();
  await sharp(Buffer.from(svg))
    .composite([{ input: logo, left: 80, top: 74 }, ...overlays])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(OUT, file));
}

await mkdir(OUT, { recursive: true });

// Default image
{
  const vase = existsSync("assets-src/hero/vase.png") ? await sharp("assets-src/hero/vase.png").resize({ height: 470 }).png().toBuffer() : null;
  const svg = frame(`
    <text x="80" y="300" font-family="${font}" font-size="76" font-weight="800" fill="#F2F6FA">Your ideas,</text>
    <text x="80" y="388" font-family="${font}" font-size="76" font-weight="800" fill="#F2F6FA">made <tspan fill="#FF7A1A">real.</tspan></text>
    <text x="80" y="456" font-family="${font}" font-size="30" fill="#A9B6C8">Custom 3D printing · Printers · Filament</text>`);
  await render(svg, vase ? [{ input: vase, left: 760, top: 96 }] : [], "default.jpg");
}

// One per product
let n = 0;
for (const p of products) {
  const name = p.name.en;
  const size = name.length > 26 ? 52 : name.length > 18 ? 62 : 72;
  const chips = p.specs.slice(0, 2).map((s) => s.value);
  const svg = frame(`
    <text x="80" y="246" font-family="${font}" font-size="26" fill="#2EE6D6" letter-spacing="2">${esc(p.brand.toUpperCase())} · ${esc(p.tech ?? p.material ?? "")}</text>
    <text x="80" y="${246 + size + 14}" font-family="${font}" font-size="${size}" font-weight="800" fill="#F2F6FA">${esc(name.replace(p.brand + " ", ""))}</text>
    <text x="80" y="${246 + size + 70}" font-family="${font}" font-size="28" fill="#A9B6C8">${esc(chips.join("   ·   "))}</text>
    <rect x="80" y="456" width="${p.code.length * 17 + 44}" height="48" rx="12" fill="#05080F" stroke="#2EE6D6" stroke-opacity=".45"/>
    <circle cx="104" cy="480" r="5" fill="#FF7A1A"/>
    <text x="120" y="489" font-family="Consolas, Menlo, monospace" font-size="24" fill="#2EE6D6">${esc(p.code)}</text>
    ${p.category === "printer" ? `<rect x="720" y="150" width="400" height="380" rx="28" fill="#E6EFF3"/>` : (p.colors ?? []).slice(0, 5).map((c, i) => `<circle cx="${800 + i * 64}" cy="${340 + (i % 2) * 22}" r="${96 - i * 9}" fill="${c.hex}" stroke="#101a2c" stroke-width="7"/><circle cx="${800 + i * 64}" cy="${340 + (i % 2) * 22}" r="${22 - i * 2}" fill="#05080F"/>`).reverse().join("")}`);
  const overlays = [];
  if (p.category === "printer") {
    const key = p.images[0]?.src?.replace("/images/", "");
    const file = key && path.resolve("public/images", `${key}-960.webp`);
    if (file && existsSync(file)) {
      // product shots sit on white: multiply them onto the light stage panel
      const shot = await sharp(file).resize(350, 350, { fit: "contain", background: "#ffffff" }).png().toBuffer();
      overlays.push({ input: shot, left: 745, top: 165, blend: "multiply" });
    }
  }
  await render(svg, overlays, `${p.code}.jpg`);
  n++;
}
console.log(`og: default + ${n} product images -> public/images/og`);
