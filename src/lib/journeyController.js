import { gsap, ScrollTrigger } from "./motion.js";
import {
  ASPECT,
  DEFAULT_CFG,
  buildTimeline,
  resolveJourney,
  scentScrollTarget,
} from "./journeyMath.js";

// Intrinsic size of the shared bottle shell. It is only ever moved/scaled with
// transforms (never width/height), so the bottle is crisp and animation stays
// on the compositor.
export const BASE_W = 560;
export const BASE_H = Math.round(BASE_W / ASPECT);

const BOB = { period: 5, y: 5, rot: 0.5 }; // seconds, px, degrees
const SCENE_VARS = ["sw", "tw"];

/**
 * Drives the single shared bottle shell from one ScrollTrigger.
 *
 * Coordinate system: geometry is measured once per refresh and fed to the pure
 * resolveJourney(s, geo). Slots that live in normal flow (hero, ritual) are
 * rendered in DOCUMENT coordinates (position:absolute) so they scroll natively
 * with the page; only travelling/pinned states use VIEWPORT coordinates
 * (position:fixed). The two are never mixed within one state.
 *
 * Must be called inside a gsap.context (useGSAP/contextSafe) so every tween,
 * ticker callback and ScrollTrigger is reverted on unmount / StrictMode.
 */
export function createJourney({ root, shell, onScent, onSettled }) {
  const q = (sel) => root.querySelector(sel);
  const els = {
    hero: q('[data-bottle-anchor="hero"]'),
    stageAnchor: q('[data-bottle-anchor="stage"]'),
    ritual: q('[data-bottle-anchor="ritual"]'),
    collection: q('[data-bottle-anchor="collection"]'),
    notes: q("[data-journey-notes]"),
    stage: q("[data-journey-stage]"),
  };
  const missing = Object.entries(els).filter(([, el]) => !el);
  if (missing.length)
    throw new Error(`Journey anchors missing: ${missing.map(([k]) => k)}`);

  const float = shell.querySelector("[data-bottle-float]");
  const shadow = shell.querySelector("[data-bottle-shadow]");
  const variants = [...shell.querySelectorAll("[data-variant]")];
  const cfg = DEFAULT_CFG;

  let geo = null;
  let tl = null;
  let lastScent = -1;
  let lastRenderedY = NaN;
  let lastMode = "";
  let lastOwner = "";
  let destroyed = false;
  const lastVars = {};

  const setFloatY = gsap.quickSetter(float, "y", "px");
  const setFloatR = gsap.quickSetter(float, "rotation", "deg");
  const setShadowS = gsap.quickSetter(shadow, "scaleX");
  const setShadowO = gsap.quickSetter(shadow, "opacity");

  gsap.set(shell, { transformOrigin: "50% 50%" });

  const docRect = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left + window.scrollX,
      y: r.top + window.scrollY,
      w: r.width,
      h: r.height,
    };
  };

  function measure() {
    const stageBox = els.stage.getBoundingClientRect();
    const a = els.stageAnchor.getBoundingClientRect();
    geo = {
      vh: window.innerHeight,
      vw: document.documentElement.clientWidth,
      maxScroll: ScrollTrigger.maxScroll(window),
      notes: {
        top: els.notes.getBoundingClientRect().top + window.scrollY,
        height: els.notes.offsetHeight,
      },
      anchors: {
        hero: docRect(els.hero),
        // stage anchor is stored relative to the (sticky) stage, so it is
        // independent of the scroll position at measuring time
        stage: {
          x: a.left - stageBox.left,
          y: a.top - stageBox.top,
          w: a.width,
          h: a.height,
        },
        ritual: docRect(els.ritual),
        collection: docRect(els.collection),
      },
    };
    tl = buildTimeline(geo, cfg);
  }

  // ---- idle float (separate transform layer; never touches the shell) ------
  const bob = { amp: 0, t: 0, applied: 0 };
  let bobTarget = 0;
  const wantBob = (hold) =>
    hold &&
    !document.hidden &&
    document.documentElement.dataset.modal !== "open";
  const setBobTarget = (to) => {
    if (to === bobTarget) return;
    bobTarget = to;
    gsap.to(bob, {
      amp: to,
      duration: to ? 0.8 : 0.35,
      ease: "power2.out",
      overwrite: true,
    });
  };
  const tick = (time, dt) => {
    // Safety net: if the scroll position moved without ScrollTrigger having
    // rendered it (e.g. a refresh was in flight), resolve it now. The scene is
    // a pure function of scroll, so this can never disagree with onUpdate.
    if (window.scrollY !== lastRenderedY) render(window.scrollY);
    if (document.documentElement.dataset.modal === "open" && bobTarget)
      setBobTarget(0);
    if (!bob.amp && !bob.applied) return;
    bob.t += dt / 1000;
    const wave = 0.5 + 0.5 * Math.sin((bob.t * 2 * Math.PI) / BOB.period);
    const side = Math.sin((bob.t * 2 * Math.PI) / BOB.period + 1.3);
    setFloatY(-BOB.y * bob.amp * wave);
    setFloatR(BOB.rot * bob.amp * side);
    setShadowS(1 - 0.05 * bob.amp * wave);
    setShadowO(0.9 - 0.12 * bob.amp * wave);
    bob.applied = bob.amp;
  };
  gsap.ticker.add(tick);
  const onVisibility = () => {
    if (document.hidden) setBobTarget(0);
  };
  document.addEventListener("visibilitychange", onVisibility);

  // ---- render --------------------------------------------------------------
  const setVar = (key, i, value) => {
    const name = `--${key}${i}`;
    const v = Math.round(value * 1000) / 1000;
    if (lastVars[name] === v) return;
    lastVars[name] = v;
    els.stage.style.setProperty(name, v);
  };

  function render(s) {
    if (!geo || destroyed) return null;
    lastRenderedY = s;
    const r = resolveJourney(s, geo, cfg, tl);
    // Dev-only hook used by the browser test-suite; stripped from production builds.
    if (import.meta.env.DEV) window.__journey = { r, geo, tl };

    const handoff = r.mode === "handoff";
    const owner = handoff ? "card" : "shell";
    if (owner !== lastOwner) {
      lastOwner = owner;
      els.collection.dataset.owner = owner;
      shell.style.visibility = handoff ? "hidden" : "visible";
    }
    if (!handoff) {
      if (r.mode !== lastMode) {
        lastMode = r.mode;
        shell.style.position = r.mode === "fixed" ? "fixed" : "absolute";
      }
      gsap.set(shell, {
        x: r.cx - BASE_W / 2,
        y: r.cy - BASE_H / 2,
        rotation: r.rot,
        scale: r.H / BASE_H,
      });
    } else {
      lastMode = "";
    }
    variants.forEach((v, i) => {
      v.style.opacity = r.bottle[i];
    });
    r.scene.forEach((w, i) => setVar("sw", i, w));
    r.text.forEach((w, i) => setVar("tw", i, w));
    if (r.scent !== lastScent) {
      lastScent = r.scent;
      onScent?.(r.scent);
    }
    setBobTarget(wantBob(r.hold && !handoff) ? 1 : 0);
    root.dataset.phase = r.phase;
    return r;
  }

  // One ScrollTrigger drives everything. Refresh re-measures all geometry
  // (resize, orientation, fonts, restored scroll), so nothing is cached stale.
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: 0,
    end: "max",
    invalidateOnRefresh: true,
    onRefresh: (self) => {
      measure();
      render(self.scroll());
    },
    onUpdate: (self) => {
      render(self.scroll());
    },
  });

  // Relevant layout changes (fonts, real size changes) -> one debounced
  // refresh. A refresh re-writes the scroll position, which would cancel a
  // smooth scroll in progress, so it is deferred until scrolling has ended.
  // (Images have fixed boxes, so their loading needs no refresh.)
  let refreshRaf = 0;
  let pendingRefresh = false;
  const scheduleRefresh = () => {
    cancelAnimationFrame(refreshRaf);
    refreshRaf = requestAnimationFrame(() => {
      if (ScrollTrigger.isScrolling()) pendingRefresh = true;
      else ScrollTrigger.refresh();
    });
  };
  const onScrollEnd = () => {
    if (!pendingRefresh) return;
    pendingRefresh = false;
    ScrollTrigger.refresh();
  };
  ScrollTrigger.addEventListener("scrollEnd", onScrollEnd);
  const ro = new ResizeObserver(scheduleRefresh);
  ro.observe(root);
  ro.observe(els.notes);
  document.fonts?.ready.then(() => !destroyed && scheduleRefresh());
  const onPageShow = () => scheduleRefresh();
  window.addEventListener("pageshow", onPageShow);

  measure();
  const first = render(window.scrollY);
  onSettled?.(first);

  return {
    scrollToScent(i) {
      if (!geo) return;
      window.scrollTo({ top: scentScrollTarget(geo, i, cfg), behavior: "smooth" });
    },
    refresh: () => ScrollTrigger.refresh(),
    destroy() {
      destroyed = true;
      trigger.kill();
      cancelAnimationFrame(refreshRaf);
      ro.disconnect();
      ScrollTrigger.removeEventListener("scrollEnd", onScrollEnd);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibility);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(bob);
      gsap.killTweensOf(shell);
      for (const key of SCENE_VARS)
        for (let i = 0; i < 3; i++) els.stage.style.removeProperty(`--${key}${i}`);
      delete els.collection.dataset.owner;
      delete root.dataset.phase;
    },
  };
}
