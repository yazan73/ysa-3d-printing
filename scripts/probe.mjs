import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => { if (m.type() !== "log") console.log("[" + m.type() + "]", m.text().slice(0, 600)); });
page.on("pageerror", (e) => console.log("[pageerror]", String(e).slice(0, 600)));
await page.goto((process.argv[2] || "http://localhost:4173/?nopl"), { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
console.log(await page.evaluate(() => ({ mains: document.querySelectorAll("main").length, roots: document.querySelectorAll("#root").length, headers: document.querySelectorAll("header").length, rootKids: [...document.getElementById("root").children].map((c) => c.tagName + "." + (c.className || "").toString().slice(0, 12)).join(" | ") })));
await browser.close();
