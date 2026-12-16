import type { CSSProperties } from "react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { cx } from "@/lib/reveal";
import { customMessage, productMessage } from "@/lib/whatsapp";
import type { CustomPrint, Product } from "@/data/types";
import { AddToList } from "@/components/layout/Inquiry";
import { btn, CodeBadge } from "./Basics";
import { Picture } from "./Picture";
import { TLink } from "./TLink";
import { WhatsAppLink } from "./WhatsAppLink";

/**
 * A filament spool seen from the side, drawn with CSS only and tinted to the
 * real colour (set through --c). No image download per colour.
 */
export function Spool({ hex, size, className, style }: { hex: string; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <span
      className={cx("spool block aspect-square rounded-full", className)}
      style={{ ["--c" as string]: hex, width: size, ...style }}
      aria-hidden="true"
    />
  );
}

function ColorDots({ product, max = 7 }: { product: Product; max?: number }) {
  const { t, tl } = useT();
  const colors = product.colors ?? [];
  return (
    <ul className="mt-3 flex flex-wrap items-center gap-1.5" aria-label={t("filaments.colors")}>
      {colors.slice(0, max).map((c) => (
        <li key={c.hex + c.name.en} className="h-5 w-5 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.2)]" style={{ background: c.hex }} title={tl(c.name)} role="img" aria-label={tl(c.name)} />
      ))}
      {colors.length > max && (
        <li className="t-caption text-ink-500">
          <bdi dir="ltr">+{colors.length - max}</bdi>
        </li>
      )}
    </ul>
  );
}

/**
 * Filament as a horizontal row (spool on the start side, details beside it),
 * so the list reads top to bottom, one filament under another.
 */
export function FilamentRow({ product, className }: { product: Product; className?: string }) {
  const { t, tl, lang } = useT();
  return (
    <article className={cx("card gborder group relative flex h-full items-stretch gap-3 p-2.5 sm:gap-5 sm:p-3", className)} data-testid="product-card" data-code={product.code}>
      <TLink to={`/product/${product.code}`} wipe={false} className="relative block w-24 shrink-0 self-start rounded-2xl sm:w-36 sm:self-center" data-cursor="view" aria-label={tl(product.name)}>
        <div className="stage-dark plate grid aspect-square w-full place-items-center rounded-2xl">
          <m.div layoutId={`media-${product.code}`} className="w-[66%]">
            <Spool hex={product.colors?.[0]?.hex ?? "#48C2B4"} className="w-full transition-transform duration-lg ease-luxe group-hover:rotate-[24deg]" />
          </m.div>
        </div>
      </TLink>

      <div className="flex min-w-0 flex-1 flex-col py-1 pe-1 sm:flex-row sm:items-center sm:gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="t-mono text-ink-500">
              <bdi dir="ltr">{product.brand}</bdi>
              {product.material && <span className="text-teal-400"> · {product.material}</span>}
            </p>
            <CodeBadge code={product.code} />
          </div>
          <h3 className="mt-1 font-display text-[1.0625rem] font-bold leading-snug text-ink-100 sm:text-[1.25rem]">
            <TLink to={`/product/${product.code}`} wipe={false} className="transition-colors duration-sm hover:text-teal-400">
              <bdi>{tl(product.name)}</bdi>
            </TLink>
          </h3>
          <ColorDots product={product} max={8} />
        </div>
        <div className="mt-auto flex items-center gap-2 pt-3 sm:mt-0 sm:w-52 sm:shrink-0 sm:pt-0">
          <WhatsAppLink kind="product" message={productMessage(product, lang)} size="sm" block className="flex-1">
            {t("cta.ask_price")}
          </WhatsAppLink>
          <AddToList item={{ code: product.code, name: product.name, kind: product.category }} className="!bg-bg-950/70" />
        </div>
      </div>
    </article>
  );
}

export function ProductCard({ product, className, sizes }: { product: Product; className?: string; sizes?: string }) {
  const { t, tl, lang } = useT();
  const isPrinter = product.category === "printer";
  const image = product.images[0];
  return (
    <article className={cx("card gborder group relative flex h-full flex-col p-2.5", className)} data-testid="product-card" data-code={product.code}>
      <TLink to={`/product/${product.code}`} wipe={false} className="relative block rounded-2xl" data-cursor="view" aria-label={tl(product.name)}>
        {isPrinter && image ? (
          <div className="stage aspect-[4/3]">
            <m.div layoutId={`media-${product.code}`} className="h-full w-full p-3">
              <Picture img={image} fit="contain" className="h-full w-full transition-transform duration-lg ease-luxe group-hover:scale-[1.04]" sizes={sizes ?? "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 80vw"} />
            </m.div>
          </div>
        ) : (
          <div className="stage-dark plate grid aspect-[4/3] place-items-center">
            <m.div layoutId={`media-${product.code}`} className="w-[46%]">
              <Spool hex={product.colors?.[0]?.hex ?? "#48C2B4"} className="w-full transition-transform duration-lg ease-luxe group-hover:rotate-[24deg]" />
            </m.div>
          </div>
        )}
        <CodeBadge code={product.code} className="absolute start-2.5 top-2.5 z-[2]" />
      </TLink>
      <AddToList item={{ code: product.code, name: product.name, kind: product.category }} className="!absolute end-4 top-4 z-[3] !bg-bg-950/70" />

      <div className="flex flex-1 flex-col px-2 pb-1.5 pt-4">
        <p className="t-mono text-ink-500">
          <bdi dir="ltr">{product.brand}</bdi>
          {product.tech && <span className="text-teal-400"> · {product.tech}</span>}
          {product.material && <span className="text-teal-400"> · {product.material}</span>}
        </p>
        <h3 className="mt-1.5 font-display text-[1.25rem] font-bold leading-snug text-ink-100">
          <TLink to={`/product/${product.code}`} wipe={false} className="transition-colors duration-sm hover:text-teal-400">
            <bdi>{tl(product.name)}</bdi>
          </TLink>
        </h3>
        {isPrinter ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {product.specs.slice(0, 3).map((s) => (
              <li key={s.label.en} className="spec" title={tl(s.label)}>
                <bdi dir="ltr">{s.value}</bdi>
              </li>
            ))}
          </ul>
        ) : (
<ColorDots product={product} />
        )}
        <div className="mt-auto pt-4">
          <WhatsAppLink kind="product" message={productMessage(product, lang)} size="sm" block>
            {t("cta.ask_price")}
          </WhatsAppLink>
        </div>
      </div>
    </article>
  );
}

export function CustomPrintCard({ item, onOpen, className, sizes }: { item: CustomPrint; onOpen?: (item: CustomPrint) => void; className?: string; sizes?: string }) {
  const { t, tl, lang } = useT();
  const image = item.images[0];
  const media = (
    <>
      <Picture img={image} className="zoom h-full w-full transition-transform duration-xl ease-luxe group-hover:scale-[1.05]" fit="cover" sizes={sizes ?? "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"} />
      <span className="layers pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay" aria-hidden="true" />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg-950/85 to-transparent" aria-hidden="true" />
    </>
  );
  return (
    <article className={cx("card gborder group relative flex h-full flex-col overflow-hidden", className)} data-testid="custom-card" data-code={item.code}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-card bg-bg-950">
        {onOpen ? (
          <button type="button" onClick={() => onOpen(item)} className="absolute inset-0 block h-full w-full text-start" data-cursor="view" aria-label={`${t("cta.details")}: ${tl(item.title)}`}>
            {media}
          </button>
        ) : (
          <TLink to={`/custom?item=${item.code}`} className="absolute inset-0 block" data-cursor="view" aria-label={`${t("cta.details")}: ${tl(item.title)}`}>
            {media}
          </TLink>
        )}
        <CodeBadge code={item.code} className="absolute start-3 top-3 z-[2]" />
        <AddToList item={{ code: item.code, name: item.title, kind: "custom" }} className="!absolute end-3 top-3 z-[3] !bg-bg-950/70" />
        <h3 className="pointer-events-none absolute inset-x-4 bottom-3 z-[2] font-display text-[1.1875rem] font-bold leading-snug text-ink-100">{tl(item.title)}</h3>
      </div>
      <div className="grid grid-cols-2 gap-2 p-2.5">
        <WhatsAppLink kind="custom" message={customMessage(item, lang)} size="sm" className="!px-2" icon={false}>
          {t("cta.order_like")}
        </WhatsAppLink>
        <TLink to={`/order?code=${item.code}`} className={btn("glass", "sm", "!px-2")}>
          {t("cta.customize")}
        </TLink>
      </div>
    </article>
  );
}
