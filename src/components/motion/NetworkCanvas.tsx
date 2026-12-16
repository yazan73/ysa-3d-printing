import { useEffect, useRef } from "react";
import { getTier } from "@/lib/device";

type Props = {
  className?: string;
  /**
   * CSS selector of an element the lines should converge on (the WhatsApp
   * button in the final CTA). Without it, nodes just drift and link up.
   */
  convergeOn?: string;
  /** 0 to 1: how dense the network is. */
  density?: number;
};

type Node = { x: number; y: number; vx: number; vy: number; r: number };

/**
 * The low-poly network from the logo: thin teal lines with glowing nodes that
 * drift slowly and connect near the pointer (or when the phone is tilted).
 *
 * Performance: 2D canvas, device pixel ratio capped, fewer nodes on lite
 * devices, one static frame in reduced-motion mode, and the loop pauses when
 * the canvas is off screen or the tab is hidden.
 */
export function NetworkCanvas({ className, convergeOn, density = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const tier = getTier();
    const dpr = Math.min(window.devicePixelRatio || 1, tier === "full" ? 1.5 : 1);
    let w = 0;
    let h = 0;
    let nodes: Node[] = [];
    let raf = 0;
    let running = false;
    let visible = false;
    let pull = 0; // 0..1 convergence toward the target
    const pointer = { x: -9999, y: -9999, active: false };
    const target = { x: 0, y: 0, on: false };
    const LINK = 132;

    const seed = () => {
      const area = w * h;
      const base = tier === "full" ? area / 15000 : area / 26000;
      const count = Math.round(Math.max(14, Math.min(tier === "full" ? 84 : 30, base * density)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.3 + 0.7,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (Math.abs(rect.width - w) < 2 && Math.abs(rect.height - h) < 80 && w) return; // ignore mobile address-bar jitter
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw();
    };

    const locateTarget = () => {
      if (!convergeOn) return;
      const el = document.querySelector(convergeOn);
      if (!el) return;
      const a = el.getBoundingClientRect();
      const c = canvas.getBoundingClientRect();
      target.x = a.left + a.width / 2 - c.left;
      target.y = a.top + a.height / 2 - c.top;
      target.on = true;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // Links between near nodes
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK * LINK) continue;
          const alpha = (1 - Math.sqrt(d2) / LINK) * 0.2;
          ctx.strokeStyle = `rgba(72, 194, 180,${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      // Links to the pointer
      if (pointer.active) {
        for (const n of nodes) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d > 190) continue;
          ctx.strokeStyle = `rgba(93, 175, 160,${((1 - d / 190) * 0.42).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
      // Lines converging on the target
      if (target.on && pull > 0.01) {
        for (let i = 0; i < nodes.length; i += 2) {
          const n = nodes[i];
          const d = Math.hypot(n.x - target.x, n.y - target.y);
          const reach = Math.max(w, h) * 0.75;
          if (d > reach) continue;
          const ex = n.x + (target.x - n.x) * pull;
          const ey = n.y + (target.y - n.y) * pull;
          ctx.strokeStyle = `rgba(72, 194, 180,${((1 - d / reach) * 0.3 * pull).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
      }
      // Nodes
      for (const n of nodes) {
        ctx.fillStyle = "rgba(72, 194, 180,0.75)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = () => {
      raf = requestAnimationFrame(step);
      if (target.on && pull < 1) pull = Math.min(1, pull + 0.012);
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = w + 20;
        else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        else if (n.y > h + 20) n.y = -20;
      }
      draw();
    };

    const sync = () => {
      const should = visible && !document.hidden && tier !== "reduced";
      if (should && !running) {
        running = true;
        raf = requestAnimationFrame(step);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) locateTarget();
      else if (convergeOn) pull = 0;
      sync();
    });
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = pointer.y > -50 && pointer.y < h + 50;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    // Phone tilt moves a virtual pointer, so the network reacts without touch
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      pointer.x = w / 2 + (Math.max(-30, Math.min(30, e.gamma)) / 30) * (w / 2);
      pointer.y = h / 2 + (Math.max(-30, Math.min(30, e.beta - 45)) / 30) * (h / 2);
      pointer.active = true;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (tier !== "reduced") {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      if (tier === "full" && window.matchMedia("(pointer: coarse)").matches) window.addEventListener("deviceorientation", onTilt, { passive: true });
    }
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("deviceorientation", onTilt);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [convergeOn, density]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
