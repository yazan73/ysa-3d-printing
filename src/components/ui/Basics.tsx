import { useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Link, useLocation } from "react-router-dom";
import { LANG_KEY, localePath, stripLang, useT } from "@/i18n";
import { duration, ease, spring } from "@/lib/motion";
import { cx } from "@/lib/reveal";
import { writeJSON } from "@/lib/storage";
import { toasts } from "@/lib/stores";
import { Icon } from "./Icon";

/* ---------- Button ---------- */
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "glass" | "ghost" | "wa";
  size?: "md" | "sm";
  block?: boolean;
};

export function Button({ variant = "primary", size = "md", block, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={cx("btn", `btn-${variant}`, size === "sm" && "btn-sm", block && "btn-block", className)} {...rest} />;
}

/** Class names for links that should look like buttons. */
export function btn(variant: "primary" | "glass" | "ghost" | "wa" = "primary", size: "md" | "sm" = "md", extra?: string) {
  return cx("btn", `btn-${variant}`, size === "sm" && "btn-sm", extra);
}

/* ---------- Code badge (mono, always left-to-right) ---------- */
export function CodeBadge({ code, className }: { code: string; className?: string }) {
  return (
    <span className={cx("code-badge", className)}>
      <bdi dir="ltr">{code}</bdi>
    </span>
  );
}

/* ---------- Filter chip ---------- */
export function Chip({ on, icon, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean; icon?: string }) {
  return (
    <button type="button" className={cx("chip shrink-0", className)} aria-pressed={!!on} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

/* ---------- Colour swatch ---------- */
export function Swatch({ hex, label, on, onClick, size = 36 }: { hex: string; label: string; on?: boolean; onClick?: () => void; size?: number }) {
  const ring = on ? "0 0 0 2px rgb(var(--bg-800)), 0 0 0 4px rgb(var(--teal-400))" : "inset 0 0 0 1px rgba(255,255,255,.18)";
  const style = { width: size, height: size, background: hex, boxShadow: ring };
  if (!onClick) return <span role="img" aria-label={label} title={label} className="inline-block shrink-0 rounded-full" style={style} />;
  return (
    <button type="button" onClick={onClick} aria-pressed={!!on} aria-label={label} title={label} className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition-transform duration-xs active:scale-90">
      <span className="rounded-full transition-shadow duration-sm" style={style} />
    </button>
  );
}

/* ---------- Accordion ---------- */
export function Accordion({ items }: { items: { id: string; q: string; a: string }[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const base = useId();
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                id={`${base}-${item.id}-b`}
                aria-expanded={isOpen}
                aria-controls={`${base}-${item.id}-p`}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className="flex min-h-[64px] w-full items-center justify-between gap-5 py-4 text-start font-body text-[1.0625rem] font-semibold text-ink-100 transition-colors duration-sm hover:text-teal-400"
              >
                <span>{item.q}</span>
                <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bg-700/60 text-teal-400 transition-transform duration-sm ease-luxe", isOpen && "rotate-45")}>
                  <Icon name="plus" size={16} />
                </span>
              </button>
            </h3>
            <m.div
              id={`${base}-${item.id}-p`}
              role="region"
              aria-labelledby={`${base}-${item.id}-b`}
              initial={false}
              animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: duration.sm, ease: ease.snappy }}
              className="overflow-hidden"
              style={{ visibility: isOpen ? "visible" : undefined }}
            >
              <p className="max-w-[62ch] pb-6 text-ink-300">{item.a}</p>
            </m.div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Tabs ---------- */
export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded-full bg-bg-800 p-1 shadow-[inset_0_0_0_1px_var(--line)]">
      {tabs.map((tab) => {
        const on = tab.id === value;
        return (
          <button key={tab.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(tab.id)} className={cx("relative min-h-[44px] rounded-full px-5 text-[0.9375rem] font-medium transition-colors duration-sm", on ? "text-[#04121a]" : "text-ink-300 hover:text-ink-100")}>
            {on && <m.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-full bg-teal-400" transition={spring.ui} />}
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Stepper ---------- */
export function Stepper({ steps, current, label }: { steps: string[]; current: number; label: string }) {
  const progress = steps.length > 1 ? current / (steps.length - 1) : 1;
  return (
    <div aria-label={label} role="group">
      <div className="relative h-[3px] overflow-hidden rounded-full bg-bg-700">
        <m.div className="absolute inset-0 origin-[inline-start] rounded-full" style={{ background: "var(--grad-brand)", transformOrigin: "var(--origin-start, left)" }} initial={false} animate={{ scaleX: Math.max(0.04, progress) }} transition={{ duration: duration.md, ease: ease.luxe }} />
      </div>
      <ol className="mt-3 grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((s, i) => (
          <li key={s} aria-current={i === current ? "step" : undefined} className={cx("flex items-center gap-2 text-[0.8125rem] transition-colors duration-sm", i === current ? "text-ink-100" : i < current ? "text-teal-400" : "text-ink-500")}>
            <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[0.6875rem]", i === current ? "bg-teal-400 text-[#04121a]" : i < current ? "bg-teal-400/15 text-teal-400" : "bg-bg-700 text-ink-500")}>{i < current ? <Icon name="check" size={13} /> : i + 1}</span>
            <span className={cx("truncate", i !== current && "hidden sm:inline")}>{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Language toggle ---------- */
export function LanguageToggle({ className }: { className?: string }) {
  const { t, lang } = useT();
  const { pathname, search, hash } = useLocation();
  const other = lang === "ar" ? "en" : "ar";
  return (
    <Link
      to={`${localePath(other, stripLang(pathname))}${search}${hash}`}
      onClick={() => writeJSON(LANG_KEY, other)}
      hrefLang={other}
      lang={other}
      aria-label={t("nav.switch_lang_label")}
      data-testid="lang-toggle"
      className={cx("inline-flex min-h-[44px] items-center gap-2 rounded-full px-3.5 text-[0.875rem] font-medium text-ink-100 shadow-[inset_0_0_0_1px_rgb(var(--teal-400)/0.2)] transition-colors duration-sm hover:bg-bg-700/70", className)}
    >
      <Icon name="globe" size={17} className="text-teal-400" />
      <span className={other === "ar" ? "font-body" : "font-body"}>{t("nav.switch_lang")}</span>
    </Link>
  );
}

/* ---------- Toasts ---------- */
export function Toasts() {
  const items = toasts.use();
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[140] flex flex-col items-center gap-2 px-4" style={{ bottom: "calc(var(--bar-h) + 20px + env(safe-area-inset-bottom, 0px))" }} role="status" aria-live="polite">
      <AnimatePresence>
        {items.map((toast) => (
          <m.div key={toast.id} layout initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={spring.ui} className="glass gborder flex items-center gap-2.5 rounded-full px-4 py-2.5 text-[0.9375rem] text-ink-100 shadow-glow-sm">
            <span className="nozzle" aria-hidden="true" />
            {toast.text}
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Section heading block ---------- */
export function SectionHead({ index, total = 11, label, children, sub, align = "start" }: { index: number; total?: number; label: string; children: ReactNode; sub?: ReactNode; align?: "start" | "center" }) {
  return (
    <div className={cx("flex flex-col gap-4", align === "center" && "items-center text-center")}>
      <p className="eyebrow">
        <bdi dir="ltr">
          {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </bdi>
        <span className="font-body text-ink-500">{label}</span>
      </p>
      {children}
      {sub && <p className="max-w-[46ch] text-ink-300">{sub}</p>}
    </div>
  );
}
