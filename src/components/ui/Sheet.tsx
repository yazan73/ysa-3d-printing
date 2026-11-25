import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useDragControls } from "motion/react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { useMediaQuery } from "@/lib/device";
import { duration, ease, spring } from "@/lib/motion";
import { lockScroll } from "@/lib/stores";
import { Icon } from "./Icon";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Sticks to the bottom of the sheet (thumb zone): the main action goes here. */
  footer?: ReactNode;
  testId?: string;
};

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Bottom sheet on phones (drag down to close), side drawer on larger screens.
 * Traps focus, closes on Escape, and pauses smooth scrolling while open.
 */
export function Sheet({ open, onClose, title, subtitle, children, footer, testId }: Props) {
  const { t, isRTL } = useT();
  const wide = useMediaQuery("(min-width: 768px)");
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // Keep the latest onClose without re-running the open/close effect on every render
  // (re-running it would lock and unlock scrolling in a loop).
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const dragControls = useDragControls();

  useEffect(() => {
    if (!open) return;
    const release = lockScroll();
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => panel.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      release();
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (typeof document === "undefined") return null;

  const sideX = isRTL ? "-100%" : "100%";

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120]" data-testid={testId}>
          <m.div
            className="absolute inset-0 bg-bg-950/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.sm }}
            onClick={onClose}
            aria-hidden="true"
          />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            data-lenis-prevent
            className={
              wide
                ? "gborder absolute inset-y-0 end-0 flex w-[440px] max-w-[92vw] flex-col bg-bg-800 outline-none"
                : "gborder absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-panel bg-bg-800 outline-none"
            }
            style={{ ["--gb" as string]: 0.7 }}
            initial={wide ? { x: sideX } : { y: "100%" }}
            animate={wide ? { x: 0 } : { y: 0 }}
            exit={wide ? { x: sideX, transition: { duration: duration.sm, ease: ease.inOut } } : { y: "100%", transition: { duration: duration.sm, ease: ease.inOut } }}
            transition={spring.ui}
            drag={wide ? false : "y"}
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            dragSnapToOrigin
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 650) onClose();
            }}
          >
            {!wide && <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-ink-500/50" aria-hidden="true" />}
            <header onPointerDown={(e) => !wide && dragControls.start(e)} style={{ touchAction: wide ? undefined : "none" }} className="flex shrink-0 items-start justify-between gap-4 px-5 pb-3 pt-4 md:px-6 md:pt-6">
              <div>
                <h2 id={titleId} className="t-h3">
                  {title}
                </h2>
                {subtitle && <p className="t-caption mt-1 text-ink-500">{subtitle}</p>}
              </div>
              <button type="button" className="icon-btn shrink-0" onClick={onClose} aria-label={t("cta.close")}>
                <Icon name="x" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 md:px-6">
              {children}
            </div>
            {footer && (
              <footer className="shrink-0 border-t border-line px-5 pt-4 md:px-6" style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))" }}>
                {footer}
              </footer>
            )}
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
