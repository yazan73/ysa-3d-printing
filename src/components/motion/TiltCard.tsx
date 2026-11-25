import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import { getTier, isFinePointer } from "@/lib/device";
import { limits } from "@/lib/motion";

/**
 * 3D tilt that follows the pointer (max 8 degrees). Desktop only: on touch the
 * card keeps its press scale and its border lights up when it scrolls into view.
 */
export function TiltCard({ children, className, max = limits.tiltDeg, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer() || getTier() !== "full") return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.willChange = "transform";
        el.style.transition = "transform 0.15s linear";
        el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.style.transition = "transform 0.9s cubic-bezier(0.22,1,0.36,1)";
      el.style.transform = "";
      el.style.willChange = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [max]);
  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  );
}
