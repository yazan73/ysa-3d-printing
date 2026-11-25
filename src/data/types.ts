/** A piece of text in both languages. */
export type L = { ar: string; en: string };

export type Img = {
  /** Path without size or extension, for example "/images/printers/bambu-a1". */
  src: string;
  alt: L;
  /** Tiny blurred placeholder (base64 data URI). Filled in by `npm run images`. */
  lqip: string;
  sourceUrl: string;
  license: string;
  /** Size of the largest version, so the layout never jumps. */
  width: number;
  height: number;
  /** Widths that exist on disk (480 / 960 / 1600). */
  widths: number[];
  /** "product" pictures sit on the light stage; "photo" and "art" fill their frame. */
  kind: "photo" | "product" | "art";
  /** SVG artwork is served as one file instead of AVIF/WebP sizes. */
  svg?: boolean;
  /** True while this is a branded placeholder waiting for a real YSA photo. */
  placeholder?: boolean;
};

export type MaterialId = "PLA" | "PLA+" | "Silk PLA" | "Matte PLA" | "PETG" | "TPU" | "ABS" | "ASA" | "Resin";

export type Product = {
  code: string;
  category: "printer" | "filament";
  brand: string;
  name: L;
  short: L;
  /** `valueL` is an optional translated version of the value (for words like "Enclosed"). */
  specs: { label: L; value: string; valueL?: L }[];
  colors?: { name: L; hex: string }[];
  images: Img[];
  featured?: boolean;
  inStock?: boolean;
  /** Printers: FDM or Resin. */
  tech?: "FDM" | "Resin";
  /** Filaments: material family, used by the filters and the colour wall. */
  material?: MaterialId;
  /** The official manufacturer page the specs were taken from. */
  sourceUrl?: string;
};

export type CustomCategory = "tea" | "car" | "characters" | "islamic" | "gifts" | "home";

export type CustomPrint = {
  code: string;
  category: CustomCategory;
  title: L;
  description: L;
  materials: string[];
  sizeHint?: string;
  images: Img[];
  featured?: boolean;
};

export type Faq = { id: string; q: L; a: L };

/** Anything that can go into the inquiry list. */
export type ListItem = { code: string; name: L; kind: "printer" | "filament" | "custom" };
