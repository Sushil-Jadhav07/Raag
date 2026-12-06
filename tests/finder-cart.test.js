import test from "node:test";
import assert from "node:assert/strict";
import { addToCart, cartTotal } from "../src/data/cart.js";
import { QUESTIONS, isComplete, recommend, scoreAnswers } from "../src/lib/quiz.js";

test("adding returns the exact accepted quantity", () => {
  const r = addToCart([], "mitti", 2);
  assert.equal(r.accepted, 2);
  assert.equal(r.quantity, 2);
  assert.deepEqual(r.cart, [{ id: "mitti", quantity: 2 }]);
});

test("additions are capped at 10 and report only what was accepted", () => {
  const near = [{ id: "gulab", quantity: 8 }];
  const r = addToCart(near, "gulab", 5);
  assert.equal(r.accepted, 2);
  assert.equal(r.quantity, 10);
  const full = addToCart(r.cart, "gulab", 1);
  assert.equal(full.accepted, 0, "no-op additions must not look like success");
  assert.equal(full.cart, r.cart);
});

test("invalid products and quantities are no-ops", () => {
  const cart = [{ id: "khus", quantity: 1 }];
  for (const [id, q] of [["nope", 1], ["khus", 0], ["khus", -3], ["khus", NaN]]) {
    const r = addToCart(cart, id, q);
    assert.equal(r.accepted, 0);
    assert.equal(r.cart, cart);
  }
});

test("rapid repeated adds each apply exactly once and totals stay right", () => {
  let cart = [];
  let accepted = 0;
  for (let i = 0; i < 14; i++) {
    const r = addToCart(cart, "khus", 1);
    cart = r.cart;
    accepted += r.accepted;
  }
  assert.equal(accepted, 10);
  assert.equal(cartTotal(cart), 1590 * 10);
});

const pick = (pull, mood, moment) => ({ pull, mood, moment });

test("quiz: clear preferences recommend the matching catalogue product", () => {
  assert.equal(recommend(pick("earth", "nostalgic", "evening")).id, "mitti");
  assert.equal(recommend(pick("floral", "expressive", "celebrate")).id, "gulab");
  assert.equal(recommend(pick("green", "reflective", "morning")).id, "khus");
});

test("quiz: family preference carries double weight", () => {
  // earth(2x)=6/0/2 + expressive 0/3/1 + celebrate 0/3/1 => mitti 6, gulab 6, khus 4
  // tie on total -> tie-break on first-question score -> mitti
  const answers = pick("earth", "expressive", "celebrate");
  const t = scoreAnswers(answers);
  assert.equal(t.mitti, 6);
  assert.equal(t.gulab, 6);
  assert.equal(recommend(answers).id, "mitti");
});

test("quiz: remaining ties fall back to catalogue order and are stable", () => {
  // no answers at all -> everything ties -> Mitti (catalogue order)
  assert.equal(recommend({}).id, "mitti");
  for (let i = 0; i < 5; i++) assert.equal(recommend({}).id, "mitti");
});

test("quiz: result price comes from the catalogue", () => {
  const p = recommend(pick("floral", "expressive", "celebrate"));
  assert.equal(p.price, 1690);
});

test("quiz completeness", () => {
  assert.equal(isComplete({}), false);
  assert.equal(isComplete(pick("earth", "nostalgic", "evening")), true);
  assert.equal(QUESTIONS.length, 3);
});
