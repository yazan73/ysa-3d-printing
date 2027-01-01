import { test, expect, type Browser } from "@playwright/test";
import { deflateRawSync } from "node:zlib";
import { startOrders, TEST_KEYS } from "./orders-server";

let app: Awaited<ReturnType<typeof startOrders>>;
test.beforeAll(async () => { app = await startOrders(); });
test.afterAll(async () => { await app.stop(); });

async function open(browser: Browser, who: keyof typeof TEST_KEYS, viewport = { width: 375, height: 760 }) {
  const ctx = await browser.newContext({ viewport, locale: "ar-SY" });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${app.url}/orders/#k=${TEST_KEYS[who]}`);
  await expect(page.getByRole("button", { name: "طلب جديد", exact: true })).toBeVisible();
  expect(page.url()).not.toContain("k=");
  return { page, errors };
}

test("an order goes from yousef to yazan and back without mixing with another", async ({ browser }) => {
  const image = "public/brand/ysa-logo.png";
  const yousef = await open(browser, "yousef");
  const y = yousef.page;
  for (const [name, what] of [["أحمد", "ميدالية مفاتيح عليها لوغو المحل، لونين\nبدو ياهن قبل الخميس"], ["سارة", "ستاند موبايل زهري"]]) {
    await y.getByRole("button", { name: "طلب جديد", exact: true }).click();
    await y.getByLabel("اسم الزبون").fill(name);
    await y.getByLabel(/شو بدو/).fill(what);
    if (name === "أحمد") {
      await y.getByLabel("رقم الزبون").fill("0912345678");
      await y.locator("#order input[type=file]").setInputFiles(image);
      await y.screenshot({ path: "shots/orders-new.png" });
    }
    await y.getByRole("button", { name: "ابعت الطلب" }).click();
    await expect(y.getByRole("link", { name: /خبّر يزن/ })).toHaveAttribute("href", new RegExp(encodeURIComponent(name)));
    await y.getByRole("button", { name: "رجوع" }).click();
  }

  const yazan = await open(browser, "yazan");
  const z = yazan.page;
  await expect(z.locator(".card")).toHaveCount(2);
  await z.screenshot({ path: "shots/orders-list.png" });
  await z.getByPlaceholder(/دوّر/).fill("احمد");
  await expect(z.locator(".card")).toHaveCount(1);
  await z.locator(".card").click();
  await z.getByRole("button", { name: "أسعاري للحساب التلقائي" }).click();
  await z.getByLabel("ساعات الطباعة").fill("2:30");
  await z.getByLabel("سعر الساعة").fill("50");
  await z.getByLabel("الغرامات").fill("10");
  await z.getByLabel("سعر الغرام").fill("5");
  await expect(z.locator("#price")).toHaveValue("175");
  await z.locator("#say").fill("هي التصميم، خلّي الزبون يشوف الألوان");
  const big = Buffer.alloc(8_000_000, 7);
  await z.locator("#order input[type=file][multiple]").setInputFiles([{ name: "medal.3mf", mimeType: "", buffer: big }, { name: "design.png", mimeType: "image/png", buffer: await (await import("node:fs/promises")).readFile(image) }]);
  await z.screenshot({ path: "shots/orders-reply.png", fullPage: true });
  await z.getByRole("button", { name: "ابعت التصميم ليوسف" }).click();
  await expect(z.locator("#info")).toContainText("الدور على يوسف");
  expect(decodeURIComponent((await z.getByRole("link", { name: /خبّر يوسف/ }).getAttribute("href"))!)).toContain("الوزن: 10 غرام");

  // The 3D file comes back whole, and stays private.
  const href = await z.locator("a.file").getAttribute("href");
  const got = await z.request.get(app.url + href);
  expect((await got.body()).equals(big)).toBe(true);
  expect((await (await browser.newContext()).request.get(app.url + href)).status()).toBe(401);

  await y.reload();
  const card = y.locator(".card", { hasText: "أحمد" });
  await expect(card.getByRole("img", { name: "في جديد" })).toBeVisible();
  await card.click();
  await expect(y.locator("#feed")).toContainText("175 ليرة جديدة");
  await expect(y.locator("#feed")).toContainText("وقت الطباعة: 2 س 30 د");
  await expect(y.locator("#feed")).toContainText("الوزن: 10 غرام");
  await expect(y.locator("#order")).not.toContainText("سعر الساعة");
  await expect(y.getByRole("link", { name: /احكي مع الزبون/ })).toHaveAttribute("href", /wa\.me\/963912345678/);
  await y.screenshot({ path: "shots/orders-review.png", fullPage: true });
  await y.getByRole("button", { name: "بدو تعديل" }).click();
  await expect(y.locator("#toast")).toContainText("اكتب شو بدو يعدّل");

  // yazan writes at the same time: yousef's draft must survive the update.
  await y.locator("#say").fill("الزبون موافق");
  await z.locator("#say").fill("كمان ملاحظة");
  await z.getByRole("button", { name: "ابعت ملاحظة بس" }).click();
  await expect(z.locator("#feed")).toContainText("كمان ملاحظة");
  await y.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(y.locator("#feed")).toContainText("كمان ملاحظة");
  await expect(y.locator("#say")).toHaveValue("الزبون موافق");
  await y.getByRole("button", { name: "الزبون وافق", exact: true }).click();
  await expect(y.locator("#info")).toContainText("الدور على يزن");

  // A stale screen can't overwrite the new status.
  await z.getByLabel("غيّر حالة الطلب").selectOption("cancelled");
  await expect(z.locator("#toast")).toContainText("تغيّرت");
  await z.getByRole("button", { name: "خلصت الطباعة" }).click();
  await expect(z.locator("#info")).toContainText("جاهز للتسليم");

  await z.getByRole("button", { name: "رجوع" }).click();
  await z.getByPlaceholder(/دوّر/).fill("سارة");
  await z.locator(".card").click();
  await expect(z.locator("#feed")).not.toContainText("175");
  for (const p of [y, z]) expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const pc = await open(browser, "yazan", { width: 1280, height: 760 });
  await pc.page.locator(".card").first().click();
  await expect(pc.page.locator("#info")).toBeVisible();
  await pc.page.screenshot({ path: "shots/orders-pc.png" });
  expect([...yousef.errors, ...yazan.errors, ...pc.errors]).toEqual([]);
});

test("one browser holding both people never mixes them up", async ({ browser }) => {
  const { page: z } = await open(browser, "yazan");
  const y = await z.context().newPage();
  await y.goto(`${app.url}/orders/#k=${TEST_KEYS.yousef}`);
  await expect(y.getByRole("heading", { name: "أهلين يوسف" })).toBeVisible();
  await y.getByRole("button", { name: "طلب جديد", exact: true }).click();
  await y.getByLabel("اسم الزبون").fill("نادر");
  await y.getByLabel(/شو بدو/).fill("ستاند واتساب");
  await y.getByRole("button", { name: "ابعت الطلب" }).click();
  await expect(y.locator("#info")).toContainText("الدور على يزن");

  // yazan's older tab stays yazan, before and after a reload, and has the order in "your turn".
  await z.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  for (const reload of [false, true]) {
    if (reload) await z.reload();
    await expect(z.getByRole("heading", { name: "أهلين يزن" })).toBeVisible();
    await expect(z.locator(".tabs .mine")).toHaveAttribute("aria-pressed", "true");
    await expect(z.locator(".card", { hasText: "نادر" }).getByRole("img", { name: "في جديد" })).toBeVisible();
  }
  await z.locator(".card", { hasText: "نادر" }).click();
  await expect(z.locator("#info")).toContainText("دورك");
  await expect(z.getByRole("button", { name: "ابعت التصميم ليوسف" })).toBeVisible();

  // Opening the other link inside the same tab switches the whole page.
  await z.evaluate((k) => { location.hash = "k=" + k; }, TEST_KEYS.yousef);
  await expect(z.getByRole("heading", { name: "أهلين يوسف" })).toBeVisible();
});

test("hours and grams alone can be added after the cost was sent", async ({ browser }) => {
  const pc = { width: 1280, height: 700 };
  const { page: y } = await open(browser, "yousef", pc);
  await y.evaluate(() => fetch("/api/orders/order", { method: "POST", headers: { "X-Order-Who": "yousef" }, body: JSON.stringify({ id: "late-facts-1", customer: "لاحق", what: "ستاند" }) }));
  const { page: z } = await open(browser, "yazan", pc);
  await z.locator(".card", { hasText: "لاحق" }).click();
  await z.getByLabel("الكلفة بالليرة الجديدة").fill("1,700");
  await z.getByRole("button", { name: "ابعت التصميم ليوسف" }).click();
  await expect(z.locator("#info")).toContainText("الدور على يوسف");
  await y.reload();
  await y.locator(".card", { hasText: "لاحق" }).click();
  await expect(y.locator("#info")).toContainText("1,700");

  await z.getByLabel("ساعات الطباعة").fill("3.5");
  await z.getByLabel("الغرامات").fill("120");
  await z.getByRole("button", { name: "ابعت ملاحظة بس" }).click();
  await expect(z.locator("#feed")).toContainText("الوزن: 120 غرام");
  await y.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(y.locator("#feed")).toContainText("وقت الطباعة: 3 س 30 د");
  await expect(y.locator("#info")).toContainText("1,700");
  await z.screenshot({ path: "shots/orders-late.png" });
});

// A minimal zip with one deflated entry, the way Bambu Studio stores slice_info.config.
function threeMf(config: string) {
  const name = Buffer.from("Metadata/slice_info.config"), raw = Buffer.from(config), data = deflateRawSync(raw);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(name.length, 26);
  const dir = Buffer.alloc(46); dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(8, 10); dir.writeUInt32LE(data.length, 20); dir.writeUInt32LE(raw.length, 24); dir.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(30 + name.length + data.length, 16);
  return Buffer.concat([local, name, data, dir, name, end]);
}

test("hours and grams are read from a sliced 3mf", async ({ browser }) => {
  const { page: z } = await open(browser, "yazan");
  await z.evaluate(() => fetch("/api/orders/order", { method: "POST", headers: { "X-Order-Who": "yazan" }, body: JSON.stringify({ id: "sliced-order-1", customer: "مقطّع", what: "لوغو" }) }));
  await z.reload();
  await z.locator(".card", { hasText: "مقطّع" }).click();
  const attach = z.locator("#order input[type=file][multiple]");
  const plate = (s: number, g: number) => `<plate><metadata key="index" value="1"/><metadata key="prediction" value="${s}"/><metadata key="weight" value="${g}"/><filament id="1" used_g="5"/></plate>`;
  await attach.setInputFiles({ name: "design.3mf", mimeType: "", buffer: threeMf("<config><header/></config>") });
  await expect(z.locator(".calc p").first()).toContainText("مو مقطّع");
  await expect(z.locator("#c-hours")).toHaveValue("");
  await attach.setInputFiles({ name: "logo.gcode.3mf", mimeType: "", buffer: threeMf(`<?xml version="1.0"?><config>${plate(6780, 100.5)}${plate(7860, 53.27)}</config>`) });
  await expect(z.locator("#c-hours")).toHaveValue("4:04");
  await expect(z.locator("#c-grams")).toHaveValue("153.77");
  await z.screenshot({ path: "shots/orders-sliced.png" });
});

test("orders are closed to everyone else, and two orders at once get two numbers", async ({ browser }) => {
  const stranger = await browser.newContext();
  expect((await stranger.request.get(`${app.url}/api/orders/list`)).status()).toBe(401);
  expect((await stranger.request.post(`${app.url}/api/orders/login`, { data: { key: "nope" } })).status()).toBe(401);
  const { page } = await open(browser, "yousef");
  const made = await page.evaluate(() => Promise.all(["race-order-1", "race-order-2", "race-order-2"].map((id) =>
    fetch("/api/orders/order", { method: "POST", body: JSON.stringify({ id, customer: id, what: "x" }) }).then((r) => r.json()))));
  expect(made[0].num).not.toBe(made[1].num);
  expect(made[2].num).toBe(made[1].num);
});
