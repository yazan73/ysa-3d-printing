import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import ar from "./ar.json";
import en from "./en.json";
import type { L } from "@/data/types";

export type Lang = "ar" | "en";
export const LANGS: Lang[] = ["ar", "en"];
export const LANG_KEY = "ysa:lang";

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: { ar: { translation: ar }, en: { translation: en } },
    lng: "ar",
    fallbackLng: "ar",
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    returnNull: false,
  });
}

export default i18n;

/* The URL decides the language: Arabic lives at "/..." and English at "/en/...".
   That way every page is pre-rendered in both languages and link previews
   (WhatsApp, Instagram) show the right one without running JavaScript. */

export function langFromPath(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ar";
}

/** Removes the language prefix: "/en/printers" -> "/printers". */
export function stripLang(pathname: string): string {
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3) || "/";
  return pathname || "/";
}

/** Adds the language prefix: ("en", "/printers") -> "/en/printers". */
export function localePath(lang: Lang, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === "ar") return clean;
  return clean === "/" ? "/en" : `/en${clean}`;
}

export function useLang(): Lang {
  return langFromPath(useLocation().pathname);
}

/** Translation helper bound to the language of the current URL. */
export function useT() {
  const lang = useLang();
  const { t } = useTranslation(undefined, { lng: lang });
  return {
    t,
    lang,
    dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const),
    isRTL: lang === "ar",
    /** Picks the right language from a { ar, en } value. */
    tl: (value: L) => value[lang],
    /** Link to a page in the current language. */
    href: (path: string) => localePath(lang, path),
  };
}
