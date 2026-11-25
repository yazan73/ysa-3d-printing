import { useEffect, useRef } from "react";
import { useT } from "@/i18n";

/**
 * Global print-progress bar: a 2px gradient line across the top that fills with
 * scroll progress, with the orange nozzle dot at its tip and a tiny mono label
 * ("Printing… 47%") that shows while scrolling and fades when idle.
 */
export function PrintProgress() {
  const { t } = useT();
  const bar = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let idle = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      if (tip.current) tip.current.style.transform = `translate3d(calc(${(p * 100).toFixed(2)}vw * var(--dir)), 0, 0)`;
      if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
      if (label.current && window.scrollY > 80) label.current.style.opacity = "1";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (label.current) label.current.style.opacity = "0";
      }, 900);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[110]" aria-hidden="true">
      <div ref={bar} className="h-[2px] w-full" style={{ background: "var(--grad-brand)", transform: "scaleX(0)", transformOrigin: "var(--origin-start)" }} />
      <div ref={tip} className="absolute start-0 top-[-2.5px]" style={{ transform: "translate3d(0,0,0)" }}>
        <span className="nozzle block -translate-x-1/2 rtl:translate-x-1/2" />
      </div>
      <div ref={label} className="absolute end-3 top-[calc(var(--header-h)+10px)] rounded-md bg-bg-950/80 px-2 py-1 font-mono text-[0.625rem] text-teal-400 opacity-0 transition-opacity duration-sm md:end-5">
        <span className="font-body">{t("progress.label")}</span> <bdi dir="ltr" ref={pct}>0%</bdi>
      </div>
    </div>
  );
}
