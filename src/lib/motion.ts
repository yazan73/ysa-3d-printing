// Motion tokens. Every animation in the site uses these so the whole thing
// feels like one continuous movement. Keep in sync with src/styles/tokens.css.
export const ease = {
  luxe: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  snappy: [0.32, 0.72, 0, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** The same curves as CSS strings. */
export const cssEase = {
  luxe: "cubic-bezier(0.22,1,0.36,1)",
  inOut: "cubic-bezier(0.65,0,0.35,1)",
  snappy: "cubic-bezier(0.32,0.72,0,1)",
} as const;

/** Closest built-in GSAP eases (GSAP needs CustomEase to take cubic-bezier values). */
export const gsapEase = { luxe: "expo.out", inOut: "power3.inOut", snappy: "power4.out" } as const;

/** Seconds. */
export const duration = { xs: 0.2, sm: 0.35, md: 0.6, lg: 0.9, xl: 1.4 } as const;

/** Seconds. Arabic text is split by word or line only, never by character. */
export const stagger = { chars: 0.015, words: 0.04, cards: 0.07 } as const;

export const spring = {
  soft: { type: "spring", stiffness: 120, damping: 20 },
  ui: { type: "spring", stiffness: 400, damping: 30 },
} as const;

export const transition = {
  xs: { duration: duration.xs, ease: ease.snappy },
  sm: { duration: duration.sm, ease: ease.luxe },
  md: { duration: duration.md, ease: ease.luxe },
  lg: { duration: duration.lg, ease: ease.luxe },
  xl: { duration: duration.xl, ease: ease.luxe },
} as const;

/** Limits the art direction sets on movement. */
export const limits = { tiltDeg: 8, parallax: 0.1, pressScale: 0.97, imageZoomFrom: 1.08 } as const;
