import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCart, changeCart, cartTotal } from "../src/data/cart.js";
test("malformed saved state cannot add invalid products or quantities", () => {
  assert.deepEqual(normalizeCart(null), []);
  assert.deepEqual(
    normalizeCart([
      { id: "unknown", quantity: 1 },
      { id: "mitti", quantity: -1 },
      null,
      { id: "gulab", quantity: Infinity },
    ]),
    [],
  );
});
test("saved duplicates are merged and quantity is capped", () => {
  assert.deepEqual(
    normalizeCart([
      { id: "mitti", quantity: 8 },
      { id: "mitti", quantity: 7 },
    ]),
    [{ id: "mitti", quantity: 10 }],
  );
});
test("changing quantity keeps other products and calculates correct INR subtotal", () => {
  const cart = changeCart([{ id: "mitti", quantity: 1 }], "gulab", 2);
  assert.equal(cartTotal(cart), 1490 + 1690 * 2);
  assert.equal(
    changeCart(cart, "mitti", 3).find((i) => i.id === "mitti").quantity,
    3,
  );
});
test("zero quantity removes item and unknown product is ignored", () => {
  const cart = [{ id: "khus", quantity: 2 }];
  assert.deepEqual(changeCart(cart, "khus", 0), []);
  assert.deepEqual(changeCart(cart, "bad", 2), cart);
});
test("fractional quantity is normalised and negative totals cannot arise", () => {
  assert.deepEqual(normalizeCart([{ id: "discovery", quantity: 2.9 }]), [
    { id: "discovery", quantity: 2 },
  ]);
  assert.equal(cartTotal(normalizeCart([{ id: "mitti", quantity: -100 }])), 0);
});
