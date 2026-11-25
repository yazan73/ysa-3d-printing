import { expect, test } from "@playwright/test";
import { customPrints } from "../../src/data/customPrints";
import { products } from "../../src/data/products";
import { site } from "../../src/data/site";
import { customMessage, emptyOrder, generalMessage, inquiryMessage, materialMessage, NEW_ORDER_CODE, orderMessage, productMessage, trimText, WA_MAX_CHARS, waUrl, type OrderForm } from "../../src/lib/whatsapp";

/** What WhatsApp will actually show: the decoded `text` parameter of a wa.me link. */
const decode = (url: string) => new URL(url).searchParams.get("text") ?? "";

const fullOrder: OrderForm = {
  description: "حامل موبايل لتابلو السيارة عليه اسم أحمد",
  category: "car",
  referenceUrl: "https://example.com/ref.jpg",
  material: "PETG",
  color: "أسود",
  size: "10 × 6 × 4 سم",
  quantity: 2,
  purpose: "car",
  deadline: "قبل آخر الشهر",
  name: "أحمد",
  notes: "بدي ياه مطفي",
};

test.describe("waUrl", () => {
  test("uses the number from site.ts and round-trips Arabic and emoji", () => {
    const message = "مرحباً YSA 👋\nسطر تاني & رموز ؟ #";
    const url = waUrl(message);
    expect(url.startsWith(`https://wa.me/${site.whatsapp.number}?text=`)).toBe(true);
    expect(site.whatsapp.number).toBe("963993422476");
    expect(decode(url)).toBe(message);
  });
});

test.describe("productMessage", () => {
  const p = products[0];

  test("Arabic template has code, name, question and the page link", () => {
    const msg = productMessage(p, "ar");
    expect(msg).toContain("مرحباً YSA 👋");
    expect(msg).toContain("بدي استفسر عن:");
    expect(msg).toContain(`🔖 الكود: ${p.code}`);
    expect(msg).toContain(`📦 المنتج: ${p.name.ar}`);
    expect(msg).toContain("ممكن السعر والتوفر؟");
    expect(msg.trimEnd().endsWith(`/product/${p.code}`)).toBe(true);
  });

  test("English template mirrors it and links to the /en page", () => {
    const msg = productMessage(p, "en");
    expect(msg).toContain("Hello YSA 👋");
    expect(msg).toContain(`🔖 Code: ${p.code}`);
    expect(msg).toContain(`📦 Product: ${p.name.en}`);
    expect(msg).toContain(`/en/product/${p.code}`);
  });

  test("includes the chosen filament colour", () => {
    const f = products.find((x) => x.category === "filament")!;
    expect(productMessage(f, "ar", "أحمر")).toContain("🎨 اللون: أحمر");
    expect(productMessage(f, "en", "Red")).toContain("🎨 Colour: Red");
  });

  test("every product gets a unique code and a message under the limit", () => {
    const codes = new Set(products.map((x) => x.code));
    expect(codes.size).toBe(products.length);
    for (const x of products) {
      expect(x.code).toMatch(/^YSA-(PR|FL)-\d{3}$/);
      for (const lang of ["ar", "en"] as const) {
        const msg = productMessage(x, lang);
        expect(msg.length).toBeLessThanOrEqual(WA_MAX_CHARS);
        expect(decode(waUrl(msg))).toBe(msg);
      }
    }
  });
});

test.describe("customMessage", () => {
  test("Arabic and English templates carry the code and title", () => {
    const item = customPrints[0];
    const ar = customMessage(item, "ar");
    expect(ar).toContain("حابب اطلب قطعة متل هي:");
    expect(ar).toContain(`🔖 الكود: ${item.code}`);
    expect(ar).toContain(`🎨 ${item.title.ar}`);
    expect(ar).toContain("ممكن تفاصيل السعر والوقت؟");
    const en = customMessage(item, "en");
    expect(en).toContain(`🔖 Code: ${item.code}`);
    expect(en).toContain(`🎨 ${item.title.en}`);
  });

  test("custom codes follow the category pattern and are unique", () => {
    const codes = customPrints.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of customPrints) expect(c.code).toMatch(/^YSA-CP-(TEA|CAR|CHR|ISL|GFT|HOM)-\d{2}$/);
    for (const cat of ["TEA", "CAR", "CHR", "ISL", "GFT", "HOM"]) expect(codes).toContain(`YSA-CP-${cat}-01`);
  });

  test("the Companions' names are written exactly", () => {
    const names = customPrints.filter((c) => c.category === "islamic").map((c) => c.title.ar);
    for (const n of ["أبو بكر الصديق", "عمر بن الخطاب", "عثمان بن عفان", "علي بن أبي طالب"]) {
      expect(names.some((x) => x.startsWith(n) && x.endsWith("رضي الله عنه"))).toBe(true);
    }
  });
});

test.describe("orderMessage", () => {
  test("is a neat summary, one field per line, starting with the order code", () => {
    const lines = orderMessage(fullOrder, "ar").split("\n");
    expect(lines[0]).toBe("مرحباً YSA 👋");
    expect(lines[2]).toBe(`🔖 ${NEW_ORDER_CODE}`);
    expect(NEW_ORDER_CODE).toBe("YSA-CP-NEW");
    expect(lines).toContain("📝 الوصف: حامل موبايل لتابلو السيارة عليه اسم أحمد");
    expect(lines).toContain("🗂️ الفئة: تابلو السيارة");
    expect(lines).toContain("🔗 رابط مرجعي: https://example.com/ref.jpg");
    expect(lines).toContain("🧱 المادة: PETG");
    expect(lines).toContain("🎨 اللون: أسود");
    expect(lines).toContain("📏 الحجم: 10 × 6 × 4 سم");
    expect(lines).toContain("🔢 الكمية: 2");
    expect(lines).toContain("🎯 الاستخدام: للسيارة");
    expect(lines).toContain("⏰ الموعد المطلوب: قبل آخر الشهر");
    expect(lines).toContain("👤 الاسم: أحمد");
    expect(lines).toContain("💬 ملاحظات: بدي ياه مطفي");
  });

  test("leaves out empty optional fields", () => {
    const msg = orderMessage({ ...emptyOrder, description: "A vase", material: "PLA", color: "White", size: "10 cm", name: "Sam" }, "en");
    expect(msg).toContain("📝 Description: A vase");
    expect(msg).toContain("🔢 Quantity: 1");
    expect(msg).not.toContain("Reference");
    expect(msg).not.toContain("Notes");
    expect(msg).not.toContain("Needed by");
  });

  test("mentions the item it was based on", () => {
    expect(orderMessage({ ...fullOrder, basedOn: "YSA-CP-CAR-01" }, "ar")).toContain("🧩 مبني على: YSA-CP-CAR-01");
  });

  test("trims very long text, says so, and stays under the limit", () => {
    const long = "كلمة ".repeat(600);
    for (const lang of ["ar", "en"] as const) {
      const msg = orderMessage({ ...fullOrder, description: long, notes: long, referenceUrl: "https://example.com/" + "a".repeat(900) }, lang);
      expect(msg.length).toBeLessThanOrEqual(WA_MAX_CHARS);
      expect(msg).toContain(lang === "ar" ? "تم اختصار النص" : "text shortened");
      expect(msg).toContain("YSA-CP-NEW");
      expect(msg).toContain(lang === "ar" ? "👤 الاسم: أحمد" : "👤 Name: أحمد");
    }
  });
});

test.describe("inquiryMessage", () => {
  const items = [...products.slice(0, 2), ...customPrints.slice(0, 1).map((c) => ({ code: c.code, name: c.title }))];

  test("lists every code and name, numbered", () => {
    const msg = inquiryMessage(items, "ar");
    expect(msg).toContain("بدي استفسر عن هالقطع:");
    expect(msg).toContain(`1) ${items[0].code} — ${items[0].name.ar}`);
    expect(msg).toContain(`2) ${items[1].code} — ${items[1].name.ar}`);
    expect(msg).toContain(`3) ${items[2].code} — ${items[2].name.ar}`);
  });

  test("a very long list is cut with an honest 'and N more' line", () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ code: `YSA-PR-${String(i).padStart(3, "0")}`, name: { ar: "طابعة باسم طويل نسبياً للتجربة", en: "A printer with a fairly long name for testing" } }));
    for (const lang of ["ar", "en"] as const) {
      const msg = inquiryMessage(many, lang);
      expect(msg.length).toBeLessThanOrEqual(WA_MAX_CHARS);
      expect(msg).toMatch(lang === "ar" ? /… و\d+ قطع تانية/ : /… and \d+ more/);
      const listed = msg.split("\n").filter((l) => /^\d+\)/.test(l)).length;
      const more = Number(/(\d+)/.exec(msg.split("\n").pop()!)![1]);
      expect(listed + more).toBe(80);
    }
  });
});

test.describe("general and material messages", () => {
  test("general message adds the page context when given", () => {
    expect(generalMessage("ar")).toContain("مرحباً YSA 👋");
    expect(generalMessage("ar", "صفحة الفيلامنت")).toContain("📍 من صفحة: صفحة الفيلامنت");
    expect(generalMessage("en", "Filaments page")).toContain("📍 From: Filaments page");
  });

  test("material helper message carries the material and reason", () => {
    const msg = materialMessage("ASA / PETG", { ar: "سبب", en: "reason" }, "ar");
    expect(msg).toContain("🧱 ASA / PETG");
    expect(msg).toContain("💡 سبب");
  });
});

test("trimText cuts on a word boundary and marks the cut", () => {
  expect(trimText("short", 20)).toEqual({ text: "short", trimmed: false });
  const out = trimText("one two three four five six seven", 18);
  expect(out.trimmed).toBe(true);
  expect(out.text.length).toBeLessThanOrEqual(18);
  expect(out.text.endsWith("…")).toBe(true);
});
