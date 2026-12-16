import { useRef } from "react";
import { useT } from "@/i18n";
import { generalMessage } from "@/lib/whatsapp";
import { faqs } from "@/data/faq";
import { Accordion, SectionHead } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { Fx } from "@/components/motion/Fx";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { NextTeaser } from "./NextTeaser";

const STEPS = [
  { key: "s1", icon: "pencil" },
  { key: "s2", icon: "cube" },
  { key: "s3", icon: "layers" },
] as const;

function Nozzle() {
  return (
    <g className="how-nozzle" style={{ opacity: 0 }}>
      <circle r="10" fill="#F2783A" opacity=".25" />
      <circle r="4.5" fill="#F2783A" />
    </g>
  );
}

/**
 * 09 How ordering works: three steps joined by an SVG path that draws itself
 * as you scroll, led by the orange nozzle dot. Without the fx the path is
 * simply shown fully drawn.
 */
export function HowItWorks() {
  const { t, isRTL } = useT();
  const scope = useRef<HTMLElement>(null);
  return (
    <section ref={scope} id="how" aria-labelledby="how-title" className="section relative overflow-hidden">
      <div className="shell">
        <SectionHead index={9} label={t("sections.how")} align="center">
          <SplitHeading id="how-title" text={t("how.title")} className="t-h1 max-w-[16ch]" />
        </SectionHead>

        <div className="relative mx-auto mt-14 max-w-[1040px] lg:mt-20">
          {/* Vertical path (phones and tablets) */}
          <svg className="absolute inset-y-0 start-[27px] h-full w-[40px] -translate-x-1/2 overflow-visible rtl:translate-x-1/2 lg:hidden" viewBox="0 0 40 600" preserveAspectRatio="none" aria-hidden="true">
            <path d="M20 0C44 90-4 150 20 240s24 150 0 240 12 90 0 120" fill="none" stroke="rgba(93, 175, 160,.14)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path className="how-path" d="M20 0C44 90-4 150 20 240s24 150 0 240 12 90 0 120" fill="none" stroke="#48C2B4" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <Nozzle />
          </svg>
          {/* Horizontal path (desktop). Mirrored in RTL so it always runs from step 1 to step 3. */}
          <svg className="absolute inset-x-0 top-[27px] hidden h-[40px] w-full -translate-y-1/2 overflow-visible rtl:-scale-x-100 lg:block" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 20C120-12 220 52 340 20s200-32 320 0 220 32 340 0" fill="none" stroke="rgba(93, 175, 160,.14)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path className="how-path" d="M0 20C120-12 220 52 340 20s200-32 320 0 220 32 340 0" fill="none" stroke="#48C2B4" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <Nozzle />
          </svg>

          <ol className="relative grid gap-12 lg:grid-cols-3 lg:gap-10">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.key} i={i} className="flex gap-5 lg:flex-col lg:gap-7">
                <span className="relative grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-bg-800 text-teal-400 shadow-[inset_0_0_0_1px_rgb(var(--teal-400)/0.4),0_0_0_8px_rgb(var(--bg-900))]">
                  <Icon name={s.icon} size={22} />
                </span>
                <div>
                  <p className="t-mono text-teal-400">
                    <bdi dir="ltr">0{i + 1}</bdi>
                  </p>
                  <h3 className="t-h3 mt-1.5">{t(`how.${s.key}_t`)}</h3>
                  <p className="mt-2 max-w-[34ch] text-ink-300">{t(`how.${s.key}_d`)}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
      <NextTeaser to="#faq" label={t("sections.faq")} />
      <Fx name="how" scope={scope} isRTL={isRTL} />
    </section>
  );
}

/** 10 FAQ: a calm split layout with a smooth-height accordion. */
export function FAQ() {
  const { t, tl, lang } = useT();
  return (
    <section id="faq" aria-labelledby="faq-title" className="section bg-bg-950">
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
          <SectionHead index={10} label={t("sections.faq")} sub={t("faq.sub")}>
            <SplitHeading id="faq-title" text={t("faq.title")} className="t-h1" />
          </SectionHead>
          <WhatsAppLink kind="general" message={generalMessage(lang, t("sections.faq"))} variant="glass" className="mt-7">
            {t("cta.chat_whatsapp")}
          </WhatsAppLink>
        </div>
        <Reveal>
          <Accordion items={faqs.map((f) => ({ id: f.id, q: tl(f.q), a: tl(f.a) }))} />
        </Reveal>
      </div>
    </section>
  );
}
