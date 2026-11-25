import { site, SITE_URL } from "../data/site";
import { categoryLabels, orderMaterialInfo, purposeLabels, type OrderMaterial, type Purpose } from "../data/labels";
import type { CustomCategory, CustomPrint, L, Product } from "../data/types";

/* ==========================================================================
   WHATSAPP SYSTEM
   Every WhatsApp button on the site gets its link from here.
   To change the wording, edit the templates below (Arabic and English).
   To change the number, edit src/data/site.ts.
   ========================================================================== */

export type Lang = "ar" | "en";

/** Very long wa.me links can fail to open, so every message stays under this. */
export const WA_MAX_CHARS = 1000;

export const NEW_ORDER_CODE = "YSA-CP-NEW";

export type OrderForm = {
  description: string;
  category: CustomCategory | "";
  referenceUrl: string;
  material: OrderMaterial | "";
  color: string;
  size: string;
  quantity: number;
  purpose: Purpose | "";
  deadline: string;
  name: string;
  notes: string;
  /** Set when the form was opened from an existing item ("Customize"). */
  basedOn?: string;
};

export const emptyOrder: OrderForm = {
  description: "",
  category: "",
  referenceUrl: "",
  material: "",
  color: "",
  size: "",
  quantity: 1,
  purpose: "",
  deadline: "",
  name: "",
  notes: "",
};

const greeting: L = { ar: "مرحباً YSA 👋", en: "Hello YSA 👋" };
const trimmedNote: L = { ar: "(تم اختصار النص، التفاصيل بالمحادثة)", en: "(text shortened, details in chat)" };

export function waUrl(message: string): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

/** Address of a page on the live site, in the visitor's language. */
export function pageUrl(path: string, lang: Lang): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${lang === "en" ? "/en" : ""}${clean === "/" && lang === "en" ? "" : clean}`;
}

/** Cuts free text so it fits, on a word boundary, and marks that it was cut. */
export function trimText(text: string, max: number): { text: string; trimmed: boolean } {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return { text: clean, trimmed: false };
  const cut = clean.slice(0, Math.max(0, max - 1));
  const lastSpace = cut.lastIndexOf(" ");
  return { text: (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + "…", trimmed: true };
}

/** Last safety net: no message ever leaves longer than WA_MAX_CHARS. */
function fit(message: string, lang: Lang): string {
  if (message.length <= WA_MAX_CHARS) return message;
  const note = "\n" + trimmedNote[lang];
  return message.slice(0, WA_MAX_CHARS - note.length - 1).trimEnd() + "…" + note;
}

/** `color` is optional: the filament colour the visitor picked. */
export function productMessage(p: Pick<Product, "code" | "name">, lang: Lang, color?: string): string {
  const link = pageUrl(`/product/${p.code}`, lang);
  const colorLine = color ? `\n🎨 ${lang === "ar" ? "اللون" : "Colour"}: ${color}` : "";
  const body =
    lang === "ar"
      ? `${greeting.ar}\nبدي استفسر عن:\n🔖 الكود: ${p.code}\n📦 المنتج: ${p.name.ar}${colorLine}\nممكن السعر والتوفر؟`
      : `${greeting.en}\nI'd like to ask about:\n🔖 Code: ${p.code}\n📦 Product: ${p.name.en}${colorLine}\nCould you share the price and availability?`;
  return fit(`${body}\n🔗 ${link}`, lang);
}

export function customMessage(item: Pick<CustomPrint, "code" | "title">, lang: Lang): string {
  const link = pageUrl(`/custom?item=${item.code}`, lang);
  const body =
    lang === "ar"
      ? `${greeting.ar}\nحابب اطلب قطعة متل هي:\n🔖 الكود: ${item.code}\n🎨 ${item.title.ar}\nممكن تفاصيل السعر والوقت؟`
      : `${greeting.en}\nI'd like to order a piece like this:\n🔖 Code: ${item.code}\n🎨 ${item.title.en}\nCould you share the price and timing?`;
  return fit(`${body}\n🔗 ${link}`, lang);
}

export function orderMessage(form: OrderForm, lang: Lang): string {
  const ar = lang === "ar";
  // Free-text fields get a budget so the whole message stays under the limit.
  const description = trimText(form.description, 380);
  const notes = trimText(form.notes, 220);
  const reference = form.referenceUrl.trim().length > 160 ? { text: form.referenceUrl.trim().slice(0, 159) + "…", trimmed: true } : { text: form.referenceUrl.trim(), trimmed: false };
  const wasTrimmed = description.trimmed || notes.trimmed || reference.trimmed;

  const row = (icon: string, label: L, value: string | number | undefined | null) => (value === "" || value == null ? null : `${icon} ${label[lang]}: ${value}`);

  const lines = [
    greeting[lang],
    ar ? "بدي اطلب طباعة مخصصة:" : "I'd like to order a custom print:",
    `🔖 ${NEW_ORDER_CODE}`,
    row("🧩", { ar: "مبني على", en: "Based on" }, form.basedOn),
    row("📝", { ar: "الوصف", en: "Description" }, description.text),
    row("🗂️", { ar: "الفئة", en: "Category" }, form.category ? categoryLabels[form.category][lang] : ""),
    row("🔗", { ar: "رابط مرجعي", en: "Reference" }, reference.text),
    row("🧱", { ar: "المادة", en: "Material" }, form.material ? orderMaterialInfo[form.material].name[lang] : ""),
    row("🎨", { ar: "اللون", en: "Colour" }, trimText(form.color, 40).text),
    row("📏", { ar: "الحجم", en: "Size" }, trimText(form.size, 60).text),
    row("🔢", { ar: "الكمية", en: "Quantity" }, form.quantity > 0 ? form.quantity : 1),
    row("🎯", { ar: "الاستخدام", en: "Purpose" }, form.purpose ? purposeLabels[form.purpose][lang] : ""),
    row("⏰", { ar: "الموعد المطلوب", en: "Needed by" }, trimText(form.deadline, 40).text),
    row("👤", { ar: "الاسم", en: "Name" }, trimText(form.name, 50).text),
    row("💬", { ar: "ملاحظات", en: "Notes" }, notes.text),
    wasTrimmed ? trimmedNote[lang] : null,
  ];
  return fit(lines.filter(Boolean).join("\n"), lang);
}

/** `pageContext` is a short human label of where the visitor was, e.g. "Filaments page". */
export function generalMessage(lang: Lang, pageContext?: string): string {
  const body = lang === "ar" ? `${greeting.ar}\nعندي استفسار عن الطباعة ثلاثية الأبعاد.` : `${greeting.en}\nI have a question about 3D printing.`;
  if (!pageContext) return body;
  return fit(`${body}\n${lang === "ar" ? "📍 من صفحة" : "📍 From"}: ${trimText(pageContext, 80).text}`, lang);
}

export function inquiryMessage(items: { code: string; name: L }[], lang: Lang): string {
  const head = lang === "ar" ? `${greeting.ar}\nبدي استفسر عن هالقطع:` : `${greeting.en}\nI'd like to ask about these items:`;
  const tail = (n: number) => (lang === "ar" ? `… و${n} قطع تانية (بخبركم عنها بالمحادثة)` : `… and ${n} more (I'll list them in chat)`);
  const lines: string[] = [];
  let length = head.length;
  for (let i = 0; i < items.length; i++) {
    const line = `${i + 1}) ${items[i].code} — ${trimText(items[i].name[lang], 60).text}`;
    const remaining = items.length - i;
    // Keep room for the "and N more" line if we cannot fit everything.
    if (length + line.length + 1 > WA_MAX_CHARS - 70 && remaining > 0) {
      lines.push(tail(remaining));
      break;
    }
    lines.push(line);
    length += line.length + 1;
  }
  return fit([head, ...lines].join("\n"), lang);
}

/** Result of the "Help me choose" material helper. */
export function materialMessage(material: string, reason: L, lang: Lang): string {
  const body =
    lang === "ar"
      ? `${greeting.ar}\nجرّبت "ساعدني اختار" وطلعتلي المادة:\n🧱 ${material}\n💡 ${reason.ar}\nممكن تنصحوني وتعطوني السعر؟`
      : `${greeting.en}\nI tried "Help me choose" and got this material:\n🧱 ${material}\n💡 ${reason.en}\nCould you advise me and share a price?`;
  return fit(body, lang);
}
