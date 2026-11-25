import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { duration, ease, spring, stagger } from "@/lib/motion";
import { replayReveal } from "@/lib/reveal";
import { toast } from "@/lib/stores";
import { generalMessage } from "@/lib/whatsapp";
import { customPrints, printers } from "@/data";
import { Seo } from "@/components/Seo";
import { AddToList } from "@/components/layout/Inquiry";
import { Accordion, Button, Chip, CodeBadge, LanguageToggle, Stepper, Swatch, Tabs } from "@/components/ui/Basics";
import { CustomPrintCard, ProductCard, Spool } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { Sheet } from "@/components/ui/Sheet";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { CountUp } from "@/components/motion/CountUp";
import { Magnetic } from "@/components/motion/Magnetic";
import { Marquee } from "@/components/motion/Marquee";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { TiltCard } from "@/components/motion/TiltCard";
import { Skeletons } from "./Shop";

const COLORS = [
  ["--bg-950", "#05080F", "deepest background"],
  ["--bg-900", "#070B14", "page"],
  ["--bg-800", "#0D1422", "section / card"],
  ["--bg-700", "#152033", "elevated"],
  ["--teal-400", "#2EE6D6", "primary"],
  ["--cyan-500", "#16B8E8", "gradient mid"],
  ["--blue-600", "#2563EB", "gradient end"],
  ["--orange-500", "#FF7A1A", "accent, max 5%"],
  ["--orange-300", "#FFB27A", "warm glow"],
  ["--text-100", "#F2F6FA", "headings"],
  ["--text-300", "#A9B6C8", "body"],
  ["--text-500", "#8190A6", "muted"],
  ["--wa", "#25D366", "WhatsApp only"],
] as const;

const TYPE = [
  ["t-display", "Display", "44 → 96"],
  ["t-h1", "H1", "34 → 64"],
  ["t-h2", "H2", "26 → 44"],
  ["t-h3", "H3", "20 → 28"],
  ["t-body", "Body", "16 → 18"],
  ["t-caption", "Caption", "13"],
] as const;

const ICONS = ["plus", "check", "x", "menu", "arrow", "arrow-down", "chevron", "search", "pin", "list", "trash", "pencil", "zoom", "replay", "globe", "shop", "cube", "printer", "spool", "layers", "tea", "car", "characters", "islamic", "gifts", "home", "whatsapp", "instagram"];

function Block({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-12">
      <h2 id={id} className="t-h2 mb-8">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** A motion preset with a "replay" button. */
function Demo({ name, spec, children }: { name: string; spec: string; children: (key: number) => ReactNode }) {
  const { t } = useT();
  const [key, setKey] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="card gborder flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-[1.0625rem] font-bold text-ink-100" dir="ltr">
            {name}
          </h3>
          <p className="t-mono mt-1 !normal-case text-ink-500" dir="ltr">
            {spec}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-glass btn-sm"
          onClick={() => {
            setKey((k) => k + 1);
            window.setTimeout(() => box.current?.querySelectorAll<HTMLElement>("[data-reveal]").forEach(replayReveal), 20);
          }}
        >
          <Icon name="replay" size={16} />
          {t("ds.replay")}
        </button>
      </div>
      <div ref={box} className="mt-5 grid min-h-[130px] flex-1 place-items-center overflow-hidden rounded-2xl bg-bg-950/60 p-4">
        {children(key)}
      </div>
    </div>
  );
}

/** /design-system: the live style guide. */
export function Component() {
  const { t, lang } = useT();
  const [chip, setChip] = useState("a");
  const [tab, setTab] = useState<"one" | "two" | "three">("one");
  const [swatch, setSwatch] = useState(1);
  const [sheet, setSheet] = useState(false);
  const [stepN, setStepN] = useState(1);

  return (
    <>
      <Seo title={t("seo.ds_title")} description={t("seo.ds_desc")} path="/design-system" noindex />
      <div className="shell pb-[var(--section)] pt-[calc(var(--header-h)+40px)]">
        <p className="eyebrow mb-4">
          <span className="font-body text-ink-500">YSA</span>
        </p>
        <h1 className="t-display metal">{t("ds.title")}</h1>
        <p className="mb-12 mt-4 max-w-[46ch] text-ink-300">{t("ds.sub")}</p>

        <Block title={t("ds.colors")} id="ds-colors">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {COLORS.map(([token, hex, role]) => (
              <li key={token} className="card overflow-hidden shadow-[inset_0_0_0_1px_var(--line)]">
                <span className="block h-20" style={{ background: hex }} />
                <span className="block p-3" dir="ltr">
                  <span className="block font-mono text-[0.75rem] text-ink-100">{token}</span>
                  <span className="block font-mono text-[0.6875rem] text-ink-500">{hex}</span>
                  <span className="mt-1 block text-[0.75rem] text-ink-300">{role}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="h-20 rounded-card" style={{ background: "var(--grad-brand)" }} />
            <div className="grid h-20 place-items-center rounded-card bg-bg-800">
              <span className="metal font-display text-[2rem] font-bold">{t("ds.sample_ar")}</span>
            </div>
          </div>
        </Block>

        <Block title={t("ds.type")} id="ds-type">
          <ul className="grid gap-8">
            {TYPE.map(([cls, name, size]) => (
              <li key={cls} className="grid gap-3 lg:grid-cols-[160px_1fr_1fr] lg:items-baseline">
                <span className="t-mono text-ink-500" dir="ltr">
                  {name} · {size}px
                </span>
                <span className={`${cls} text-ink-100`} lang="ar" dir="rtl">
                  {cls === "t-body" || cls === "t-caption" ? "طباعة ثلاثية الأبعاد، طابعات، وفيلامنت." : t("ds.sample_ar")}
                </span>
                <span className={`${cls} text-ink-100`} lang="en" dir="ltr">
                  {cls === "t-body" || cls === "t-caption" ? "3D printing, printers and filament." : t("ds.sample_en")}
                </span>
              </li>
            ))}
            <li className="grid gap-3 lg:grid-cols-[160px_1fr_1fr] lg:items-baseline">
              <span className="t-mono text-ink-500" dir="ltr">
                Mono · codes
              </span>
              <span className="font-mono text-ink-100" dir="ltr">
                YSA-PR-001 · 256 × 256 × 256 mm
              </span>
              <span className="font-calli text-[2rem] text-ink-100" lang="ar" dir="rtl">
                خط عربي للعناوين الخاصة
              </span>
            </li>
          </ul>
        </Block>

        <Block title={t("ds.components")} id="ds-components">
          <div className="grid gap-10">
            <div>
              <h3 className="t-mono mb-4 text-ink-500">Button</h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">{t("cta.order_print")}</Button>
                <Button variant="glass">{t("cta.shop_printers")}</Button>
                <Button variant="ghost">{t("cta.details")}</Button>
                <WhatsAppLink kind="general" message={generalMessage(lang)}>
                  {t("cta.whatsapp")}
                </WhatsAppLink>
                <Button variant="primary" disabled>
                  {t("cta.next")}
                </Button>
                <Button variant="primary" size="sm">
                  {t("cta.start")}
                </Button>
                <Magnetic>
                  <Button variant="glass">Magnetic</Button>
                </Magnetic>
              </div>
            </div>

            <div>
              <h3 className="t-mono mb-4 text-ink-500">IconButton · Badge · Chip · Swatch</h3>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="icon-btn" aria-label={t("nav.menu")}>
                  <Icon name="menu" />
                </button>
                <button type="button" className="icon-btn" aria-pressed="true" aria-label={t("cta.in_list")}>
                  <Icon name="check" />
                </button>
                <button type="button" className="icon-btn" disabled aria-label={t("cta.close")}>
                  <Icon name="x" />
                </button>
                <AddToList item={{ code: printers[0].code, name: printers[0].name, kind: "printer" }} />
                <CodeBadge code="YSA-PR-001" />
                <CodeBadge code="YSA-CP-TEA-01" />
                <span className="spec">256 × 256 × 256 mm</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {["a", "b", "c"].map((c, i) => (
                  <Chip key={c} on={chip === c} onClick={() => setChip(c)} icon={["tea", "car", "gifts"][i]}>
                    {[t("custom.all"), "PETG", t("shop.fdm")][i]}
                  </Chip>
                ))}
                <Chip disabled>{t("ds.states")}</Chip>
                {["#F4F4F4", "#FF7A1A", "#2EE6D6", "#2563EB"].map((hex, i) => (
                  <Swatch key={hex} hex={hex} label={hex} on={swatch === i} onClick={() => setSwatch(i)} />
                ))}
                <Spool hex="#FF7A1A" size={64} />
                <Spool hex="#2EE6D6" size={64} />
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <h3 className="t-mono mb-4 text-ink-500">Input · Select · Textarea</h3>
                <div className="grid gap-3">
                  <input className="field" placeholder={t("order.name_ph")} aria-label={t("order.name")} />
                  <input className="field" defaultValue="!" aria-invalid="true" aria-label={t("order.size")} />
                  <select className="field" aria-label={t("shop.sort")} defaultValue="a">
                    <option value="a">{t("shop.sort_featured")}</option>
                    <option value="b">{t("shop.sort_name")}</option>
                  </select>
                  <textarea className="field" placeholder={t("order.notes_ph")} aria-label={t("order.notes")} />
                  <input className="field" disabled placeholder="Disabled" aria-label="Disabled" />
                </div>
              </div>
              <div>
                <h3 className="t-mono mb-4 text-ink-500">Tabs · Stepper · Toast · Sheet · LanguageToggle</h3>
                <div className="grid justify-items-start gap-5">
                  <Tabs label="Tabs" value={tab} onChange={setTab} tabs={[{ id: "one", label: "PLA" }, { id: "two", label: "PETG" }, { id: "three", label: "TPU" }]} />
                  <div className="w-full">
                    <Stepper steps={[t("order.step1"), t("order.step2"), t("order.step3"), t("order.step4")]} current={stepN} label="Stepper" />
                    <Button variant="ghost" size="sm" className="mt-2" onClick={() => setStepN((n) => (n + 1) % 4)}>
                      {t("cta.next")}
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="glass" size="sm" onClick={() => toast(t("list.added"))}>
                      Toast
                    </Button>
                    <Button variant="glass" size="sm" onClick={() => setSheet(true)}>
                      Drawer / BottomSheet
                    </Button>
                    <LanguageToggle />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="t-mono mb-4 text-ink-500">Accordion</h3>
              <Accordion items={[{ id: "1", q: t("order.material"), a: t("helper.r_pla") }, { id: "2", q: t("order.color"), a: t("filaments.more_colors") }]} />
            </div>

            <div>
              <h3 className="t-mono mb-4 text-ink-500">ProductCard · CustomPrintCard · Skeleton</h3>
              <ul className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
                <li>
                  <ProductCard product={printers[0]} />
                </li>
                <li>
                  <CustomPrintCard item={customPrints[0]} />
                </li>
                <Skeletons />
              </ul>
            </div>

            <div>
              <h3 className="t-mono mb-4 text-ink-500">Icons</h3>
              <ul className="flex flex-wrap gap-2">
                {ICONS.map((name) => (
                  <li key={name} className="grid h-12 w-12 place-items-center rounded-xl bg-bg-800 text-teal-400" title={name}>
                    <Icon name={name} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Block>

        <Block title={t("ds.motion")} id="ds-motion">
          <p className="t-mono mb-6 !normal-case text-ink-500" dir="ltr">
            ease luxe (0.22,1,0.36,1) · inOut (0.65,0,0.35,1) · snappy (0.32,0.72,0,1) — duration xs {duration.xs}s · sm {duration.sm}s · md {duration.md}s · lg {duration.lg}s · xl {duration.xl}s — stagger chars {stagger.chars}s (Latin only) · words {stagger.words}s · cards {stagger.cards}s
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Demo name="Masked text rise" spec="words, stagger 40ms, luxe 1.1s">
              {(k) => <SplitHeading key={k} as="p" text={t("hero.sub")} className="t-h3 text-center text-ink-100" />}
            </Demo>
            <Demo name="Reveal: fade" spec="y 22px + opacity, luxe 0.9s">
              {(k) => (
                <Reveal key={k} className="card px-6 py-4 text-ink-100">
                  {t("ds.sample_ar")}
                </Reveal>
              )}
            </Demo>
            <Demo name="Reveal: layers" spec="clip-path bottom to top, image 1.08 → 1">
              {(k) => (
                <Reveal key={k} kind="layers" className="w-40">
                  <div className="zoom layers h-24 rounded-card" style={{ background: "var(--grad-brand)" }} />
                </Reveal>
              )}
            </Demo>
            <Demo name="Reveal: drop (spools)" spec="y -38px + rotate, stagger 45ms">
              {(k) => (
                <div key={k} className="flex gap-3">
                  {["#FF7A1A", "#2EE6D6", "#2563EB", "#F4F4F4"].map((hex, i) => (
                    <Reveal key={hex} kind="drop" i={i}>
                      <Spool hex={hex} size={48} />
                    </Reveal>
                  ))}
                </div>
              )}
            </Demo>
            <Demo name="Spring: soft" spec="stiffness 120, damping 20">
              {(k) => <m.div key={k} className="nozzle !h-6 !w-6" initial={{ x: -90 }} animate={{ x: 90 }} transition={spring.soft} />}
            </Demo>
            <Demo name="Spring: ui" spec="stiffness 400, damping 30">
              {(k) => <m.div key={k} className="h-6 w-6 rounded-full bg-teal-400" initial={{ x: -90 }} animate={{ x: 90 }} transition={spring.ui} />}
            </Demo>
            <Demo name="Ease: luxe / inOut / snappy" spec="0.9s each">
              {(k) => (
                <div key={k} className="grid w-full gap-3">
                  {(["luxe", "inOut", "snappy"] as const).map((e) => (
                    <m.div key={e} className="h-2 w-10 rounded-full bg-teal-400" initial={{ x: 0 }} animate={{ x: 180 }} transition={{ duration: duration.lg, ease: ease[e] }} style={{ direction: "ltr" }} />
                  ))}
                </div>
              )}
            </Demo>
            <Demo name="CountUp" spec="0 → value, 1.4s, on view">
              {(k) => <CountUp key={k} value={96} className="font-display text-[3rem] font-bold text-ink-100" />}
            </Demo>
            <Demo name="AnimatePresence" spec="fade / scale 0.35s">
              {(k) => (
                <AnimatePresence mode="wait">
                  <m.div key={k} className="chip is-on" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: duration.sm, ease: ease.luxe }}>
                    #{k + 1}
                  </m.div>
                </AnimatePresence>
              )}
            </Demo>
            <Demo name="TiltCard" spec="max 8°, desktop pointer only">
              {() => (
                <TiltCard className="card gborder grid h-24 w-40 place-items-center text-ink-100">
                  <Icon name="cube" size={28} className="text-teal-400" />
                </TiltCard>
              )}
            </Demo>
            <Demo name="Marquee" spec="speed tied to scroll velocity">
              {() => (
                <Marquee seconds={14} className="w-full">
                  {["PLA", "PETG", "TPU", "ASA"].map((w) => (
                    <span key={w} className="px-4 font-display text-[1.5rem] font-bold text-ink-100">
                      {w}
                    </span>
                  ))}
                </Marquee>
              )}
            </Demo>
            <Demo name="Nozzle pulse" spec="pulse ring every 3s">
              {() => (
                <span className="relative block h-12 w-12">
                  <span className="absolute inset-0 rounded-full bg-wa [animation:pulse-ring_3s_var(--ease-luxe)_infinite]" />
                  <span className="relative grid h-12 w-12 place-items-center rounded-full bg-wa text-[#04140a]">
                    <Icon name="whatsapp" size={24} />
                  </span>
                </span>
              )}
            </Demo>
          </div>
        </Block>
      </div>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Drawer / BottomSheet" subtitle={t("ds.sub")} footer={<Button block onClick={() => setSheet(false)}>{t("cta.close")}</Button>}>
        <p className="text-ink-300">{t("list.sub")}</p>
      </Sheet>
    </>
  );
}
Component.displayName = "DesignSystem";
