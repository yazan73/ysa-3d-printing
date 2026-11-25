import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "@/i18n";
import { waUrl } from "@/lib/whatsapp";
import { cx } from "@/lib/reveal";
import { Icon } from "./Icon";

type Props = {
  /** The text that will be pre-filled in the WhatsApp chat. */
  message: string;
  children?: ReactNode;
  variant?: "wa" | "primary" | "glass" | "ghost" | "bare";
  size?: "md" | "sm";
  block?: boolean;
  className?: string;
  /** What kind of link this is. Used by the tests and for analytics hooks later. */
  kind: "product" | "custom" | "order" | "list" | "general" | "material";
  icon?: boolean;
  ariaLabel?: string;
  onOpen?: () => void;
};

/**
 * Every WhatsApp button is a real <a href> (so it works even before scripts
 * load), opens in a new tab, and shows a short "opening WhatsApp…" state on tap.
 */
export function WhatsAppLink({ message, children, variant = "wa", size = "md", block, className, kind, icon = true, ariaLabel, onOpen }: Props) {
  const { t } = useT();
  const [opening, setOpening] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const classes =
    variant === "bare"
      ? className
      : cx("btn", variant === "wa" && "btn-wa", variant === "primary" && "btn-primary", variant === "glass" && "btn-glass", variant === "ghost" && "btn-ghost", size === "sm" && "btn-sm", block && "btn-block", opening && "is-opening", className);

  return (
    <a
      href={waUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
      data-wa={kind}
      data-cursor={variant === "bare" ? "none" : "order"}
      aria-label={ariaLabel}
      onClick={() => {
        setOpening(true);
        onOpen?.();
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOpening(false), 1800);
      }}
    >
      {icon && <Icon name="whatsapp" size={size === "sm" ? 18 : 20} />}
      {variant === "bare" ? children : <span aria-live="polite">{opening ? t("cta.opening") : (children ?? t("cta.whatsapp"))}</span>}
    </a>
  );
}
