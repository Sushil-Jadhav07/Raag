import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// One place registers GSAP plugins. Everything animated on the site goes
// through this single GSAP + ScrollTrigger instance (native scrolling, no
// smooth-scroll library, no second animation engine).
gsap.registerPlugin(ScrollTrigger, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, useGSAP };

export const MQ_MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MQ_REDUCED = "(prefers-reduced-motion: reduce)";
export const MQ_WIDE = "(min-width: 768px)";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia(MQ_REDUCED).matches;

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/**
 * Gentle scroll reveals for [data-reveal] children of `scope`.
 * Initial hidden state is applied by GSAP itself (never by CSS), so if
 * JavaScript or the animation fails, the content stays visible.
 */
export function useReveal(scope, deps = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ_MOTION_OK, () => {
        const items = gsap.utils.toArray("[data-reveal]", scope.current);
        if (!items.length) return;
        gsap.set(items, { autoAlpha: 0, y: 10 });
        ScrollTrigger.batch(items, {
          start: "top 92%",
          once: true,
          interval: 0.08,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.5,
              ease: "power2.out",
              stagger: 0.07,
              overwrite: true,
            }),
        });
      });
      return () => mm.revert();
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  );
}
