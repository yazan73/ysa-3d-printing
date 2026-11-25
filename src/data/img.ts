import manifest from "./images.generated.json" with { type: "json" };
import type { Img, L } from "./types";

type Entry = { w: number; h: number; widths: number[]; lqip: string; svg?: boolean };
const entries = manifest as Record<string, Entry>;

/**
 * Builds an image record from its key.
 * The key is the path of the source file inside assets-src/, without the
 * extension: assets-src/custom/tea/tea-01.jpg -> "custom/tea/tea-01".
 *
 * TO REPLACE A PICTURE: put the new file in assets-src/ under the same name
 * (or change the key here), then run `npm run images`.
 */
export function img(key: string, alt: L, meta: { sourceUrl: string; license: string; kind?: Img["kind"]; placeholder?: boolean }): Img {
  const e = entries[key];
  if (!e) return placeholder(alt);
  return {
    src: `/images/${key}`,
    alt,
    lqip: e.lqip,
    width: e.w,
    height: e.h,
    widths: e.widths,
    svg: e.svg,
    kind: meta.kind ?? "photo",
    sourceUrl: meta.sourceUrl,
    license: meta.license,
    placeholder: meta.placeholder,
  };
}

/** Branded stand-in used when a picture is missing, so nothing ever breaks. */
export function placeholder(alt: L): Img {
  return {
    src: "/images/placeholder",
    alt,
    lqip: "",
    width: 800,
    height: 1000,
    widths: [],
    svg: true,
    kind: "art",
    sourceUrl: "",
    license: "YSA placeholder artwork",
    placeholder: true,
  };
}

export const hasImage = (key: string) => key in entries;
