import { img } from "./img";
import type { L, MaterialId, Product } from "./types";

/* ==========================================================================
   PRODUCTS: printers and filaments (no prices: prices are given on WhatsApp)

   HONESTY RULES
   - Every spec below was read from the manufacturer's official page (the
     `source` link on each product). If a spec was not stated there, it is
     simply left out. Do not add specs from memory or from other shops.
   - Brand names are plain text only. No brand logos.

   HOW TO ADD A PRINTER (no coding needed)
   1. Put a product photo in assets-src/printers/, e.g. assets-src/printers/my-printer.png
      (white or transparent background works best), then run:  npm run images
   2. Copy one printer({...}) block, paste it AT THE END of the printers list
      (codes are numbered by position: YSA-PR-001, 002...), and edit the texts.
   HOW TO ADD A FILAMENT: copy one filament({...}) block to the END of the
   filaments list and edit name, material, temperatures and colours.
   TO HIDE A PRODUCT WITHOUT SHIFTING CODES: add  hidden: true  to it.
   ========================================================================== */

type Spec = { label: L; value: string; valueL?: L };

const LABEL = {
  tech: { ar: "التقنية", en: "Technology" },
  volume: { ar: "حجم الطباعة", en: "Build volume" },
  speed: { ar: "السرعة القصوى", en: "Max speed" },
  accel: { ar: "التسارع الأقصى", en: "Max acceleration" },
  multi: { ar: "تعدد الألوان", en: "Multi-colour" },
  frame: { ar: "الهيكل", en: "Frame" },
  nozzle: { ar: "حرارة الفوهة القصوى", en: "Max nozzle temperature" },
  screen: { ar: "الشاشة", en: "Screen" },
  xy: { ar: "دقة XY", en: "XY resolution" },
  material: { ar: "المادة", en: "Material" },
  printTemp: { ar: "حرارة الطباعة", en: "Print temperature" },
  bedTemp: { ar: "حرارة الطاولة", en: "Bed temperature" },
} satisfies Record<string, L>;

const ENCLOSED: L = { ar: "مغلق", en: "Enclosed" };
const OPEN: L = { ar: "مفتوح", en: "Open frame" };

type PrinterInput = {
  slug: string;
  brand: string;
  model: string;
  tech: "FDM" | "Resin";
  short: L;
  source: string;
  volume?: string;
  speed?: string;
  accel?: string;
  multi?: L;
  frame?: L;
  nozzle?: string;
  screen?: string;
  xy?: string;
  featured?: boolean;
  hidden?: boolean;
};

let printerCount = 0;
function printer(p: PrinterInput): Product & { hidden?: boolean } {
  const code = `YSA-PR-${String(++printerCount).padStart(3, "0")}`;
  const specs: Spec[] = [];
  if (p.volume) specs.push({ label: LABEL.volume, value: p.volume });
  if (p.speed) specs.push({ label: LABEL.speed, value: p.speed });
  specs.push({ label: LABEL.tech, value: p.tech });
  if (p.screen) specs.push({ label: LABEL.screen, value: p.screen });
  if (p.xy) specs.push({ label: LABEL.xy, value: p.xy });
  if (p.accel) specs.push({ label: LABEL.accel, value: p.accel });
  if (p.nozzle) specs.push({ label: LABEL.nozzle, value: p.nozzle });
  if (p.frame) specs.push({ label: LABEL.frame, value: p.frame.en, valueL: p.frame });
  if (p.multi) specs.push({ label: LABEL.multi, value: p.multi.en, valueL: p.multi });
  const name = `${p.brand} ${p.model}`;
  return {
    code,
    category: "printer",
    brand: p.brand,
    name: { ar: name, en: name },
    short: p.short,
    specs,
    tech: p.tech,
    featured: p.featured,
    sourceUrl: p.source,
    hidden: p.hidden,
    images: [
      img(`printers/${p.slug}`, { ar: `طابعة ${name} ثلاثية الأبعاد`, en: `${name} 3D printer` }, { sourceUrl: p.source, license: `© ${p.brand}. Official product image, used to identify the product.`, kind: "product" }),
    ],
  };
}

const printerList = [
  printer({
    slug: "bambu-a1-mini",
    brand: "Bambu Lab",
    model: "A1 mini",
    tech: "FDM",
    featured: true,
    source: "https://us.store.bambulab.com/products/a1-mini",
    short: { ar: "طابعة صغيرة وسريعة، مناسبة كأول طابعة. بتدعم تعدد الألوان مع AMS lite.", en: "A small, fast machine that suits a first printer. Multi-colour with AMS lite." },
    volume: "180 × 180 × 180 mm",
    speed: "500 mm/s",
    accel: "10000 mm/s²",
    nozzle: "300 °C",
    multi: { ar: "نعم، مع AMS lite (نسخة Combo)", en: "Yes, with AMS lite (Combo version)" },
  }),
  printer({
    slug: "bambu-a1",
    brand: "Bambu Lab",
    model: "A1",
    tech: "FDM",
    featured: true,
    source: "https://us.store.bambulab.com/products/a1",
    short: { ar: "مساحة طباعة أكبر بهيكل مفتوح، وطباعة حتى 4 ألوان مع AMS lite.", en: "A bigger build area on an open frame, and up to 4 colours with AMS lite." },
    volume: "256 × 256 × 256 mm",
    speed: "500 mm/s",
    accel: "10000 mm/s²",
    nozzle: "300 °C",
    frame: OPEN,
    multi: { ar: "نعم، حتى 4 ألوان مع AMS lite (نسخة Combo)", en: "Yes, up to 4 colours with AMS lite (Combo version)" },
  }),
  printer({
    slug: "bambu-p1s",
    brand: "Bambu Lab",
    model: "P1S",
    tech: "FDM",
    featured: true,
    source: "https://us.store.bambulab.com/products/p1s",
    short: { ar: "طابعة مغلقة للشغل الجدّي، وبتوصل لـ 16 لون مع وحدات AMS.", en: "An enclosed printer for serious work, reaching 16 colours with AMS units." },
    volume: "256 × 256 × 256 mm",
    speed: "500 mm/s",
    accel: "20000 mm/s²",
    nozzle: "300 °C",
    frame: ENCLOSED,
    multi: { ar: "نعم، مع AMS: حتى 16 لون بأربع وحدات", en: "Yes, with AMS: up to 16 colours with 4 units" },
  }),
  printer({
    slug: "bambu-x2d",
    brand: "Bambu Lab",
    model: "X2D",
    tech: "FDM",
    source: "https://us.store.bambulab.com/products/x2d",
    short: { ar: "طابعة بفوهتين وحجرة مسخّنة، للمواد الهندسية والطباعة متعددة الألوان.", en: "A dual-nozzle machine with a heated chamber, for engineering materials and multi-colour work." },
    volume: "256 × 256 × 260 mm",
    speed: "1000 mm/s",
    accel: "20000 mm/s²",
    nozzle: "300 °C",
    frame: { ar: "مغلق، بحجرة مسخّنة حتى 65 °C", en: "Enclosed, heated chamber up to 65 °C" },
    multi: { ar: "نعم، فوهتان مع AMS 2 Pro: حتى 25 لون", en: "Yes, dual nozzle with AMS 2 Pro: up to 25 colours" },
  }),
  printer({
    slug: "creality-ender-3-v3-se",
    brand: "Creality",
    model: "Ender-3 V3 SE",
    tech: "FDM",
    source: "https://www.creality.com/products/creality-ender-3-v3-se",
    short: { ar: "طابعة اقتصادية للبداية بعالم الطباعة ثلاثية الأبعاد.", en: "A budget-friendly way into 3D printing." },
    speed: "250 mm/s",
    accel: "2500 mm/s²",
  }),
  printer({
    slug: "creality-ender-3-v3",
    brand: "Creality",
    model: "Ender-3 V3",
    tech: "FDM",
    featured: true,
    source: "https://www.creality.com/products/creality-ender-3-v3",
    short: { ar: "سرعة عالية بسعر الفئة المتوسطة، وفوهة بتوصل لـ 300 درجة.", en: "High speed in the mid range, with a nozzle that reaches 300 °C." },
    volume: "220 × 220 × 250 mm",
    speed: "600 mm/s",
    accel: "20000 mm/s²",
    nozzle: "300 °C",
  }),
  printer({
    slug: "creality-k1c",
    brand: "Creality",
    model: "K1C",
    tech: "FDM",
    featured: true,
    source: "https://www.creality.com/products/k1c-carbon-3d-printer",
    short: { ar: "طابعة مغلقة وسريعة، مع إمكانية إضافة تعدد الألوان بطقم CFS.", en: "A fast enclosed printer, with multi-colour available through the CFS kit." },
    volume: "220 × 220 × 250 mm",
    speed: "600 mm/s",
    accel: "20000 mm/s²",
    nozzle: "300 °C",
    frame: ENCLOSED,
    multi: { ar: "اختياري، بطقم ترقية CFS", en: "Optional, with the CFS upgrade kit" },
  }),
  printer({
    slug: "creality-k1-max",
    brand: "Creality",
    model: "K1 Max",
    tech: "FDM",
    source: "https://www.creality.com/products/creality-k1-max-3d-printer",
    short: { ar: "مساحة طباعة كبيرة 300 ملم بكل اتجاه، للقطع الكبيرة.", en: "A large 300 mm build area in every direction, for big parts." },
    volume: "300 × 300 × 300 mm",
    speed: "600 mm/s",
    accel: "20000 mm/s²",
    nozzle: "300 °C",
  }),
  printer({
    slug: "elegoo-neptune-4-pro",
    brand: "Elegoo",
    model: "Neptune 4 Pro",
    tech: "FDM",
    source: "https://us.elegoo.com/products/elegoo-neptune-4-pro-fdm-3d-printer",
    short: { ar: "طابعة FDM سريعة بمساحة طباعة مريحة وفوهة حتى 300 درجة.", en: "A fast FDM printer with a comfortable build area and a 300 °C nozzle." },
    volume: "225 × 225 × 265 mm",
    speed: "500 mm/s",
    nozzle: "300 °C",
  }),
  printer({
    slug: "elegoo-saturn-4-ultra-16k",
    brand: "Elegoo",
    model: "Saturn 4 Ultra 16K",
    tech: "Resin",
    featured: true,
    source: "https://us.elegoo.com/products/saturn-4-ultra-16k-10inch-monochrome-lcd-resin-3d-printer",
    short: { ar: "طابعة ريزن بشاشة 16K لأدق التفاصيل بالمجسمات والقطع الصغيرة.", en: "A resin printer with a 16K screen, for the finest detail on figurines and small parts." },
    volume: "211.68 × 118.37 × 220 mm",
    speed: "150 mm/h",
    screen: "10\" 16K Mono LCD, 15120 × 6230",
    xy: "14 × 19 μm",
  }),
  printer({
    slug: "anycubic-kobra-4",
    brand: "Anycubic",
    model: "Kobra 4",
    tech: "FDM",
    source: "https://store.anycubic.com/products/kobra-4-3d-printer",
    short: { ar: "طابعة FDM بمساحة 260 ملم، وطباعة 4 ألوان بنسخة Combo.", en: "An FDM printer with a 260 mm build area and 4-colour printing in the Combo version." },
    volume: "260 × 260 × 260 mm",
    multi: { ar: "نعم، 4 ألوان بنسخة Combo (حتى 8 مع ACE 2 Pro)", en: "Yes, 4 colours as Combo (up to 8 with ACE 2 Pro)" },
  }),
  printer({
    slug: "anycubic-photon-mono-m7",
    brand: "Anycubic",
    model: "Photon Mono M7",
    tech: "Resin",
    source: "https://store.anycubic.com/products/photon-mono-m7",
    short: { ar: "طابعة ريزن بشاشة 14K ومساحة طباعة واسعة للمجسمات.", en: "A resin printer with a 14K screen and a generous build area for figurines." },
    volume: "223 × 126 × 230 mm",
    speed: "150 mm/h",
    screen: "10.1\" 14K, 13312 × 5120",
    xy: "16.8 × 24.8 μm",
  }),
];

/* ------------------------------ Filaments ------------------------------- */

const BASE: Record<string, string> = {
  white: "أبيض", black: "أسود", gray: "رمادي", grey: "رمادي", red: "أحمر", orange: "برتقالي", yellow: "أصفر", green: "أخضر", blue: "أزرق",
  purple: "بنفسجي", gold: "ذهبي", silver: "فضي", bronze: "برونزي", teal: "تركوازي", charcoal: "أسود فحمي",
};
const MOD: Record<string, string> = {
  jade: "يشمي", bambu: "بامبو", ivory: "عاجي", ash: "رمادي فاتح", scarlet: "قرمزي", mandarin: "يوسفي", lemon: "ليموني", grass: "عشبي", marine: "بحري",
  candy: "كاندي", titan: "تيتانيوم", neon: "نيون", tangerine: "برتقالي", cotton: "قطني", fossil: "حجري", lava: "بركاني", sunrise: "شروق", savannah: "سافانا",
  forest: "غابي", sapphire: "ياقوتي", dark: "غامق", sky: "سماوي", charcoal: "فحمي",
};

/** Arabic name for an official English colour name, e.g. "Jade White" -> "أبيض يشمي". */
function arColor(name: string): string {
  const words = name.toLowerCase().split(/\s+/).filter((w) => !["matte", "silk", "polymaker"].includes(w));
  const base = words[words.length - 1];
  const mods = words.slice(0, -1).map((w) => MOD[w]).filter(Boolean);
  if (base === "gray" || base === "grey") return mods.includes("رمادي فاتح") ? "رمادي فاتح" : ["رمادي", ...mods].join(" ");
  return [BASE[base] ?? name, ...mods].join(" ");
}

type FilamentInput = {
  brand: string;
  name: string;
  material: MaterialId;
  source: string;
  short: L;
  /** Official print and bed temperatures. Leave out if the maker does not state them. */
  printTemp?: string;
  bedTemp?: string;
  /** Official colour names with hex values: [name, hex]. */
  colors: [string, string][];
  featured?: boolean;
  hidden?: boolean;
};

let filamentCount = 0;
function filament(f: FilamentInput): Product & { hidden?: boolean } {
  const code = `YSA-FL-${String(++filamentCount).padStart(3, "0")}`;
  const specs: Spec[] = [{ label: LABEL.material, value: f.material }];
  if (f.printTemp) specs.push({ label: LABEL.printTemp, value: f.printTemp });
  if (f.bedTemp) specs.push({ label: LABEL.bedTemp, value: f.bedTemp });
  const name = `${f.brand} ${f.name}`;
  return {
    code,
    category: "filament",
    brand: f.brand,
    name: { ar: name, en: name },
    short: f.short,
    specs,
    material: f.material,
    featured: f.featured,
    sourceUrl: f.source,
    hidden: f.hidden,
    colors: f.colors.map(([en, hex]) => ({ name: { ar: arColor(en), en }, hex })),
    images: [],
  };
}

const S = {
  pla: { ar: "سهل الطباعة وبألوان كتيرة. للهدايا والديكور والنماذج.", en: "Easy to print, in many colours. For gifts, decor and models." },
  matte: { ar: "سطح مطفي ناعم بيخفي خطوط الطبقات.", en: "A soft matte surface that hides layer lines." },
  silk: { ar: "لمعة حريرية بتعطي القطعة شكل معدني فخم.", en: "A silky sheen that gives a piece a rich, metallic look." },
  petg: { ar: "متين وبيتحمل الرطوبة والحرارة أكتر من PLA.", en: "Tough, and handles moisture and heat better than PLA." },
  tpu: { ar: "مرن ومطاطي. للأغطية والحمايات والقطع يلي بتنطوي.", en: "Flexible and rubbery. For covers, bumpers and parts that bend." },
  abs: { ar: "قوي وبيتحمل حرارة عالية. للقطع الهندسية.", en: "Strong and takes high heat. For engineering parts." },
  asa: { ar: "بيتحمل الشمس والحرارة. الأنسب للسيارة والاستخدام الخارجي.", en: "Stands up to sun and heat. Best for cars and outdoor use." },
  plaplus: { ar: "متل PLA بس أمتن وأقل قابلية للكسر.", en: "Like PLA, but tougher and less brittle." },
} satisfies Record<string, L>;

const filamentList = [
  filament({
    brand: "Bambu Lab", name: "PLA Basic", material: "PLA", featured: true, short: S.pla,
    source: "https://us.store.bambulab.com/products/pla-basic-filament", printTemp: "190 - 230 °C", bedTemp: "35 - 45 °C",
    colors: [["Jade White", "#FFFFFF"], ["Black", "#000000"], ["Gray", "#8E9089"], ["Red", "#C12E1F"], ["Orange", "#FF6A13"], ["Yellow", "#F4EE2A"], ["Bambu Green", "#00AE42"], ["Blue", "#0A2989"]],
  }),
  filament({
    brand: "Bambu Lab", name: "PLA Matte", material: "Matte PLA", featured: true, short: S.matte,
    source: "https://us.store.bambulab.com/products/pla-matte", printTemp: "190 - 230 °C", bedTemp: "35 - 45 °C",
    colors: [["Ivory White", "#FFFFFF"], ["Charcoal", "#000000"], ["Ash Gray", "#9B9EA0"], ["Scarlet Red", "#DE4343"], ["Mandarin Orange", "#F99963"], ["Lemon Yellow", "#F7D959"], ["Grass Green", "#61C680"], ["Marine Blue", "#0078BF"]],
  }),
  filament({
    brand: "Bambu Lab", name: "PLA Silk+", material: "Silk PLA", featured: true, short: S.silk,
    source: "https://us.store.bambulab.com/products/pla-silk-upgrade", printTemp: "210 - 240 °C", bedTemp: "35 - 45 °C",
    colors: [["Gold", "#F4A925"], ["Silver", "#C8C8C8"], ["Candy Red", "#D02727"], ["Candy Green", "#018814"], ["Blue", "#008BDA"], ["Purple", "#8671CB"], ["Titan Gray", "#5F6367"], ["White", "#FFFFFF"]],
  }),
  filament({
    brand: "Bambu Lab", name: "PETG HF", material: "PETG", featured: true, short: S.petg,
    source: "https://us.store.bambulab.com/products/petg-hf", printTemp: "230 - 260 °C", bedTemp: "65 - 75 °C",
    colors: [["White", "#FFFFFF"], ["Black", "#000000"], ["Gray", "#ADB1B2"], ["Red", "#EB3A3A"], ["Orange", "#F75403"], ["Yellow", "#FFD00B"], ["Green", "#00AE42"], ["Blue", "#002E96"]],
  }),
  filament({
    brand: "Bambu Lab", name: "TPU for AMS", material: "TPU", short: S.tpu,
    source: "https://us.store.bambulab.com/products/tpu-for-ams", printTemp: "220 - 240 °C", bedTemp: "30 - 35 °C",
    colors: [["Neon Green", "#90FF1A"], ["Blue", "#5898DD"], ["Red", "#ED0000"], ["Yellow", "#F9EF41"], ["White", "#FFFFFF"], ["Black", "#000000"], ["Gray", "#939393"]],
  }),
  filament({
    brand: "Bambu Lab", name: "ABS", material: "ABS", short: S.abs,
    source: "https://us.store.bambulab.com/products/abs-filament", printTemp: "240 - 270 °C", bedTemp: "80 - 100 °C",
    colors: [["Red", "#D32941"], ["Orange", "#FF6A13"], ["Tangerine Yellow", "#FFC72C"], ["Bambu Green", "#00AE42"], ["Blue", "#0A2CA5"], ["Silver", "#87909A"], ["White", "#FFFFFF"], ["Black", "#000000"]],
  }),
  // Temperatures left out on purpose: the official data sheet values still need a manual re-check.
  filament({
    brand: "Bambu Lab", name: "ASA", material: "ASA", featured: true, short: S.asa,
    source: "https://us.store.bambulab.com/products/asa-filament",
    colors: [["Red", "#E02928"], ["Green", "#00A6A0"], ["Blue", "#2140B4"], ["Gray", "#8A949E"], ["White", "#FFFAF2"], ["Black", "#000000"]],
  }),
  filament({
    brand: "Polymaker", name: "Panchroma Matte PLA", material: "Matte PLA", short: S.matte,
    source: "https://shop.polymaker.com/products/matte-pla", printTemp: "190 - 230 °C", bedTemp: "25 - 60 °C",
    colors: [["Matte Sapphire Blue", "#0163A6"], ["Matte Forest Green", "#60AD70"], ["Matte Savannah Yellow", "#F3C432"], ["Matte Sunrise Orange", "#F88B17"], ["Matte Lava Red", "#ED2F2E"], ["Matte Fossil Grey", "#8A8C94"], ["Matte Cotton White", "#F4EFEB"], ["Matte Charcoal Black", "#2F2E30"]],
  }),
  filament({
    brand: "Polymaker", name: "Panchroma Silk PLA", material: "Silk PLA", short: S.silk,
    source: "https://shop.polymaker.com/products/silk-pla", printTemp: "190 - 230 °C", bedTemp: "25 - 60 °C",
    colors: [["Silk Bronze", "#AF6B4C"], ["Silk Gold", "#C49449"], ["Silk Silver", "#BCC2C8"], ["Silk Red", "#C1443F"], ["Silk Blue", "#4999C9"], ["Silk Green", "#55B687"], ["Silk Purple", "#786BB0"], ["Silk White", "#DFE4E4"]],
  }),
  filament({
    brand: "Polymaker", name: "PETG", material: "PETG", short: S.petg,
    source: "https://shop.polymaker.com/products/petg", printTemp: "240 - 260 °C", bedTemp: "60 - 70 °C",
    colors: [["Green", "#38B837"], ["Blue", "#1B3B99"], ["Red", "#C23320"], ["Orange", "#DC7C40"], ["Yellow", "#FBE95C"], ["White", "#F8FAF8"], ["Grey", "#A7AEB2"], ["Dark Grey", "#363D40"]],
  }),
  filament({
    brand: "Polymaker", name: "ASA", material: "ASA", short: S.asa,
    source: "https://shop.polymaker.com/products/asa", printTemp: "230 - 260 °C", bedTemp: "75 - 95 °C",
    colors: [["Orange", "#F37716"], ["Yellow", "#EEC000"], ["Green", "#2E784D"], ["Blue", "#003576"], ["Red", "#D82B1C"], ["Grey", "#8D8E92"], ["White", "#DBD7D6"], ["Black", "#17161A"]],
  }),
  filament({
    brand: "Polymaker", name: "PolyFlex TPU95", material: "TPU", short: S.tpu,
    source: "https://shop.polymaker.com/products/polyflex-tpu95", printTemp: "210 - 230 °C", bedTemp: "25 - 60 °C",
    colors: [["Polymaker Teal", "#5FB5AC"], ["Orange", "#F57517"], ["Red", "#F3442B"], ["Yellow", "#EDA900"], ["Blue", "#338CC7"], ["White", "#F0EBE8"], ["Grey", "#80837C"], ["Black", "#16161A"]],
  }),
  // Elegoo does not publish hex codes: these were sampled from the official spool photos, so they are approximate.
  filament({
    brand: "Elegoo", name: "PLA Plus", material: "PLA+", featured: true, short: S.plaplus,
    source: "https://us.elegoo.com/products/elegoo-pla-plus-3d-printer-filament-1-75mm-colored-1kg",
    colors: [["Sky Blue", "#33DAF9"], ["Neon Green", "#25EF68"], ["Yellow", "#FDEE01"], ["Orange", "#FD9337"], ["Red", "#ED4534"], ["Dark Blue", "#2632AB"], ["White", "#F4F4F4"], ["Black", "#252222"]],
  }),
  filament({
    brand: "Elegoo", name: "Rapid PETG", material: "PETG", short: S.petg,
    source: "https://us.elegoo.com/products/rapid-petg-filament-1-75mm-colored-1kg",
    colors: [["Orange", "#FBAC4D"], ["Green", "#0FBF75"], ["Blue", "#3259D9"], ["Red", "#F6554A"], ["Yellow", "#FEF262"], ["Grey", "#BFBFC0"], ["White", "#FAFAFA"], ["Black", "#242424"]],
  }),
];

export const printers: Product[] = printerList.filter((p) => !p.hidden);
export const filaments: Product[] = filamentList.filter((p) => !p.hidden);
export const products: Product[] = [...printers, ...filaments];
