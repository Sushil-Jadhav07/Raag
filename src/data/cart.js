import { getProduct } from "./products.js";
export function normalizeCart(value) {
  if (!Array.isArray(value)) return [];
  return value.reduce((out, item) => {
    if (!item || !getProduct(item.id) || !Number.isFinite(item.quantity))
      return out;
    const quantity = Math.min(10, Math.max(0, Math.floor(item.quantity)));
    if (!quantity) return out;
    const existing = out.find((row) => row.id === item.id);
    if (existing)
      existing.quantity = Math.min(10, existing.quantity + quantity);
    else out.push({ id: item.id, quantity });
    return out;
  }, []);
}
export function changeCart(cart, id, quantity) {
  if (!getProduct(id)) return cart;
  return normalizeCart([
    ...cart.filter((item) => item.id !== id),
    { id, quantity },
  ]);
}
export const MAX_QUANTITY = 10;
export const quantityOf = (cart, id) =>
  cart.find((item) => item.id === id)?.quantity || 0;
/**
 * Pure "add to bag". Returns the next cart plus how many units were actually
 * accepted, so the UI can skip the success animation/message when a capped or
 * invalid addition changes nothing.
 */
export function addToCart(cart, id, requested = 1) {
  const wanted = Math.floor(Number(requested));
  const before = quantityOf(cart, id);
  if (!getProduct(id) || !Number.isFinite(wanted) || wanted < 1)
    return { cart, accepted: 0, quantity: before };
  const next = changeCart(cart, id, before + wanted);
  const quantity = quantityOf(next, id);
  const accepted = quantity - before;
  // A capped no-op keeps the same cart reference (no pointless state update).
  return { cart: accepted > 0 ? next : cart, accepted, quantity };
}
export const cartTotal = (cart) =>
  cart.reduce(
    (sum, item) => sum + (getProduct(item.id)?.price || 0) * item.quantity,
    0,
  );
