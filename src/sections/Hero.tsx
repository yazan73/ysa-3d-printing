import { Fragment, lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import { useT } from "@/i18n";
import { useTier } from "@/lib/device";
import { cx } from "@/lib/reveal";
import { heroPoster } from "@/data";
import { ErrorBoundary } from "@/app/Root";
import { btn } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { TLink } from "@/components/ui/TLink";
import { NetworkCanvas } from "@/components/motion/NetworkCanvas";
import { Drift } from "@/components/motion/ParallaxImage";

// React Three Fiber is only downloaded on capable devices, after first paint.
const HeroScene = lazy(() => import("@/components/three/HeroScene"));

/** The 3D object, with the poster image as the instant (and fallback) picture. */
function HeroObject() {
  const tier = useTier();
  const [ready, setReady] = useState(false);
  const [mount3d, setMount3d] = useState(false);
  const [active, setActive] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const capture = typeof window !== "undefined" && /[?&]capture\b/.test(window.location.search);

  useEffect(() => {
    if (tier !== "full") return;
    // Let the page become interactive first, then bring in the 3D chunk.
    const id = window.setTimeout(() => setMount3d(true), capture ? 0 : 1700);
    return () => window.clearTimeout(id);
  }, [tier, capture]);

  // Pause the 3D scene while the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = box.current;
    if (!el || !mount3d) return;
    let visible = true;
    const sync = () => setActive(visible && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [mount3d]);

  return (
    <div ref={box} className="relative mx-auto aspect-square w-[min(58vw,30svh)] md:w-[min(46vw,50svh)] lg:w-full lg:max-w-[560px]">
      <span className="absolute inset-x-[14%] bottom-[5%] h-[9%] rounded-[50%] bg-teal-400/20 blur-xl" aria-hidden="true" />
      <span className="absolute inset-x-[22%] bottom-[8%] h-[3%] rounded-[50%] border border-teal-400/30" aria-hidden="true" />
      <Picture img={heroPoster} priority fit="contain" sizes="(min-width: 1024px) 560px, 58vw" className={cx("absolute inset-0 h-full w-full transition-opacity duration-lg", ready && "opacity-0")} />
      {mount3d && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <div className={cx("absolute inset-0 transition-opacity duration-lg", ready ? "opacity-100" : "opacity-0")}>
              <HeroScene onReady={() => setReady(true)} capture={capture} active={active} />
            </div>
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}

/**
 * 01 Hero (100svh). Wow moment 2: the headline lands word by word and
 * "واقع" ignites in orange. The entrance is pure CSS, so it never waits for JS.
 */
export function Hero() {
  const { t } = useT();
  const before = t("hero.before").split(/\s+/);
  const after = t("hero.after").split(/\s+/);
  const full = `${t("hero.before")} ${t("hero.accent")} ${t("hero.after")}`;
  let i = 0;
  const word = (w: string, key: string, accent = false) => (
    <Fragment key={key}>
      <span className={cx("w", accent && "hero-ignite")} aria-hidden="true" style={{ "--i": i++ } as CSSProperties}>
        <span>{w}</span>
      </span>{" "}
    </Fragment>
  );

  return (
    <section id="hero" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <NetworkCanvas className="absolute inset-0 -z-10 h-full w-full opacity-70" />
      <div className="plate plate-fade absolute inset-0 -z-20" aria-hidden="true" />
      <Drift amount={0.06} className="light -z-10 start-1/2 top-[30%] h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2 lg:start-[70%]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-bg-900 to-transparent" aria-hidden="true" />

      <div className="shell flex flex-1 flex-col justify-end gap-4 pb-[calc(var(--bar-h)+28px)] pt-[calc(var(--header-h)+4px)] md:pb-16 lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-10 lg:pb-20">
        <div className="hero-fade order-1 flex flex-1 items-center justify-center lg:order-2 lg:flex-none" style={{ "--i": -3 } as CSSProperties}>
          <HeroObject />
        </div>

        <div className="order-2 lg:order-1">
          <p className="eyebrow hero-fade mb-4" style={{ "--i": -4 } as CSSProperties}>
            <bdi dir="ltr">01 / 11</bdi>
            <span className="font-body text-ink-500">{t("brand.tagline")}</span>
          </p>
          <h1 id="hero-title" className="sh hero-line t-display max-w-[13ch] text-ink-100 max-md:!text-[clamp(2.375rem,10.6vw,3rem)]" aria-label={full}>
            {before.map((w, n) => word(w, `b${n}`))}
            {word(t("hero.accent"), "accent", true)}
            {after.map((w, n) => word(w, `a${n}`))}
          </h1>
          <p className="hero-fade mt-4 max-w-[40ch] text-ink-300" style={{ "--i": 0 } as CSSProperties}>
            {t("hero.sub")}
          </p>
          <div className="hero-fade mt-6 flex flex-wrap gap-3" style={{ "--i": 1 } as CSSProperties}>
            <TLink to="/order" className={btn("primary", "md", "max-xs:flex-1")}>
              {t("cta.order_print")}
              <Icon name="arrow" flip size={18} />
            </TLink>
            <TLink to="/printers" className={btn("glass", "md", "max-xs:flex-1")}>
              {t("cta.shop_printers")}
            </TLink>
          </div>
        </div>
      </div>

      <a href="#idea" className="hero-fade absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 rtl:translate-x-1/2 md:flex" style={{ "--i": 4 } as CSSProperties} aria-label={t("hero.scroll")}>
        <span className="t-caption text-ink-500">{t("hero.scroll")}</span>
        <span className="relative block h-14 w-px overflow-hidden bg-teal-400/20">
          <span className="nozzle absolute -start-[3px] top-0 block [animation:cue_2.2s_var(--ease-in-out)_infinite]" />
        </span>
      </a>
    </section>
  );
}
