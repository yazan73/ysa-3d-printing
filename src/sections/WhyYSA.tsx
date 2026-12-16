import { useT } from "@/i18n";
import { stats } from "@/data";
import { site } from "@/data/site";
import { SectionHead } from "@/components/ui/Basics";
import { CountUp } from "@/components/motion/CountUp";
import { Marquee } from "@/components/motion/Marquee";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { NextTeaser } from "./NextTeaser";

/**
 * 07 Why YSA: count-up stats and a two-row keyword marquee.
 * HONESTY RULE: the numbers are counted from this site's own catalogue.
 * Business stats (orders, customers) only appear once they are filled in
 * in src/data/site.ts.
 */
export function WhyYSA() {
  const { t } = useT();
  const items: { value: number; label: string }[] = [
    { value: stats.materials, label: t("why.stat_materials") },
    { value: stats.colors, label: t("why.stat_colors") },
    { value: stats.printers, label: t("why.stat_printers") },
    { value: stats.ideas, label: t("why.stat_ideas") },
  ];
  if (site.ordersCompleted) items.push({ value: site.ordersCompleted, label: t("why.stat_orders") });
  if (site.customersServed) items.push({ value: site.customersServed, label: t("why.stat_customers") });

  const wordsA = t("why.words_a", { returnObjects: true }) as string[];
  const wordsB = t("why.words_b", { returnObjects: true }) as string[];

  return (
    <section id="why" aria-labelledby="why-title" className="section overflow-hidden">
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <SectionHead index={7} label={t("sections.why")} sub={t("why.sub")}>
          <SplitHeading id="why-title" text={t("why.title")} className="t-h1" />
        </SectionHead>
        <div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10">
            {items.map((s, i) => (
              <Reveal key={s.label} i={i} className="border-t border-line pt-5">
                <dd className="font-display text-[clamp(2.75rem,9vw,4.5rem)] font-bold leading-none text-ink-100">
                  <CountUp value={s.value} />
                </dd>
                <dt className="mt-2 text-ink-300">{s.label}</dt>
              </Reveal>
            ))}
          </dl>
          <p className="t-caption mt-6 text-ink-500">{t("why.stat_note")}</p>
        </div>
      </div>

      <div className="mt-16 grid gap-3 md:mt-24" aria-hidden="true">
        <Marquee seconds={24}>
          {wordsA.map((w) => (
            <span key={w} className="flex items-center gap-6 px-3 font-display text-[clamp(1.75rem,6vw,3.5rem)] font-bold text-ink-100" dir="auto">
              {w}
              <span className="nozzle" />
            </span>
          ))}
        </Marquee>
        <Marquee seconds={28} reverse>
          {wordsB.map((w) => (
            <span key={w} className="flex items-center gap-6 px-3 font-display text-[clamp(1.75rem,6vw,3.5rem)] font-bold text-transparent [-webkit-text-stroke:1px_rgb(var(--teal-400)/0.55)]" dir="auto">
              {w}
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400/50" />
            </span>
          ))}
        </Marquee>
      </div>
      {/* The marquee is decorative; the same keywords for screen readers: */}
      <p className="sr-only">{[...wordsA, ...wordsB].join("، ")}</p>
      <NextTeaser to="#gallery" label={t("sections.gallery")} />
    </section>
  );
}
