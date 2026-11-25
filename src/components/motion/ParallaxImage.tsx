import { useEffect, useRef, type ReactNode } from "react";
import { getTier } from "@/lib/device";
import { limits } from "@/lib/motion";

/* One scroll loop drives every parallax element on the page. Elements are only
   updated while they are on screen, and only `transform` is written. */

type Item = { el: HTMLElement; amount: number; visible: boolean };
const items = new Set<Item>();
let raf = 0;
let io: IntersectionObserver | null = null;

function frame() {
  raf = 0;
  const vh = window.innerHeight;
  items.forEach((item) => {
    if (!item.visible) return;
    const r = item.el.parentElement!.getBoundingClientRect();
    // -1 when the block is just below the screen, +1 when it has just left the top
    const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
    item.el.style.transform = `translate3d(0, ${(p * item.amount * r.height).toFixed(1)}px, 0)`;
  });
}
const request = () => {
  if (!raf) raf = requestAnimationFrame(frame);
};

function register(item: Item) {
  if (!io) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        items.forEach((it) => {
          if (it.el.parentElement === e.target) it.visible = e.isIntersecting;
        });
      });
      request();
    });
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
  }
  items.add(item);
  io.observe(item.el.parentElement!);
  request();
  return () => {
    items.delete(item);
    if (item.el.parentElement) io?.unobserve(item.el.parentElement);
  };
}

/**
 * Slow parallax for the content inside a clipped frame (max 8 to 12 percent).
 * Full tier only: lite and reduced tiers get a static image.
 */
export function ParallaxImage({ children, amount = limits.parallax, className }: { children: ReactNode; amount?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || getTier() !== "full" || !("IntersectionObserver" in window)) return;
    el.style.scale = String(1 + Math.min(amount, 0.12) * 2);
    const cleanup = register({ el, amount: Math.min(amount, 0.12), visible: false });
    return () => {
      cleanup();
      el.style.transform = "";
      el.style.scale = "";
    };
  }, [amount]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Drifts a decorative element (a section light) a little as the page scrolls. */
export function Drift({ amount = 0.08, className }: { amount?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || getTier() !== "full" || !("IntersectionObserver" in window)) return;
    return register({ el, amount, visible: false });
  }, [amount]);
  return <div ref={ref} className={className} aria-hidden="true" />;
}
