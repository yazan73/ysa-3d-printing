import { site, SITE_URL } from "@/data/site";
import type { Product } from "@/data/types";
import { localePath, type Lang } from "@/i18n";

/** Default share image: 1200 x 630, branded. Made by `npm run images`. */
export const DEFAULT_OG = "/images/og/default.jpg";

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function canonical(lang: Lang, path: string): string {
  const p = localePath(lang, path);
  return `${SITE_URL}${p === "/" ? "/" : p}`;
}

/** Share image for a product page (made by `npm run images`). */
export function productOg(code: string): string {
  return `/images/og/${code}.jpg`;
}

export function localBusinessLd(lang: Lang) {
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    name: site.name,
    url: canonical(lang, "/"),
    image: absoluteUrl(DEFAULT_OG),
    logo: absoluteUrl("/brand/ysa-logo.png"),
    description:
      lang === "ar"
        ? "طباعة ثلاثية الأبعاد حسب الطلب، طابعات، وفيلامنت في دمشق."
        : "Custom 3D printing, 3D printers and filament in Damascus.",
    telephone: `+${site.whatsapp.number}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.addressLocality,
      addressCountry: site.addressCountry,
      ...(site.address ? { streetAddress: site.address[lang] } : {}),
    },
    areaServed: site.addressLocality,
    sameAs: [site.instagram.url, `https://wa.me/${site.whatsapp.number}`],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: `+${site.whatsapp.number}`,
      url: `https://wa.me/${site.whatsapp.number}`,
      availableLanguage: ["ar", "en"],
    },
  };
  if (site.email) ld.email = site.email;
  return ld;
}

/** Product structured data. No price on purpose: prices are given on WhatsApp. */
export function productLd(p: Product, lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name[lang],
    description: p.short[lang],
    sku: p.code,
    brand: { "@type": "Brand", name: p.brand },
    category: p.category === "printer" ? "3D Printers" : "3D Printer Filament",
    image: absoluteUrl(productOg(p.code)),
    url: canonical(lang, `/product/${p.code}`),
    additionalProperty: p.specs.map((s) => ({ "@type": "PropertyValue", name: s.label[lang], value: s.value })),
  };
}

export function breadcrumbLd(lang: Lang, trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: canonical(lang, t.path) })),
  };
}
