import { useEffect, useState } from "react";

/**
 * Device tiers.
 *  full    : everything on (R3F hero, blur, full network canvas, Lenis, scrub)
 *  lite    : low-end phones or data saver. No R3F (poster instead), fewer nodes, no blur
 *  reduced : prefers-reduced-motion. No Lenis, no scrub or parallax, simple fades only
 *
 * The first decision is made by the inline script in index.html (so CSS can react
 * before first paint). This module reads the same signals for JavaScript.
 */
export type Tier = "full" | "lite" | "reduced";

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

export function detectTier(): Tier {
  if (typeof window === "undefined") return "lite";
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";
    const n = navigator as NavigatorHints;
    const saveData = !!n.connection?.saveData;
    const slowNet = /(^|-)2g$/.test(n.connection?.effectiveType ?? "");
    const fewCores = !!n.hardwareConcurrency && n.hardwareConcurrency <= 4;
    const lowMemory = !!n.deviceMemory && n.deviceMemory <= 4;
    if (saveData || slowNet || fewCores || lowMemory) return "lite";
  } catch {
    return "lite";
  }
  return "full";
}

let cached: Tier | null = null;
export function getTier(): Tier {
  if (typeof window === "undefined") return "lite";
  return (cached ??= detectTier());
}

/** null on the server and during hydration, then the real tier. */
export function useTier(): Tier | null {
  const [tier, setTier] = useState<Tier | null>(null);
  useEffect(() => {
    setTier(getTier());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      cached = null;
      setTier(getTier());
    };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return tier;
}

export function isFinePointer(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  } catch {
    return false;
  }
}

export function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(isFinePointer()), []);
  return fine;
}

export function useMediaQuery(query: string): boolean {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, [query]);
  return match;
}

/** In-app browsers (Instagram, Facebook, TikTok). Used only for small layout safety choices. */
export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Instagram|FBAN|FBAV|FB_IAB|TikTok|Line\//i.test(navigator.userAgent);
}
