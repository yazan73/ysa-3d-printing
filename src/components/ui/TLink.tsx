import { forwardRef, type MouseEvent } from "react";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router-dom";
import { localePath, useLang } from "@/i18n";
import { getTier } from "@/lib/device";
import { patchUi, ui } from "@/lib/stores";

type Props = Omit<LinkProps, "to"> & {
  /** Path without the language prefix, e.g. "/printers". The prefix is added for you. */
  to: string;
  /** Set to false to skip the page-wipe transition. */
  wipe?: boolean;
};

/** How long the layer bands take to cover the screen before the page changes. */
export const WIPE_COVER_MS = 300;

/**
 * Internal link. Keeps the visitor's language and plays the "print-bed wipe"
 * page transition. It is still a normal <a href>, so it works without JavaScript.
 */
export const TLink = forwardRef<HTMLAnchorElement, Props>(function TLink({ to, wipe = true, onClick, ...rest }, ref) {
  const lang = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const target = localePath(lang, to);

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target === "_blank") return;
    const [path] = target.split(/[?#]/);
    const samePage = path === location.pathname;
    if (!wipe || samePage || getTier() === "reduced" || ui.get().wipe !== "idle") return;
    e.preventDefault();
    patchUi({ wipe: "cover", menuOpen: false, listOpen: false });
    window.setTimeout(() => navigate(target), WIPE_COVER_MS);
  };

  return <Link ref={ref} to={target} onClick={handle} {...rest} />;
});
