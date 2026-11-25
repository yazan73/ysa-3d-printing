// Viewport-by-viewport screenshots of one page, for art-direction review.
//   node scripts/tour.mjs <path> <width> <lang> [maxShots]
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const [raw = "home", w = "375", lang = "ar", max = "40"] = process.argv.slice(2);
const p = raw === "home" ? "/" : "/" + raw.replace(/^[/]+/, "");
const width = Number(w);
const height = width < 500 ? 812 : width < 900 ? 1024 : 900;
const base = process.env.BASE_URL || "http://localhost:4173";
const out = path.resolve("shots/tour");
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: width < 800, hasTouch: width < 800 });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("[pageerror]", String(e).slice(0, 300)));
page.on("console", (m) => m.type() === "error" && console.log("[console.error]", m.text().slice(0, 300)));
const url = `${base}${lang === "en" ? "/en" : ""}${p === "/" && lang === "en" ? "" : p}${p.includes("?") ? "&" : "?"}nopl`;
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(2600);
const name = (p === "/" ? "home" : p.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")) + `-${width}-${lang}`;
let i = 0;
let last = -1;
while (i < Number(max)) {
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(out, `${name}-${String(i).padStart(2, "0")}.png`) });
  const y = await page.evaluate((h) => { window.scrollBy(0, Math.round(h * 0.86)); return window.scrollY; }, height);
  if (y === last) break;
  last = y;
  i++;
}
console.log(`tour ${name}: ${i + 1} shots, overflowX=${await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)}`);
await browser.close();
