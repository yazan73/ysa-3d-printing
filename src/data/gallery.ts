import credits from "./photo-credits.json" with { type: "json" };
import { img } from "./img";
import type { Img, L } from "./types";

/* ==========================================================================
   GALLERY "Our work"

   These are PLACEHOLDERS: free-licence photos of 3D printing, shown until
   YSA's own photos are ready.

   TO SWAP IN REAL PHOTOS:
   1. Put your photos in assets-src/ysa/ (for example assets-src/ysa/work-01.jpg)
   2. Run:  npm run images
   3. Replace the lines below with:  own("ysa/work-01", { ar: "...", en: "..." }),
   ========================================================================== */

type Credit = { sourceUrl: string; author: string; license: string };

function stock(key: string, alt: L): Img {
  const c = (credits as Record<string, Credit>)[key];
  return img(key, alt, { sourceUrl: c?.sourceUrl ?? "", license: c ? `${c.license} · ${c.author}` : "", kind: "photo", placeholder: true });
}

/** A photo taken by YSA. */
export function own(key: string, alt: L): Img {
  return img(key, alt, { sourceUrl: "", license: "© YSA 3D Printing", kind: "photo" });
}

export const gallery: Img[] = [
  stock("custom/gallery/gallery-03", { ar: "طابعة ثلاثية الأبعاد تطبع قطعة برتقالية بإضاءة ورشة", en: "A 3D printer printing an orange part in workshop light" }),
  stock("custom/gallery/gallery-01", { ar: "رأس طابعة وفوهة فوق قطعة حمراء صغيرة", en: "A print head and nozzle above a small red part" }),
  stock("custom/hero/hero-01", { ar: "مزهرية حلزونية مطبوعة بفيلامنت متدرّج الألوان", en: "A spiral vase printed in colour-shifting filament" }),
  stock("custom/gallery/gallery-06", { ar: "لقطة مقرّبة لفوهة طابعة ساخنة", en: "A close-up of a hot printer nozzle" }),
  stock("custom/gallery/gallery-02", { ar: "طابعة تبني قطعة حمراء طبقة فوق طبقة", en: "A printer building a red part layer by layer" }),
  stock("custom/hero/hero-03", { ar: "مجسم مطبوع بأسلوب منخفض المضلعات على طاولة الطابعة", en: "A low-poly printed sculpture on a printer bed" }),
  stock("custom/gallery/gallery-07", { ar: "منحوتة مسننات متداخلة مطبوعة بتقنية ثلاثية الأبعاد", en: "A 3D-printed sculpture of interlocked gears" }),
  stock("custom/gallery/gallery-04", { ar: "فوهة الطابعة فوق قطعتين برتقاليتين", en: "A printer hot end above two orange parts" }),
  stock("custom/gallery/gallery-05", { ar: "طابعة تطبع مزهرية صفراء مضلّعة", en: "A printer making a yellow faceted vase" }),
];
