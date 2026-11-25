import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useNavigate } from "react-router-dom";
import { useT } from "@/i18n";
import { duration, ease } from "@/lib/motion";
import { cx } from "@/lib/reveal";
import { materialMessage } from "@/lib/whatsapp";
import type { OrderMaterial } from "@/data/labels";
import { Button } from "./Basics";
import { Icon } from "./Icon";
import { WhatsAppLink } from "./WhatsAppLink";

type Use = "decor" | "functional" | "detail";
type Place = "indoor" | "outdoor" | "heat";
type Feel = "rigid" | "flexible";

export type HelperResult = { material: string; orderMaterial: OrderMaterial; reasonKey: string };

/**
 * The recommendation logic, in plain rules:
 *  - flexible              -> TPU
 *  - near heat (car dash)  -> ASA (or PETG): PLA softens in a hot car
 *  - outdoors              -> ASA for working parts, PETG otherwise
 *  - indoors + fine detail -> Resin
 *  - indoors + working part-> PETG
 *  - indoors + decor/gift  -> PLA
 */
export function recommend(use: Use, place: Place, feel: Feel): HelperResult {
  if (feel === "flexible") return { material: "TPU", orderMaterial: "TPU", reasonKey: "helper.r_tpu" };
  if (place === "heat") return { material: "ASA / PETG", orderMaterial: "ABS", reasonKey: "helper.r_asa" };
  if (place === "outdoor") return use === "functional" ? { material: "ASA", orderMaterial: "ABS", reasonKey: "helper.r_asa_out" } : { material: "PETG", orderMaterial: "PETG", reasonKey: "helper.r_petg_out" };
  if (use === "detail") return { material: "Resin", orderMaterial: "Resin", reasonKey: "helper.r_resin" };
  if (use === "functional") return { material: "PETG", orderMaterial: "PETG", reasonKey: "helper.r_petg" };
  return { material: "PLA", orderMaterial: "PLA", reasonKey: "helper.r_pla" };
}

const QUESTIONS = [
  { key: "q1", options: ["decor", "functional", "detail"] },
  { key: "q2", options: ["indoor", "outdoor", "heat"] },
  { key: "q3", options: ["rigid", "flexible"] },
] as const;

/**
 * "Help me choose": a 3-question tap-through that recommends a material with a
 * one-line reason. Shown as a card in the Filament section and inside the order
 * form (pass `onApply` there to fill the form directly).
 */
export function MaterialHelper({ onApply, className, compact }: { onApply?: (r: HelperResult) => void; className?: string; compact?: boolean }) {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const { href } = useT();
  const [step, setStep] = useState(compact ? 0 : -1);
  const [answers, setAnswers] = useState<string[]>([]);

  const result = step === 3 ? recommend(answers[0] as Use, answers[1] as Place, answers[2] as Feel) : null;
  const reset = () => {
    setAnswers([]);
    setStep(0);
  };
  const pick = (value: string) => {
    setAnswers((a) => [...a.slice(0, step), value]);
    setStep(step + 1);
  };

  return (
    <div className={cx("gborder relative overflow-hidden rounded-panel bg-bg-800 p-6 md:p-8", className)} data-testid="material-helper">
      <div className="plate absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,#000,transparent_70%)]" aria-hidden="true" />
      <div className="relative">
        {!compact && (
          <p className="t-mono flex items-center gap-2.5 text-teal-400">
            <span className="nozzle" aria-hidden="true" />
            {step >= 0 && step < 3 ? t("helper.step", { n: step + 1 }) : t("helper.link")}
          </p>
        )}
        <h3 className={cx("t-h3", !compact && "mt-3")}>{t("helper.title")}</h3>

        <div className="mt-5 min-h-[168px]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: duration.sm, ease: ease.luxe }}>
              {step === -1 && (
                <>
                  <p className="max-w-[38ch] text-ink-300">{t("helper.intro")}</p>
                  <Button variant="glass" className="mt-6" onClick={() => setStep(0)} data-testid="helper-start">
                    {t("helper.start")}
                    <Icon name="arrow" flip size={18} />
                  </Button>
                </>
              )}

              {step >= 0 && step < 3 && (
                <fieldset>
                  <legend className="mb-3 text-[1.0625rem] font-semibold text-ink-100">{t(`helper.${QUESTIONS[step].key}`)}</legend>
                  <div className="grid gap-2">
                    {QUESTIONS[step].options.map((o) => (
                      <button key={o} type="button" onClick={() => pick(o)} data-option={o} className="chip !min-h-[52px] w-full justify-between !whitespace-normal text-start">
                        {t(`helper.${QUESTIONS[step].key}_${o}`)}
                        <Icon name="arrow" flip size={16} className="text-teal-400" />
                      </button>
                    ))}
                  </div>
                  {step > 0 && (
                    <button type="button" className="btn btn-ghost btn-sm mt-2 !px-2 !text-ink-500" onClick={() => setStep(step - 1)}>
                      {t("cta.back")}
                    </button>
                  )}
                </fieldset>
              )}

              {result && (
                <div data-testid="helper-result">
                  <p className="t-caption text-ink-500">{t("helper.result")}</p>
                  <p className="metal mt-1 font-display text-[2.25rem] font-bold leading-tight">
                    <bdi dir="ltr">{result.material}</bdi>
                  </p>
                  <p className="mt-2 max-w-[40ch] text-ink-300">{t(result.reasonKey)}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      data-testid="helper-apply"
                      onClick={() => (onApply ? onApply(result) : navigate(href(`/order?material=${encodeURIComponent(result.orderMaterial)}`)))}
                    >
                      {t("helper.apply")}
                    </Button>
                    <WhatsAppLink kind="material" size="sm" variant="glass" message={materialMessage(result.material, { ar: t(result.reasonKey, { lng: "ar" }), en: t(result.reasonKey, { lng: "en" }) }, lang)}>
                      {t("helper.send")}
                    </WhatsAppLink>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
                      <Icon name="replay" size={16} />
                      {t("helper.again")}
                    </button>
                  </div>
                </div>
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
