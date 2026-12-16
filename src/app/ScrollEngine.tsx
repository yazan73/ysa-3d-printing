import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { getTier } from "@/lib/device";
import { ui } from "@/lib/stores";

/* ==========================================================================
   SCROLL ENGINE (loaded after first paint, in its own chunk)
   - One Lenis instance for the whole app, driven by gsap.ticker.
   - ScrollTrigger is configured once here.
   Everything that needs GSAP imports it from this file.
   ========================================================================== */

gsap.registerPlugin(ScrollTrigger, useGSAP);
// The mobile address bar showing/hiding must not re-trigger pins.
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.config({ nullTargetWarn: false });

export { gsap, ScrollTrigger, useGSAP };

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

let refreshTimer = 0;
/** Debounced ScrollTrigger.refresh(), safe to call often (image loads, resizes). */
export function refreshSoon(delay = 120) {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), delay);
}

export default function ScrollEngine() {
  const { pathname } = useLocation();

  // One Lenis instance at the app root (not in reduced-motion mode).
  useEffect(() => {
    const tier = getTier();
    if (tier === "reduced") return;
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true, autoRaf: false, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // Stop smooth scroll while a drawer, bottom sheet or lightbox is open.
  useEffect(() => {
    const apply = () => {
      const locked = ui.get().overlays > 0;
      document.documentElement.classList.toggle("scroll-locked", locked);
      if (locked) lenis?.stop();
      else lenis?.start();
    };
    apply();
    return ui.subscribe(apply);
  }, []);

  // Start every page at the top.
  useEffect(() => {
    if (window.location.hash) return;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    refreshSoon(200);
  }, [pathname]);

  // Recalculate trigger positions when fonts and images finish, and on rotate.
  useEffect(() => {
    const onLoad = () => refreshSoon(60);
    document.fonts?.ready.then(() => refreshSoon(60)).catch(() => {});
    window.addEventListener("load", onLoad);
    window.addEventListener("orientationchange", onLoad);
    // A full refresh re-measures every trigger and pin (100 to 200 ms on a
    // phone). Lazy images load as each section scrolls in, and their boxes are
    // already sized, so only refresh when an image really changed the page
    // height. Refreshing on every load froze the scroll at each new section.
    let lastHeight = document.documentElement.scrollHeight;
    const onImg = (e: Event) => {
      if ((e.target as HTMLElement)?.tagName !== "IMG") return;
      const h = document.documentElement.scrollHeight;
      if (Math.abs(h - lastHeight) < 2) return;
      lastHeight = h;
      refreshSoon(250);
    };
    document.addEventListener("load", onImg, true);
    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener("orientationchange", onLoad);
      document.removeEventListener("load", onImg, true);
    };
  }, []);

  return null;
}
