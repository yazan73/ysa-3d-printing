import { useEffect, useRef } from "react";

/* One shared IntersectionObserver for every reveal on the page.
   The actual animation is CSS (see "Reveal system" in globals.css): this only
   adds the class `is-in` once, the first time an element scrolls into view. */

let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return null;
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -7% 0px", threshold: 0.08 },
  );
  return observer;
}

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = getObserver();
    if (!io) {
      el.classList.add("is-in");
      return;
    }
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  return ref;
}

/** Plays a reveal again (used by the "replay" buttons in the design system). */
export function replayReveal(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove("is-in");
  void el.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
}

/** Runs a callback when the browser is idle (or soon after, where unsupported). */
export function whenIdle(cb: () => void, timeout = 1200): () => void {
  if (typeof window === "undefined") return () => {};
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(cb, 200);
  return () => window.clearTimeout(id);
}

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
