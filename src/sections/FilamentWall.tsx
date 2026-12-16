import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { duration, ease, spring } from "@/lib/motion";
import { lockScroll } from "@/lib/stores";
import { productMessage } from "@/lib/whatsapp";
import { filaments } from "@/data";
import { MATERIAL_ORDER, materialProps } from "@/data/labels";
import type { MaterialId, Product } from "@/data/types";
import { AddToList } from "@/components/layout/Inquiry";
import { btn, CodeBadge, SectionHead, Swatch } from "@/components/ui/Basics";
import { Spool } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { MaterialHelper } from "@/components/ui/MaterialHelper";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { NextTeaser } from "./NextTeaser";

type Pick = { product: Product; color: number };
const PER_GROUP = 8;

/** Five small bars, like a filament box rating. General material knowledge, not a measurement. */
function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[0.875rem] text-ink-300">{label}</span>
      <span className="flex gap-1" role="img" aria-label={`${label}: ${value} / 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= value ? "h-1.5 w-5 rounded-full bg-teal-400" : "h-1.5 w-5 rounded-full bg-bg-700"} />
        ))}
      </span>
    </div>
  );
}

/** The expanded spool card. Shared with the /filaments page. */
export function SpoolDetail({ pick, onClose, onColor }: { pick: Pick; onClose: () => void; onColor: (i: number) => void }) {
  const { t, tl, lang } = useT();
  const { product } = pick;
  const color = product.colors?.[pick.color] ?? product.colors?.[0];
  const props = product.material ? materialProps[product.material] : null;
  const nozzle = product.specs.find((s) => s.label.en === "Print temperature");
  const bed = product.specs.find((s) => s.label.en === "Bed temperature");

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const release = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    return () => {
      release();
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!color) return null;
  return (
    <div className="fixed inset-0 z-[120] grid place-items-end p-3 sm:place-items-center" data-testid="spool-detail">
      <m.div className="absolute inset-0 bg-bg-950/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: duration.md, ease: ease.inOut }} onClick={onClose} aria-hidden="true" />
      <m.div
        role="dialog"
        aria-modal="true"
        aria-label={`${tl(product.name)}: ${tl(color.name)}`}
        data-lenis-prevent
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: duration.md, ease: ease.luxe } }}
        exit={{ opacity: 0, y: 20, scale: 0.97, transition: { duration: duration.sm, ease: ease.inOut } }}
        className="gborder relative max-h-[88dvh] w-full max-w-[460px] overflow-y-auto overscroll-contain rounded-panel bg-bg-800 p-5 md:p-7"
        style={{ ["--gb" as string]: 0.8, marginBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <button type="button" className="icon-btn absolute end-4 top-4 z-[2]" onClick={onClose} aria-label={t("cta.close")} autoFocus>
          <Icon name="x" />
        </button>
        <div className="flex items-center gap-5">
          <m.div layoutId={`spool-${product.code}-${pick.color}`} transition={spring.soft} className="w-24 shrink-0">
            <Spool hex={color.hex} className="w-full" />
          </m.div>
          <div className="min-w-0 pe-12">
            <p className="t-mono text-ink-500">
              <bdi dir="ltr">{product.brand}</bdi>
              <span className="text-teal-400"> · {product.material}</span>
            </p>
            <h3 className="mt-1 font-display text-[1.375rem] font-bold leading-snug text-ink-100">
              <bdi>{tl(product.name)}</bdi>
            </h3>
            <p className="mt-1 flex items-center gap-2 text-[0.9375rem] text-ink-300">
              <span className="h-3 w-3 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.25)]" style={{ background: color.hex }} />
              {tl(color.name)} <bdi dir="ltr" className="font-mono text-[0.75rem] text-ink-500">{color.hex.toUpperCase()}</bdi>
            </p>
          </div>
        </div>

        <m.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: duration.sm, ease: ease.luxe }}>
          {props && (
            <div className="mt-6 grid gap-2.5 rounded-2xl bg-bg-900/60 p-4">
              <Meter label={t("filaments.strength")} value={props.strength} />
              <Meter label={t("filaments.flexibility")} value={props.flexibility} />
              <Meter label={t("filaments.heat")} value={props.heat} />
              <div className="flex items-center justify-between gap-4 text-[0.875rem]">
                <span className="text-ink-300">{t("filaments.finish")}</span>
                <span className="text-ink-100">{tl(props.finish)}</span>
              </div>
              {nozzle && (
                <div className="flex items-center justify-between gap-4 text-[0.875rem]">
                  <span className="text-ink-300">{t("filaments.nozzle")}</span>
                  <bdi dir="ltr" className="font-mono text-[0.8125rem] text-ink-100">{nozzle.value}</bdi>
                </div>
              )}
              {bed && (
                <div className="flex items-center justify-between gap-4 text-[0.875rem]">
                  <span className="text-ink-300">{t("filaments.bed")}</span>
                  <bdi dir="ltr" className="font-mono text-[0.8125rem] text-ink-100">{bed.value}</bdi>
                </div>
              )}
              <p className="text-[0.8125rem] text-ink-500">{tl(props.note)}</p>
            </div>
          )}

          <div className="mt-5">
            <p className="t-caption mb-1 text-ink-500">{t("filaments.colors")}</p>
            <div className="-mx-1 flex flex-wrap">
              {(product.colors ?? []).map((c, i) => (
                <Swatch key={c.hex + i} hex={c.hex} label={tl(c.name)} on={i === pick.color} onClick={() => onColor(i)} size={28} />
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <CodeBadge code={product.code} />
            <TLink to={`/product/${product.code}`} className="btn btn-ghost btn-sm !px-2" onClick={onClose}>
              {t("cta.details")}
              <Icon name="arrow" flip size={16} />
            </TLink>
          </div>
          <div className="mt-3 flex gap-2">
            <WhatsAppLink kind="product" message={productMessage(product, lang, tl(color.name))} block className="flex-1">
              {t("cta.ask_price")}
            </WhatsAppLink>
            <AddToList item={{ code: product.code, name: product.name, kind: "filament" }} className="!h-[52px] !w-[52px] shrink-0" />
          </div>
        </m.div>
      </m.div>
    </div>
  );
}

/**
 * 06 Filament colour wall (wow moment 4): spools drop onto the rack, grouped
 * by material. Tap a spool and it expands (Motion layout) into a detail card.
 */
export function FilamentWall() {
  const { t, tl } = useT();
  const [pick, setPick] = useState<Pick | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const groups = useMemo(() => {
    return MATERIAL_ORDER.map((material) => {
      const lines = filaments.filter((f) => f.material === material);
      // Deal colours round-robin across the product lines so every line is represented
      const spools: Pick[] = [];
      for (let i = 0; spools.length < PER_GROUP && i < 12; i++) {
        for (const product of lines) {
          if (product.colors?.[i] && spools.length < PER_GROUP) spools.push({ product, color: i });
        }
      }
      return { material: material as MaterialId, spools, lines: lines.length };
    }).filter((g) => g.spools.length > 0);
  }, []);

  let n = 0;
  return (
    <section id="filaments" aria-labelledby="filaments-title" className="section relative overflow-hidden bg-bg-950">
      <div className="light start-1/2 top-0 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/3 rtl:translate-x-1/2" aria-hidden="true" />
      <div className="shell relative">
        <SectionHead index={6} label={t("sections.filaments")} sub={t("filaments.sub")} align="center">
          <SplitHeading id="filaments-title" text={t("filaments.title")} className="t-display metal" />
        </SectionHead>

        {/* One material per row, stacked: what the material is on the start
            side, its colours beside it (under it on phones). */}
        <div className="mt-12 grid gap-5 lg:mt-16 lg:gap-6">
          {groups.map((group) => {
            const props = materialProps[group.material];
            return (
              <div key={group.material} className="card gborder grid gap-5 p-4 sm:p-6 lg:grid-cols-[300px_1fr] lg:gap-10" data-testid="material-group">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-[1.625rem] font-bold leading-none text-ink-100">
                      <bdi dir="ltr">{group.material}</bdi>
                    </h3>
                    <span className="rounded-full bg-teal-400/10 px-2.5 py-1 text-[0.75rem] font-medium text-teal-400">{tl(props.finish)}</span>
                  </div>
                  <p className="text-[0.9375rem] leading-relaxed text-ink-300">{tl(props.note)}</p>
                  <div className="mt-1 grid gap-2 rounded-2xl bg-bg-900/60 p-3">
                    <Meter label={t("filaments.strength")} value={props.strength} />
                    <Meter label={t("filaments.flexibility")} value={props.flexibility} />
                    <Meter label={t("filaments.heat")} value={props.heat} />
                  </div>
                </div>
                <ul className="grid grid-cols-4 content-center gap-x-3 gap-y-4 sm:grid-cols-8">
                  {group.spools.map((s) => {
                    const c = s.product.colors![s.color];
                    const open = pick?.product.code === s.product.code && pick.color === s.color;
                    const i = n++;
                    return (
                      <Reveal as="li" kind="drop" key={`${s.product.code}-${s.color}`} i={i % 8} className="flex flex-col items-center gap-2">
                        <button type="button" onClick={() => setPick(s)} aria-label={t("filaments.spool_label", { color: tl(c.name), name: tl(s.product.name) })} className="group w-full rounded-full transition-transform duration-sm ease-luxe hover:-translate-y-1 active:scale-95" data-testid="spool" data-code={s.product.code}>
                          {open ? <span className="block aspect-square w-full" /> : (
                            <m.div layoutId={`spool-${s.product.code}-${s.color}`} transition={spring.soft}>
                              <Spool hex={c.hex} className="w-full" />
                            </m.div>
                          )}
                        </button>
                        <span className="line-clamp-1 text-center text-[0.75rem] text-ink-500">{tl(c.name)}</span>
                      </Reveal>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-14 grid items-start gap-6 lg:mt-20 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <MaterialHelper />
          </Reveal>
          <Reveal delay={100} className="flex flex-col items-start gap-4 lg:ps-8 lg:pt-8">
            <p className="max-w-[40ch] text-ink-300">{t("filaments.props_note")}</p>
            <TLink to="/filaments" className={btn("glass", "md")}>
              {t("cta.see_all_filaments")}
              <Icon name="arrow" flip size={18} />
            </TLink>
          </Reveal>
        </div>
      </div>
      <NextTeaser to="#why" label={t("sections.why")} />

      {mounted &&
        createPortal(
          <AnimatePresence>{pick && <SpoolDetail key="detail" pick={pick} onClose={() => setPick(null)} onColor={(i) => setPick({ product: pick.product, color: i })} />}</AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
