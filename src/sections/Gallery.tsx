import { lazy, Suspense, useState } from "react";
import { AnimatePresence } from "motion/react";
import { useT } from "@/i18n";
import { gallery } from "@/data";
import { ErrorBoundary } from "@/app/Root";
import { SectionHead } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { NextTeaser } from "./NextTeaser";

const Lightbox = lazy(() => import("@/components/ui/Lightbox"));

/**
 * 08 Gallery "Our work": masonry grid with layer-line mask reveals and a
 * swipeable lightbox. The pictures are placeholders (free-licence photos of
 * 3D prints) until YSA's own photos replace them: see src/data/gallery.ts.
 */
export function Gallery() {
  const { t, tl } = useT();
  const [open, setOpen] = useState<number | null>(null);
  const anyPlaceholder = gallery.some((g) => g.placeholder);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="section relative bg-bg-950">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead index={8} label={t("sections.gallery")} sub={t("gallery.sub")}>
            <SplitHeading id="gallery-title" text={t("gallery.title")} className="t-h1" />
          </SectionHead>
          {anyPlaceholder && <span className="spec">{t("gallery.placeholder")}</span>}
        </div>

        <ul className="mt-10 columns-2 gap-3 md:columns-3 md:gap-5 lg:mt-14">
          {gallery.map((img, i) => (
            <li key={img.src} className="mb-3 break-inside-avoid md:mb-5">
              <Reveal kind="layers" i={i % 3}>
                <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-card bg-bg-800" style={{ aspectRatio: `${img.width} / ${img.height}` }} aria-label={`${t("gallery.open")}: ${tl(img.alt)}`} data-cursor="view" data-testid="gallery-item">
                  <Picture img={img} className="zoom h-full w-full transition-transform duration-xl ease-luxe group-hover:scale-[1.05]" sizes="(min-width: 768px) 32vw, 48vw" />
                  <span className="layers pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay" aria-hidden="true" />
                  <span className="absolute bottom-2.5 end-2.5 grid h-9 w-9 place-items-center rounded-full bg-bg-950/70 text-ink-100 opacity-80 transition-opacity duration-sm group-hover:opacity-100" aria-hidden="true">
                    <Icon name="zoom" size={17} />
                  </span>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      <NextTeaser to="#how" label={t("sections.how")} />

      <ErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <AnimatePresence>{open != null && <Lightbox key="lb" images={gallery} start={open} onClose={() => setOpen(null)} />}</AnimatePresence>
        </Suspense>
      </ErrorBoundary>
    </section>
  );
}
