import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n";
import { cx } from "@/lib/reveal";
import { productMessage } from "@/lib/whatsapp";
import { featuredPrinters } from "@/data";
import { AddToList } from "@/components/layout/Inquiry";
import { btn, CodeBadge, SectionHead } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { Fx } from "@/components/motion/Fx";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { NextTeaser } from "./NextTeaser";

/**
 * 05 Featured printers.
 * Phones and tablets: a native scroll-snap carousel with peeking cards and
 * dot progress (excluded from Lenis). Desktop: the fx turns it into a pinned
 * horizontal scroll, mirrored in RTL.
 */
export function Printers() {
  const { t, tl, lang, isRTL } = useT();
  const scope = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  // Dot progress for the native carousel
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cards = Array.from(el.children) as HTMLElement[];
        const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
        let best = 0;
        let dist = Infinity;
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - mid);
          if (d < dist) {
            dist = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    el.addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", on);
    };
  }, []);

  // Prev / next for desktop screens too short for the pinned scroll (mouse users
  // cannot swipe). In RTL "next" moves the track the other way.
  const step = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const amount = (card.offsetWidth + 24) * dir * (isRTL ? -1 : 1);
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section ref={scope} id="printers" aria-labelledby="printers-title" className="relative">
      <div className="pr-pin relative flex flex-col justify-center overflow-hidden py-[var(--section)] lg:min-h-[100svh] lg:py-[calc(var(--header-h)+24px)]">
        <div className="light start-[10%] top-1/2 h-[70vmin] w-[70vmin] -translate-y-1/2" aria-hidden="true" />
        <div className="shell relative lg:flex lg:items-end lg:justify-between">
          <SectionHead index={5} label={t("sections.printers")} sub={t("printers.sub")}>
            <SplitHeading id="printers-title" text={t("printers.title")} className="t-h1" />
          </SectionHead>
          <TLink to="/printers" className={btn("ghost", "sm", "hidden lg:inline-flex")}>
            {t("cta.see_all_printers")}
            <Icon name="arrow" flip size={16} />
          </TLink>
        </div>

        <ul ref={track} data-lenis-prevent className="pr-track relative mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] lg:mt-12 lg:gap-6 lg:px-[max(var(--gutter),calc((100vw-1320px)/2+var(--gutter)))] [&::-webkit-scrollbar]:hidden" style={{ scrollPaddingInline: "var(--gutter)" }} aria-label={t("printers.title")}>
          {featuredPrinters.map((p) => (
            <li key={p.code} className="w-[78vw] max-w-[360px] shrink-0 snap-center sm:w-[46vw] lg:w-[400px] lg:max-w-none">
              <article className="card gborder group relative flex h-full flex-col p-3" data-testid="printer-card" data-code={p.code}>
                <TLink to={`/product/${p.code}`} wipe={false} className="block" data-cursor="view" aria-label={tl(p.name)}>
                  <div className="stage aspect-square lg:aspect-[4/3]">
                    <div className="pr-parallax h-full w-full p-5">{p.images[0] && <Picture img={p.images[0]} fit="contain" className="h-full w-full" sizes="(min-width: 1024px) 400px, 78vw" />}</div>
                  </div>
                </TLink>
                <CodeBadge code={p.code} className="absolute start-5 top-5 z-[2]" />
                <AddToList item={{ code: p.code, name: p.name, kind: "printer" }} className="!absolute end-5 top-5 z-[3] !bg-bg-950/70" />
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <p className="t-mono text-ink-500">
                    <bdi dir="ltr">{p.brand}</bdi>
                    <span className="text-teal-400"> · {p.tech}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-[1.375rem] font-bold leading-snug text-ink-100">
                    <bdi>{tl(p.name)}</bdi>
                  </h3>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {p.specs.slice(0, 3).map((s) => (
                      <li key={s.label.en} className="spec" title={tl(s.label)}>
                        <bdi dir="ltr">{s.value}</bdi>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-5">
                    <WhatsAppLink kind="product" message={productMessage(p, lang)} size="sm" block>
                      {t("cta.ask_price")}
                    </WhatsAppLink>
                  </div>
                </div>
              </article>
            </li>
          ))}
          <li className="grid w-[62vw] max-w-[300px] shrink-0 snap-center place-items-center lg:w-[320px]">
            <TLink to="/printers" className="group flex flex-col items-center gap-4 text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full text-teal-400 shadow-[inset_0_0_0_1px_rgb(var(--teal-400)/0.35)] transition-colors duration-sm group-hover:bg-teal-400/10">
                <Icon name="arrow" flip size={26} />
              </span>
              <span className="t-h3 text-ink-100">{t("cta.see_all_printers")}</span>
            </TLink>
          </li>
        </ul>

        {/* Progress: dots on touch layouts, a thin bar when pinned on desktop */}
        <div className="shell mt-6">
          <div className="pr-dots flex items-center justify-center gap-1.5 lg:hidden" aria-hidden="true">
            {[...featuredPrinters, null].map((_, i) => (
              <span key={i} className={cx("h-1.5 rounded-full transition-all duration-sm ease-luxe", i === active ? "w-6 bg-teal-400" : "w-1.5 bg-ink-500/40")} />
            ))}
          </div>
          <div className="pr-arrows hidden items-center justify-center gap-3 lg:flex">
            <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label={t("cta.back")}>
              <Icon name="arrow" className="-scale-x-100 rtl:scale-x-100" />
            </button>
            <button type="button" className="icon-btn" onClick={() => step(1)} aria-label={t("cta.next")}>
              <Icon name="arrow" flip />
            </button>
          </div>
          <div className="pr-progress relative hidden h-px bg-line" aria-hidden="true">
            <span className="pr-bar absolute inset-0 h-px bg-teal-400" style={{ transform: "scaleX(0.06)", transformOrigin: "var(--origin-start)" }} />
          </div>
        </div>
      </div>
      <NextTeaser to="#filaments" label={t("sections.filaments")} />
      <Fx name="printers" scope={scope} isRTL={isRTL} />
    </section>
  );
}
