import type { ComponentType } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/app/ScrollEngine";
import { getTier } from "@/lib/device";
import { VASE_2D, VASE_LAYERS, vaseMeridian, vaseRadius } from "@/lib/vase";
import type { FxName, FxProps } from "@/components/motion/Fx";

/* ==========================================================================
   SCROLL CHOREOGRAPHY (GSAP + ScrollTrigger)
   Loaded lazily by <Fx>. Each function below upgrades one home section from
   its static layout to its pinned / scrubbed version.

   Rules followed here:
   - useGSAP with a scope: everything is created inside a gsap.context and is
     reverted on unmount, so React StrictMode never duplicates ScrollTriggers.
   - only transform / opacity / SVG attributes are animated
   - triggers are created after fonts are ready (the engine refreshes on
     fonts, images, resize, rotation and language change)
   ========================================================================== */

/** 02 Idea -> Object: one pinned stage, four chapters, scrubbed. */
function IdeaFx({ scope }: FxProps) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const stage = q(".idea-stage")[0];
      const chapters = q(".idea-ch");
      const ticks = q(".idea-tick");
      const strokes = q(".idea-stroke") as unknown as SVGPathElement[];
      const clip = q(".idea-clip-rect")[0];
      const nozzle = q(".idea-nozzle")[0];
      const countN = q(".idea-count-n")[0];
      const meridians = q(".idea-meridian");
      if (!stage || chapters.length < 4 || !clip || !nozzle) return;

      root.classList.add("is-live");

      // 01 sketch: solid strokes draw themselves, dashed guides fade in
      const drawn: SVGPathElement[] = [];
      const faded: SVGPathElement[] = [];
      strokes.forEach((p) => {
        if (p.getAttribute("stroke-dasharray")) {
          faded.push(p);
          return;
        }
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        drawn.push(p);
      });
      gsap.set(faded, { autoAlpha: 0 });

      // 03 printing: the clip rises, the nozzle traces each layer, the count ticks up
      const H = VASE_2D.baseY - VASE_2D.topY;
      const print = { p: 0 };
      const renderPrint = () => {
        const y = VASE_2D.baseY - H * print.p;
        clip.setAttribute("y", y.toFixed(1));
        clip.setAttribute("height", (H * print.p + 14).toFixed(1));
        const r = vaseRadius(print.p) * VASE_2D.scale;
        const sweep = Math.sin(print.p * VASE_LAYERS * 0.42);
        nozzle.setAttribute("transform", `translate(${(VASE_2D.cx + r * 0.94 * sweep).toFixed(1)} ${y.toFixed(1)})`);
        if (countN) countN.textContent = String(Math.round(print.p * VASE_LAYERS));
      };
      renderPrint();

      gsap.set(chapters, { autoAlpha: 0, y: 14 });
      gsap.set(chapters[0], { autoAlpha: 1, y: 0 });
      gsap.set(q(".idea-sketch"), { opacity: 1 });
      gsap.set(q(".idea-photo"), { opacity: 0 });

      let spin: gsap.core.Tween | null = null;

      const swap = (tl: gsap.core.Timeline, from: number, to: number, at: number) =>
        tl.to(chapters[from], { autoAlpha: 0, y: -14, duration: 0.12 }, at - 0.1).to(chapters[to], { autoAlpha: 1, y: 0, duration: 0.14 }, at + 0.02);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => (self.isActive ? spin?.play() : spin?.pause()),
        },
      });

      // Chapter 01
      tl.to(drawn, { strokeDashoffset: 0, duration: 0.7, stagger: 0.04, ease: "power1.inOut" }, 0.04)
        .to(faded, { autoAlpha: 1, duration: 0.3 }, 0.45)
        .to(ticks[0], { scaleX: 1, duration: 1 }, 0);
      // Chapter 02
      swap(tl, 0, 1, 1);
      tl.to(q(".idea-sketch"), { opacity: 0.1, duration: 0.35 }, 1)
        .fromTo(q(".idea-wire"), { opacity: 0, scale: 0.94, transformOrigin: "50% 62%" }, { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }, 1.05)
        .to(ticks[1], { scaleX: 1, duration: 1 }, 1);
      // Chapter 03
      swap(tl, 1, 2, 2);
      tl.to(q(".idea-wire"), { opacity: 0.22, duration: 0.3 }, 2)
        .set(q(".idea-print"), { opacity: 1 }, 2)
        .fromTo(q(".idea-count"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 2)
        .to(print, { p: 1, duration: 0.94, onUpdate: renderPrint }, 2.03)
        .to(ticks[2], { scaleX: 1, duration: 1 }, 2);
      // Chapter 04
      swap(tl, 2, 3, 3);
      tl.to([q(".idea-print"), q(".idea-wire"), q(".idea-sketch"), q(".idea-count")], { opacity: 0, duration: 0.3 }, 3)
        .to(q(".idea-photo"), { opacity: 1, duration: 0.4 }, 3.04)
        .set(q(".idea-sheen"), { opacity: 1 }, 3.3)
        .fromTo(q(".idea-sheen"), { backgroundPosition: "150% 0" }, { backgroundPosition: "-50% 0", duration: 0.55 }, 3.3)
        .to(q(".idea-sheen"), { opacity: 0, duration: 0.1 }, 3.85)
        .to(ticks[3], { scaleX: 1, duration: 1 }, 3)
        .to({}, { duration: 0.2 }, 4);

      // The wireframe turns slowly (full tier only), and only while the stage is pinned.
      if (getTier() === "full" && meridians.length) {
        const turn = { a: 0 };
        spin = gsap.to(turn, {
          a: Math.PI * 2,
          duration: 26,
          ease: "none",
          repeat: -1,
          paused: true,
          onUpdate: () => {
            meridians.forEach((m, i) => m.setAttribute("d", vaseMeridian(turn.a + (i / meridians.length) * Math.PI * 2)));
          },
        });
      }

      return () => {
        spin?.kill();
        root.classList.remove("is-live");
      };
    },
    { scope },
  );
  return null;
}

/** 03 Services: each new panel slides over the previous one, which scales to 0.94 and dims. */
function ServicesFx({ scope }: FxProps) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const panels = gsap.utils.toArray<HTMLElement>(".svc-panel", root);
      panels.forEach((panel, i) => {
        const next = panels[i + 1];
        if (!next) return;
        const inner = panel.querySelector(".svc-inner");
        const dim = panel.querySelector(".svc-dim");
        const trigger = { trigger: next, start: "top bottom", end: "top 18%", scrub: true };
        gsap.to(inner, { scale: 0.94, transformOrigin: "50% 0%", ease: "none", scrollTrigger: trigger });
        gsap.to(dim, { opacity: 0.6, ease: "none", scrollTrigger: trigger });
      });
      // The gradient border lights up when a panel is in view.
      panels.forEach((panel) => {
        ScrollTrigger.create({ trigger: panel, start: "top 70%", end: "bottom 30%", toggleClass: { targets: panel.querySelector(".svc-inner") as Element, className: "is-lit" } });
      });
    },
    { scope },
  );
  return null;
}

/** 05 Printers: on desktop the carousel becomes a pinned horizontal scroll (mirrored in RTL). */
function PrintersFx({ scope, isRTL }: FxProps) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      // Pin only when a whole card fits under the heading; shorter laptop
      // screens keep the native carousel with prev / next buttons.
      mm.add("(min-width: 1024px) and (min-height: 860px)", () => {
        const pin = root.querySelector<HTMLElement>(".pr-pin");
        const track = root.querySelector<HTMLElement>(".pr-track");
        if (!pin || !track) return;
        pin.classList.add("is-pinned");
        track.scrollLeft = 0;
        const dir = isRTL ? 1 : -1; // RTL moves the other way
        // Travel until the last item sits one gutter inside the screen edge.
        const distance = () => {
          const prev = gsap.getProperty(track, "x") as number;
          gsap.set(track, { x: 0 });
          const last = track.lastElementChild as HTMLElement | null;
          const gutter = parseFloat(getComputedStyle(track).paddingInlineStart) || 0;
          let d = 0;
          if (last) {
            const r = last.getBoundingClientRect();
            const p = pin.getBoundingClientRect();
            d = isRTL ? p.left + gutter - r.left : r.right - (p.right - gutter);
          }
          gsap.set(track, { x: prev });
          return Math.max(0, d);
        };
        const bar = root.querySelector(".pr-bar");
        const tween = gsap.to(track, {
          x: () => dir * distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => bar && gsap.set(bar, { scaleX: Math.max(0.06, self.progress) }),
          },
        });
        // Slow parallax of each product picture inside its card
        gsap.utils.toArray<HTMLElement>(".pr-parallax", track).forEach((el) => {
          gsap.fromTo(el, { xPercent: -5 * dir }, { xPercent: 5 * dir, ease: "none", scrollTrigger: { containerAnimation: tween, trigger: el.closest("li") ?? el, start: "left right", end: "right left", scrub: true } });
        });
        return () => {
          pin.classList.remove("is-pinned");
          gsap.set(track, { clearProps: "transform" });
        };
      });
      return () => mm.revert();
    },
    { scope, dependencies: [isRTL], revertOnUpdate: true },
  );
  return null;
}

/** 09 How it works: the path draws itself with scroll, the nozzle dot leads it. */
function HowFx({ scope }: FxProps) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const paths = gsap.utils.toArray<SVGPathElement>(".how-path", root);
      paths.forEach((path) => {
        const svg = path.ownerSVGElement;
        const dot = svg?.querySelector<SVGGElement>(".how-nozzle");
        if (!svg) return;
        const len = path.getTotalLength();
        const state = { p: 0 };
        const render = () => {
          path.style.strokeDashoffset = String(len * (1 - state.p));
          if (dot) {
            const pt = path.getPointAtLength(len * state.p);
            dot.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
            dot.style.opacity = state.p > 0.005 && state.p < 0.995 ? "1" : "0";
          }
        };
        path.style.strokeDasharray = String(len);
        render();
        gsap.to(state, { p: 1, ease: "none", onUpdate: render, scrollTrigger: { trigger: svg, start: "top 78%", end: "bottom 55%", scrub: 0.6 } });
      });
    },
    { scope },
  );
  return null;
}

export const fx: Record<FxName, ComponentType<FxProps>> = {
  idea: IdeaFx,
  services: ServicesFx,
  printers: PrintersFx,
  how: HowFx,
};
