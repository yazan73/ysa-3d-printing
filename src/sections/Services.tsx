import { useRef, type ReactNode } from "react";
import { useT } from "@/i18n";
import { cx } from "@/lib/reveal";
import { featuredPrinters, filaments } from "@/data";
import { btn, SectionHead } from "@/components/ui/Basics";
import { Spool } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { TLink } from "@/components/ui/TLink";
import { Fx } from "@/components/motion/Fx";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { TiltCard } from "@/components/motion/TiltCard";
import { NextTeaser } from "./NextTeaser";

/** Little isometric "printed cube" drawing for the custom-printing panel. */
function CubeArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="svc-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#48C2B4" />
          <stop offset=".5" stopColor="#3A9FAF" />
          <stop offset="1" stopColor="#3F7AAE" />
        </linearGradient>
        <clipPath id="svc-hex">
          <path d="M120 28 200 74v92l-80 46-80-46V74Z" />
        </clipPath>
      </defs>
      <ellipse cx="120" cy="206" rx="96" ry="14" fill="none" stroke="rgba(93, 175, 160,.18)" />
      <g clipPath="url(#svc-hex)" fill="url(#svc-g)">
        {Array.from({ length: 19 }, (_, i) => (
          <rect key={i} x="36" y={28 + i * 10} width="168" height="6.4" rx="1" opacity={i < 5 ? 0.25 + i * 0.15 : 1} />
        ))}
      </g>
      <path d="M120 120 200 74M120 120 40 74M120 120v92" stroke="rgb(29, 32, 39)" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M113 14h14l-3 12h-8z" fill="#A9B6C8" />
      <circle cx="120" cy="30" r="9" fill="#F2783A" opacity=".28" />
      <circle cx="120" cy="30" r="4" fill="#F2783A" />
    </svg>
  );
}

function Panel({ n, icon, title, body, cta, to, art, flip }: { n: number; icon: string; title: string; body: string; cta: string; to: string; art: ReactNode; flip?: boolean }) {
  return (
    <li className="svc-panel sticky" style={{ top: `calc(var(--header-h) + ${12 + n * 14}px)` }}>
      <TiltCard max={3} className="svc-inner gborder relative overflow-hidden rounded-panel bg-bg-800">
        <div className="plate absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]" aria-hidden="true" />
        <div className={cx("relative grid min-h-[min(64svh,520px)] items-center gap-6 p-6 md:grid-cols-2 md:gap-12 md:p-12", flip && "md:[&>*:first-child]:order-2")}>
          <div className="relative mx-auto aspect-square w-[min(52vw,220px)] md:w-full md:max-w-[340px]">
            <span className="light inset-[-18%]" aria-hidden="true" />
            <div className="relative h-full w-full">{art}</div>
          </div>
          <div>
            <p className="t-mono flex items-center gap-3 text-teal-400">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-400/10">
                <Icon name={icon} size={18} />
              </span>
              <bdi dir="ltr">0{n + 1} / 03</bdi>
            </p>
            <h3 className="t-h2 mt-4">{title}</h3>
            <p className="mt-3 max-w-[42ch] text-ink-300">{body}</p>
            <TLink to={to} className={btn(n === 0 ? "primary" : "glass", "md", "mt-7")}>
              {cta}
              <Icon name="arrow" flip size={18} />
            </TLink>
          </div>
        </div>
        <span className="svc-dim pointer-events-none absolute inset-0 rounded-panel bg-bg-950 opacity-0" aria-hidden="true" />
      </TiltCard>
    </li>
  );
}

/**
 * 03 Services: three full-width panels that stack as you scroll. Each new card
 * slides over the previous one (CSS sticky), which scales to 0.94 and dims (fx).
 */
export function Services() {
  const { t, isRTL } = useT();
  const scope = useRef<HTMLElement>(null);
  const printer = featuredPrinters[0];
  const spoolColors = filaments.flatMap((f) => f.colors ?? []).filter((_, i) => i % 5 === 0).slice(0, 3);

  return (
    <section ref={scope} id="services" aria-labelledby="services-title" className="section">
      <div className="shell">
        <SectionHead index={3} label={t("sections.services")}>
          <SplitHeading id="services-title" text={t("services.title")} className="t-h1 max-w-[16ch]" />
        </SectionHead>

        <ol className="mt-12 grid gap-5 md:mt-16">
          <Panel n={0} icon="cube" title={t("services.s1_t")} body={t("services.s1_d")} cta={t("services.s1_cta")} to="/order" art={<CubeArt />} />
          <Panel
            n={1}
            icon="printer"
            title={t("services.s2_t")}
            body={t("services.s2_d")}
            cta={t("services.s2_cta")}
            to="/printers"
            flip
            art={
              printer?.images[0] ? (
                <div className="stage h-full w-full !rounded-[24px] p-4">
                  <Picture img={printer.images[0]} fit="contain" className="h-full w-full" sizes="(min-width: 768px) 340px, 52vw" />
                </div>
              ) : (
                <CubeArt />
              )
            }
          />
          <Panel
            n={2}
            icon="spool"
            title={t("services.s3_t")}
            body={t("services.s3_d")}
            cta={t("services.s3_cta")}
            to="/filaments"
            art={
              <div className="relative h-full w-full">
                <Spool hex={spoolColors[0]?.hex ?? "#48C2B4"} className="absolute start-[4%] top-[6%] w-[58%]" />
                <Spool hex={spoolColors[1]?.hex ?? "#F2783A"} className="absolute end-[2%] top-[30%] w-[48%]" />
                <Spool hex={spoolColors[2]?.hex ?? "#F2F6FA"} className="absolute bottom-[2%] start-[20%] w-[40%]" />
              </div>
            }
          />
        </ol>
      </div>
      <NextTeaser to="#custom" label={t("sections.custom")} />
      <Fx name="services" scope={scope} isRTL={isRTL} />
    </section>
  );
}
