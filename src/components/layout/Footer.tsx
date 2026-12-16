import { useEffect, useRef } from "react";
import { useT } from "@/i18n";
import { patchUi } from "@/lib/stores";
import { generalMessage } from "@/lib/whatsapp";
import { site } from "@/data/site";
import { LanguageToggle } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { Magnetic } from "@/components/motion/Magnetic";
import { NetworkCanvas } from "@/components/motion/NetworkCanvas";
import { Reveal } from "@/components/motion/Reveal";
import { NAV } from "./Header";

/**
 * Final CTA + footer, shown at the end of every page.
 * Wow moment 5: the network lines converge into the WhatsApp button.
 */
export function Footer({ index }: { index?: string }) {
  const { t, lang, tl } = useT();
  const cta = useRef<HTMLDivElement>(null);

  // The floating WhatsApp button hides while this CTA is on screen.
  useEffect(() => {
    const el = cta.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => patchUi({ footerVisible: e.isIntersecting }), { threshold: 0.35 });
    io.observe(el);
    return () => {
      io.disconnect();
      patchUi({ footerVisible: false });
    };
  }, []);

  const facts = [site.address && tl(site.address), site.openingHours && tl(site.openingHours), site.deliveryArea && tl(site.deliveryArea)].filter(Boolean) as string[];

  return (
    <footer className="relative overflow-hidden bg-bg-950" id="contact">
      <section ref={cta} aria-labelledby="final-title" className="relative isolate">
        <NetworkCanvas convergeOn="#final-wa" density={0.9} className="absolute inset-0 -z-10 h-full w-full [mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_62%,transparent)]" />
        <div className="light -z-10 left-1/2 top-[38%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2" aria-hidden="true" />
        <div className="shell flex flex-col items-center pb-24 pt-[calc(var(--section)+8px)] text-center md:pb-32">
          <p className="eyebrow mb-6">
            {index && <bdi dir="ltr">{index}</bdi>}
            <span className="font-body text-ink-500">{t("sections.final")}</span>
          </p>
          <Reveal as="h2" kind="fade" id="final-title" className="t-display metal max-w-[14ch]">
            {t("final.title")}
          </Reveal>
          <Reveal as="p" delay={120} className="mt-6 max-w-[38ch] text-ink-300">
            {t("final.sub")}
          </Reveal>
          <Reveal delay={220} className="mt-10 flex flex-col items-center gap-4">
            <Magnetic>
              <span id="final-wa" className="relative block">
                <span className="pulse-ring" aria-hidden="true" />
                <WhatsAppLink kind="general" message={generalMessage(lang)} className="relative !min-h-[60px] !px-8 !text-[1.0625rem]">
                  {t("final.wa")}
                </WhatsAppLink>
              </span>
            </Magnetic>
            <TLink to="/order" className="btn btn-ghost btn-sm">
              {t("final.form")}
              <Icon name="arrow" flip size={16} />
            </TLink>
          </Reveal>
          <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[0.9375rem] text-ink-300">
            <li className="flex items-center gap-2">
              <Icon name="pin" size={18} className="text-teal-400" />
              {tl(site.city)}
            </li>
            <li>
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center gap-2 transition-colors duration-sm hover:text-ink-100" aria-label={t("cta.instagram")}>
                <Icon name="instagram" size={18} className="text-teal-400" />
                <bdi dir="ltr">@{site.instagram.handle}</bdi>
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Icon name="whatsapp" size={18} className="text-teal-400" />
              <bdi dir="ltr">{site.whatsapp.display}</bdi>
            </li>
          </ul>
          {facts.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1 text-[0.875rem] text-ink-500">
              {facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="divider" aria-hidden="true" />

      <div className="shell grid gap-10 pb-[calc(var(--bar-h)+40px)] pt-12 md:grid-cols-[1.4fr_1fr_1fr] md:pb-12">
        <div>
          <img src="/brand/logo-lockup.webp" alt={site.name} width={200} height={156} loading="lazy" decoding="async" className="-ms-2 block h-auto w-[200px]" />
          <p className="mt-4 max-w-[36ch] text-[0.9375rem] text-ink-500">{t("footer.about")}</p>
          <LanguageToggle className="mt-5" />
        </div>
        <nav aria-label={t("footer.explore")}>
          <h3 className="t-mono mb-3 text-ink-500">{t("footer.explore")}</h3>
          <ul className="grid gap-0.5 text-[0.9375rem]">
            {[...NAV, { to: "/order", key: "nav.order" }].map((item) => (
              <li key={item.to}>
                <TLink to={item.to} className="flex min-h-[40px] items-center text-ink-300 transition-colors duration-sm hover:text-teal-400">
                  {t(item.key)}
                </TLink>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="t-mono mb-3 text-ink-500">{t("footer.contact")}</h3>
          <ul className="grid gap-0.5 text-[0.9375rem]">
            <li>
              <WhatsAppLink kind="general" message={generalMessage(lang)} variant="bare" icon={false} className="flex min-h-[40px] items-center gap-2 text-ink-300 transition-colors duration-sm hover:text-teal-400">
                {t("cta.whatsapp")}
              </WhatsAppLink>
            </li>
            <li>
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="flex min-h-[40px] items-center text-ink-300 transition-colors duration-sm hover:text-teal-400">
                Instagram
              </a>
            </li>
            <li>
              <TLink to="/design-system" className="flex min-h-[40px] items-center text-ink-300 transition-colors duration-sm hover:text-teal-400">
                {t("footer.design_system")}
              </TLink>
            </li>
          </ul>
        </div>
        <div className="border-t border-line pt-6 text-[0.8125rem] text-ink-500 md:col-span-3">
          <p>{t("footer.rights", { year: new Date().getFullYear() })}</p>
          <p className="mt-1">{t("footer.brands_note")}</p>
        </div>
      </div>
    </footer>
  );
}
