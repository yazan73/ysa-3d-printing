// =============================================================================
// GENERATED ARTWORK  (run with: node scripts/art.mjs, then npm run images)
//
// Renders two kinds of pictures with the site's own fonts and saves them as
// PNG files into assets-src/, where the normal image pipeline picks them up:
//
// 1. Islamic calligraphy previews: the names of the Companions (may Allah be
//    pleased with them) as raised lettering on a printed stand.
// 2. Branded placeholders for categories that have no real photo yet
//    (car dashboard pieces, some tea & coffee pieces). Replace these with real
//    YSA photos: same file name, then `npm run images`.
// =============================================================================
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const font = (f) => pathToFileURL(path.resolve("public/fonts", f)).href;
const W = 1000;
const H = 1250;

const base = `
  @font-face { font-family: "Aref Ruqaa"; font-weight: 700; src: url("${font("aref-ruqaa-700.woff2")}") format("woff2"); }
  @font-face { font-family: "Amiri"; font-weight: 700; src: url("${font("amiri-700.woff2")}") format("woff2"); }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: ${W}px; height: ${H}px; background: #070B14; overflow: hidden; }
  .bg { position: absolute; inset: 0; background:
      radial-gradient(60% 46% at 50% 40%, rgba(46,230,214,.26), rgba(22,184,232,.07) 55%, transparent 75%),
      linear-gradient(180deg, #0D1422, #05080F); }
  .grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(94,234,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(94,234,255,.08) 1px, transparent 1px); background-size: 50px 50px;
      -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 55%, #000 20%, transparent 78%); }
  .floor { position: absolute; left: 12%; right: 12%; bottom: 150px; height: 70px; border-radius: 50%; background: radial-gradient(closest-side, rgba(46,230,214,.3), transparent); filter: blur(14px); }
`;

function extrude(depth, color) {
  return Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${color}`).join(", ");
}

function calligraphy(name, honorific) {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${base}
    .wrap { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; padding-bottom: 40px; }
    .name { position: relative; font-family: "Aref Ruqaa"; font-weight: 700; font-size: 188px; line-height: 1.32; white-space: nowrap; padding: 30px 40px 50px; text-align: center; }
    .name .back { color: #0b5f6b; text-shadow: ${extrude(16, "#0a4a58")}, 22px 30px 34px rgba(0,0,0,.65); }
    .name .front { position: absolute; inset: 0; padding: inherit; background: linear-gradient(170deg, #c9fff9 0%, #2EE6D6 34%, #16B8E8 68%, #2563EB 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .name .lines { position: absolute; inset: 0; padding: inherit; background: repeating-linear-gradient(to bottom, rgba(5,8,15,.26) 0 2px, transparent 2px 9px); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .plinth { position: relative; margin-top: -14px; width: 720px; height: 96px; border-radius: 18px; display: grid; place-items: center;
      background: repeating-linear-gradient(to bottom, #16263c 0 5px, #101c2e 5px 9px); box-shadow: 0 0 0 1px rgba(94,234,255,.28), 0 30px 60px -20px rgba(0,0,0,.9), inset 0 2px 0 rgba(255,255,255,.08); }
    .plinth span { font-family: "Amiri"; font-weight: 700; font-size: 44px; color: #A9B6C8; line-height: 1; padding-bottom: 10px; }
    .dot { position: absolute; top: 150px; left: 50%; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: #FF7A1A; box-shadow: 0 0 22px 6px rgba(255,122,26,.6); }
  </style></head><body><div class="bg"></div><div class="grid"></div><div class="floor"></div>
  <div class="wrap">
    <div class="name"><div class="back">${name}</div><div class="front" aria-hidden="true">${name}</div><div class="lines" aria-hidden="true">${name}</div></div>
    <div class="plinth"><span>${honorific}</span></div>
  </div><div class="dot"></div></body></html>`;
}

const GLYPHS = {
  // phone mount on a dashboard vent
  car: `<path d="M150 470h300M190 470l40-150h140l40 150M250 320V200a22 22 0 0 1 22-22h56a22 22 0 0 1 22 22v120M250 300h100M285 150h30"/>`,
  // cup on a coaster
  tea: `<path d="M190 210h200v130a90 90 0 0 1-90 90h-20a90 90 0 0 1-90-90V210ZM390 240h30a45 45 0 0 1 0 90h-30M150 470h280M250 120c0 26 22 26 22 52M310 120c0 26 22 26 22 52"/>`,
};

function placeholder(kind, variant) {
  const hues = ["#2EE6D6", "#16B8E8", "#5b8ff5", "#2EE6D6"];
  const shift = [0, 40, -30, 20][variant];
  return `<!doctype html><html><head><meta charset="utf-8"><style>${base}
    svg { position: absolute; left: 50%; top: 46%; width: 620px; height: 620px; transform: translate(-50%, -50%) rotate(${[-4, 3, -2, 5][variant]}deg); }
    .dot { position: absolute; left: ${50 + shift / 10}%; top: ${[24, 30, 20, 27][variant]}%; width: 16px; height: 16px; border-radius: 50%; background: #FF7A1A; box-shadow: 0 0 24px 7px rgba(255,122,26,.6); }
    .bar { position: absolute; left: 80px; right: 80px; bottom: 96px; height: 13px; background: repeating-linear-gradient(to bottom, rgba(46,230,214,.3) 0 1px, transparent 1px 6px); -webkit-mask-image: linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent); }
  </style></head><body><div class="bg"></div><div class="grid"></div><div class="floor"></div>
  <svg viewBox="0 0 600 600" fill="none" stroke="${hues[variant]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <defs><mask id="m"><rect width="600" height="600" fill="#000" stroke="none"/><g stroke="#fff" stroke-width="11">${GLYPHS[kind]}</g></mask></defs>
    <g opacity=".22">${GLYPHS[kind]}</g>
    <g mask="url(#m)" stroke="none" fill="${hues[variant]}">${Array.from({ length: 60 }, (_, i) => `<rect x="0" y="${i * 10}" width="600" height="6"/>`).join("")}</g>
  </svg><div class="dot"></div><div class="bar"></div></body></html>`;
}

const jobs = [
  ["custom/islamic/islamic-01.png", calligraphy("أبو بكر<br>الصديق", "رضي الله عنه")],
  ["custom/islamic/islamic-02.png", calligraphy("عمر<br>بن الخطاب", "رضي الله عنه")],
  ["custom/islamic/islamic-03.png", calligraphy("عثمان<br>بن عفان", "رضي الله عنه")],
  ["custom/islamic/islamic-04.png", calligraphy("علي<br>بن أبي طالب", "رضي الله عنه")],
  ...[0, 1, 2, 3].map((v) => [`custom/car/car-0${v + 1}.png`, placeholder("car", v)]),
  ...[0, 1].map((v) => [`custom/tea/tea-ph-0${v + 1}.png`, placeholder("tea", v + 1)]),
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1.6 });
for (const [file, html] of jobs) {
  const out = path.resolve("assets-src", file);
  await mkdir(path.dirname(out), { recursive: true });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: out, type: "png" });
  console.log("art:", file);
}
await browser.close();
