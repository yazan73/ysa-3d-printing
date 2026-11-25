import { useEffect, useRef } from "react";
import { getTier } from "@/lib/device";
import { duration } from "@/lib/motion";

/**
 * Counts from 0 to `value` the first time it scrolls into view.
 * The real number is in the HTML from the start, so it reads correctly
 * without JavaScript, for search engines and for screen readers.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || getTier() === "reduced" || !("IntersectionObserver" in window)) return;
    let raf = 0;
    let started = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        io.disconnect();
        const t0 = performance.now();
        const ms = duration.xl * 1000;
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / ms);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = String(Math.round(value * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        el.textContent = "0";
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = String(value);
    };
  }, [value]);
  return (
    <bdi dir="ltr" ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {value}
    </bdi>
  );
}
