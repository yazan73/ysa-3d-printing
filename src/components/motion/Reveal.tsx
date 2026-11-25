import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { useReveal } from "@/lib/reveal";

type Props = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  /** fade: rise + fade. layers: clip from the bottom like printed layers. drop: spool landing on a rack. */
  kind?: "fade" | "layers" | "drop";
  /** Position in a staggered group (cards stagger 70ms). */
  i?: number;
  /** Extra delay in milliseconds. */
  delay?: number;
  children?: ReactNode;
};

/**
 * Reveals its content the first time it scrolls into view.
 * The animation is pure CSS (transform, opacity, clip-path only) and is switched
 * off automatically without JavaScript and in reduced-motion mode.
 */
export function Reveal({ as: Tag = "div", kind = "fade", i, delay, style, children, ...rest }: Props) {
  const ref = useReveal<HTMLElement>();
  const vars = { ...(i != null ? { "--i": i } : {}), ...(delay != null ? { "--delay": `${delay}ms` } : {}), ...style } as CSSProperties;
  return (
    <Tag ref={ref} data-reveal={kind} style={vars} {...rest}>
      {children}
    </Tag>
  );
}
