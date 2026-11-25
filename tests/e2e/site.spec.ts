import { expect, test, type Locator, type Page } from "@playwright/test";

/* End-to-end tests for the paths that make money. They run against the built,
   pre-rendered site (npm run build) in a phone-sized browser. */

/** The decoded text a WhatsApp link will open with. */
async function waText(link: Locator): Promise<string> {
  const href = await link.getAttribute("href");
  expect(href, "WhatsApp button must be a real link").toBeTruthy();
  expect(href!).toMatch(/^https:\/\/wa\.me\/963993422476\?text=/);
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expect(link).toHaveAttribute("rel", /noreferrer/);
  return new URL(href!).searchParams.get("text") ?? "";
}

/** Opens a page without the preloader and waits until React has taken over. */
async function open(page: Page, path: string) {
  await page.goto(path + (path.includes("?") ? "&" : "?") + "nopl");
  await page.waitForFunction(() => !!document.querySelector("#root")?.hasChildNodes() && "__VITE_REACT_SSG_CONTEXT__" in window);
  await page.waitForTimeout(250);
}

test.describe("language and RTL", () => {
  test("Arabic is the default and the page is right-to-left", async ({ page }) => {
    await open(page, "/");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("h1")).toContainText("واقع");
  });

  test("the toggle switches to English, flips to LTR and is remembered", async ({ page }) => {
    await open(page, "/printers");
    await page.getByTestId("lang-toggle").first().click();
    await expect(page).toHaveURL(/\/en\/printers/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("h1")).toHaveText("Printers");

    // The choice persists: an Arabic address brings an English visitor back to English.
    await page.goto("/filaments?nopl");
    await expect(page).toHaveURL(/\/en\/filaments/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    // And back again.
    await page.getByTestId("lang-toggle").first().click();
    await expect(page).toHaveURL(/\/filaments/);
    await expect(page).not.toHaveURL(/\/en\//);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("the layout mirrors: the logo sits on the right in Arabic and on the left in English", async ({ page }) => {
    await open(page, "/");
    const ar = await page.locator("header a").first().boundingBox();
    await open(page, "/en");
    const en = await page.locator("header a").first().boundingBox();
    const width = page.viewportSize()!.width;
    expect(ar!.x).toBeGreaterThan(width / 2);
    expect(en!.x).toBeLessThan(width / 2);
  });
});

test.describe("WhatsApp links", () => {
  test("product card: code, name, question and the page link", async ({ page }) => {
    await open(page, "/printers");
    const card = page.getByTestId("product-card").first();
    const code = await card.getAttribute("data-code");
    const text = await waText(card.locator('a[data-wa="product"]'));
    expect(text).toContain("مرحباً YSA 👋");
    expect(text).toContain(`🔖 الكود: ${code}`);
    expect(text).toContain("📦 المنتج: ");
    expect(text).toContain("ممكن السعر والتوفر؟");
    expect(text).toContain(`/product/${code}`);
  });

  test("product page: sticky bar link carries the code, English mirrors the template", async ({ page }) => {
    await open(page, "/en/product/YSA-PR-001");
    const text = await waText(page.getByTestId("product-bar").locator('a[data-wa="product"]'));
    expect(text).toContain("Hello YSA 👋");
    expect(text).toContain("🔖 Code: YSA-PR-001");
    expect(text).toContain("📦 Product: Bambu Lab A1 mini");
    expect(text).toContain("/en/product/YSA-PR-001");
  });

  test("filament page: the chosen colour is added to the message", async ({ page }) => {
    await open(page, "/product/YSA-FL-001");
    const swatches = page.getByTestId("product-colors").locator("button");
    await swatches.nth(3).click();
    const label = await swatches.nth(3).getAttribute("aria-label");
    const text = await waText(page.getByTestId("product-bar").locator('a[data-wa="product"]'));
    expect(text).toContain("🔖 الكود: YSA-FL-001");
    expect(text).toContain(`🎨 اللون: ${label}`);
  });

  test("custom item: 'order one like this' carries the item code and title", async ({ page }) => {
    await open(page, "/custom");
    const tile = page.getByTestId("custom-tile").first();
    const code = await tile.getAttribute("data-code");
    await tile.locator("button").first().click();
    const drawer = page.getByTestId("custom-drawer");
    await expect(drawer).toBeVisible();
    const text = await waText(drawer.locator('a[data-wa="custom"]'));
    expect(text).toContain("حابب اطلب قطعة متل هي:");
    expect(text).toContain(`🔖 الكود: ${code}`);
    expect(text).toContain("ممكن تفاصيل السعر والوقت؟");
    await expect(drawer.getByRole("link", { name: "خصّصها" })).toHaveAttribute("href", new RegExp(`/order\\?code=${code}`));
  });

  test("home showcase cards link to WhatsApp with their own code", async ({ page }) => {
    await open(page, "/");
    const cards = page.getByTestId("custom-card");
    await cards.first().scrollIntoViewIfNeeded();
    const n = await cards.count();
    expect(n).toBeGreaterThan(3);
    for (let i = 0; i < n; i++) {
      const code = await cards.nth(i).getAttribute("data-code");
      expect(await waText(cards.nth(i).locator('a[data-wa="custom"]'))).toContain(`🔖 الكود: ${code}`);
    }
  });

  test("general links exist without JavaScript-only handlers (bottom bar, footer)", async ({ page }) => {
    await open(page, "/filaments");
    const bar = await waText(page.getByTestId("bottom-bar").locator("a[data-wa]"));
    expect(bar).toContain("مرحباً YSA 👋");
    expect(bar).toContain("صفحة الفيلامنت");
    expect(await waText(page.locator("#final-wa a[data-wa]"))).toContain("مرحباً YSA 👋");
  });

  test("tapping a WhatsApp button shows the short 'opening' state", async ({ page, context }) => {
    await open(page, "/printers");
    await context.route("https://wa.me/**", (route) => route.fulfill({ status: 200, body: "ok" }));
    const link = page.getByTestId("product-card").first().locator('a[data-wa="product"]');
    const popup = page.waitForEvent("popup");
    await link.click();
    await expect(link).toContainText("عم نفتح واتساب");
    await (await popup).close();
  });

  test("works in an in-app browser with storage blocked (Instagram)", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      userAgent: "Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36 Instagram 312.0.0.0 Android",
    });
    await context.addInitScript(() => {
      const blocked = () => {
        throw new DOMException("blocked", "SecurityError");
      };
      Object.defineProperty(window, "localStorage", { get: blocked });
      Object.defineProperty(window, "sessionStorage", { get: blocked });
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await open(page, "/printers");
    const card = page.getByTestId("product-card").first();
    expect(await waText(card.locator('a[data-wa="product"]'))).toContain("🔖 الكود: YSA-PR-");
    // The inquiry list still works for the visit, from memory.
    await card.getByTestId("add-to-list").click();
    await expect(page.getByTestId("list-count").first()).toHaveText("1");
    expect(errors).toEqual([]);
    await context.close();
  });
});

test.describe("inquiry list", () => {
  test("add items, see the count, send them all in one message, and it survives a reload", async ({ page }) => {
    await open(page, "/printers");
    const cards = page.getByTestId("product-card");
    const first = await cards.nth(0).getAttribute("data-code");
    const second = await cards.nth(1).getAttribute("data-code");
    await cards.nth(0).getByTestId("add-to-list").click();
    await cards.nth(1).getByTestId("add-to-list").click();
    await expect(page.getByTestId("list-count").first()).toHaveText("2");

    await open(page, "/custom");
    const tile = page.getByTestId("custom-tile").first();
    const third = await tile.getAttribute("data-code");
    await tile.getByTestId("add-to-list").click();
    await expect(page.getByTestId("list-count").first()).toHaveText("3");

    await page.reload();
    await expect(page.getByTestId("list-count").first()).toHaveText("3");

    await page.getByTestId("bottom-bar").getByTestId("list-button").click();
    const sheet = page.getByTestId("list-sheet");
    await expect(sheet.getByTestId("list-item")).toHaveCount(3);
    const text = await waText(sheet.locator('a[data-wa="list"]'));
    expect(text).toContain("بدي استفسر عن هالقطع:");
    expect(text).toContain(`1) ${first} — `);
    expect(text).toContain(`2) ${second} — `);
    expect(text).toContain(`3) ${third} — `);

    // Removing an item updates the message.
    await sheet.getByTestId("list-item").first().getByRole("button").click();
    await expect(sheet.getByTestId("list-item")).toHaveCount(2);
    expect(await waText(sheet.locator('a[data-wa="list"]'))).not.toContain(first!);
  });
});

test.describe("order form", () => {
  test("validates each step with friendly messages", async ({ page }) => {
    await open(page, "/order");
    const next = page.getByTestId("order-next-mobile");
    await next.click();
    await expect(page.getByRole("alert").first()).toContainText("اكتبلنا شو بدك تطبع");
    await page.getByTestId("f-description").fill("مزهرية حلزونية");
    await page.getByTestId("f-reference").fill("not a link");
    await next.click();
    await expect(page.getByRole("alert").first()).toContainText("https://");
    await page.getByTestId("f-reference").fill("");
    await next.click();
    await expect(page.getByTestId("order-form")).toHaveAttribute("data-step", "2");
    await next.click();
    await expect(page.getByRole("alert").first()).toContainText("اختار مادة");
  });

  test("end to end: fill four steps, review, and get the right WhatsApp message", async ({ page }) => {
    await open(page, "/order");
    const next = page.getByTestId("order-next-mobile");

    await page.getByTestId("f-description").fill("حامل موبايل لتابلو السيارة عليه اسم أحمد");
    await page.locator('[data-cat="car"]').click();
    await page.getByTestId("f-reference").fill("https://example.com/photo.jpg");
    await next.click();

    await page.locator('[data-material="PETG"]').click();
    await page.getByTestId("f-colors").getByRole("button", { name: "أسود" }).click();
    await next.click();

    await page.getByTestId("f-size").fill("10 × 6 × 4 سم");
    await page.getByTestId("qty-plus").click();
    await expect(page.getByTestId("f-quantity")).toHaveText("2");
    await page.locator('[data-purpose="car"]').click();
    await page.getByTestId("f-deadline").fill("قبل آخر الشهر");
    await next.click();

    await page.getByTestId("f-name").fill("أحمد");
    await page.getByTestId("f-notes").fill("بدي ياه مطفي");
    await next.click();

    await expect(page.getByTestId("order-review")).toBeVisible();
    const text = await waText(page.getByTestId("order-bar").locator('a[data-wa="order"]'));
    const lines = text.split("\n");
    expect(lines[0]).toBe("مرحباً YSA 👋");
    expect(lines).toContain("🔖 YSA-CP-NEW");
    expect(lines).toContain("📝 الوصف: حامل موبايل لتابلو السيارة عليه اسم أحمد");
    expect(lines).toContain("🗂️ الفئة: تابلو السيارة");
    expect(lines).toContain("🔗 رابط مرجعي: https://example.com/photo.jpg");
    expect(lines).toContain("🧱 المادة: PETG");
    expect(lines).toContain("🎨 اللون: أسود");
    expect(lines).toContain("📏 الحجم: 10 × 6 × 4 سم");
    expect(lines).toContain("🔢 الكمية: 2");
    expect(lines).toContain("🎯 الاستخدام: للسيارة");
    expect(lines).toContain("⏰ الموعد المطلوب: قبل آخر الشهر");
    expect(lines).toContain("👤 الاسم: أحمد");
    expect(lines).toContain("💬 ملاحظات: بدي ياه مطفي");
    await expect(page.getByTestId("order-preview")).toHaveText(text);

    // The draft is saved: after a reload the first field is still filled in.
    await page.reload();
    await expect(page.getByTestId("f-description")).toHaveValue("حامل موبايل لتابلو السيارة عليه اسم أحمد");
  });

  test("prefills from ?code= and mentions the item in the message", async ({ page }) => {
    await open(page, "/order?code=YSA-CP-ISL-01");
    await expect(page.getByTestId("based-on")).toContainText("YSA-CP-ISL-01");
    await expect(page.getByTestId("f-description")).toHaveValue(/أبو بكر الصديق/);
    await expect(page.locator('[data-cat="islamic"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("the material helper recommends ASA / PETG for a car dashboard and applies it", async ({ page }) => {
    await open(page, "/order");
    await page.getByTestId("f-description").fill("قطعة للتابلو");
    await page.getByTestId("order-next-mobile").click();
    await page.getByTestId("open-helper").click();
    const helper = page.getByTestId("helper-sheet");
    await helper.locator('[data-option="functional"]').click();
    await helper.locator('[data-option="heat"]').click();
    await helper.locator('[data-option="rigid"]').click();
    await expect(helper.getByTestId("helper-result")).toContainText("ASA / PETG");
    await expect(helper.getByTestId("helper-result")).toContainText("PLA بتطرى بالسيارة الحامية");
    expect(await waText(helper.locator('a[data-wa="material"]'))).toContain("🧱 ASA / PETG");
    await helper.getByTestId("helper-apply").click();
    await expect(page.locator('[data-material="ABS"]')).toHaveAttribute("aria-checked", "true");
  });
});

test.describe("filters", () => {
  test("printers: type, brand, search, empty state and clear", async ({ page }) => {
    await open(page, "/printers");
    const cards = page.getByTestId("product-card");
    const all = await cards.count();
    expect(all).toBeGreaterThanOrEqual(10);

    await page.locator('[data-filter-type="Resin"]').click();
    await expect(cards).toHaveCount(2);
    for (const text of await cards.allInnerTexts()) expect(text).toContain("Resin");

    await page.locator('[data-filter-brand="Elegoo"]').click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("Saturn");

    await page.getByTestId("shop-clear").click();
    await expect(cards).toHaveCount(all);

    await page.getByTestId("shop-search").fill("K1");
    await expect(cards).toHaveCount(2);
    await page.getByTestId("shop-search").fill("zzzz-nothing");
    await expect(cards).toHaveCount(0);
    await expect(page.getByTestId("shop-empty")).toBeVisible();
    await page.getByTestId("shop-empty").getByRole("button").click();
    await expect(cards).toHaveCount(all);

    await page.getByTestId("shop-sort").selectOption("name");
    await expect(cards.first()).toContainText("Anycubic");
  });

  test("filaments: material and colour", async ({ page }) => {
    await open(page, "/filaments");
    const cards = page.getByTestId("product-card");
    await page.locator('[data-filter-type="PETG"]').click();
    const all = 14;
    await expect.poll(() => cards.count()).toBeLessThan(all);
    expect(await cards.count()).toBeGreaterThanOrEqual(2);
    for (const text of await cards.allInnerTexts()) expect(text).toContain("PETG");
    await page.locator('[data-filter-type="PETG"]').click();
    await expect(cards).toHaveCount(all);
    await page.locator('[data-filter-color="purple"]').click();
    // filtered-out cards animate away, so wait for the count to settle
    await expect.poll(() => cards.count()).toBeLessThan(6);
    expect(await cards.count()).toBeGreaterThan(0);
    for (const text of await cards.allInnerTexts()) expect(text).toMatch(/Silk|PLA/);
  });

  test("custom gallery: category chips and search", async ({ page }) => {
    await open(page, "/custom");
    const tiles = page.getByTestId("custom-tile");
    const all = await tiles.count();
    await page.locator('[data-cat="islamic"]').click();
    await expect(tiles).toHaveCount(4);
    for (const code of await tiles.evaluateAll((els) => els.map((e) => e.getAttribute("data-code")))) expect(code).toMatch(/^YSA-CP-ISL-/);
    await page.locator('[data-cat="islamic"]').click();
    await expect(tiles).toHaveCount(all);
    await page.getByTestId("custom-search").fill("شطرنج");
    await expect(tiles).toHaveCount(1);
  });

  test("home showcase chips reflow the grid", async ({ page }) => {
    await open(page, "/");
    const grid = page.getByTestId("custom-grid");
    await grid.scrollIntoViewIfNeeded();
    await page.locator('#custom [data-cat="characters"]').click();
    await expect(grid.getByTestId("custom-card").first()).toHaveAttribute("data-code", /YSA-CP-CHR-/);
    await expect(page.locator("#custom")).toContainText("شخصيتك المفضلة؟ منطبعها عند الطلب");
  });
});

test.describe("robustness", () => {
  test("an unknown product code shows a friendly page with similar items", async ({ page }) => {
    await open(page, "/product/YSA-PR-999");
    await expect(page.getByTestId("product-not-found")).toBeVisible();
    expect(await page.getByTestId("similar").getByTestId("product-card").count()).toBeGreaterThan(0);
  });

  test("no horizontal page scroll from 320px up", async ({ page }) => {
    for (const width of [320, 360, 430]) {
      await page.setViewportSize({ width, height: 740 });
      for (const path of ["/", "/en", "/printers", "/filaments", "/custom", "/order", "/product/YSA-PR-003", "/en/product/YSA-FL-002", "/design-system"]) {
        await open(page, path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  });

  test("reduced motion: content is visible and usable with simple fades only", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/reduced/);
    await expect(page.locator("html")).not.toHaveClass(/pl-run/);
    await expect(page.locator("h1")).toBeVisible();
    await page.locator("#custom").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("custom-card").first()).toBeVisible();
    await expect(page.locator(".idea")).not.toHaveClass(/is-live/);
    await expect(page.locator(".idea-ch").nth(3)).toBeVisible();
    await context.close();
  });

  test("content is readable without JavaScript, and WhatsApp links still work", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/printers");
    await expect(page.locator("h1")).toBeVisible();
    const card = page.getByTestId("product-card").first();
    await expect(card).toBeVisible();
    expect(await card.locator('a[data-wa="product"]').getAttribute("href")).toMatch(/^https:\/\/wa\.me\/963993422476\?text=/);
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("#faq")).toContainText("STL");
    await context.close();
  });

  test("pre-rendered HTML has its own title, description and share image per route", async ({ request }) => {
    const product = await (await request.get("/product/YSA-PR-003")).text();
    expect(product).toContain("<title");
    expect(product).toMatch(/<title[^>]*>Bambu Lab P1S \| YSA 3D Printing<\/title>/);
    expect(product).toMatch(/property="og:image" content="[^"]+\/images\/og\/YSA-PR-003\.jpg"/);
    expect(product).toMatch(/property="og:title" content="Bambu Lab P1S/);
    expect(product).toMatch(/name="description" content="[^"]{40,}"/);
    expect(product).toContain('"@type":"Product"');
    expect(product).toMatch(/<html[^>]*lang="ar"[^>]*dir="rtl"/);

    const en = await (await request.get("/en/custom")).text();
    expect(en).toMatch(/<html[^>]*lang="en"[^>]*dir="ltr"/);
    expect(en).toMatch(/<title[^>]*>Custom 3D print ideas/);
    expect(en).toMatch(/hrefLang="ar"|hreflang="ar"/);

    const home = await (await request.get("/")).text();
    expect(home).toContain('"@type":"LocalBusiness"');
    expect(home).toMatch(/property="og:image" content="[^"]+\/images\/og\/default\.jpg"/);
  });
});
