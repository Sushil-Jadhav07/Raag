import test from "node:test";
import assert from "node:assert/strict";
import {
  ASPECT,
  buildTimeline,
  fitBottle,
  resolveJourney,
  scentScrollTarget,
  stageTopAt,
} from "../src/lib/journeyMath.js";

// 1440x900 viewport; hero 900 tall, notes story = stage + 2.25 viewports,
// ritual 900 tall, collection card in the third column.
const vh = 900;
const geo = {
  vh,
  vw: 1440,
  maxScroll: 9000,
  notes: { top: 900, height: 900 + 2.25 * 900 },
  anchors: {
    hero: { x: 634, y: 117, w: 475, h: 630 },
    stage: { x: 820, y: 270, w: 417, h: 549 },
    ritual: { x: 43, y: 3900, w: 420, h: 520 },
    collection: { x: 1000, y: 5400, w: 330, h: 360 },
  },
};
const tl = buildTimeline(geo);
const at = (s) => resolveJourney(s, geo, undefined, tl);

test("fitBottle keeps the rotated bounding box inside the slot", () => {
  const rect = { w: 300, h: 400 };
  for (const rot of [0, 12, -14, 45]) {
    const H = fitBottle(rect, rot);
    const r = (Math.abs(rot) * Math.PI) / 180;
    assert.ok(H * (ASPECT * Math.cos(r) + Math.sin(r)) <= rect.w + 0.001);
    assert.ok(H * (Math.cos(r) + ASPECT * Math.sin(r)) <= rect.h + 0.001);
  }
});

test("stage is sticky only between pin start and pin end", () => {
  assert.equal(stageTopAt(0, geo.notes, vh), 900);
  assert.equal(stageTopAt(900, geo.notes, vh), 0);
  assert.equal(stageTopAt(2000, geo.notes, vh), 0);
  assert.equal(stageTopAt(tl.pinEnd, geo.notes, vh), 0);
  assert.equal(stageTopAt(tl.pinEnd + 300, geo.notes, vh), -300);
});

test("phases are ordered hero > notes (01,02,03) > ritual > collection", () => {
  assert.equal(at(0).phase, "hero");
  assert.equal(at(tl.heroEnd + 5).phase, "toNotes");
  for (const [i, id] of [0, 1, 2].entries()) {
    const r = at(scentScrollTarget(geo, i));
    assert.equal(r.phase, "notes");
    assert.equal(r.scent, i, `note ${id + 1}`);
    assert.equal(r.hold, true);
    assert.deepEqual(
      r.bottle,
      [0, 1, 2].map((k) => (k === i ? 1 : 0)),
    );
  }
  assert.equal(at(tl.ritualTop + 10).phase, "ritual");
  assert.equal(at(tl.ritualEnd + 10).phase, "toCollection");
  assert.equal(at(tl.collectionEnd + 500).phase, "collection");
});

test("the travelling bottle keeps the Khus variant from notes to the end", () => {
  for (const s of [tl.pinEnd + 50, tl.ritualTop + 50, tl.ritualEnd + 200, tl.collectionEnd + 1]) {
    const r = at(s);
    assert.equal(r.scent, 2);
    assert.deepEqual(r.bottle, [0, 0, 1]);
  }
});

test("collection settle: bottle sits exactly on the THIRD (Khus) card then hands off", () => {
  const s = tl.collectionEnd + 1;
  const r = at(s);
  assert.equal(r.mode, "handoff");
  const card = geo.anchors.collection;
  assert.ok(Math.abs(r.cx - (card.x + card.w / 2)) < 0.001);
  assert.ok(Math.abs(r.cy + 0 - (card.y + card.h / 2 - s)) < 0.001);
  // just before the handoff the shell is still the visible bottle
  assert.equal(at(tl.collectionEnd - 1).mode, "fixed");
});

test("transfers cross-fade variants with a small overlap and never all-zero", () => {
  const b = tl.beats[0];
  for (let k = 0; k <= 20; k++) {
    const s = b.holdEnd + ((b.transferEnd - b.holdEnd) * k) / 20;
    const r = at(s);
    const sum = r.bottle[0] + r.bottle[1];
    assert.ok(sum >= 0.99, `bottle opacity sum ${sum} at step ${k}`);
    assert.equal(r.bottle[2], 0);
  }
  assert.equal(at(b.holdEnd + 1).scent, 0);
  assert.equal(at(b.transferEnd - 1).scent, 1);
});

test("attached slots use document coordinates; travelling uses viewport coordinates", () => {
  const hero = at(10);
  assert.equal(hero.mode, "absolute");
  assert.ok(Math.abs(hero.cy - (geo.anchors.hero.y + geo.anchors.hero.h / 2)) < 0.001);
  assert.equal(at(tl.pinStart + 100).mode, "fixed");
  const ritual = at(tl.ritualTop + 20);
  assert.equal(ritual.mode, "absolute");
  assert.ok(Math.abs(ritual.cy - (geo.anchors.ritual.y + geo.anchors.ritual.h / 2)) < 0.001);
});

test("scrubbing is deterministic: same scroll position, same state, any order", () => {
  const sample = [0, 400, 1500, 2600, 3300, 4200, 5000, 6500];
  const forward = sample.map((s) => JSON.stringify(at(s)));
  const reverse = [...sample].reverse().map((s) => JSON.stringify(at(s))).reverse();
  assert.deepEqual(forward, reverse);
});

test("bottle never leaves the viewport width while travelling", () => {
  for (let s = 0; s < tl.collectionEnd; s += 37) {
    const r = at(s);
    if (r.mode === "absolute") continue;
    assert.ok(r.cx > 0 && r.cx < geo.vw, `cx ${r.cx} at ${s}`);
    assert.ok(r.H > 100, `height ${r.H} at ${s}`);
  }
});
