import { customPrints, findCustom } from "./customPrints";
import { gallery } from "./gallery";
import { img } from "./img";
import { filaments, printers, products } from "./products";
import type { Img, L } from "./types";

export { customPrints, findCustom, gallery, filaments, printers, products };

export const findProduct = (code: string) => products.find((p) => p.code.toLowerCase() === code.toLowerCase());

export const featuredPrinters = printers.filter((p) => p.featured);

/** Looks up anything with a code (used by the inquiry list for names and thumbnails). */
export function findItem(code: string): { name: L; img?: Img; hex?: string; kind: "printer" | "filament" | "custom" } | null {
  const p = findProduct(code);
  if (p) return { name: p.name, img: p.images[0], hex: p.colors?.[0]?.hex, kind: p.category };
  const c = findCustom(code);
  if (c) return { name: c.title, img: c.images[0], kind: "custom" };
  return null;
}

/** The hero object: a render of the YSA signature vase (made by scripts/poster.mjs). */
export const heroPoster: Img = img(
  "hero/vase",
  { ar: "مزهرية حلزونية مطبوعة بتقنية ثلاثية الأبعاد بطبقات واضحة", en: "A spiral 3D-printed vase with visible layer lines" },
  { sourceUrl: "", license: "YSA artwork made for this site (3D render)", kind: "art" },
);

/** The finished object at the end of the Idea-to-Object story (same vase). */
export const ideaObject: Img = heroPoster;

/**
 * Numbers for "Why YSA". HONESTY RULE: these are counted from this catalogue,
 * nothing is typed in by hand.
 */
export const stats = {
  materials: new Set(filaments.map((f) => f.material)).size,
  colors: new Set(filaments.flatMap((f) => (f.colors ?? []).map((c) => `${f.code}:${c.hex}`))).size,
  printers: printers.length,
  ideas: customPrints.length,
};
