import { useEffect, useRef, type ReactNode } from "react";
import { getTier } from "@/lib/device";

type Props = {
  children: ReactNode;
  /** Seconds for one full loop at rest. */
  seconds?: number;
  reverse?: boolean;
  className?: string;
};

/**
 * Infinite keyword row. Its speed is tied to scroll velocity: scroll faster and
 * the row speeds up, then eases back. Only `transform` is animated.
 * The content is repeated once (hidden from screen readers) to make the loop.
 */
export function Marquee({ children, seconds = 34, reverse, className }: Props) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    const tier = getTier();
    if (!el || tier === "reduced" || !el.animate) return;
    const from = reverse ? "translate3d(-50%,0,0)" : "translate3d(0,0,0)";
    const to = reverse ? "translate3d(0,0,0)" : "translate3d(-50%,0,0)";
    const anim = el.animate([{ transform: from }, { transform: to }], { duration: seconds * 1000, iterations: Infinity, easing: "linear" });

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      // Use the newest entry: fast scrolls can batch an enter and a leave.
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) anim.play();
      else anim.pause();
    });
    io.observe(el);

    let lastY = window.scrollY;
    let lastT = performance.now();
    let boost = 0;
    let lastRate = 1;
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) {
        lastY = window.scrollY;
        lastT = now;
        return;
      }
      const dt = Math.max(1, now - lastT);
      const velocity = Math.abs(window.scrollY - lastY) / dt; // px per ms
      lastY = window.scrollY;
      lastT = now;
      boost += (Math.min(velocity * 2.2, 5) - boost) * 0.08;
      // Writing playbackRate every frame cancelled the pending play() in
      // Chrome, so the row stayed paused until something else restarted it.
      // updatePlaybackRate keeps it running; skip tiny changes.
      const rate = 1 + boost;
      if (Math.abs(rate - lastRate) > 0.02) {
        lastRate = rate;
        if (anim.updatePlaybackRate) anim.updatePlaybackRate(rate);
        else anim.playbackRate = rate;
      }
    };
    if (tier === "full") raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      anim.cancel();
    };
  }, [seconds, reverse]);

  return (
    <div className={`overflow-hidden ${className ?? ""}`} dir="ltr">
      <div ref={track} className="flex w-max">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
