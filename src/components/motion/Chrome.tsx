import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import { useT } from "@/i18n";
import { getTier, isFinePointer } from "@/lib/device";
import { flights, patchUi, ui } from "@/lib/stores";

/* Site-wide motion "chrome": preloader, page wipe, custom cursor, fly-to-list. */

/**
 * Preloader: the logo is printed layer by layer (see "Preloader" in globals.css).
 * It is plain HTML + CSS so it plays before any JavaScript loads. The inline
 * script in index.html decides whether it runs (first visit of a session only,
 * never in reduced-motion mode).
 */
export function Preloader() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setGone(true), 2400);
    return () => window.clearTimeout(id);
  }, []);
  if (gone) return null;
  return (
    <div className="pl" aria-hidden="true">
      <div className="pl-bands">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <div className="pl-core">
        <div className="pl-logo">
          <img className="pl-ghost" src="/brand/logo-320.webp" alt="" width={132} height={132} />
          <img className="pl-fill" src="/brand/logo-320.webp" alt="" width={132} height={132} />
          <div className="pl-nz-y">
            <div className="pl-nz-x">
              <span className="nozzle block" />
            </div>
          </div>
        </div>
        <div className="pl-meta">
          <span>YSA / 3D</span>
          {/* The inline script in index.html writes the percentage before React starts, so React must leave this text alone. */}
          <span className="pl-count" suppressHydrationWarning>
            0%
          </span>
        </div>
      </div>
    </div>
  );
}

const BANDS = 7;
const COVER_MS = 300;
const REVEAL_MS = 380;

/**
 * Page transition, the "print-bed wipe": horizontal layer bands cover the
 * screen, the page changes underneath, then the bands slide away (about 700ms).
 */
export function PageWipe() {
  const { wipe } = ui.use();
  const { pathname } = useLocation();
  const { isRTL } = useT();
  const first = useRef(true);

  // When the new page is in place, slide the bands away.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (ui.get().wipe !== "cover") return;
    patchUi({ wipe: "reveal" });
    const id = window.setTimeout(() => patchUi({ wipe: "idle" }), REVEAL_MS + 80);
    return () => window.clearTimeout(id);
  }, [pathname]);

  // Safety net: never leave the screen covered if navigation fails.
  useEffect(() => {
    if (wipe !== "cover") return;
    const id = window.setTimeout(() => ui.get().wipe === "cover" && patchUi({ wipe: "idle" }), 4000);
    return () => window.clearTimeout(id);
  }, [wipe]);

  if (wipe === "idle") return null;
  const dir = isRTL ? -1 : 1;
  return (
    <div className="pointer-events-auto fixed inset-0 z-[200] grid" style={{ gridTemplateRows: `repeat(${BANDS}, 1fr)` }} aria-hidden="true">
      {Array.from({ length: BANDS }, (_, i) => {
        const from = `translate3d(${-101 * dir}%,0,0)`;
        const out = `translate3d(${101 * dir}%,0,0)`;
        return (
          <div
            key={i}
            className="relative -my-px bg-bg-950"
            style={{
              transform: wipe === "cover" ? "translate3d(0,0,0)" : out,
              transition: `transform ${wipe === "cover" ? COVER_MS - 60 : REVEAL_MS - 60}ms cubic-bezier(0.65,0,0.35,1) ${i * (wipe === "cover" ? 9 : 10)}ms`,
              animation: wipe === "cover" ? `wipe-in ${COVER_MS - 60}ms cubic-bezier(0.65,0,0.35,1) ${i * 9}ms both` : undefined,
              ["--from" as string]: from,
            }}
          >
            <span className="absolute inset-x-0 bottom-0 h-px bg-teal-400/25" />
          </div>
        );
      })}
    </div>
  );
}

/** Small item that flies from the tapped button to the inquiry-list button. */
export function Flights() {
  const items = flights.use();
  if (!items.length) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[150]" aria-hidden="true">
      {items.map((f) => (
        <Flight key={f.id} x={f.x} y={f.y} />
      ))}
    </div>
  );
}

function Flight({ x, y }: { x: number; y: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-list-target]")).filter((t) => t.offsetParent !== null);
    const target = targets[0]?.getBoundingClientRect();
    const tx = target ? target.left + target.width / 2 : window.innerWidth / 2;
    const ty = target ? target.top + target.height / 2 : 20;
    if (!el.animate || getTier() === "reduced") return;
    el.animate(
      [
        { transform: `translate3d(${x}px, ${y}px, 0) scale(1)`, opacity: 1 },
        { transform: `translate3d(${(x + tx) / 2}px, ${Math.min(y, ty) - 60}px, 0) scale(1.25)`, opacity: 1, offset: 0.45 },
        { transform: `translate3d(${tx}px, ${ty}px, 0) scale(0.3)`, opacity: 0.2 },
      ],
      { duration: 700, easing: "cubic-bezier(0.22,1,0.36,1)", fill: "forwards" },
    );
  }, [x, y]);
  return <span ref={ref} className="nozzle absolute start-auto left-0 top-0 -ml-1 -mt-1 block !h-3 !w-3" style={{ transform: `translate3d(${x}px, ${y}px, 0)` }} />;
}

/**
 * Custom cursor (desktop, fine pointers, full tier only): a small dot plus a
 * ring that grows over interactive elements and shows a "View" or "Order" label.
 */
export function Cursor() {
  const { t } = useT();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  const labels = useRef({ view: "", order: "" });
  labels.current = { view: t("cta.view"), order: t("cta.order") };

  useEffect(() => {
    if (!isFinePointer() || getTier() !== "full") return;
    setOn(true);
    document.documentElement.classList.add("has-cursor");
    return () => document.documentElement.classList.remove("has-cursor");
  }, []);

  useEffect(() => {
    if (!on) return;
    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    let raf = 0;
    let scale = 1;
    let targetScale = 1;
    let moving = false;
    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      scale += (targetScale - scale) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      if (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1 || Math.abs(targetScale - scale) > 0.01) raf = requestAnimationFrame(loop);
      else moving = false;
    };
    const kick = () => {
      if (!moving) {
        moving = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const el = (e.target as Element | null)?.closest?.("a,button,[role='button'],[data-cursor],summary,label");
      const attr = (e.target as Element | null)?.closest?.("[data-cursor]")?.getAttribute("data-cursor");
      const kind = attr === "view" || attr === "order" ? attr : null;
      // data-cursor="none": round icon buttons keep a clean edge, the ring steps aside
      const quiet = attr === "none";
      targetScale = quiet ? 0.01 : kind ? 2.9 : el ? 1.7 : 1;
      if (label.current) {
        label.current.textContent = kind ? labels.current[kind] : "";
        label.current.style.opacity = kind ? "1" : "0";
      }
      if (ring.current) ring.current.style.opacity = "1";
      if (dot.current) dot.current.style.opacity = kind ? "0" : "1";
      kick();
    };
    const hide = () => {
      if (ring.current) ring.current.style.opacity = "0";
      if (dot.current) dot.current.style.opacity = "0";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div className="pointer-events-none fixed left-0 top-0 z-[400]" aria-hidden="true">
      <div ref={dot} className="absolute -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-teal-400 opacity-0" />
      <div ref={ring} className="absolute -ml-4 -mt-4 grid h-8 w-8 place-items-center rounded-full border border-teal-400/60 bg-teal-400/[0.06] opacity-0 transition-opacity duration-sm">
        <span ref={label} className="font-body text-[4.5px] font-semibold text-ink-100 opacity-0" />
      </div>
    </div>
  );
}
