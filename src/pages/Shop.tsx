import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { duration, ease } from "@/lib/motion";
import { generalMessage } from "@/lib/whatsapp";
import { filaments, printers } from "@/data";
import { MATERIAL_ORDER } from "@/data/labels";
import { Seo } from "@/components/Seo";
import { Button, Chip } from "@/components/ui/Basics";
import { FilamentRow, ProductCard } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { MaterialHelper } from "@/components/ui/MaterialHelper";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";

type Kind = "printer" | "filament";
type Sort = "featured" | "name" | "brand";

/** Rough colour families, so "blue" finds every blue whatever its official name is. */
const FAMILIES = [
  { id: "white", hex: "#F2F6FA", ar: "أبيض", en: "White" },
  { id: "black", hex: "#16181d", ar: "أسود", en: "Black" },
  { id: "grey", hex: "#8E9089", ar: "رمادي", en: "Grey" },
  { id: "red", hex: "#D8312A", ar: "أحمر", en: "Red" },
  { id: "orange", hex: "#F7791B", ar: "برتقالي", en: "Orange" },
  { id: "yellow", hex: "#F4D52A", ar: "أصفر", en: "Yellow" },
  { id: "green", hex: "#1FAE55", ar: "أخضر", en: "Green" },
  { id: "blue", hex: "#1E5FD0", ar: "أزرق", en: "Blue" },
  { id: "purple", hex: "#7E6CC4", ar: "بنفسجي", en: "Purple" },
] as const;

function familyOf(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 510;
  const d = max - min;
  if (d < 28) return l > 0.82 ? "white" : l < 0.2 ? "black" : "grey";
  const raw = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const h = (raw * 60 + 360) % 360;
  if (l > 0.9) return "white";
  if (h < 15 || h >= 335) return "red";
  if (h < 42) return "orange";
  if (h < 70) return "yellow";
  if (h < 170) return "green";
  if (h < 245) return "blue";
  return "purple";
}

/** Skeleton cards, shown while the catalogue is not interactive yet. */
export function Skeletons() {
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <li key={i} className="skeleton aspect-[3/4]" aria-hidden="true" />
      ))}
    </>
  );
}

/** Shared shop page for /printers and /filaments: chips, search, sorting, animated filtering. */
export function Shop({ kind }: { kind: Kind }) {
  const { t, lang } = useT();
  const all = kind === "printer" ? printers : filaments;
  const [brand, setBrand] = useState("all");
  const [type, setType] = useState("all"); // FDM / Resin, or a material
  const [color, setColor] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [ready, setReady] = useState(false);

  // Skeletons until the page is interactive (filters need JavaScript anyway).
  useEffect(() => setReady(true), []);

  const brands = useMemo(() => [...new Set(all.map((p) => p.brand))], [all]);
  const types = useMemo(() => (kind === "printer" ? ["FDM", "Resin"] : MATERIAL_ORDER.filter((mat) => all.some((p) => p.material === mat))), [all, kind]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = all.filter((p) => {
      if (brand !== "all" && p.brand !== brand) return false;
      if (type !== "all" && (kind === "printer" ? p.tech !== type : p.material !== type)) return false;
      if (color !== "all" && !(p.colors ?? []).some((c) => familyOf(c.hex) === color)) return false;
      if (!q) return true;
      const hay = [p.name.ar, p.name.en, p.brand, p.code, p.material ?? "", p.tech ?? "", p.short.ar, p.short.en, ...(p.colors ?? []).flatMap((c) => [c.name.ar, c.name.en]), ...p.specs.map((s) => s.value)].join(" ").toLowerCase();
      return hay.includes(q);
    });
    if (sort === "name") out.sort((a, b) => a.name.en.localeCompare(b.name.en));
    else if (sort === "brand") out.sort((a, b) => a.brand.localeCompare(b.brand) || a.name.en.localeCompare(b.name.en));
    else out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return out;
  }, [all, brand, type, color, query, sort, kind]);

  const filtered = brand !== "all" || type !== "all" || color !== "all" || query.trim() !== "";
  const clear = () => {
    setBrand("all");
    setType("all");
    setColor("all");
    setQuery("");
  };

  const p = kind === "printer" ? "printers" : "filaments";

  return (
    <>
      <Seo title={t(`seo.${p}_title`)} description={t(`seo.${p}_desc`)} path={`/${p}`} />
      <section className="relative overflow-hidden pb-[var(--section)] pt-[calc(var(--header-h)+40px)]" aria-labelledby="shop-title">
        <div className="light -end-[20vmin] -top-[20vmin] h-[90vmin] w-[90vmin]" aria-hidden="true" />
        <div className="shell relative">
          <p className="eyebrow mb-4">
            <span className="font-body text-ink-500">{t("nav.shop")}</span>
          </p>
          <SplitHeading as="h1" id="shop-title" text={t(`${p}.page_title`)} className="t-display" />
          <p className="mt-4 max-w-[46ch] text-ink-300">{t(`${p}.page_sub`)}</p>

          {/* Filters */}
          <div className="mt-9 grid gap-3" data-testid="filters">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="relative block flex-1">
                <span className="sr-only">{t("shop.search_label")}</span>
                <Icon name="search" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-500" size={18} />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t(`shop.search_${p}`)} className="field !ps-11" data-testid="shop-search" enterKeyHint="search" />
              </label>
              <label className="relative block md:w-[220px]">
                <span className="sr-only">{t("shop.sort")}</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !pe-10" data-testid="shop-sort">
                  <option value="featured">{t("shop.sort_featured")}</option>
                  <option value="name">{t("shop.sort_name")}</option>
                  <option value="brand">{t("shop.sort_brand")}</option>
                </select>
                <Icon name="chevron" className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-ink-500" size={18} />
              </label>
            </div>

            <div className="scroll-row" role="group" aria-label={t("shop.brand")} data-lenis-prevent>
              <Chip on={brand === "all"} onClick={() => setBrand("all")}>
                {t("shop.all")}
              </Chip>
              {brands.map((b) => (
                <Chip key={b} on={brand === b} onClick={() => setBrand(brand === b ? "all" : b)} data-filter-brand={b}>
                  <bdi dir="ltr">{b}</bdi>
                </Chip>
              ))}
            </div>

            <div className="scroll-row" role="group" aria-label={kind === "printer" ? t("shop.type") : t("shop.material")} data-lenis-prevent>
              <Chip on={type === "all"} onClick={() => setType("all")}>
                {kind === "printer" ? t("shop.type") : t("shop.material")}: {t("shop.all")}
              </Chip>
              {types.map((ty) => (
                <Chip key={ty} on={type === ty} onClick={() => setType(type === ty ? "all" : ty)} data-filter-type={ty}>
                  {kind === "printer" ? t(ty === "FDM" ? "shop.fdm" : "shop.resin") : <bdi dir="ltr">{ty}</bdi>}
                </Chip>
              ))}
            </div>

            {kind === "filament" && (
              <div className="scroll-row items-center" role="group" aria-label={t("shop.color")} data-lenis-prevent>
                <Chip on={color === "all"} onClick={() => setColor("all")}>
                  {t("shop.color")}: {t("shop.all")}
                </Chip>
                {FAMILIES.map((f) => (
                  <Chip key={f.id} on={color === f.id} onClick={() => setColor(color === f.id ? "all" : f.id)} data-filter-color={f.id}>
                    <span className="h-4 w-4 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.3)]" style={{ background: f.hex }} />
                    {f[lang]}
                  </Chip>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex min-h-[44px] items-center justify-between gap-4">
            <p className="text-[0.9375rem] text-ink-500" role="status" aria-live="polite" data-testid="shop-count">
              {t("shop.results", { count: list.length })} · {t("shop.no_price")}
            </p>
            {filtered && (
              <button type="button" className="btn btn-ghost btn-sm !px-2" onClick={clear} data-testid="shop-clear">
                <Icon name="x" size={16} />
                {t("shop.clear")}
              </button>
            )}
          </div>

          {/* Results */}
          <ul className={kind === "filament" ? "mt-4 grid grid-cols-1 gap-3 lg:gap-4" : "mt-4 grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-3 lg:gap-6"} data-testid="shop-grid">
            {!ready && list.length === 0 && <Skeletons />}
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((product) => (
                <m.li key={product.code} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: duration.sm, ease: ease.luxe }}>
                  {kind === "filament" ? <FilamentRow product={product} /> : <ProductCard product={product} />}
                </m.li>
              ))}
            </AnimatePresence>
          </ul>

          {list.length === 0 && (
            <div className="mx-auto flex max-w-[440px] flex-col items-center py-16 text-center" data-testid="shop-empty">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-bg-800 text-teal-400">
                <Icon name="search" size={26} />
              </span>
              <h2 className="t-h3 mt-5">{t("shop.empty_t")}</h2>
              <p className="mt-2 text-ink-300">{t("shop.empty_d")}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button variant="glass" size="sm" onClick={clear}>
                  {t("shop.clear")}
                </Button>
                <WhatsAppLink kind="general" size="sm" message={generalMessage(lang, t(`wa.ctx_${p}`))}>
                  {t("cta.chat_whatsapp")}
                </WhatsAppLink>
              </div>
            </div>
          )}

          {kind === "printer" ? (
            <p className="t-caption mt-10 text-ink-500">{t("printers.specs_source")}</p>
          ) : (
            <Reveal className="mt-16 grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <MaterialHelper />
              <p className="max-w-[40ch] text-ink-500 lg:pt-8">{t("filaments.props_note")}</p>
            </Reveal>
          )}
        </div>
      </section>

    </>
  );
}
