// Captures the hero 3D vase as a transparent PNG (assets-src/hero/vase.png).
// It is the poster shown before (or instead of) the live 3D scene.
// Needs a running preview:  npm run build && npm run preview   then   node scripts/poster.mjs
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL || "http://localhost:4173";
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1400, height: 1400 }, deviceScaleFactor: 3 });
await page.goto(`${base}/?capture&nopl`, { waitUntil: "networkidle" });
await page.waitForSelector("[data-hero-canvas] canvas", { timeout: 30000 });
await page.waitForTimeout(2500);
const data = await page.evaluate(() => {
  const c = document.querySelector("[data-hero-canvas] canvas");
  return c.toDataURL("image/png");
});
const out = path.resolve("assets-src/hero/vase.png");
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, Buffer.from(data.split(",")[1], "base64"));
console.log("poster saved:", out, (await page.evaluate(() => { const c = document.querySelector("[data-hero-canvas] canvas"); return c.width + "x" + c.height; })));
await browser.close();
