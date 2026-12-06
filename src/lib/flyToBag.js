import { gsap, prefersReducedMotion } from "./motion.js";
import { ASPECT } from "./journeyMath.js";

// Visual-only helpers. The cart mutation happens before (and independently of)
// anything in this file, so a failed or skipped animation can never lose an add.

const MAX_FLIGHTS = 3; // bounded visual concurrency (cart updates are unbounded)
const DURATION = 0.75; // seconds (650-850 ms)
const active = new Set();

const layerEl = () => document.getElementById("fly-layer");

function visibleRect(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  const style = getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return null;
  return r;
}

/** The currently visible bag icon (header, or any [data-bag-target]). */
export function bagTarget() {
  return (
    [...document.querySelectorAll("[data-bag-target]")].find((el) =>
      visibleRect(el),
    ) || null
  );
}

export function pulseBag() {
  if (prefersReducedMotion()) return;
  const el = bagTarget()?.closest("[data-bag-pulse]") || bagTarget();
  if (!el) return;
  gsap.fromTo(
    el,
    { scale: 1 },
    {
      scale: 1.14,
      duration: 0.16,
      yoyo: true,
      repeat: 1,
      ease: "power2.out",
      overwrite: true,
      transformOrigin: "50% 50%",
      clearProps: "transform",
    },
  );
}

export function cancelFlights() {
  for (const flight of [...active]) flight.cancel();
}

/**
 * Fly a clone of the clicked product's image into the bag icon.
 * `scope` is the product card / product page element carrying
 * data-fly-scope, data-fly-src (single products) and a [data-fly-source] child.
 * Returns true when a flight started.
 */
export function flyToBag({ scope, quantity = 1 }) {
  const layer = layerEl();
  if (!layer || !scope || prefersReducedMotion()) return false;
  if (active.size >= MAX_FLIGHTS) return false;
  const target = bagTarget();
  const targetRect = visibleRect(target);
  const source = scope.querySelector("[data-fly-source]");
  const rect = visibleRect(source);
  if (!targetRect || !rect) return false;
  // Source entirely off-screen (e.g. keyboard add from a clipped region): skip.
  if (rect.bottom < 0 || rect.top > window.innerHeight) return false;

  let clone;
  let bw;
  let bh;
  const src = scope.dataset.flySrc;
  if (src) {
    bw = Math.min(rect.width, rect.height * ASPECT);
    bh = bw / ASPECT;
    clone = new Image();
    clone.src = src;
    clone.alt = "";
    clone.draggable = false;
  } else {
    // Discovery set: clone the whole three-bottle composition.
    bw = rect.width;
    bh = rect.height;
    clone = source.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    clone.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
  }
  clone.classList.add("fly-clone");
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, { width: `${bw}px`, height: `${bh}px` });
  if (quantity > 1) {
    const badge = document.createElement("span");
    badge.className = "fly-qty";
    badge.textContent = `×${quantity}`;
    const wrap = document.createElement("div");
    wrap.className = "fly-clone-wrap";
    Object.assign(wrap.style, { width: `${bw}px`, height: `${bh}px` });
    clone.style.width = clone.style.height = "100%";
    wrap.append(clone, badge);
    clone = wrap;
  }
  layer.appendChild(clone);

  const S = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  const E = {
    x: targetRect.left + targetRect.width / 2,
    y: targetRect.top + targetRect.height / 2,
  };
  const C = {
    x: S.x + (E.x - S.x) * 0.3,
    y: Math.max(10, Math.min(S.y, E.y) - 90),
  };
  const endScale = Math.min(1, 30 / bh);
  const state = { t: 0 };
  const place = () => {
    const t = state.t;
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    const x = a * S.x + b * C.x + c * E.x;
    const y = a * S.y + b * C.y + c * E.y;
    gsap.set(clone, {
      x: x - bw / 2,
      y: y - bh / 2,
      scale: 1 + (endScale - 1) * t,
      rotation: 10 * t,
      opacity: t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2,
    });
  };
  place();

  const flight = {
    tween: null,
    cancel() {
      flight.tween?.kill();
      clone.remove();
      active.delete(flight);
    },
  };
  active.add(flight);
  flight.tween = gsap.to(state, {
    t: 1,
    duration: DURATION,
    ease: "power2.inOut",
    onUpdate: place,
    onComplete: () => {
      flight.cancel();
      pulseBag();
    },
  });
  return true;
}
