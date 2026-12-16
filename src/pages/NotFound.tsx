import { useT } from "@/i18n";
import { generalMessage } from "@/lib/whatsapp";
import { Seo } from "@/components/Seo";
import { btn } from "@/components/ui/Basics";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";

/** The "print failed" joke: a nozzle that left a pile of spaghetti instead of a part. */
function Spaghetti() {
  return (
    <svg viewBox="0 0 320 240" className="mx-auto w-[min(78vw,340px)]" aria-hidden="true">
      <ellipse cx="160" cy="214" rx="130" ry="14" fill="none" stroke="rgba(93, 175, 160,.2)" />
      <g fill="none" stroke="#48C2B4" strokeWidth="3" strokeLinecap="round" strokeDasharray="14 6" style={{ animation: "spag 2.6s linear infinite" }}>
        <path d="M160 96c-40 10-70 26-62 50s58 2 76 20-58 20-70 34 66 12 110 8" />
        <path d="M160 96c36 14 74 20 68 44s-52-6-74 16 70 16 62 36-84 10-118 12" opacity=".7" />
        <path d="M160 96c-10 30-44 34-30 62s62-22 70 4-74 30-52 44 60-2 84-2" opacity=".5" />
      </g>
      <g style={{ transformOrigin: "160px 40px", animation: "wobble 1.8s ease-in-out infinite" }}>
        <rect x="128" y="20" width="64" height="40" rx="8" fill="#272b34" stroke="rgba(93, 175, 160,.35)" />
        <path d="M148 60h24l-6 24h-12z" fill="#A9B6C8" />
        <circle cx="160" cy="90" r="11" fill="#F2783A" opacity=".28" />
        <circle cx="160" cy="90" r="5" fill="#F2783A" />
      </g>
    </svg>
  );
}

export function Component() {
  const { t, lang } = useT();
  return (
    <>
      <Seo title={t("seo.notfound_title")} description={t("notfound.sub")} path="/404" noindex />
      <section className="shell grid min-h-[100svh] place-content-center justify-items-center gap-6 pb-24 pt-[calc(var(--header-h)+24px)] text-center">
        <Spaghetti />
        <p className="t-mono text-teal-400">
          <bdi>{t("notfound.code")}</bdi>
        </p>
        <h1 className="t-h1 max-w-[16ch]">{t("notfound.title")}</h1>
        <p className="max-w-[40ch] text-ink-300">{t("notfound.sub")}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <TLink to="/" className={btn("primary")}>
            {t("cta.home")}
          </TLink>
          <WhatsAppLink kind="general" message={generalMessage(lang)} variant="glass">
            {t("cta.chat_whatsapp")}
          </WhatsAppLink>
        </div>
      </section>
    </>
  );
}
Component.displayName = "NotFound";
