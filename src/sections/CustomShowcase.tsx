import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { duration, ease } from "@/lib/motion";
import { customPrints } from "@/data";
import { CATEGORY_ORDER, categoryLabels } from "@/data/labels";
import type { CustomCategory } from "@/data/types";
import { btn, Chip, SectionHead } from "@/components/ui/Basics";
import { CustomPrintCard } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { TLink } from "@/components/ui/TLink";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { NextTeaser } from "./NextTeaser";

const MAX = 6;

/**
 * 04 "What can we print for you?": category chips and a grid that reflows with
 * Motion layout + AnimatePresence. Cards reveal like printed layers.
 */
export function CustomShowcase() {
  const { t, tl } = useT();
  const [cat, setCat] = useState<CustomCategory | "all">("all");

  const items = useMemo(() => {
    if (cat !== "all") return customPrints.filter((c) => c.category === cat).slice(0, MAX);
    // "All": one strong example from each category
    const picks = CATEGORY_ORDER.map((c) => customPrints.find((x) => x.category === c && x.featured) ?? customPrints.find((x) => x.category === c)).filter(Boolean) as typeof customPrints;
    return picks.slice(0, MAX);
  }, [cat]);

  return (
    <section id="custom" aria-labelledby="custom-title" className="section relative overflow-hidden bg-bg-950">
      <div className="light -end-[30vmin] top-[8%] h-[80vmin] w-[80vmin]" aria-hidden="true" />
      <div className="shell relative">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-12">
          <SectionHead index={4} label={t("sections.custom")} sub={t("custom.sub")}>
            <SplitHeading id="custom-title" text={t("custom.title")} className="t-h1" />
          </SectionHead>
          <TLink to="/custom" className={btn("ghost", "sm", "mt-4 hidden lg:inline-flex")}>
            {t("cta.see_all_ideas")}
            <Icon name="arrow" flip size={16} />
          </TLink>
        </div>

        <div className="scroll-row mt-8" role="group" aria-label={t("order.category")} data-lenis-prevent>
          <Chip on={cat === "all"} onClick={() => setCat("all")} icon="layers">
            {t("custom.all")}
          </Chip>
          {CATEGORY_ORDER.map((c) => (
            <Chip key={c} on={cat === c} onClick={() => setCat(c)} icon={c} data-cat={c}>
              {tl(categoryLabels[c])}
            </Chip>
          ))}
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

        <ul className="mt-8 grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-3 lg:gap-6" data-testid="custom-grid">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((item, i) => (
              <m.li key={item.code} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: duration.sm, ease: ease.luxe }}>
                <Reveal kind="layers" i={i % 3} className="h-full">
                  <CustomPrintCard item={item} sizes="(min-width: 1024px) 30vw, (min-width: 400px) 46vw, 92vw" />
                </Reveal>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>

        <div className="mt-10 flex justify-center lg:hidden">
          <TLink to="/custom" className={btn("glass", "md")}>
            {t("cta.see_all_ideas")}
            <Icon name="arrow" flip size={18} />
          </TLink>
        </div>
      </div>
      <NextTeaser to="#printers" label={t("sections.printers")} />
    </section>
  );
}
