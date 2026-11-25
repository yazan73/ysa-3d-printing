import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useLocation } from "react-router-dom";
import { stripLang, useT } from "@/i18n";
import { spring } from "@/lib/motion";
import { cx } from "@/lib/reveal";
import { readSession, writeSession } from "@/lib/storage";
import { ui } from "@/lib/stores";
import { generalMessage } from "@/lib/whatsapp";
import { btn } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { ListButton } from "./Header";

/** Human name of the current page, added to the general WhatsApp message. */
function usePageContext(): string | undefined {
  const { t } = useT();
  const path = stripLang(useLocation().pathname);
  if (path === "/") return t("wa.ctx_home");
  if (path.startsWith("/printers")) return t("wa.ctx_printers");
  if (path.startsWith("/filaments")) return t("wa.ctx_filaments");
  if (path.startsWith("/custom")) return t("wa.ctx_custom");
  if (path.startsWith("/order")) return t("wa.ctx_order");
  return undefined;
}

/** Pages that bring their own bottom action bar. */
function useOwnBar(): boolean {
  const path = stripLang(useLocation().pathname);
  return path.startsWith("/product/") || path.startsWith("/order");
}

/**
 * Mobile sticky bottom bar (thumb zone): Order a print / Shop / list / WhatsApp.
 * Hidden on pages that have their own bar (product page, order form).
 */
export function StickyBottomBar() {
  const { t, lang } = useT();
  const ctx = usePageContext();
  const { waMessage } = ui.use();
  const own = useOwnBar();
  if (own) return null;
  return (
    <nav aria-label={t("nav.quick")} className="glass fixed inset-x-0 bottom-0 z-[95] border-t border-line md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }} data-testid="bottom-bar">
      <div className="flex h-[var(--bar-h)] items-center gap-2 px-3">
        <TLink to="/order" className={btn("primary", "sm", "min-w-0 flex-1 !px-3")}>
          <Icon name="cube" size={18} />
          <span className="truncate">{t("cta.order_print")}</span>
        </TLink>
        <TLink to="/printers" className={btn("glass", "sm", "!px-4")}>
          <Icon name="shop" size={18} />
          {t("nav.shop")}
        </TLink>
        <ListButton />
        <WhatsAppLink kind="general" message={waMessage ?? generalMessage(lang, ctx)} variant="bare" icon={false} ariaLabel={t("cta.chat_whatsapp")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-wa text-[#04140a] shadow-glow-wa transition-transform duration-xs active:scale-95">
          <Icon name="whatsapp" size={22} />
        </WhatsAppLink>
      </div>
    </nav>
  );
}

/**
 * Floating WhatsApp button on the bottom start side (it flips in RTL).
 * - soft pulse ring every 3 seconds
 * - a speech bubble after 5 seconds, once per session, dismissible
 * - context aware: on product and custom pages the message carries the code
 * - hides while the footer CTA is on screen
 * On phones the sticky bottom bar already has WhatsApp, so this shows from
 * tablet size up (and on phone pages that have no bar WhatsApp button).
 */
export function WhatsAppFab() {
  const { t, lang } = useT();
  const ctx = usePageContext();
  const { waMessage, footerVisible, overlays } = ui.use();
  const [bubble, setBubble] = useState(false);
  const own = useOwnBar();

  useEffect(() => {
    if (readSession("ysa:bubble") === "1") return;
    const id = window.setTimeout(() => {
      setBubble(true);
      writeSession("ysa:bubble", "1");
    }, 5000);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!bubble) return;
    const id = window.setTimeout(() => setBubble(false), 9000);
    return () => window.clearTimeout(id);
  }, [bubble]);

  const hidden = footerVisible || overlays > 0;

  return (
    <div
      className={cx("fixed start-4 z-[96] flex items-end gap-3 transition-[opacity,transform] duration-md ease-luxe md:start-6", own ? "hidden md:flex" : "flex", hidden && "pointer-events-none translate-y-4 opacity-0")}
      style={{ bottom: "calc(var(--fab-bottom) + env(safe-area-inset-bottom, 0px))" }}
      data-testid="wa-fab"
    >
      <span className="relative block">
        <span className="absolute inset-0 rounded-full bg-wa [animation:pulse-ring_3s_var(--ease-luxe)_infinite]" aria-hidden="true" />
        <WhatsAppLink kind={waMessage ? "product" : "general"} message={waMessage ?? generalMessage(lang, ctx)} variant="bare" icon={false} ariaLabel={t("wa.fab")} className="relative grid h-[52px] w-[52px] place-items-center rounded-full bg-wa text-[#04140a] shadow-glow-wa transition-transform duration-xs hover:scale-105 active:scale-95 md:h-14 md:w-14">
          <Icon name="whatsapp" size={28} />
        </WhatsAppLink>
      </span>
      <AnimatePresence>
        {bubble && !hidden && (
          <m.div initial={{ opacity: 0, y: 10, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.96 }} transition={spring.ui} className="glass gborder mb-2 flex items-center gap-1 rounded-2xl rounded-es-md py-1 pe-1 ps-4 text-[0.9375rem] text-ink-100 shadow-glow-sm" style={{ transformOrigin: "var(--origin-start) bottom" }}>
            <span>{t("wa.bubble")}</span>
            <button type="button" onClick={() => setBubble(false)} aria-label={t("wa.dismiss")} className="grid h-11 w-9 place-items-center text-ink-500 hover:text-ink-100">
              <Icon name="x" size={15} />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
