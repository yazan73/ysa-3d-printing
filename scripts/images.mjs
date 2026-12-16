// =============================================================================
// IMAGE PIPELINE  (run with: npm run images)
//
// 1. Put source pictures in assets-src/ (any of: jpg, png, webp, avif, svg).
//    The folder and file name become the image key, for example
//    assets-src/custom/tea/tea-01.jpg  ->  key "custom/tea/tea-01".
// 2. Run `npm run images`.
// 3. Every picture is written to public/images/ as AVIF + WebP at 480 / 960 /
//    1600 px wide, and a tiny blurred placeholder is stored in
//    src/data/images.generated.json (the data files read it automatically).
//
// It also builds the brand files from public/brand/ysa-logo.png (logo sizes,
// favicons, app icons), the film-grain tile and the social share images.
// =============================================================================
import { mkdir, readdir, readFile, stat, writeFile, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = path.resolve("assets-src");
const OUT = path.resolve("public/images");
const BRAND = path.resolve("public/brand");
const MANIFEST = path.resolve("src/data/images.generated.json");
const WIDTHS = [480, 960, 1600];
const RASTER = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const SKIP_DIRS = new Set(["research", "ysa-raw"]);
const force = process.argv.includes("--force");
// Optional crops, as fractions of the picture: { "custom/tea/tea-02": { "bottom": 0.16 } }
const CROPS = existsSync(path.join(SRC, "crops.json")) ? JSON.parse(await readFile(path.join(SRC, "crops.json"), "utf8")) : {};

async function cropped(file, key) {
  const c = CROPS[key];
  const img = sharp(file).rotate();
  if (!c) return img.toBuffer();
  const { data, info } = await img.toBuffer({ resolveWithObject: true });
  const left = Math.round((c.left ?? 0) * info.width);
  const top = Math.round((c.top ?? 0) * info.height);
  const width = info.width - left - Math.round((c.right ?? 0) * info.width);
  const height = info.height - top - Math.round((c.bottom ?? 0) * info.height);
  return sharp(data).extract({ left, top, width, height }).toBuffer();
}

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...(await walk(full)));
    } else out.push(full);
  }
  return out;
}

const newer = async (a, b) => !existsSync(b) || (await stat(a)).mtimeMs > (await stat(b)).mtimeMs;

/** Product shots: trim the empty border, centre on a white square with margin. */
async function productCanvas(file, key) {
  const flat = await sharp(await cropped(file, key)).flatten({ background: "#ffffff" }).toBuffer();
  let trimmed;
  try {
    trimmed = await sharp(flat).trim({ background: "#ffffff", threshold: 18 }).toBuffer();
  } catch {
    trimmed = flat;
  }
  const meta = await sharp(trimmed).metadata();
  const side = Math.round(Math.max(meta.width, meta.height) * 1.16);
  return sharp({ create: { width: side, height: side, channels: 3, background: "#ffffff" } })
    .composite([{ input: trimmed, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function processRaster(file, key, manifest) {
  const isProduct = key.startsWith("printers/");
  const input = isProduct ? await productCanvas(file, key) : await cropped(file, key);
  const meta = await sharp(input).metadata();
  let widths = WIDTHS.filter((w) => w <= meta.width * 1.02);
  if (!widths.length) widths = [Math.min(meta.width, 480)];
  const base = path.join(OUT, key);
  await mkdir(path.dirname(base), { recursive: true });

  for (const w of widths) {
    const avif = `${base}-${w}.avif`;
    const webp = `${base}-${w}.webp`;
    if (force || (await newer(file, avif))) await sharp(input).resize({ width: w, withoutEnlargement: true }).avif({ quality: isProduct ? 60 : 52, effort: 5 }).toFile(avif);
    if (force || (await newer(file, webp))) await sharp(input).resize({ width: w, withoutEnlargement: true }).webp({ quality: isProduct ? 82 : 76, effort: 5 }).toFile(webp);
  }
  const top = widths[widths.length - 1];
  const lq = await sharp(input).resize({ width: 14 }).blur(1).webp({ quality: 28 }).toBuffer();
  manifest[key] = { w: top, h: Math.round((meta.height / meta.width) * top), widths, lqip: `data:image/webp;base64,${lq.toString("base64")}` };
}

async function processSvg(file, key, manifest) {
  const out = path.join(OUT, `${key}.svg`);
  await mkdir(path.dirname(out), { recursive: true });
  await copyFile(file, out);
  const text = await readFile(file, "utf8");
  const vb = /viewBox="\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)"/.exec(text);
  manifest[key] = { w: vb ? Number(vb[1]) : 800, h: vb ? Number(vb[2]) : 800, widths: [], lqip: "", svg: true };
}

// ---------------------------------------------------------------------------
// Brand files
// ---------------------------------------------------------------------------
const PLACEHOLDER_LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#48C2B4"/><stop offset=".45" stop-color="#3A9FAF"/><stop offset="1" stop-color="#3F7AAE"/>
    </linearGradient>
    <clipPath id="hex"><path d="M256 62 424 159v194L256 450 88 353V159Z"/></clipPath>
  </defs>
  <rect width="512" height="512" rx="116" fill="#171A20"/>
  <g clip-path="url(#hex)" fill="url(#g)">
    ${Array.from({ length: 19 }, (_, i) => `<rect x="80" y="${62 + i * 21}" width="352" height="13" rx="2"/>`).join("")}
  </g>
  <path d="M256 256 424 159M256 256 88 159M256 256v194" stroke="#171A20" stroke-width="15" stroke-linecap="round" fill="none"/>
  <circle cx="256" cy="256" r="34" fill="#F2783A" opacity=".25"/>
  <circle cx="256" cy="256" r="19" fill="#F2783A"/>
</svg>`;

function ico(png) {
  // Minimal .ico container holding one PNG (supported by every current browser).
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(32, 0);
  entry.writeUInt8(32, 1);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

async function brand() {
  await mkdir(BRAND, { recursive: true });
  const logo = path.join(BRAND, "ysa-logo.png"); // 512px transparent YSA mark
  let placeholder = false;
  if (!existsSync(logo)) {
    placeholder = true;
    await writeFile(path.join(BRAND, "ysa-logo.placeholder.svg"), PLACEHOLDER_LOGO);
    await sharp(Buffer.from(PLACEHOLDER_LOGO), { density: 300 }).resize(1024, 1024).png().toFile(logo);
    console.log("! public/brand/ysa-logo.png was missing: a PLACEHOLDER logo was created. Replace it with the real one and run `npm run images` again.");
  }
  const src = sharp(logo);
  await src.clone().resize(96, 96, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90 }).toFile(path.join(BRAND, "logo-96.webp"));
  await src.clone().resize(320, 320, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90 }).toFile(path.join(BRAND, "logo-320.webp"));
  const onDark = (size, pad) =>
    sharp({ create: { width: size, height: size, channels: 4, background: "#1D2027" } })
      .png()
      .toBuffer()
      .then(async (bg) => {
        const inner = await sharp(logo).resize(size - pad * 2, size - pad * 2, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
        return sharp(bg).composite([{ input: inner, gravity: "centre" }]).png().toBuffer();
      });
  await writeFile(path.join(BRAND, "apple-touch-icon.png"), await onDark(180, 14));
  await writeFile(path.join(BRAND, "icon-192.png"), await onDark(192, 16));
  await writeFile(path.join(BRAND, "icon-512.png"), await onDark(512, 44));
  await writeFile(path.join(BRAND, "icon-maskable-512.png"), await onDark(512, 96));
  // Real logo taken from the shop's Instagram profile picture (brand-src/, made
  // transparent by colour-to-alpha against the post background #1D2027).
  const mark = path.resolve("brand-src/ysa-mark.png");
  const lockup = path.resolve("brand-src/ysa-lockup.png");
  if (existsSync(mark)) await sharp(mark).resize({ height: 80 }).webp({ quality: 80, alphaQuality: 75 }).toFile(path.join(BRAND, "logo-mark.webp"));
  if (existsSync(lockup)) await sharp(lockup).resize({ width: 400 }).webp({ quality: 76, alphaQuality: 70 }).toFile(path.join(BRAND, "logo-lockup.webp"));
  await writeFile(path.resolve("public/favicon.ico"), ico(await sharp(logo).resize(32, 32, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()));
  return placeholder;
}

/** 128px film-grain tile: random grey pixels with low alpha. */
async function grain() {
  const size = 128;
  const raw = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = Math.floor(Math.random() * 256);
    raw[i * 4] = v;
    raw[i * 4 + 1] = v;
    raw[i * 4 + 2] = v;
    raw[i * 4 + 3] = 255;
  }
  await mkdir(OUT, { recursive: true });
  await sharp(raw, { raw: { width: size, height: size, channels: 4 } }).png({ compressionLevel: 9, palette: true, colours: 32 }).toFile(path.join(OUT, "grain.png"));
}

// ---------------------------------------------------------------------------
const manifest = {};
await mkdir(OUT, { recursive: true });
const files = existsSync(SRC) ? await walk(SRC) : [];
let done = 0;
for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  const key = path.relative(SRC, file).replace(/\\/g, "/").replace(/\.[^.]+$/, "");
  try {
    if (RASTER.has(ext)) await processRaster(file, key, manifest);
    else if (ext === ".svg") await processSvg(file, key, manifest);
    else continue;
    done++;
  } catch (err) {
    console.error(`FAILED ${key}: ${err.message}`);
    process.exitCode = 1;
  }
}
const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
await writeFile(MANIFEST, JSON.stringify(sorted, null, 1) + "\n");
const placeholderLogo = await brand();
if (!existsSync(path.join(OUT, "grain.png")) || force) await grain();
console.log(`images: ${done} processed -> public/images, manifest: src/data/images.generated.json${placeholderLogo ? " (placeholder logo)" : ""}`);
