import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { duration, ease } from "@/lib/motion";
import { lockScroll } from "@/lib/stores";
import type { Img } from "@/data/types";
import { Icon } from "./Icon";
import { Picture } from "./Picture";

/**
 * Swipeable lightbox (loaded only when a picture is opened).
 * Swipe or use the arrow keys / buttons to move, Escape or the X to close.
 */
export default function Lightbox({ images, start, onClose }: { images: Img[]; start: number; onClose: () => void }) {
  const { t, tl, isRTL } = useT();
  const [index, setIndex] = useState(start);
  const [dir, setDir] = useState(1);
  const total = images.length;

  const go = useCallback(
    (step: number) => {
      setDir(step);
      setIndex((i) => (i + step + total) % total);
    },
    [total],
  );

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const release = lockScroll();
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "ArrowRight") go(isRTL ? -1 : 1);
      if (e.key === "ArrowLeft") go(isRTL ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      release();
      document.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [go, isRTL]);

  const img = images[index];
  // Visual direction of travel (mirrored in RTL)
  const x = dir * (isRTL ? -1 : 1);

  return createPortal(
    <m.div role="dialog" aria-modal="true" aria-label={t("gallery.label")} className="fixed inset-0 z-[160] flex flex-col bg-bg-950/95" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: duration.sm }} data-lenis-prevent data-testid="lightbox">
      <div className="flex items-center justify-between px-4 py-3" style={{ paddingTop: "calc(12px + env(safe-area-inset-top, 0px))" }}>
        <p className="t-mono text-ink-300" aria-live="polite">
          <bdi dir="ltr">{t("gallery.counter", { n: index + 1, total })}</bdi>
        </p>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t("gallery.close")} autoFocus>
          <Icon name="x" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden" onClick={onClose}>
        <AnimatePresence initial={false} custom={x} mode="popLayout">
          <m.div
            key={index}
            custom={x}
            className="absolute inset-0 grid touch-pan-y place-items-center px-3"
            initial={{ opacity: 0, x: 60 * x }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 * x }}
            transition={{ duration: duration.sm, ease: ease.luxe }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.5}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) < 60 && Math.abs(info.velocity.x) < 500) return;
              const swipedLeft = info.offset.x < 0;
              go(swipedLeft === !isRTL ? 1 : -1);
            }}
          >
            <Picture img={img} fit="contain" sizes="100vw" className="max-h-full w-auto max-w-full rounded-xl" style={{ maxHeight: "100%" }} />
          </m.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3" style={{ paddingBottom: "calc(14px + env(safe-area-inset-bottom, 0px))" }}>
        <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label={t("gallery.prev")}>
          <Icon name="arrow" className="-scale-x-100 rtl:scale-x-100" />
        </button>
        <p className="line-clamp-2 text-center text-[0.875rem] text-ink-300">{tl(img.alt)}</p>
        <button type="button" className="icon-btn" onClick={() => go(1)} aria-label={t("gallery.next")}>
          <Icon name="arrow" flip />
        </button>
      </div>
    </m.div>,
    document.body,
  );
}
