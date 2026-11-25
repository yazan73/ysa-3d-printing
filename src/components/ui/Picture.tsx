import type { CSSProperties } from "react";
import type { Img } from "@/data/types";
import { useLang } from "@/i18n";

type Props = {
  img: Img;
  /** The `sizes` attribute: how wide the picture is shown at each screen width. */
  sizes?: string;
  className?: string;
  /** Only for the single most important image above the fold. */
  priority?: boolean;
  fit?: "cover" | "contain";
  style?: CSSProperties;
  /** Decorative images get an empty alt. */
  decorative?: boolean;
  draggable?: boolean;
};

/**
 * Responsive image: AVIF first, WebP fallback, three widths, fixed width/height
 * (no layout shift) and a tiny blurred placeholder shown while it loads.
 */
export function Picture({ img, sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 92vw", className = "", priority, fit = "cover", style, decorative, draggable = false }: Props) {
  const lang = useLang();
  const alt = decorative ? "" : img.alt[lang];
  const common = {
    alt,
    width: img.width,
    height: img.height,
    loading: priority ? ("eager" as const) : ("lazy" as const),
    decoding: priority ? ("sync" as const) : ("async" as const),
    draggable,
    className: `${fit === "cover" ? "object-cover" : "object-contain"} ${className}`,
    style: { backgroundImage: img.lqip ? `url(${img.lqip})` : undefined, backgroundSize: fit === "cover" ? "cover" : "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat", ...style },
  };

  if (img.svg) return <img src={`${img.src}.svg`} {...common} />;

  const set = (ext: string) => img.widths.map((w) => `${img.src}-${w}.${ext} ${w}w`).join(", ");
  const fallback = img.widths.includes(960) ? 960 : img.widths[img.widths.length - 1];
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img src={`${img.src}-${fallback}.webp`} {...(priority ? { fetchpriority: "high" } : {})} {...common} />
    </picture>
  );
}
