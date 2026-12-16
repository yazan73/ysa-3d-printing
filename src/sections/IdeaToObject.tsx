import { useMemo, useRef } from "react";
import { useT } from "@/i18n";
import { VASE_2D, VASE_LAYERS, vaseMeridian, vaseOutline, vaseRings } from "@/lib/vase";
import { ideaObject } from "@/data";
import { Picture } from "@/components/ui/Picture";
import { Fx } from "@/components/motion/Fx";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { NextTeaser } from "./NextTeaser";

const CHAPTERS = ["c1", "c2", "c3", "c4"] as const;

/**
 * 02 "From Idea to Object": the signature section (wow moment 3).
 *
 * Without JavaScript (and in reduced-motion mode) it is a calm static section:
 * the finished object and the four chapters as a list. When the choreography
 * loads (sections/fx) it becomes one pinned stage, scrubbed by scroll:
 *   01 a hand-drawn sketch strokes itself in
 *   02 the sketch becomes a teal wireframe that turns slowly
 *   03 the wireframe fills with layers from the bottom, an orange nozzle
 *      traces each layer and the layer count ticks up
 *   04 it crossfades into the finished object with a light sweep
 */
export function IdeaToObject() {
  const { t, isRTL } = useT();
  const scope = useRef<HTMLElement>(null);
  const outline = useMemo(() => vaseOutline(), []);
  const rings = useMemo(() => vaseRings(), []);
  const meridians = useMemo(() => Array.from({ length: 10 }, (_, i) => vaseMeridian((i / 10) * Math.PI * 2)), []);

  return (
    <section ref={scope} id="idea" aria-labelledby="idea-title" className="idea relative isolate overflow-hidden bg-bg-950">
      <div className="idea-stage relative flex min-h-[100svh] flex-col pt-[calc(var(--header-h)+8px)]">
        <div className="light -z-10 left-1/2 top-[46%] h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2" aria-hidden="true" />
        <div className="shell flex flex-1 flex-col lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
          {/* Text */}
          <div className="order-2 pb-[calc(var(--bar-h)+28px)] md:pb-12 lg:order-1 lg:pb-0">
            <p className="eyebrow mb-3">
              <bdi dir="ltr">02 / 11</bdi>
              <span className="font-body text-ink-500">{t("sections.idea")}</span>
            </p>
            <SplitHeading id="idea-title" text={t("idea.title")} className="t-h1 max-w-[14ch]" />

            <ol className="idea-chapters relative mt-6 grid gap-4 sm:grid-cols-2 lg:mt-10">
              {CHAPTERS.map((c, i) => (
                <li key={c} data-ch={i} className="idea-ch flex gap-4">
                  <span className="t-mono mt-1 shrink-0 text-teal-400">
                    <bdi dir="ltr">0{i + 1} / 04</bdi>
                  </span>
                  <span>
                    <span className="t-h3 block text-ink-100">{t(`idea.${c}_t`)}</span>
                    <span className="mt-1.5 block max-w-[34ch] text-ink-300">{t(`idea.${c}_d`)}</span>
                  </span>
                </li>
              ))}
            </ol>

            {/* Chapter ticks, only meaningful in stage mode */}
            <div className="idea-ticks mt-7 hidden gap-1.5" aria-hidden="true">
              {CHAPTERS.map((c) => (
                <span key={c} className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-bg-700">
                  <span className="idea-tick absolute inset-0 rounded-full bg-teal-400" style={{ transform: "scaleX(0)", transformOrigin: "var(--origin-start)" }} />
                </span>
              ))}
            </div>
          </div>

          {/* Stage */}
          <div className="order-1 flex flex-1 items-center justify-center py-4 lg:order-2">
            <div className="relative aspect-[400/420] w-[min(78vw,44svh)] md:w-[min(52vw,56svh)] lg:w-full lg:max-w-[520px]">
              <svg viewBox="0 0 400 420" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={t("idea.stage_alt")}>
                <defs>
                  <clipPath id="idea-clip">
                    <rect className="idea-clip-rect" x="0" y={VASE_2D.baseY} width="400" height="0" />
                  </clipPath>
                  <clipPath id="idea-vase">
                    <path d={outline} />
                  </clipPath>
                  <linearGradient id="idea-grad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor="#3F7AAE" />
                    <stop offset=".5" stopColor="#3A9FAF" />
                    <stop offset="1" stopColor="#48C2B4" />
                  </linearGradient>
                  <pattern id="idea-lines" width="400" height="5" patternUnits="userSpaceOnUse">
                    <rect width="400" height="3.4" fill="url(#idea-grad)" />
                  </pattern>
                </defs>

                {/* build plate */}
                <ellipse cx="200" cy={VASE_2D.baseY + 6} rx="150" ry="20" fill="none" stroke="rgba(93, 175, 160,.16)" />
                <ellipse cx="200" cy={VASE_2D.baseY + 6} rx="112" ry="14" fill="none" stroke="rgba(93, 175, 160,.1)" />

                {/* faint ghost of the object, so the stage is never empty */}
                <path className="idea-ghost" d={outline} fill="none" stroke="rgba(93, 175, 160,.12)" strokeDasharray="3 6" />

                {/* 01 sketch: pencil strokes */}
                <g className="idea-layer idea-sketch" fill="none" stroke="#A9B6C8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0">
                  <path className="idea-stroke" d={outline} />
                  <path className="idea-stroke" d="M200 44v338" strokeDasharray="5 7" strokeWidth="1" opacity=".5" />
                  <path className="idea-stroke" d="M84 362h232" strokeWidth="1" opacity=".6" />
                  <path className="idea-stroke" d="M338 62v300m-7-300h14m-14 300h14" strokeWidth="1" opacity=".7" />
                  <path className="idea-stroke" d="M96 236c22-10 60-16 104-16s82 6 104 16" strokeWidth="1" opacity=".55" />
                  <path className="idea-stroke" d="M148 120c14-5 32-8 52-8s38 3 52 8" strokeWidth="1" opacity=".55" />
                  <path className="idea-stroke" d="M40 96c8-12 20-9 24 2s-6 22-16 18m20-24 14 26m-4-26c9-2 14 4 10 11" strokeWidth="1.2" opacity=".7" />
                </g>

                {/* 02 wireframe */}
                <g className="idea-layer idea-wire" fill="none" stroke="#48C2B4" strokeWidth="1" opacity="0">
                  {rings.map(([cy, rx, ry], i) => (
                    <ellipse key={i} cx="200" cy={cy} rx={rx} ry={ry} opacity={0.55} />
                  ))}
                  {meridians.map((d, i) => (
                    <path key={i} className="idea-meridian" d={d} opacity={0.8} />
                  ))}
                </g>

                {/* 03 printed layers, revealed from the bottom up */}
                <g className="idea-layer idea-print" opacity="0">
                  <g clipPath="url(#idea-clip)">
                    <g clipPath="url(#idea-vase)">
                      <rect x="60" y="50" width="280" height="330" fill="url(#idea-lines)" />
                      <rect x="60" y="50" width="100" height="330" fill="rgba(18, 20, 24,.28)" />
                      <rect x="250" y="50" width="26" height="330" fill="rgba(255,255,255,.2)" />
                    </g>
                  </g>
                  <g className="idea-nozzle">
                    <path d="M-7-22h14l-3 14h-8z" fill="#A9B6C8" opacity=".85" />
                    <circle r="9" fill="#F2783A" opacity=".28" />
                    <circle r="4" fill="#F2783A" />
                  </g>
                </g>
              </svg>

              {/* 04 the finished object */}
              <div className="idea-layer idea-photo absolute inset-0">
                <Picture img={ideaObject} fit="contain" sizes="(min-width: 1024px) 520px, 78vw" className="h-full w-full" />
                <span className="idea-sheen pointer-events-none absolute inset-0 opacity-0" style={{ backgroundImage: "linear-gradient(105deg, transparent 42%, rgba(255,255,255,.6) 50%, transparent 58%)", backgroundSize: "300% 100%", backgroundPosition: "150% 0", backgroundRepeat: "no-repeat", mixBlendMode: "overlay", WebkitMaskImage: `url(${ideaObject.src}-960.webp)`, maskImage: `url(${ideaObject.src}-960.webp)`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskPosition: "center", maskPosition: "center", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }} aria-hidden="true" />
              </div>

              <p className="idea-count t-mono absolute end-0 top-2 hidden text-teal-400" aria-hidden="true">
                <span className="font-body normal-case">{t("idea.layer")}</span>{" "}
                <bdi dir="ltr">
                  <span className="idea-count-n">0</span> / {VASE_LAYERS}
                </bdi>
              </p>
            </div>
          </div>
        </div>
      </div>
      <NextTeaser to="#services" label={t("sections.services")} className="idea-next" />
      <Fx name="idea" scope={scope} isRTL={isRTL} />
    </section>
  );
}
