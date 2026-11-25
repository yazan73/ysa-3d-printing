import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useSearchParams } from "react-router-dom";
import { useT } from "@/i18n";
import { duration, ease } from "@/lib/motion";
import { patchUi } from "@/lib/stores";
import { customMessage, generalMessage } from "@/lib/whatsapp";
import { customPrints, findCustom } from "@/data";
import { CATEGORY_ORDER, categoryLabels } from "@/data/labels";
import type { CustomCategory, CustomPrint } from "@/data/types";
import { Seo } from "@/components/Seo";
import { AddToList } from "@/components/layout/Inquiry";
import { btn, Button, Chip, CodeBadge } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { Sheet } from "@/components/ui/Sheet";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { SplitHeading } from "@/components/motion/SplitHeading";

function Tile({ item, onOpen }: { item: CustomPrint; onOpen: () => void }) {
  const { t, tl } = useT();
  const img = item.images[0];
  // Keep the natural shape of the photo, within sensible limits, for the masonry rhythm.
  const ratio = Math.min(1.35, Math.max(0.72, img.width / img.height));
  return (
    <article className="card gborder group relative overflow-hidden" data-testid="custom-tile" data-code={item.code}>
      <button type="button" onClick={onOpen} className="relative block w-full overflow-hidden bg-bg-950 text-start" style={{ aspectRatio: String(ratio) }} data-cursor="view" aria-label={`${t("cta.details")}: ${tl(item.title)}`}>
        <Picture img={img} className="h-full w-full transition-transform duration-xl ease-luxe group-hover:scale-[1.05]" sizes="(min-width: 1024px) 30vw, 46vw" />
        <span className="layers pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay" aria-hidden="true" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-bg-950/90 to-transparent" aria-hidden="true" />
        <span className="absolute inset-x-3 bottom-3 block">
          <span className="block font-display text-[1rem] font-bold leading-snug text-ink-100 md:text-[1.125rem]">{tl(item.title)}</span>
          <span className="mt-1 block text-[0.75rem] text-ink-300">{tl(categoryLabels[item.category])}</span>
        </span>
      </button>
      <CodeBadge code={item.code} className="pointer-events-none absolute start-2.5 top-2.5 max-xs:!text-[0.5625rem]" />
      <AddToList item={{ code: item.code, name: item.title, kind: "custom" }} className="!absolute end-2 top-2 !h-10 !w-10 !bg-bg-950/70" />
    </article>
  );
}

/** /custom: the full gallery of custom print examples, with a detail drawer. */
export function Component() {
  const { t, tl, lang } = useT();
  const [params, setParams] = useSearchParams();
  const [cat, setCat] = useState<CustomCategory | "all">("all");
  const [query, setQuery] = useState("");
  const open = findCustom(params.get("item") ?? "") ?? null;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customPrints.filter((c) => {
      if (cat !== "all" && c.category !== cat) return false;
      if (!q) return true;
      return [c.title.ar, c.title.en, c.description.ar, c.description.en, c.code, categoryLabels[c.category].ar, categoryLabels[c.category].en, ...c.materials].join(" ").toLowerCase().includes(q);
    });
  }, [cat, query]);

  const setItem = (code: string | null) => {
    const next = new URLSearchParams(params);
    if (code) next.set("item", code);
    else next.delete("item");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  // While an item is open, the floating WhatsApp button carries its code.
  const message = open ? customMessage(open, lang) : null;
  useEffect(() => {
    patchUi({ waMessage: message });
    return () => patchUi({ waMessage: null });
  }, [message]);

  return (
    <>
      <Seo title={t("seo.custom_title")} description={t("seo.custom_desc")} path="/custom" />
      <section className="relative overflow-hidden pb-[var(--section)] pt-[calc(var(--header-h)+40px)]" aria-labelledby="custom-page-title">
        <div className="light -start-[20vmin] -top-[10vmin] h-[90vmin] w-[90vmin]" aria-hidden="true" />
        <div className="shell relative">
          <p className="eyebrow mb-4">
            <span className="font-body text-ink-500">{t("nav.custom")}</span>
          </p>
          <SplitHeading as="h1" id="custom-page-title" text={t("custom.page_title")} className="t-display max-w-[14ch]" />
          <p className="mt-4 max-w-[46ch] text-ink-300">{t("custom.page_sub")}</p>

          <div className="mt-9 grid gap-3">
            <label className="relative block md:max-w-[460px]">
              <span className="sr-only">{t("custom.search_label")}</span>
              <Icon name="search" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-500" size={18} />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("custom.search")} className="field !ps-11" data-testid="custom-search" enterKeyHint="search" />
            </label>
            <div className="scroll-row" role="group" aria-label={t("order.category")} data-lenis-prevent>
              <Chip on={cat === "all"} onClick={() => setCat("all")} icon="layers">
                {t("custom.all")}
              </Chip>
              {CATEGORY_ORDER.map((c) => (
                <Chip key={c} on={cat === c} onClick={() => setCat(cat === c ? "all" : c)} icon={c} data-cat={c}>
                  {tl(categoryLabels[c])}
                </Chip>
              ))}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {(cat === "characters" || cat === "islamic") && (
              <m.p key={cat} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: duration.sm, ease: ease.luxe }} className="overflow-hidden text-[0.9375rem] text-ink-300">
                <span className="mt-5 flex items-start gap-3">
                  <span className="nozzle mt-2 shrink-0" aria-hidden="true" />
                  {t(`custom.${cat}_note`)}
                </span>
              </m.p>
            )}
          </AnimatePresence>

          <p className="mt-6 text-[0.9375rem] text-ink-500" role="status" aria-live="polite" data-testid="custom-count">
            {t("custom.count", { count: list.length })}
          </p>

          <ul className="mt-4 columns-2 gap-3 md:gap-5 lg:columns-3" data-testid="custom-masonry">
            <AnimatePresence initial={false}>
              {list.map((item) => (
                <m.li key={item.code} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: duration.sm, ease: ease.luxe }} className="mb-3 break-inside-avoid md:mb-5">
                  <Tile item={item} onOpen={() => setItem(item.code)} />
                </m.li>
              ))}
            </AnimatePresence>
          </ul>

          {list.length === 0 && (
            <div className="mx-auto flex max-w-[440px] flex-col items-center py-16 text-center" data-testid="custom-empty">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-bg-800 text-teal-400">
                <Icon name="search" size={26} />
              </span>
              <h2 className="t-h3 mt-5">{t("custom.empty_t")}</h2>
              <p className="mt-2 text-ink-300">{t("custom.empty_d")}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button
                  variant="glass"
                  size="sm"
                  onClick={() => {
                    setCat("all");
                    setQuery("");
                  }}
                >
                  {t("shop.clear")}
                </Button>
                <TLink to="/order" className={btn("primary", "sm")}>
                  {t("cta.order_print")}
                </TLink>
              </div>
            </div>
          )}

          <div className="gborder mt-14 flex flex-col items-start gap-5 rounded-panel bg-bg-800 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <p className="max-w-[44ch] text-ink-100">{t("custom.empty_d")}</p>
            <div className="flex flex-wrap gap-3">
              <TLink to="/order" className={btn("primary")}>
                {t("cta.order_print")}
              </TLink>
              <WhatsAppLink kind="general" variant="glass" message={generalMessage(lang, t("wa.ctx_custom"))}>
                {t("cta.whatsapp")}
              </WhatsAppLink>
            </div>
          </div>
        </div>
      </section>

      <Sheet
        open={!!open}
        onClose={() => setItem(null)}
        title={open ? tl(open.title) : t("custom.drawer_label")}
        subtitle={open ? tl(categoryLabels[open.category]) : undefined}
        testId="custom-drawer"
        footer={
          open && (
            <div className="grid grid-cols-2 gap-2">
              <WhatsAppLink kind="custom" message={customMessage(open, lang)} className="!px-3" icon={false}>
                {t("cta.order_like")}
              </WhatsAppLink>
              <TLink to={`/order?code=${open.code}`} className={btn("glass", "md", "!px-3")}>
                {t("cta.customize")}
              </TLink>
            </div>
          )
        }
      >
        {open && (
          <div>
            <div className="relative overflow-hidden rounded-card bg-bg-950" style={{ aspectRatio: String(Math.min(1.5, Math.max(0.8, open.images[0].width / open.images[0].height))) }}>
              <Picture img={open.images[0]} className="h-full w-full" sizes="(min-width: 768px) 400px, 92vw" />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <CodeBadge code={open.code} />
              <AddToList item={{ code: open.code, name: open.title, kind: "custom" }} labelled />
            </div>
            <p className="mt-4 text-ink-300">{tl(open.description)}</p>
            <dl className="mt-5 grid gap-3 rounded-2xl bg-bg-900/60 p-4 text-[0.9375rem]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink-500">{t("custom.materials")}</dt>
                <dd className="flex flex-wrap justify-end gap-1.5">
                  {open.materials.map((mat) => (
                    <span key={mat} className="spec">
                      <bdi dir="ltr">{mat}</bdi>
                    </span>
                  ))}
                </dd>
              </div>
              {open.sizeHint && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-500">{t("custom.size")}</dt>
                  <dd className="font-mono text-[0.8125rem] text-ink-100">
                    <bdi dir="ltr">{open.sizeHint}</bdi>
                  </dd>
                </div>
              )}
            </dl>
            <p className="t-caption mt-4 text-ink-500">{open.images[0].placeholder && open.images[0].kind === "art" ? t("custom.placeholder_note") : t("custom.example_note")}</p>
          </div>
        )}
      </Sheet>
    </>
  );
}
Component.displayName = "Custom";
