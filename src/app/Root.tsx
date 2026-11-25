import { Component, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { LazyMotion } from "motion/react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { LANG_KEY, LANGS, localePath, stripLang, useT, type Lang } from "@/i18n";
import { whenIdle } from "@/lib/reveal";
import { readJSON } from "@/lib/storage";
import { loadList, ui } from "@/lib/stores";
import { Toasts } from "@/components/ui/Basics";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyBottomBar, WhatsAppFab } from "@/components/layout/Bars";
import { InquirySheet } from "@/components/layout/Inquiry";
import { Cursor, Flights, PageWipe, Preloader } from "@/components/motion/Chrome";
import { PrintProgress } from "@/components/motion/PrintProgress";

// Motion's animation features load after first paint (keeps the first load small).
const motionFeatures = () => import("@/lib/motionFeatures").then((mod) => mod.default);

/** Catches render errors in a page (or the 3D canvas) and shows a calm fallback. */
export class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode; resetKey?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(prev: { resetKey?: string }) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.fallback ?? <PageError onRetry={() => this.setState({ failed: false })} />;
  }
}

function PageError({ onRetry }: { onRetry: () => void }) {
  const { t } = useT();
  return (
    <div className="shell grid min-h-[70svh] place-content-center justify-items-center gap-4 pt-[var(--header-h)] text-center" role="alert">
      <span className="nozzle" aria-hidden="true" />
      <h1 className="t-h2">{t("error.title")}</h1>
      <p className="max-w-[40ch] text-ink-300">{t("error.sub")}</p>
      <button type="button" className="btn btn-glass btn-sm" onClick={onRetry}>
        {t("error.retry")}
      </button>
    </div>
  );
}

export default function Root() {
  const { t, lang } = useT();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const [Engine, setEngine] = useState<ComponentType | null>(null);

  // Remember the visitor's language: if they chose one before, bring them back to it.
  useEffect(() => {
    const saved = readJSON<Lang | null>(LANG_KEY, null);
    if (saved && saved !== lang && LANGS.includes(saved)) {
      navigate(`${localePath(saved, stripLang(pathname))}${search}${hash}`, { replace: true });
    }
    loadList();
    // Only on the first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Start every page at the top (the scroll engine takes over once it loads).
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  // Lock page scroll while a sheet or lightbox is open.
  useEffect(() => {
    const apply = () => document.documentElement.classList.toggle("scroll-locked", ui.get().overlays > 0);
    apply();
    return ui.subscribe(apply);
  }, []);

  // Smooth scroll + GSAP load in their own chunk after the page is interactive.
  useEffect(
    () =>
      whenIdle(() => {
        import("./ScrollEngine").then((mod) => setEngine(() => mod.default)).catch(() => {});
      }, 1500),
    [],
  );

  const isHome = stripLang(pathname) === "/";

  return (
    <LazyMotion features={motionFeatures} strict>
      <a href="#main" className="skip-link">
        {t("nav.skip")}
      </a>
      <Preloader />
      <PrintProgress />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer index={isHome ? "11 / 11" : undefined} />
      <StickyBottomBar />
      <WhatsAppFab />
      <InquirySheet />
      <Toasts />
      <Flights />
      <PageWipe />
      <Cursor />
      {Engine && <Engine />}
      <div className="grain" aria-hidden="true" />
    </LazyMotion>
  );
}
