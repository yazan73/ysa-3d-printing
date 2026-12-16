import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { stripLang, useT } from "@/i18n";
import { cx } from "@/lib/reveal";
import { listStore, patchUi, ui } from "@/lib/stores";
import { generalMessage } from "@/lib/whatsapp";
import { btn, LanguageToggle } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { Sheet } from "@/components/ui/Sheet";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { site } from "@/data/site";

export const NAV = [
  { to: "/printers", key: "nav.printers", icon: "printer" },
  { to: "/filaments", key: "nav.filaments", icon: "spool" },
  { to: "/custom", key: "nav.custom", icon: "cube" },
] as const;

export function Logo({ size = 36 }: { size?: number }) {
  // The real YSA mark from the shop's Instagram (brand-src/ysa-mark.png), 766 x 431.
  const w = Math.round(size * 1.78);
  return (
    <span className="flex items-center gap-2" dir="ltr">
      <img src="/brand/logo-mark.webp" alt="" width={w} height={size} className="block h-auto" style={{ width: w }} />
      <span className="font-display text-[0.625rem] font-bold uppercase leading-[1.15] tracking-[0.12em] text-teal-400">
        3D
        <br />
        Printing
      </span>
    </span>
  );
}

/** Button that opens the inquiry list, with a count badge. */
export function ListButton({ className }: { className?: string }) {
  const { t } = useT();
  const items = listStore.use();
  const { listPulse } = ui.use();
  return (
    <button type="button" className={cx("icon-btn relative", className)} onClick={() => patchUi({ listOpen: true })} aria-label={t("list.count_label", { count: items.length })} data-list-target data-testid="list-button">
      <Icon name="list" />
      {items.length > 0 && (
        <span key={listPulse} className="absolute -end-1 -top-1 grid h-[20px] min-w-[20px] place-items-center rounded-full bg-orange-500 px-1 font-mono text-[0.6875rem] font-semibold text-[#1a0c00] [animation:fade-up_.35s_var(--ease-luxe)]" data-testid="list-count">
          {items.length}
        </span>
      )}
    </button>
  );
}

export function Header() {
  const { t, lang } = useT();
  const { pathname } = useLocation();
  const { menuOpen } = ui.use();
  const [solid, setSolid] = useState(false);
  const current = stripLang(pathname);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header className={cx("fixed inset-x-0 top-0 z-[100] transition-[background-color,box-shadow] duration-md", solid ? "glass shadow-[0_1px_0_var(--line)]" : "bg-transparent")} style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
        <div className="shell flex h-[var(--header-h)] items-center justify-between gap-3">
          <TLink to="/" aria-label={`${site.name}: ${t("nav.home")}`} className="rounded-xl">
            <Logo />
          </TLink>

          <nav aria-label={t("nav.main")} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => {
                const on = current.startsWith(item.to);
                return (
                  <li key={item.to}>
                    <TLink to={item.to} aria-current={on ? "page" : undefined} className={cx("relative flex min-h-[44px] items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors duration-sm", on ? "text-teal-400" : "text-ink-300 hover:text-ink-100")}>
                      {t(item.key)}
                    </TLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ListButton />
            <TLink to="/order" className={btn("primary", "sm", "hidden md:inline-flex")}>
              {t("cta.order_print")}
            </TLink>
            <button type="button" className="icon-btn lg:hidden" onClick={() => patchUi({ menuOpen: true })} aria-label={t("nav.menu")} aria-expanded={menuOpen} data-testid="menu-button">
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={menuOpen} onClose={() => patchUi({ menuOpen: false })} title={t("nav.menu")} testId="menu-sheet"
        footer={
          <div className="grid gap-2.5">
            <TLink to="/order" className={btn("primary", "md", "btn-block")} onClick={() => patchUi({ menuOpen: false })}>
              {t("cta.order_print")}
            </TLink>
            <WhatsAppLink kind="general" message={generalMessage(lang)} variant="glass" block>
              {t("cta.chat_whatsapp")}
            </WhatsAppLink>
          </div>
        }
      >
        <nav aria-label={t("nav.main")}>
          <ul className="divide-y divide-line">
            {[{ to: "/", key: "nav.home", icon: "layers" }, ...NAV].map((item) => (
              <li key={item.to}>
                <TLink to={item.to} onClick={() => patchUi({ menuOpen: false })} className="flex min-h-[64px] items-center gap-4 py-3 font-display text-[1.375rem] font-bold text-ink-100">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-bg-700/60 text-teal-400">
                    <Icon name={item.icon} />
                  </span>
                  {t(item.key)}
                  <Icon name="arrow" flip className="ms-auto text-ink-500" size={18} />
                </TLink>
              </li>
            ))}
          </ul>
        </nav>
        <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="mt-5 flex min-h-[48px] items-center gap-3 text-ink-300">
          <Icon name="instagram" className="text-teal-400" />
          <bdi dir="ltr">@{site.instagram.handle}</bdi>
        </a>
      </Sheet>
    </>
  );
}
