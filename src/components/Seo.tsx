import { Head } from "vite-react-ssg";
import { useLang } from "@/i18n";
import { absoluteUrl, canonical, DEFAULT_OG } from "@/lib/seo";
import { site } from "@/data/site";

type Props = {
  title: string;
  description: string;
  /** Path without the language prefix, e.g. "/printers". */
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "product";
  jsonLd?: object[];
  noindex?: boolean;
};

/** Per-page <head>: title, description, canonical, hreflang, Open Graph, Twitter and JSON-LD. */
export function Seo({ title, description, path, image = DEFAULT_OG, imageAlt, type = "website", jsonLd, noindex }: Props) {
  const lang = useLang();
  const url = canonical(lang, path);
  const img = absoluteUrl(image);
  return (
    <Head>
      <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} />
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex ? <meta name="robots" content="noindex" /> : <meta name="robots" content="index,follow,max-image-preview:large" />}
      <link rel="canonical" href={url} />
      <link rel="alternate" hrefLang="ar" href={canonical("ar", path)} />
      <link rel="alternate" hrefLang="en" href={canonical("en", path)} />
      <link rel="alternate" hrefLang="x-default" href={canonical("ar", path)} />
      {/* Only the two fonts used above the fold are preloaded */}
      {lang === "ar" ? (
        <link rel="preload" href="/fonts/alexandria-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      ) : (
        <link rel="preload" href="/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      )}
      {lang === "ar" ? (
        <link rel="preload" href="/fonts/plex-arabic-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      ) : (
        <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      )}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={lang === "ar" ? "ar_SY" : "en_US"} />
      <meta property="og:locale:alternate" content={lang === "ar" ? "en_US" : "ar_SY"} />
      <meta property="og:image" content={img} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt ?? title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {(jsonLd ?? []).map((ld, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(ld)}
        </script>
      ))}
    </Head>
  );
}
