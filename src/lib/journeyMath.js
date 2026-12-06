// Pure scroll -> scene mapping for the Mitti > Gulab > Khus bottle journey.
// No DOM access here: everything is a function of (scrollY, measured geometry),
// so forward scrubbing, reverse scrubbing and instant jumps are deterministic.

export const ASPECT = 681 / 1100; // product cutouts are ~681x1100
export const SCENT_COUNT = 3;

export const DEFAULT_CFG = {
  hold: 0.55, // relative weight of a note "hold"
  transfer: 0.3, // relative weight of a note-to-note transfer
  heroHold: 0.12, // fraction of viewport height the bottle stays attached to the hero
  ritualHold: 0.35, // fraction of viewport height it stays attached to the ritual slot
  collectionCenter: 0.5, // viewport fraction where the Khus card is when it settles
  arc: 0.1, // vertical lift (fraction of vh) on the ritual > collection transfer
  rot: { hero: 14, scents: [-12, 8, -6], ritual: 10, collection: 0 },
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Largest bottle height whose ROTATED bounding box still fits inside rect. */
export function fitBottle(rect, rotation = 0, aspect = ASPECT) {
  const r = (Math.abs(rotation) * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return Math.max(
    0,
    Math.min(rect.w / (aspect * c + s), rect.h / (c + aspect * s)),
  );
}

/** Viewport-Y of the sticky notes stage's top edge at scroll position s. */
export function stageTopAt(s, notes, vh) {
  const pinStart = notes.top;
  const pinEnd = notes.top + notes.height - vh;
  if (s < pinStart) return notes.top - s;
  if (s <= pinEnd) return 0;
  return pinEnd - s;
}

/** Scroll positions of every phase boundary. */
export function buildTimeline(geo, cfg = DEFAULT_CFG) {
  const { vh, notes, anchors, maxScroll } = geo;
  const pinStart = notes.top;
  const D = Math.max(1, notes.height - vh);
  const pinEnd = pinStart + D;
  const unit = D / (SCENT_COUNT * cfg.hold + (SCENT_COUNT - 1) * cfg.transfer);
  const h = cfg.hold * unit;
  const t = cfg.transfer * unit;
  const beats = Array.from({ length: SCENT_COUNT }, (_, i) => {
    const start = pinStart + i * (h + t);
    return { holdStart: start, holdEnd: start + h, transferEnd: start + h + t };
  });
  const heroEnd = Math.min(cfg.heroHold * vh, pinStart * 0.3);
  const ritualTop = notes.top + notes.height;
  const ritualEnd = ritualTop + cfg.ritualHold * vh;
  const card = anchors.collection;
  let collectionEnd = card.y + card.h / 2 - cfg.collectionCenter * vh;
  collectionEnd = Math.max(collectionEnd, ritualEnd + 0.2 * vh);
  if (Number.isFinite(maxScroll) && maxScroll > ritualEnd)
    collectionEnd = Math.min(collectionEnd, maxScroll);
  return {
    heroEnd,
    pinStart,
    pinEnd,
    beats,
    ritualTop,
    ritualEnd,
    collectionEnd,
  };
}

function rotFor(name, cfg, scent = 0) {
  if (name === "stage") return cfg.rot.scents[scent];
  return cfg.rot[name];
}

/** Anchor centre + fitted bottle height, in VIEWPORT coordinates at scroll s. */
function viewportTarget(name, s, geo, cfg, scent = 0) {
  const a = geo.anchors[name];
  const rot = rotFor(name, cfg, scent);
  const cy =
    name === "stage"
      ? stageTopAt(s, geo.notes, geo.vh) + a.y + a.h / 2
      : a.y + a.h / 2 - s;
  return { cx: a.x + a.w / 2, cy, H: fitBottle(a, rot), rot };
}

const weights = (index) =>
  Array.from({ length: SCENT_COUNT }, (_, i) => (i === index ? 1 : 0));

/**
 * Resolve the full scene state for scroll position s.
 * mode: "absolute" = attached to a normal-flow slot (document coords, scrolls
 *                    natively, so there is no scroll-linked JS jitter),
 *       "fixed"    = travelling or pinned (viewport coords),
 *       "handoff"  = settled in the collection: the real product-card image
 *                    takes over and the shared shell is hidden.
 */
export function resolveJourney(
  s,
  geo,
  cfg = DEFAULT_CFG,
  tl = buildTimeline(geo, cfg),
) {
  const out = {
    phase: "hero",
    mode: "absolute",
    scent: 0,
    hold: false,
    u: 0,
    bottle: weights(0),
    text: weights(0),
    scene: weights(0),
    cx: 0,
    cy: 0,
    H: 0,
    rot: 0,
  };
  const place = (A, B, u, e = smoothstep(0, 1, u)) => {
    out.cx = lerp(A.cx, B.cx, e);
    out.cy = lerp(A.cy, B.cy, e);
    out.H = lerp(A.H, B.H, e);
    out.rot = lerp(A.rot, B.rot, e);
  };
  const attach = (name, mode, scent = 0) => {
    const T = viewportTarget(name, s, geo, cfg, scent);
    Object.assign(out, { cx: T.cx, cy: T.cy, H: T.H, rot: T.rot, mode });
  };
  const settle = (scent) => {
    out.scent = scent;
    out.bottle = weights(scent);
    out.text = weights(scent);
    out.scene = weights(scent);
  };

  if (s <= tl.heroEnd) {
    out.phase = "hero";
    out.hold = true;
    attach("hero", "absolute");
  } else if (s < tl.pinStart) {
    out.phase = "toNotes";
    out.mode = "fixed";
    out.u = (s - tl.heroEnd) / (tl.pinStart - tl.heroEnd);
    place(
      viewportTarget("hero", s, geo, cfg),
      viewportTarget("stage", s, geo, cfg, 0),
      out.u,
    );
  } else if (s <= tl.pinEnd) {
    out.phase = "notes";
    out.mode = "fixed";
    let i = SCENT_COUNT - 1;
    while (i > 0 && s < tl.beats[i].holdStart) i--;
    const b = tl.beats[i];
    if (s <= b.holdEnd || i === SCENT_COUNT - 1) {
      out.hold = true;
      settle(i);
      attach("stage", "fixed", i);
    } else {
      const u = (s - b.holdEnd) / (b.transferEnd - b.holdEnd);
      out.u = u;
      out.scent = u < 0.5 ? i : i + 1;
      const pair = (outW, inW) => {
        const a = Array(SCENT_COUNT).fill(0);
        a[i] = outW;
        a[i + 1] = inW;
        return a;
      };
      // Short overlap: the incoming bottle fades in just before the outgoing
      // one fades out, so labels never ghost for long.
      out.bottle = pair(
        1 - smoothstep(0.45, 0.75, u),
        smoothstep(0.35, 0.65, u),
      );
      out.text = pair(1 - smoothstep(0, 0.5, u), smoothstep(0.5, 1, u));
      out.scene = pair(1 - smoothstep(0.1, 0.9, u), smoothstep(0.1, 0.9, u));
      place(
        viewportTarget("stage", s, geo, cfg, i),
        viewportTarget("stage", s, geo, cfg, i + 1),
        u,
      );
      out.H *= 1 - 0.035 * Math.sin(Math.PI * u); // tiny dip while the label swaps
    }
  } else if (s < tl.ritualTop) {
    out.phase = "toRitual";
    out.mode = "fixed";
    settle(2);
    out.u = (s - tl.pinEnd) / (tl.ritualTop - tl.pinEnd);
    place(
      viewportTarget("stage", s, geo, cfg, 2),
      viewportTarget("ritual", s, geo, cfg),
      out.u,
    );
  } else if (s <= tl.ritualEnd) {
    out.phase = "ritual";
    settle(2);
    out.hold = true;
    attach("ritual", "absolute");
  } else if (s < tl.collectionEnd) {
    out.phase = "toCollection";
    out.mode = "fixed";
    settle(2);
    out.u = (s - tl.ritualEnd) / (tl.collectionEnd - tl.ritualEnd);
    place(
      viewportTarget("ritual", s, geo, cfg),
      viewportTarget("collection", s, geo, cfg),
      out.u,
    );
    out.cy -= Math.sin(Math.PI * out.u) * cfg.arc * geo.vh;
  } else {
    out.phase = "collection";
    settle(2);
    attach("collection", "handoff");
  }
  // "absolute" shells live in document coordinates: viewport y + scroll.
  if (out.mode === "absolute") out.cy += s;
  return out;
}

/** Scroll position in the middle of a note's hold (for the 01/02/03 nav). */
export const scentScrollTarget = (geo, i, cfg = DEFAULT_CFG) => {
  const b = buildTimeline(geo, cfg).beats[i];
  return Math.round((b.holdStart + b.holdEnd) / 2);
};
