import { useEffect, useState, type ComponentType, type RefObject } from "react";
import { getTier } from "@/lib/device";
import { whenIdle } from "@/lib/reveal";

export type FxProps = { scope: RefObject<HTMLElement>; isRTL: boolean };
export type FxName = "idea" | "services" | "printers" | "how";

/**
 * Loads a section's scroll choreography (GSAP + ScrollTrigger) after the page
 * is interactive, so the heavy animation code is never part of the first load.
 *
 * Every section is fully readable without it: the choreography only ADDS the
 * pin / scrub behaviour. In reduced-motion mode it is never loaded at all.
 */
export function Fx({ name, scope, isRTL }: FxProps & { name: FxName }) {
  const [Comp, setComp] = useState<ComponentType<FxProps> | null>(null);
  useEffect(() => {
    if (getTier() === "reduced") return;
    let alive = true;
    const cancel = whenIdle(() => {
      import("@/sections/fx").then((mod) => {
        if (alive) setComp(() => mod.fx[name]);
      }).catch(() => {});
    }, 900);
    return () => {
      alive = false;
      cancel();
    };
  }, [name]);
  return Comp ? <Comp scope={scope} isRTL={isRTL} /> : null;
}
