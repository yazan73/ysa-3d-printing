import type { CustomCategory, L, MaterialId } from "./types";

/* Names used in more than one place (filters, the order form and the WhatsApp
   messages), so they are written once here. */

export const CATEGORY_ORDER: CustomCategory[] = ["tea", "car", "characters", "islamic", "gifts", "home"];

export const categoryLabels: Record<CustomCategory, L> = {
  tea: { ar: "شاي وقهوة", en: "Tea & coffee" },
  car: { ar: "تابلو السيارة", en: "Car dashboard" },
  characters: { ar: "شخصيات ومجسمات", en: "Characters & figurines" },
  islamic: { ar: "خط عربي إسلامي", en: "Islamic calligraphy" },
  gifts: { ar: "هدايا", en: "Gifts" },
  home: { ar: "البيت وقطع الغيار", en: "Home & spare parts" },
};

/** Short code part used in custom print codes, e.g. YSA-CP-TEA-01. */
export const categoryCode: Record<CustomCategory, string> = {
  tea: "TEA",
  car: "CAR",
  characters: "CHR",
  islamic: "ISL",
  gifts: "GFT",
  home: "HOM",
};

export const PURPOSES = ["gift", "car", "home", "spare", "decor", "other"] as const;
export type Purpose = (typeof PURPOSES)[number];

export const purposeLabels: Record<Purpose, L> = {
  gift: { ar: "هدية", en: "Gift" },
  car: { ar: "للسيارة", en: "Car" },
  home: { ar: "للبيت", en: "Home" },
  spare: { ar: "قطعة غيار", en: "Spare part" },
  decor: { ar: "ديكور", en: "Decor" },
  other: { ar: "شي تاني", en: "Something else" },
};

/** Materials offered in the order form, with a one-line plain explanation. */
export const ORDER_MATERIALS = ["PLA", "PETG", "TPU", "ABS", "Resin", "unsure"] as const;
export type OrderMaterial = (typeof ORDER_MATERIALS)[number];

export const orderMaterialInfo: Record<OrderMaterial, { name: L; hint: L }> = {
  PLA: {
    name: { ar: "PLA", en: "PLA" },
    hint: { ar: "الأسهل والأكثر ألواناً. ممتاز للهدايا والديكور داخل البيت.", en: "Easiest, with the most colours. Great for gifts and indoor decor." },
  },
  PETG: {
    name: { ar: "PETG", en: "PETG" },
    hint: { ar: "أقوى وبيتحمل حرارة ورطوبة أكتر. مناسب للقطع العملية.", en: "Tougher, handles more heat and moisture. Good for working parts." },
  },
  TPU: {
    name: { ar: "TPU", en: "TPU" },
    hint: { ar: "مطاطي ومرن. للأغطية والحمايات والقطع يلي بتنطوي.", en: "Rubbery and flexible. For covers, bumpers and parts that bend." },
  },
  ABS: {
    name: { ar: "ABS / ASA", en: "ABS / ASA" },
    hint: { ar: "بيتحمل الحرارة العالية. ASA بيتحمل الشمس كمان.", en: "Stands up to high heat. ASA also resists sunlight." },
  },
  Resin: {
    name: { ar: "ريزن", en: "Resin" },
    hint: { ar: "تفاصيل ناعمة جداً. للمجسمات الصغيرة والقطع الدقيقة.", en: "Very fine detail. For small figurines and delicate parts." },
  },
  unsure: {
    name: { ar: "مو متأكد", en: "Not sure" },
    hint: { ar: "ولا يهمك، منختارلك الأنسب حسب الاستخدام.", en: "No problem, we will pick what suits the use." },
  },
};

/** Plain-language properties for each filament family (general material knowledge, 1 to 5). */
export const materialProps: Record<MaterialId, { strength: number; flexibility: number; heat: number; finish: L; note: L }> = {
  PLA: { strength: 3, flexibility: 1, heat: 1, finish: { ar: "نصف لامع", en: "Semi-gloss" }, note: { ar: "الخيار الأول للهدايا والديكور.", en: "The first choice for gifts and decor." } },
  "PLA+": { strength: 4, flexibility: 2, heat: 1, finish: { ar: "نصف لامع", en: "Semi-gloss" }, note: { ar: "متل PLA بس أمتن وأقل قابلية للكسر.", en: "Like PLA, but tougher and less brittle." } },
  "Silk PLA": { strength: 3, flexibility: 1, heat: 1, finish: { ar: "حريري لامع", en: "Glossy silk" }, note: { ar: "لمعة معدنية بتخلي القطعة تبين فخمة.", en: "A metallic sheen that makes a piece look luxurious." } },
  "Matte PLA": { strength: 3, flexibility: 1, heat: 1, finish: { ar: "مطفي", en: "Matte" }, note: { ar: "سطح مطفي بيخفي خطوط الطبقات.", en: "A matte surface that hides layer lines." } },
  PETG: { strength: 4, flexibility: 2, heat: 3, finish: { ar: "لامع", en: "Glossy" }, note: { ar: "للقطع العملية يلي بتتعرض لحرارة أو رطوبة.", en: "For working parts that meet heat or moisture." } },
  TPU: { strength: 3, flexibility: 5, heat: 2, finish: { ar: "مطاطي", en: "Rubber-like" }, note: { ar: "مرن وبيمتص الصدمات.", en: "Flexible and absorbs impact." } },
  ABS: { strength: 4, flexibility: 2, heat: 4, finish: { ar: "نصف مطفي", en: "Satin" }, note: { ar: "قوي وبيتحمل حرارة عالية.", en: "Strong and takes high heat." } },
  ASA: { strength: 4, flexibility: 2, heat: 4, finish: { ar: "نصف مطفي", en: "Satin" }, note: { ar: "متل ABS وبيتحمل الشمس: الأنسب للسيارة والخارج.", en: "Like ABS but sun-resistant: best for cars and outdoors." } },
  Resin: { strength: 2, flexibility: 1, heat: 2, finish: { ar: "ناعم جداً", en: "Very smooth" }, note: { ar: "أدق تفاصيل ممكنة.", en: "The finest detail possible." } },
};

export const MATERIAL_ORDER: MaterialId[] = ["PLA", "PLA+", "Matte PLA", "Silk PLA", "PETG", "TPU", "ABS", "ASA"];
