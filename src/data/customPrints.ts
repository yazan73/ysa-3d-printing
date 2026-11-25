import credits from "./photo-credits.json" with { type: "json" };
import { img } from "./img";
import { categoryCode } from "./labels";
import type { CustomCategory, CustomPrint, Img, L } from "./types";

/* ==========================================================================
   CUSTOM PRINT EXAMPLES  (the "What can we print for you?" gallery)

   HOW TO ADD AN ITEM (no coding needed):
   1. Put the photo in assets-src/custom/<category>/, e.g. assets-src/custom/car/car-05.jpg
   2. Run:  npm run images
   3. Copy one of the item(...) blocks below, paste it in the right category,
      and change the texts. The code (YSA-CP-CAR-05) is numbered automatically
      by position, so ADD NEW ITEMS AT THE END of their category to keep
      existing codes unchanged.
   TO REMOVE AN ITEM: delete its item(...) block. (Codes after it will shift,
   so prefer replacing the photo and text instead.)

   Photo rules: only YSA's own photos or free-licence photos. Never use
   copyrighted characters (Disney, Pokémon, anime...).
   ========================================================================== */

type Credit = { sourceUrl: string; author: string; license: string };
const creditOf = (key: string): Credit | undefined => (credits as Record<string, Credit>)[key];

/** A free-licence photo found online (credit is read from photo-credits.json). */
function photo(key: string, alt: L): Img {
  const c = creditOf(key);
  return img(key, alt, { sourceUrl: c?.sourceUrl ?? "", license: c ? `${c.license} · ${c.author}` : "", kind: "photo", placeholder: true });
}

/** Artwork made for this site (calligraphy previews, branded placeholders). */
function art(key: string, alt: L, placeholder = false): Img {
  return img(key, alt, { sourceUrl: "", license: "YSA artwork made for this site", kind: "art", placeholder });
}

type Draft = Omit<CustomPrint, "code" | "category">;
const counters: Partial<Record<CustomCategory, number>> = {};

function item(category: CustomCategory, draft: Draft): CustomPrint {
  const n = (counters[category] = (counters[category] ?? 0) + 1);
  return { code: `YSA-CP-${categoryCode[category]}-${String(n).padStart(2, "0")}`, category, ...draft };
}

export const customPrints: CustomPrint[] = [
  /* ------------------------------ Tea & coffee ------------------------------ */
  item("tea", {
    title: { ar: "فناجين بتصاميم نحتية", en: "Sculptural cups" },
    description: { ar: "فناجين بأشكال ما بتلاقيها بالسوق. منصمّم الشكل يلي ببالك.", en: "Cups in shapes you won't find in shops. We model the form you have in mind." },
    materials: ["PETG", "PLA"],
    sizeHint: "6-9 cm",
    featured: true,
    images: [photo("custom/tea/tea-01", { ar: "ستة فناجين بيضاء بأشكال نحتية مطبوعة بتقنية ثلاثية الأبعاد", en: "Six white 3D-printed cups with sculptural shapes" })],
  }),
  item("tea", {
    title: { ar: "أباريق صغيرة للزينة", en: "Mini decorative teapots" },
    description: { ar: "مجسمات أباريق صغيرة لركن الشاي أو كهدية لمحبّي الشاي.", en: "Small teapot models for the tea corner, or as a gift for a tea lover." },
    materials: ["PLA"],
    sizeHint: "5-8 cm",
    images: [photo("custom/tea/tea-02", { ar: "إبريقان صغيران ملوّنان مطبوعان بتقنية ثلاثية الأبعاد", en: "Two small colourful 3D-printed teapots" })],
  }),
  item("tea", {
    title: { ar: "قواعد أكواب بتصميمك", en: "Coasters in your design" },
    description: { ar: "قواعد للأكواب باسمك أو بنقشة بتحبها، بطقم كامل مع حامل.", en: "Coasters with your name or a pattern you like, as a full set with a holder." },
    materials: ["PETG", "PLA"],
    sizeHint: "9-10 cm",
    images: [art("custom/tea/tea-ph-01", { ar: "رسم توضيحي لكوب على قاعدة", en: "Illustration of a cup on a coaster" }, true)],
  }),
  item("tea", {
    title: { ar: "حامل كبسولات قهوة", en: "Coffee capsule holder" },
    description: { ar: "حامل مرتّب للكبسولات أو أكياس الشاي على قياس ركن القهوة عندك.", en: "A tidy holder for capsules or tea bags, sized to your coffee corner." },
    materials: ["PETG", "PLA"],
    sizeHint: "10-25 cm",
    images: [art("custom/tea/tea-ph-02", { ar: "رسم توضيحي لكوب قهوة", en: "Illustration of a coffee cup" }, true)],
  }),

  /* ------------------------------ Car dashboard ----------------------------- */
  item("car", {
    title: { ar: "حامل موبايل للتابلو", en: "Dashboard phone mount" },
    description: { ar: "حامل على قياس موبايلك وفتحة المكيّف بسيارتك.", en: "A mount sized to your phone and your car's air vent." },
    materials: ["PETG", "ASA"],
    sizeHint: "8-12 cm",
    featured: true,
    images: [art("custom/car/car-01", { ar: "رسم توضيحي لحامل موبايل على تابلو السيارة", en: "Illustration of a phone mount on a car dashboard" }, true)],
  }),
  item("car", {
    title: { ar: "لوحة اسم للتابلو", en: "Dashboard name plate" },
    description: { ar: "اسمك أو عبارة بتحبها بحروف بارزة بتثبت على التابلو.", en: "Your name or a phrase you love in raised letters, fixed on the dashboard." },
    materials: ["ASA", "PETG"],
    sizeHint: "10-18 cm",
    images: [art("custom/car/car-02", { ar: "رسم توضيحي لقطعة على تابلو السيارة", en: "Illustration of a dashboard piece" }, true)],
  }),
  item("car", {
    title: { ar: "منظّم لحامل الأكواب", en: "Cup-holder organiser" },
    description: { ar: "قطعة بتركب بحامل الأكواب وبتنظّم المفاتيح والعملات والكروت.", en: "An insert for the cup holder that sorts keys, coins and cards." },
    materials: ["PETG", "ASA"],
    sizeHint: "7-9 cm",
    images: [art("custom/car/car-03", { ar: "رسم توضيحي لقطعة داخل السيارة", en: "Illustration of a car interior piece" }, true)],
  }),
  item("car", {
    title: { ar: "قطع صغيرة بديلة للسيارة", en: "Small replacement car parts" },
    description: { ar: "كبسة، غطا، أو مشبك مكسور وما عم تلاقيه؟ منقيسه ومنطبعه.", en: "A broken clip, cap or knob you can't find? We measure it and print it." },
    materials: ["ASA", "PETG", "TPU"],
    sizeHint: "1-10 cm",
    images: [art("custom/car/car-04", { ar: "رسم توضيحي لقطعة غيار للسيارة", en: "Illustration of a car spare part" }, true)],
  }),

  /* ------------------------- Characters & figurines ------------------------- */
  item("characters", {
    title: { ar: "مجسم ثعلب ملوّن", en: "Multi-colour fox figurine" },
    description: { ar: "مجسم صغير بعدة ألوان بدون دهان. مناسب لمكتب أو رف.", en: "A small figurine in several colours with no paint. Great for a desk or shelf." },
    materials: ["PLA", "Matte PLA"],
    sizeHint: "6-10 cm",
    featured: true,
    images: [photo("custom/characters/characters-01", { ar: "مجسم ثعلب كرتوني مطبوع بعدة ألوان", en: "A 3D-printed cartoon fox figurine in several colours" })],
  }),
  item("characters", {
    title: { ar: "تنّين صغير", en: "Little dragon" },
    description: { ar: "تنّين ظريف بألوان من اختيارك. هدية حلوة للأطفال.", en: "A cute dragon in colours you choose. A sweet gift for kids." },
    materials: ["PLA"],
    sizeHint: "6-10 cm",
    images: [photo("custom/characters/characters-02", { ar: "مجسم تنّين أخضر صغير مطبوع بتقنية ثلاثية الأبعاد", en: "A small green 3D-printed dragon figurine" })],
  }),
  item("characters", {
    title: { ar: "خروف للزينة", en: "Decorative sheep" },
    description: { ar: "مجسم حيوان لطيف للزينة، ومنطبع أي حيوان بتحبه.", en: "A friendly animal figure for decor. We print any animal you like." },
    materials: ["PLA", "Matte PLA"],
    sizeHint: "5-9 cm",
    images: [photo("custom/characters/characters-03", { ar: "مجسم خروف كرتوني مطبوع بعدة ألوان", en: "A 3D-printed cartoon sheep figurine in several colours" })],
  }),
  item("characters", {
    title: { ar: "بطريق صغير", en: "Little penguin" },
    description: { ar: "مجسم بطريق بألوان واضحة وتفاصيل ناعمة.", en: "A penguin figurine with clean colours and soft detail." },
    materials: ["PLA"],
    sizeHint: "5-9 cm",
    images: [photo("custom/characters/characters-04", { ar: "مجسم بطريق أبيض وأسود مطبوع بتقنية ثلاثية الأبعاد", en: "A black-and-white 3D-printed penguin figurine" })],
  }),
  item("characters", {
    title: { ar: "تنّين متحرّك المفاصل", en: "Articulated dragon" },
    description: { ar: "بينطبع قطعة وحدة وبيتحرك من أول لحظة. بألوان حريرية لامعة.", en: "Printed in one piece and it moves straight away. Lovely in glossy silk colours." },
    materials: ["Silk PLA", "PLA"],
    sizeHint: "20-40 cm",
    images: [photo("custom/characters/characters-05", { ar: "تنّين ذهبي متحرّك المفاصل مطبوع بتقنية ثلاثية الأبعاد", en: "A golden articulated 3D-printed dragon" })],
  }),
  item("characters", {
    title: { ar: "طقم شطرنج", en: "Chess set" },
    description: { ar: "طقم كامل بلونين، بتصميم كلاسيكي أو بتصميم خاص فيك.", en: "A full set in two colours, classic or in your own design." },
    materials: ["PLA", "PETG"],
    sizeHint: "4-9 cm",
    images: [photo("custom/characters/characters-06", { ar: "قطع شطرنج بيضاء وسوداء مطبوعة على طاولة الطابعة", en: "Black and white 3D-printed chess pieces on a printer bed" })],
  }),

  /* --------------------------- Islamic calligraphy -------------------------- */
  item("islamic", {
    title: { ar: "أبو بكر الصديق رضي الله عنه", en: "Abu Bakr al-Siddiq, may Allah be pleased with him" },
    description: { ar: "الاسم بخط عربي بارز على قاعدة، باللون والحجم يلي بتختاره.", en: "The name in raised Arabic lettering on a stand, in the colour and size you choose." },
    materials: ["PLA", "Silk PLA", "Matte PLA"],
    sizeHint: "15-30 cm",
    featured: true,
    images: [art("custom/islamic/islamic-01", { ar: "اسم أبو بكر الصديق رضي الله عنه بخط عربي بارز على قاعدة", en: "The name Abu Bakr al-Siddiq in raised Arabic calligraphy on a stand" })],
  }),
  item("islamic", {
    title: { ar: "عمر بن الخطاب رضي الله عنه", en: "Umar ibn al-Khattab, may Allah be pleased with him" },
    description: { ar: "الاسم بخط عربي بارز على قاعدة، باللون والحجم يلي بتختاره.", en: "The name in raised Arabic lettering on a stand, in the colour and size you choose." },
    materials: ["PLA", "Silk PLA", "Matte PLA"],
    sizeHint: "15-30 cm",
    images: [art("custom/islamic/islamic-02", { ar: "اسم عمر بن الخطاب رضي الله عنه بخط عربي بارز على قاعدة", en: "The name Umar ibn al-Khattab in raised Arabic calligraphy on a stand" })],
  }),
  item("islamic", {
    title: { ar: "عثمان بن عفان رضي الله عنه", en: "Uthman ibn Affan, may Allah be pleased with him" },
    description: { ar: "الاسم بخط عربي بارز على قاعدة، باللون والحجم يلي بتختاره.", en: "The name in raised Arabic lettering on a stand, in the colour and size you choose." },
    materials: ["PLA", "Silk PLA", "Matte PLA"],
    sizeHint: "15-30 cm",
    images: [art("custom/islamic/islamic-03", { ar: "اسم عثمان بن عفان رضي الله عنه بخط عربي بارز على قاعدة", en: "The name Uthman ibn Affan in raised Arabic calligraphy on a stand" })],
  }),
  item("islamic", {
    title: { ar: "علي بن أبي طالب رضي الله عنه", en: "Ali ibn Abi Talib, may Allah be pleased with him" },
    description: { ar: "الاسم بخط عربي بارز على قاعدة، باللون والحجم يلي بتختاره.", en: "The name in raised Arabic lettering on a stand, in the colour and size you choose." },
    materials: ["PLA", "Silk PLA", "Matte PLA"],
    sizeHint: "15-30 cm",
    images: [art("custom/islamic/islamic-04", { ar: "اسم علي بن أبي طالب رضي الله عنه بخط عربي بارز على قاعدة", en: "The name Ali ibn Abi Talib in raised Arabic calligraphy on a stand" })],
  }),

  /* ---------------------------------- Gifts --------------------------------- */
  item("gifts", {
    title: { ar: "أحواض زرع مضلّعة", en: "Ribbed planters" },
    description: { ar: "أحواض للنباتات بالحجم واللون يلي بيلبق لبيتك.", en: "Planters in the size and colour that suit your home." },
    materials: ["PETG", "PLA"],
    sizeHint: "10-20 cm",
    featured: true,
    images: [photo("custom/gifts/gifts-01", { ar: "حوضا زرع مضلّعان مطبوعان بتقنية ثلاثية الأبعاد على رف", en: "Two ribbed 3D-printed planters on a shelf" })],
  }),
  item("gifts", {
    title: { ar: "غطاء مصباح مموّج", en: "Wavy lamp shade" },
    description: { ar: "غطاء إضاءة بيطلّع ضو ناعم من بين الطبقات.", en: "A lamp shade that lets soft light glow through its layers." },
    materials: ["PLA", "PETG"],
    sizeHint: "15-25 cm",
    images: [photo("custom/gifts/gifts-02", { ar: "مصباح طاولة بغطاء أبيض مموّج مطبوع بتقنية ثلاثية الأبعاد", en: "A table lamp with a white wavy 3D-printed shade" })],
  }),
  item("gifts", {
    title: { ar: "ميداليات مفاتيح", en: "Keychains" },
    description: { ar: "ميداليات بالاسم أو بالشكل يلي بتحبه. مناسبة للتوزيعات.", en: "Keychains with a name or any shape you like. Ideal as giveaways." },
    materials: ["PLA", "PETG", "TPU"],
    sizeHint: "4-7 cm",
    images: [photo("custom/gifts/gifts-03", { ar: "ميداليات مفاتيح ملوّنة مطبوعة معلّقة على ستاند", en: "Colourful 3D-printed keychains hanging on a stand" })],
  }),
  item("gifts", {
    title: { ar: "مزهرية حلزونية", en: "Spiral vase" },
    description: { ar: "مزهرية بطبقات واضحة ولفّة حلزونية. قطعة ديكور بتلفت النظر.", en: "A vase with visible layers and a spiral twist. Decor that catches the eye." },
    materials: ["PLA", "Silk PLA", "PETG"],
    sizeHint: "15-25 cm",
    images: [photo("custom/gifts/gifts-04", { ar: "مزهرية بيضاء بزعانف حلزونية مطبوعة بتقنية ثلاثية الأبعاد", en: "A white 3D-printed vase with twisting fins" })],
  }),
  item("gifts", {
    title: { ar: "مزهرية شبكية", en: "Mesh vase" },
    description: { ar: "مزهرية بسطح شبكي ما بينعمل إلا بالطباعة ثلاثية الأبعاد.", en: "A vase with a mesh surface that only 3D printing can make." },
    materials: ["PLA", "PETG"],
    sizeHint: "12-20 cm",
    images: [photo("custom/gifts/gifts-06", { ar: "مزهرية برتقالية بسطح شبكي مطبوعة بتقنية ثلاثية الأبعاد", en: "An orange 3D-printed vase with a diamond mesh surface" })],
  }),

  /* ---------------------------- Home & spare parts -------------------------- */
  item("home", {
    title: { ar: "مسننات وقطع ميكانيكية", en: "Gears and mechanical parts" },
    description: { ar: "مسنن مكسور بجهاز؟ منقيسه ومنطبع بديل بنفس القياس.", en: "A broken gear in a machine? We measure it and print a matching replacement." },
    materials: ["PETG", "ABS", "ASA"],
    sizeHint: "2-15 cm",
    featured: true,
    images: [photo("custom/home/home-01", { ar: "مجموعة مسننات وقطع ميكانيكية مطبوعة بتقنية ثلاثية الأبعاد", en: "A set of 3D-printed gears and mechanical parts" })],
  }),
  item("home", {
    title: { ar: "لوح تعليق ومنظّم مكتب", en: "Pegboard and desk organiser" },
    description: { ar: "لوح تعليق مع علّاقات ومنظّم على قياس مكتبك.", en: "A pegboard with hooks and an organiser sized to your desk." },
    materials: ["PLA", "PETG"],
    sizeHint: "15-30 cm",
    images: [photo("custom/home/home-02", { ar: "لوح تعليق أبيض ومنظّم مكتب مطبوعان بتقنية ثلاثية الأبعاد", en: "A white 3D-printed pegboard and desk organiser" })],
  }),
  item("home", {
    title: { ar: "منظّم أدراج بالقياس", en: "Made-to-measure drawer organiser" },
    description: { ar: "علب بتركب ببعضها وبتنظّم الدرج على قياسه بالضبط.", en: "Bins that lock together and organise a drawer to its exact size." },
    materials: ["PLA", "PETG"],
    sizeHint: "4-40 cm",
    images: [photo("custom/home/home-03", { ar: "درج منظّم بعلب مطبوعة بتقنية ثلاثية الأبعاد", en: "A drawer organised with 3D-printed bins" })],
  }),
  item("home", {
    title: { ar: "صينية وحامل أغراض", en: "Tray and holder" },
    description: { ar: "صينية بفتحات سداسية للمفاتيح والأغراض الصغيرة.", en: "A tray with hexagonal cut-outs for keys and small things." },
    materials: ["PLA", "PETG"],
    sizeHint: "10-20 cm",
    images: [photo("custom/home/home-04", { ar: "صينية سوداء بفتحات سداسية مطبوعة بتقنية ثلاثية الأبعاد", en: "A black 3D-printed tray with hexagonal cut-outs" })],
  }),
  item("home", {
    title: { ar: "أغطية أرجل الطاولات", en: "Table-leg tips" },
    description: { ar: "غطا ضايع أو مكسور؟ منطبعه على قياس رجل الطاولة أو الكرسي.", en: "A lost or broken tip? We print one to fit the table or chair leg." },
    materials: ["TPU", "PETG"],
    sizeHint: "2-5 cm",
    images: [photo("custom/home/home-05", { ar: "غطاءان لأرجل الطاولة مطبوعان بجانب رجل طاولة", en: "Two 3D-printed table-leg tips beside a table leg" })],
  }),
  item("home", {
    title: { ar: "قطع بديلة صغيرة", en: "Small replacement parts" },
    description: { ar: "قطعة بلاستيك صغيرة وقّفتلك جهاز كامل؟ منطبع بديلها.", en: "One small plastic part stopped a whole device? We print its replacement." },
    materials: ["PETG", "ABS"],
    sizeHint: "1-8 cm",
    images: [photo("custom/home/home-07", { ar: "أربع قطع بديلة صغيرة مطبوعة على مكتب خشبي", en: "Four small 3D-printed replacement parts on a wooden desk" })],
  }),
];

export const findCustom = (code: string) => customPrints.find((c) => c.code.toLowerCase() === code.toLowerCase());
