import { useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { useParams } from "react-router-dom";
import { useT } from "@/i18n";
import { spring } from "@/lib/motion";
import { cx } from "@/lib/reveal";
import { breadcrumbLd, productLd, productOg } from "@/lib/seo";
import { patchUi } from "@/lib/stores";
import { productMessage } from "@/lib/whatsapp";
import { featuredPrinters, filaments, findProduct, printers } from "@/data";
import { materialProps } from "@/data/labels";
import type { Product } from "@/data/types";
import { Seo } from "@/components/Seo";
import { AddToList } from "@/components/layout/Inquiry";
import { btn, CodeBadge, Swatch } from "@/components/ui/Basics";
import { ProductCard, Spool } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { Reveal } from "@/components/motion/Reveal";

/** Image gallery: swipe between pictures, tap to zoom, drag to pan while zoomed. */
function Media({ product, color }: { product: Product; color: number }) {
  const { t, isRTL } = useT();
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const images = product.images;
  const many = images.length > 1;

  if (product.category === "filament") {
    const hex = product.colors?.[color]?.hex ?? "#48C2B4";
    return (
      <div className="stage-dark plate relative grid aspect-square place-items-center !rounded-panel">
        <span className="light inset-[10%]" aria-hidden="true" />
        <m.div layoutId={`media-${product.code}`} transition={spring.soft} className="relative w-[58%]">
          <Spool hex={hex} className="w-full" />
        </m.div>
      </div>
    );
  }

  const img = images[index];
  if (!img) return null;
  return (
    <div>
      <div ref={frame} className="stage relative aspect-square touch-pan-y overflow-hidden !rounded-panel">
        <m.div
          layoutId={`media-${product.code}`}
          transition={spring.soft}
          className={cx("h-full w-full p-6 md:p-10", zoom ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
          animate={zoom ? { scale: 2 } : { scale: 1, x: 0, y: 0 }}
          drag={zoom ? true : many ? "x" : false}
          dragConstraints={zoom ? frame : { left: 0, right: 0 }}
          dragElastic={zoom ? 0.15 : 0.5}
          dragSnapToOrigin={!zoom}
          onDragEnd={(_, info) => {
            if (zoom || !many || Math.abs(info.offset.x) < 60) return;
            const next = info.offset.x < 0 === !isRTL ? 1 : -1;
            setIndex((i) => (i + next + images.length) % images.length);
          }}
          onTap={() => setZoom((z) => !z)}
        >
          <Picture img={img} fit="contain" priority className="pointer-events-none h-full w-full" sizes="(min-width: 1024px) 560px, 92vw" />
        </m.div>
        <button type="button" onClick={() => setZoom((z) => !z)} aria-pressed={zoom} aria-label={zoom ? t("product.zoom_out") : t("product.zoom")} className="icon-btn absolute bottom-3 end-3 z-[3] !bg-bg-950/80" data-testid="zoom">
          <Icon name={zoom ? "x" : "zoom"} size={18} />
        </button>
      </div>
      {many && (
        <div className="mt-3 flex gap-2">
          {images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              onClick={() => {
                setIndex(i);
                setZoom(false);
              }}
              aria-label={t("product.image_n", { n: i + 1 })}
              aria-pressed={i === index}
              className={cx("stage h-16 w-16 !rounded-xl p-1.5", i === index && "outline outline-2 outline-teal-400")}
            >
              <Picture img={im} fit="contain" sizes="64px" className="h-full w-full" decorative />
            </button>
          ))}
        </div>
      )}
      <p className="t-caption mt-3 text-ink-500">{t("product.official_image")}</p>
    </div>
  );
}

function NotFoundProduct({ code }: { code: string }) {
  const { t } = useT();
  return (
    <>
      <Seo title={t("seo.notfound_title")} description={t("product.not_found_d")} path={`/product/${code}`} noindex />
      <section className="shell pb-[var(--section)] pt-[calc(var(--header-h)+48px)]" data-testid="product-not-found">
        <p className="t-mono text-teal-400">
          <bdi dir="ltr">{code}</bdi>
        </p>
        <h1 className="t-h1 mt-3">{t("product.not_found_t")}</h1>
        <p className="mt-3 max-w-[46ch] text-ink-300">{t("product.not_found_d")}</p>
        <ul className="mt-10 grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-3 lg:gap-6" data-testid="similar">
          {featuredPrinters.slice(0, 3).map((p) => (
            <li key={p.code}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function Component() {
  const { t, tl, lang } = useT();
  const { code = "" } = useParams();
  const product = findProduct(code);
  const [color, setColor] = useState(0);

  const colorName = product?.category === "filament" && product.colors?.[color] ? product.colors[color].name[lang] : undefined;
  const message = product ? productMessage(product, lang, colorName) : null;

  // The floating WhatsApp button carries this product's code while you are here.
  useEffect(() => {
    patchUi({ waMessage: message });
    return () => patchUi({ waMessage: null });
  }, [message]);

  useEffect(() => setColor(0), [code]);

  if (!product || !message) return <NotFoundProduct code={code} />;

  const isPrinter = product.category === "printer";
  const listPath = isPrinter ? "/printers" : "/filaments";
  const listName = t(isPrinter ? "nav.printers" : "nav.filaments");
  const related = (isPrinter ? printers : filaments).filter((p) => p.code !== product.code && (isPrinter ? p.tech === product.tech : p.material === product.material || p.brand === product.brand)).slice(0, 3);
  const props = product.material ? materialProps[product.material] : null;
  const description = t(isPrinter ? "seo.product_desc_printer" : "seo.product_desc_filament", { name: tl(product.name), brand: product.brand, short: tl(product.short) });
  const row = "flex items-baseline justify-between gap-6 py-3.5";

  return (
    <>
      <Seo
        title={`${tl(product.name)} | YSA 3D Printing`}
        description={description}
        path={`/product/${product.code}`}
        image={productOg(product.code)}
        imageAlt={tl(product.name)}
        type="product"
        jsonLd={[
          productLd(product, lang),
          breadcrumbLd(lang, [
            { name: t("nav.home"), path: "/" },
            { name: listName, path: listPath },
            { name: tl(product.name), path: `/product/${product.code}` },
          ]),
        ]}
      />
      <article className="shell pb-[calc(var(--section)+24px)] pt-[calc(var(--header-h)+20px)]" data-testid="product-page">
        <nav aria-label={t("product.breadcrumb")} className="mb-5">
          <ol className="flex flex-wrap items-center gap-2 text-[0.875rem] text-ink-500">
            <li>
              <TLink to="/" className="inline-flex min-h-[44px] items-center hover:text-teal-400">
                {t("nav.home")}
              </TLink>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <TLink to={listPath} className="inline-flex min-h-[44px] items-center hover:text-teal-400">
                {listName}
              </TLink>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink-300">
              <bdi>{tl(product.name)}</bdi>
            </li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <Media product={product} color={color} />

          <div>
            <p className="t-mono text-ink-500">
              <bdi dir="ltr">{product.brand}</bdi>
              {product.tech && <span className="text-teal-400"> · {product.tech}</span>}
              {product.material && <span className="text-teal-400"> · {product.material}</span>}
            </p>
            <h1 className="t-h1 mt-2">
              <bdi>{tl(product.name)}</bdi>
            </h1>
            <CodeBadge code={product.code} className="mt-4" />
            <p className="mt-5 max-w-[48ch] text-ink-300">{tl(product.short)}</p>

            {isPrinter && (
              <section aria-labelledby="key-specs" className="mt-7">
                <h2 id="key-specs" className="t-caption mb-2.5 text-ink-500">
                  {t("product.key_specs")}
                </h2>
                <ul className="grid grid-cols-3 gap-2">
                  {product.specs.slice(0, 3).map((s) => (
                    <li key={s.label.en} className="rounded-2xl bg-bg-800 p-3 shadow-[inset_0_0_0_1px_var(--line)]">
                      <span className="block text-[0.75rem] text-ink-500">{tl(s.label)}</span>
                      <bdi dir="ltr" className="mt-1 block font-mono text-[0.8125rem] font-medium leading-snug text-ink-100">
                        {s.value}
                      </bdi>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {product.colors && product.colors.length > 0 && (
              <section aria-labelledby="colors" className="mt-7">
                <h2 id="colors" className="t-caption mb-1 text-ink-500">
                  {t("product.colors")}: <span className="text-ink-100">{tl(product.colors[color].name)}</span>{" "}
                  <bdi dir="ltr" className="font-mono text-[0.75rem]">
                    {product.colors[color].hex.toUpperCase()}
                  </bdi>
                </h2>
                <div className="-mx-1 flex flex-wrap" data-testid="product-colors">
                  {product.colors.map((c, i) => (
                    <Swatch key={c.hex + i} hex={c.hex} label={tl(c.name)} on={i === color} onClick={() => setColor(i)} size={30} />
                  ))}
                </div>
                <p className="t-caption mt-1 text-ink-500">{t("filaments.more_colors")}</p>
              </section>
            )}

            <div className="mt-8 hidden gap-3 md:flex">
              <WhatsAppLink kind="product" message={message} className="flex-1">
                {t("cta.ask_price")}
              </WhatsAppLink>
              <AddToList item={{ code: product.code, name: product.name, kind: product.category }} labelled className="!min-h-[52px]" />
            </div>
            <p className="t-caption mt-4 text-ink-500">{t("product.price_note")}</p>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <Reveal as="section" aria-labelledby="full-specs">
            <h2 id="full-specs" className="t-h3">
              {t("product.full_specs")}
            </h2>
            <dl className="mt-4 divide-y divide-line border-y border-line" data-testid="specs-table">
              <div className={row}>
                <dt className="text-ink-300">{t("product.brand")}</dt>
                <dd className="text-end text-ink-100">
                  <bdi dir="ltr">{product.brand}</bdi>
                </dd>
              </div>
              {product.specs.map((s) => (
                <div key={s.label.en} className={row}>
                  <dt className="shrink-0 text-ink-300">{tl(s.label)}</dt>
                  <dd className="text-end text-ink-100">
                    {s.valueL ? (
                      <bdi>{tl(s.valueL)}</bdi>
                    ) : (
                      <bdi dir="ltr" className="font-mono text-[0.875rem]">
                        {s.value}
                      </bdi>
                    )}
                  </dd>
                </div>
              ))}
              {props && (
                <div className={row}>
                  <dt className="text-ink-300">{t("filaments.finish")}</dt>
                  <dd className="text-end text-ink-100">{tl(props.finish)}</dd>
                </div>
              )}
              <div className={row}>
                <dt className="text-ink-300">{t("product.code")}</dt>
                <dd>
                  <CodeBadge code={product.code} />
                </dd>
              </div>
            </dl>
            {product.sourceUrl && (
              <a href={product.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] text-ink-500 hover:text-teal-400">
                {t("product.source")}
                <Icon name="arrow" flip size={14} />
              </a>
            )}
          </Reveal>

          {props && (
            <Reveal as="aside" delay={100} className="gborder self-start rounded-panel bg-bg-800 p-6">
              <p className="t-mono text-teal-400">
                <bdi dir="ltr">{product.material}</bdi>
              </p>
              <p className="mt-3 text-ink-100">{tl(props.note)}</p>
              <p className="t-caption mt-4 text-ink-500">{t("filaments.props_note")}</p>
            </Reveal>
          )}
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-20">
            <h2 id="related" className="t-h2">
              {t("product.related")}
            </h2>
            <ul className="mt-7 grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {related.map((p, i) => (
                <Reveal as="li" key={p.code} i={i}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </ul>
            <TLink to={listPath} className={btn("ghost", "sm", "mt-6")}>
              {t(isPrinter ? "cta.see_all_printers" : "cta.see_all_filaments")}
              <Icon name="arrow" flip size={16} />
            </TLink>
          </section>
        )}
      </article>

      {/* Sticky WhatsApp CTA on phones (thumb zone) */}
      <div className="glass fixed inset-x-0 bottom-0 z-[95] border-t border-line md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }} data-testid="product-bar">
        <div className="flex h-[var(--bar-h)] items-center gap-2 px-3">
          <WhatsAppLink kind="product" message={message} size="sm" className="min-w-0 flex-1">
            {t("cta.ask_price")}
          </WhatsAppLink>
          <AddToList item={{ code: product.code, name: product.name, kind: product.category }} />
        </div>
      </div>
    </>
  );
}
Component.displayName = "ProductDetail";
