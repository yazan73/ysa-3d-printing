// Visual review screenshots: every page at 375 / 430 / 768 / 1440 in AR and EN.
// Needs a running preview (npm run preview). Usage:
//   node scripts/screenshots.mjs                 all pages, all sizes
//   node scripts/screenshots.mjs home 375 ar     filter by page / width / language
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL || "http://localhost:4173";
const SIZES = [[375, 812], [430, 932], [768, 1024], [1440, 900]];
const PAGES = { home: "/", printers: "/printers", filaments: "/filaments", custom: "/custom", order: "/order", product: "/product/YSA-PR-003", filament: "/product/YSA-FL-001", ds: "/design-system", notfound: "/404" };
const args = process.argv.slice(2);
const want = (list, v) => !list.length || list.includes(String(v));
const pageArgs = args.filter((a) => a in PAGES);
const sizeArgs = args.filter((a) => /^\d+$/.test(a));
const langArgs = args.filter((a) => a === "ar" || a === "en");
const viewportOnly = args.includes("--fold");

const out = path.resolve("shots");
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
for (const [w, h] of SIZES) {
  if (!want(sizeArgs, w)) continue;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 800 ? 2 : 1, isMobile: w < 800, hasTouch: w < 800 });
  const page = await ctx.newPage();
  for (const [name, p] of Object.entries(PAGES)) {
    if (!want(pageArgs, name)) continue;
    for (const lang of ["ar", "en"]) {
      if (!want(langArgs, lang)) continue;
      const url = `${base}${lang === "en" ? "/en" : ""}${p === "/" && lang === "en" ? "" : p}?nopl`;
      await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForTimeout(1200);
      if (!viewportOnly) {
        // scroll through once so every reveal has played, then go back up
        const total = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < total; y += h * 0.8) {
          await page.evaluate((yy) => window.scrollTo(0, yy), y);
          await page.waitForTimeout(140);
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(500);
      }
      await page.screenshot({ path: path.join(out, `${name}-${w}-${lang}.png`), fullPage: !viewportOnly });
      console.log("shot", name, w, lang);
    }
  }
  await ctx.close();
}
await browser.close();
