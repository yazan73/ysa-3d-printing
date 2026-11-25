import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useSearchParams } from "react-router-dom";
import { useT } from "@/i18n";
import { duration, ease } from "@/lib/motion";
import { cx } from "@/lib/reveal";
import { readJSON, removeKey, writeJSON } from "@/lib/storage";
import { toast } from "@/lib/stores";
import { emptyOrder, generalMessage, NEW_ORDER_CODE, orderMessage, type OrderForm } from "@/lib/whatsapp";
import { findCustom } from "@/data";
import { CATEGORY_ORDER, categoryLabels, ORDER_MATERIALS, orderMaterialInfo, PURPOSES, purposeLabels, type OrderMaterial } from "@/data/labels";
import { Seo } from "@/components/Seo";
import { Button, Chip, CodeBadge, Stepper, Swatch } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { MaterialHelper } from "@/components/ui/MaterialHelper";
import { Sheet } from "@/components/ui/Sheet";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";

const DRAFT_KEY = "ysa:order";
const DESCRIPTION_SOFT_MAX = 380;

/** Common colours offered as quick picks. The visitor can always type another one. */
const COLOURS = [
  { hex: "#F4F4F4", ar: "أبيض", en: "White" },
  { hex: "#17181c", ar: "أسود", en: "Black" },
  { hex: "#8E9089", ar: "رمادي", en: "Grey" },
  { hex: "#D8312A", ar: "أحمر", en: "Red" },
  { hex: "#F7791B", ar: "برتقالي", en: "Orange" },
  { hex: "#F4D52A", ar: "أصفر", en: "Yellow" },
  { hex: "#1FAE55", ar: "أخضر", en: "Green" },
  { hex: "#1E5FD0", ar: "أزرق", en: "Blue" },
  { hex: "#7E6CC4", ar: "بنفسجي", en: "Purple" },
  { hex: "#D9A441", ar: "ذهبي", en: "Gold" },
  { hex: "#BCC2C8", ar: "فضي", en: "Silver" },
] as const;

type Errors = Partial<Record<"description" | "referenceUrl" | "material" | "color" | "size" | "name", string>>;

function Field({ label, error, help, children, id }: { label: string; error?: string; help?: ReactNode; children: ReactNode; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium text-ink-100">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="mt-2 flex items-start gap-2 text-[0.875rem] text-orange-300" role="alert">
          <span className="nozzle mt-[7px] shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        help && (
          <p id={`${id}-help`} className="t-caption mt-2 text-ink-500">
            {help}
          </p>
        )
      )}
    </div>
  );
}

/** /order: a multi-step custom print request that ends in one WhatsApp message. */
export function Component() {
  const { t, tl, lang } = useT();
  const [params] = useSearchParams();
  const uid = useId();
  const [form, setForm] = useState<OrderForm>(emptyOrder);
  const [step, setStep] = useState(0);
  const [review, setReview] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [helper, setHelper] = useState(false);
  const [customColor, setCustomColor] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sent, setSent] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const set = <K extends keyof OrderForm>(key: K, value: OrderForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // Load the saved draft once, then apply anything passed in the link (?code= / ?material=).
  useEffect(() => {
    const draft = readJSON<Partial<OrderForm> | null>(DRAFT_KEY, null);
    let next: OrderForm = { ...emptyOrder, ...(draft && typeof draft === "object" ? draft : {}) };
    const code = params.get("code");
    const item = code ? findCustom(code) : undefined;
    if (item && next.basedOn !== item.code) {
      next = { ...next, basedOn: item.code, category: item.category, description: next.description || `${item.title[lang]}: ` };
    }
    const material = params.get("material") as OrderMaterial | null;
    if (material && ORDER_MATERIALS.includes(material)) next = { ...next, material };
    setForm(next);
    if (next.color && !COLOURS.some((c) => c.ar === next.color || c.en === next.color)) setCustomColor(true);
    setLoaded(true);
    // Only on the first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save the draft as the visitor types.
  useEffect(() => {
    if (!loaded) return;
    const id = window.setTimeout(() => writeJSON(DRAFT_KEY, form), 350);
    return () => window.clearTimeout(id);
  }, [form, loaded]);

  const steps = [t("order.step1"), t("order.step2"), t("order.step3"), t("order.step4")];
  const message = useMemo(() => orderMessage(form, lang), [form, lang]);
  const basedOn = form.basedOn ? findCustom(form.basedOn) : undefined;

  const validate = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0) {
      if (form.description.trim().length < 5) e.description = t("order.err_description");
      if (form.referenceUrl.trim() && !/^https?:\/\/\S+\.\S+/i.test(form.referenceUrl.trim())) e.referenceUrl = t("order.err_url");
    }
    if (s === 1) {
      if (!form.material) e.material = t("order.err_material");
      if (!form.color.trim()) e.color = t("order.err_color");
    }
    if (s === 2 && !form.size.trim()) e.size = t("order.err_size");
    if (s === 3 && form.name.trim().length < 2) e.name = t("order.err_name");
    return e;
  };

  const scrollTop = () => top.current?.scrollIntoView({ block: "start", behavior: "auto" });

  const next = () => {
    const e = validate(step);
    setErrors(e);
    const firstBad = Object.keys(e)[0];
    if (firstBad) {
      window.setTimeout(() => (document.getElementById(`${uid}-${firstBad}`) as HTMLElement | null)?.focus(), 30);
      return;
    }
    if (step < 3) setStep(step + 1);
    else setReview(true);
    scrollTop();
  };
  const back = () => {
    if (review) setReview(false);
    else if (step > 0) setStep(step - 1);
    scrollTop();
  };
  const restart = () => {
    removeKey(DRAFT_KEY);
    setForm(emptyOrder);
    setStep(0);
    setReview(false);
    setErrors({});
    setCustomColor(false);
    setSent(false);
    scrollTop();
  };

  const id = (name: string) => `${uid}-${name}`;
  const describedBy = (name: keyof Errors, hasHelp = false) => (errors[name] ? `${id(name)}-err` : hasHelp ? `${id(name)}-help` : undefined);
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <>
      <Seo title={t("seo.order_title")} description={t("seo.order_desc")} path="/order" />
      <section className="relative overflow-hidden pb-[calc(var(--bar-h)+72px)] pt-[calc(var(--header-h)+32px)] md:pb-[var(--section)]" aria-labelledby="order-title">
        <div className="light -end-[30vmin] -top-[20vmin] h-[90vmin] w-[90vmin]" aria-hidden="true" />
        <div className="shell relative grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
            <p className="eyebrow mb-4">
              <CodeBadge code={NEW_ORDER_CODE} className="!bg-transparent !shadow-none !px-0" />
            </p>
            <h1 id="order-title" className="t-h1">
              {t("order.title")}
            </h1>
            <p className="mt-4 max-w-[40ch] text-ink-300">{t("order.sub")}</p>
            {basedOn && (
              <p className="mt-5 flex flex-wrap items-center gap-2 text-[0.9375rem] text-ink-300" data-testid="based-on">
                {t("order.based_on")}: <span className="text-ink-100">{tl(basedOn.title)}</span>
                <CodeBadge code={basedOn.code} />
              </p>
            )}
            <p className="t-caption mt-6 hidden items-center gap-2 text-ink-500 lg:flex">
              <Icon name="check" size={15} className="text-teal-400" />
              {t("order.draft_saved")}
            </p>
          </div>

          <div ref={top} className="scroll-mt-[calc(var(--header-h)+16px)]">
            <Stepper steps={steps} current={review ? 3 : step} label={t("order.step_of", { n: step + 1, total: 4 })} />

            <form
              noValidate
              className="gborder mt-6 rounded-panel bg-bg-800 p-5 md:p-8"
              onSubmit={(e) => {
                e.preventDefault();
                if (!review) next();
              }}
              data-testid="order-form"
              data-step={review ? "review" : step + 1}
            >
              <p className="sr-only" aria-live="polite">
                {review ? t("order.review") : t("order.step_of", { n: step + 1, total: 4 })}. {hasErrors ? t("order.err_summary") : ""}
              </p>

              <AnimatePresence mode="wait" initial={false}>
                <m.div key={review ? "review" : step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: duration.sm, ease: ease.luxe }}>
                  {!review && <h2 className="t-h3 mb-6">{steps[step]}</h2>}

                  {/* Step 1: what to print */}
                  {!review && step === 0 && (
                    <div className="grid gap-6">
                      <Field id={id("description")} label={t("order.description")} error={errors.description} help={form.description.length > DESCRIPTION_SOFT_MAX ? t("order.long_note") : t("order.description_help")}>
                        <textarea id={id("description")} className="field" rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder={t("order.description_ph")} aria-invalid={!!errors.description} aria-describedby={describedBy("description", true)} maxLength={1500} data-testid="f-description" />
                      </Field>
                      <fieldset>
                        <legend className="mb-2 text-[0.9375rem] font-medium text-ink-100">{t("order.category")}</legend>
                        <div className="flex flex-wrap gap-2">
                          {CATEGORY_ORDER.map((c) => (
                            <Chip key={c} on={form.category === c} icon={c} onClick={() => set("category", form.category === c ? "" : c)} data-cat={c}>
                              {tl(categoryLabels[c])}
                            </Chip>
                          ))}
                        </div>
                      </fieldset>
                      <Field id={id("referenceUrl")} label={t("order.reference")} error={errors.referenceUrl} help={t("order.reference_help")}>
                        <input id={id("referenceUrl")} type="url" inputMode="url" dir="ltr" className="field" value={form.referenceUrl} onChange={(e) => set("referenceUrl", e.target.value)} placeholder={t("order.reference_ph")} aria-invalid={!!errors.referenceUrl} aria-describedby={describedBy("referenceUrl", true)} data-testid="f-reference" />
                      </Field>
                    </div>
                  )}

                  {/* Step 2: material and colour */}
                  {!review && step === 1 && (
                    <div className="grid gap-7">
                      <fieldset aria-describedby={errors.material ? `${id("material")}-err` : undefined}>
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <legend className="text-[0.9375rem] font-medium text-ink-100">{t("order.material")}</legend>
                          <button type="button" className="btn btn-ghost btn-sm !px-2" onClick={() => setHelper(true)} data-testid="open-helper">
                            <span className="nozzle" aria-hidden="true" />
                            {t("helper.link")}
                          </button>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={t("order.material")}>
                          {ORDER_MATERIALS.map((mat, i) => {
                            const on = form.material === mat;
                            return (
                              <button key={mat} type="button" role="radio" aria-checked={on} id={i === 0 ? id("material") : undefined} onClick={() => set("material", mat)} data-material={mat} className={cx("rounded-2xl p-4 text-start transition-[box-shadow,background-color] duration-sm", on ? "bg-teal-400/10 shadow-[inset_0_0_0_2px_rgb(var(--teal-400))]" : "bg-bg-900/60 shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_rgb(var(--teal-400)/0.4)]")}>
                                <span className="flex items-center justify-between gap-3">
                                  <bdi className="font-display text-[1.0625rem] font-bold text-ink-100">{tl(orderMaterialInfo[mat].name)}</bdi>
                                  <span className={cx("grid h-5 w-5 place-items-center rounded-full", on ? "bg-teal-400 text-[#04121a]" : "shadow-[inset_0_0_0_1px_rgb(var(--text-500))]")}>{on && <Icon name="check" size={13} />}</span>
                                </span>
                                <span className="mt-1.5 block text-[0.875rem] text-ink-300">{tl(orderMaterialInfo[mat].hint)}</span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.material && (
                          <p id={`${id("material")}-err`} className="mt-2 flex items-start gap-2 text-[0.875rem] text-orange-300" role="alert">
                            <span className="nozzle mt-[7px] shrink-0" aria-hidden="true" />
                            {errors.material}
                          </p>
                        )}
                      </fieldset>

                      <fieldset>
                        <legend className="mb-1 text-[0.9375rem] font-medium text-ink-100">
                          {t("order.color")}
                          {form.color && !customColor && <span className="ms-2 font-normal text-ink-300">{form.color}</span>}
                        </legend>
                        <div className="-mx-1 flex flex-wrap items-center" data-testid="f-colors">
                          {COLOURS.map((c) => (
                            <Swatch
                              key={c.hex}
                              hex={c.hex}
                              label={c[lang]}
                              on={!customColor && (form.color === c.ar || form.color === c.en)}
                              onClick={() => {
                                setCustomColor(false);
                                set("color", c[lang]);
                              }}
                              size={30}
                            />
                          ))}
                          <Chip
                            on={customColor}
                            className="ms-2"
                            onClick={() => {
                              setCustomColor(true);
                              set("color", "");
                              window.setTimeout(() => document.getElementById(id("color"))?.focus(), 40);
                            }}
                          >
                            {t("order.color_other")}
                          </Chip>
                        </div>
                        {customColor && <input id={id("color")} className="field mt-3" value={form.color} onChange={(e) => set("color", e.target.value)} placeholder={t("order.color_ph")} aria-label={t("order.color_ph")} aria-invalid={!!errors.color} maxLength={40} data-testid="f-color-text" />}
                        {errors.color && (
                          <p className="mt-2 flex items-start gap-2 text-[0.875rem] text-orange-300" role="alert">
                            <span className="nozzle mt-[7px] shrink-0" aria-hidden="true" />
                            {errors.color}
                          </p>
                        )}
                      </fieldset>
                    </div>
                  )}

                  {/* Step 3: size and details */}
                  {!review && step === 2 && (
                    <div className="grid gap-6">
                      <Field id={id("size")} label={t("order.size")} error={errors.size} help={t("order.size_help")}>
                        <input id={id("size")} className="field" value={form.size} onChange={(e) => set("size", e.target.value)} placeholder={t("order.size_ph")} aria-invalid={!!errors.size} aria-describedby={describedBy("size", true)} maxLength={60} data-testid="f-size" />
                      </Field>
                      <div>
                        <span className="mb-2 block text-[0.9375rem] font-medium text-ink-100" id={id("qty-label")}>
                          {t("order.quantity")}
                        </span>
                        <div className="inline-flex items-center gap-1 rounded-full bg-bg-900/60 p-1 shadow-[inset_0_0_0_1px_var(--line)]" role="group" aria-labelledby={id("qty-label")}>
                          <button type="button" className="icon-btn" onClick={() => set("quantity", Math.max(1, form.quantity - 1))} aria-label={t("order.decrease")} disabled={form.quantity <= 1}>
                            <span className="text-xl leading-none">−</span>
                          </button>
                          <output className="w-12 text-center font-mono text-[1.0625rem] text-ink-100" aria-live="polite" data-testid="f-quantity">
                            {form.quantity}
                          </output>
                          <button type="button" className="icon-btn" onClick={() => set("quantity", Math.min(999, form.quantity + 1))} aria-label={t("order.increase")} data-testid="qty-plus">
                            <Icon name="plus" size={18} />
                          </button>
                        </div>
                      </div>
                      <fieldset>
                        <legend className="mb-2 text-[0.9375rem] font-medium text-ink-100">{t("order.purpose")}</legend>
                        <div className="flex flex-wrap gap-2">
                          {PURPOSES.map((p) => (
                            <Chip key={p} on={form.purpose === p} onClick={() => set("purpose", form.purpose === p ? "" : p)} data-purpose={p}>
                              {tl(purposeLabels[p])}
                            </Chip>
                          ))}
                        </div>
                      </fieldset>
                      <Field id={id("deadline")} label={t("order.deadline")}>
                        <input id={id("deadline")} className="field" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} placeholder={t("order.deadline_ph")} maxLength={40} data-testid="f-deadline" />
                      </Field>
                    </div>
                  )}

                  {/* Step 4: name and notes */}
                  {!review && step === 3 && (
                    <div className="grid gap-6">
                      <Field id={id("name")} label={t("order.name")} error={errors.name}>
                        <input id={id("name")} className="field" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder={t("order.name_ph")} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={describedBy("name")} maxLength={50} data-testid="f-name" />
                      </Field>
                      <Field id={id("notes")} label={t("order.notes")}>
                        <textarea id={id("notes")} className="field" rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder={t("order.notes_ph")} maxLength={800} data-testid="f-notes" />
                      </Field>
                    </div>
                  )}

                  {/* Review */}
                  {review && (
                    <div data-testid="order-review">
                      <h2 className="t-h3">{t("order.review")}</h2>
                      <p className="mt-2 text-[0.9375rem] text-ink-300">{t("order.review_sub")}</p>
                      <pre className="mt-5 whitespace-pre-wrap break-words rounded-2xl bg-bg-950/70 p-4 font-body text-[0.9375rem] leading-relaxed text-ink-100 shadow-[inset_0_0_0_1px_var(--line)]" dir="auto" data-testid="order-preview">
                        {message}
                      </pre>
                      <div className="mt-6 hidden md:block">
                        <WhatsAppLink kind="order" message={message} block onOpen={() => setSent(true)}>
                          {t("order.send")}
                        </WhatsAppLink>
                      </div>
                      {sent && (
                        <p className="mt-4 flex items-start gap-2 text-[0.9375rem] text-ink-300" role="status">
                          <Icon name="check" size={18} className="mt-0.5 text-teal-400" />
                          {t("order.sent_hint")}
                        </p>
                      )}
                      <button type="button" className="btn btn-ghost btn-sm mt-3 !px-2 !text-ink-500" onClick={restart}>
                        <Icon name="replay" size={16} />
                        {t("order.draft_clear")}
                      </button>
                    </div>
                  )}
                </m.div>
              </AnimatePresence>

              {/* Desktop actions */}
              <div className="mt-8 hidden items-center justify-between gap-3 md:flex">
                <Button variant="ghost" onClick={back} disabled={step === 0 && !review}>
                  <Icon name="arrow" size={18} className="-scale-x-100 rtl:scale-x-100" />
                  {review ? t("order.edit") : t("cta.back")}
                </Button>
                {!review && (
                  <Button type="submit" variant="primary" data-testid="order-next">
                    {step === 3 ? t("order.review") : t("cta.next")}
                    <Icon name="arrow" flip size={18} />
                  </Button>
                )}
              </div>
            </form>

            <p className="mt-5 text-[0.9375rem] text-ink-500">
              <WhatsAppLink kind="general" variant="bare" icon={false} message={generalMessage(lang, t("wa.ctx_order"))} className="inline-flex min-h-[44px] items-center gap-2 text-teal-400 underline-offset-4 hover:underline">
                <Icon name="whatsapp" size={18} />
                {t("cta.chat_whatsapp")}
              </WhatsAppLink>
            </p>
          </div>
        </div>
      </section>

      {/* Phone actions: sticky in the thumb zone */}
      <div className="glass fixed inset-x-0 bottom-0 z-[95] border-t border-line md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }} data-testid="order-bar">
        <div className="flex h-[var(--bar-h)] items-center gap-2 px-3">
          <button type="button" className="icon-btn shrink-0" onClick={back} disabled={step === 0 && !review} aria-label={review ? t("order.edit") : t("cta.back")}>
            <Icon name="arrow" className="-scale-x-100 rtl:scale-x-100" />
          </button>
          {review ? (
            <WhatsAppLink kind="order" message={message} size="sm" className="min-w-0 flex-1" onOpen={() => setSent(true)}>
              {t("order.send")}
            </WhatsAppLink>
          ) : (
            <Button variant="primary" size="sm" className="min-w-0 flex-1" onClick={next} data-testid="order-next-mobile">
              {step === 3 ? t("order.review") : t("cta.next")}
              <Icon name="arrow" flip size={18} />
            </Button>
          )}
        </div>
      </div>

      <Sheet open={helper} onClose={() => setHelper(false)} title={t("helper.link")} testId="helper-sheet">
        <MaterialHelper
          compact
          className="!bg-transparent !p-0 before:!hidden"
          onApply={(r) => {
            set("material", r.orderMaterial);
            setHelper(false);
            toast(`${t("order.material")}: ${tl(orderMaterialInfo[r.orderMaterial].name)}`);
          }}
        />
      </Sheet>
    </>
  );
}
Component.displayName = "Order";
