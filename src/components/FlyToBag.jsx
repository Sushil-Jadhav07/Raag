import { useCallback, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useStore } from "./StoreContext";
import { cancelFlights, flyToBag, pulseBag } from "../lib/flyToBag";
import { MAX_QUANTITY } from "../data/cart";

/** Top-level fixed overlay the flying clones live in (pointer-events: none). */
export function FlyToBagLayer() {
  const location = useLocation();
  // Cancel in-flight clones on navigation, resize and unmount.
  useEffect(() => {
    cancelFlights();
  }, [location.pathname]);
  useEffect(() => {
    window.addEventListener("resize", cancelFlights);
    return () => {
      window.removeEventListener("resize", cancelFlights);
      cancelFlights();
    };
  }, []);
  return <div id="fly-layer" className="fly-layer" aria-hidden="true" />;
}

/**
 * Shared "Add to bag" for product cards, the product page and the finder.
 * 1. mutates the cart immediately and exactly once (never waits on animation),
 * 2. only shows success / flies when something was actually accepted,
 * 3. never opens the drawer (it would cover the flight); if it is already open
 *    the add is applied directly with an inline pulse.
 */
export function useAddToBag() {
  const { add, bagOpen, say, setToast } = useStore();
  return useCallback(
    (product, quantity = 1, scope = null) => {
      const result = add(product.id, quantity);
      if (result.accepted < 1) {
        const message = `${product.name} is already at the limit of ${MAX_QUANTITY} in your bag.`;
        say(message);
        setToast(message);
        return result;
      }
      const capped = result.accepted < quantity;
      const message =
        (result.accepted === 1
          ? `Added ${product.name} to your bag.`
          : `Added ${result.accepted} × ${product.name} to your bag.`) +
        (capped ? ` The limit is ${MAX_QUANTITY} per fragrance.` : "");
      say(message);
      setToast(message);
      if (bagOpen) pulseBag();
      else flyToBag({ scope, quantity: result.accepted });
      return result;
    },
    [add, bagOpen, say, setToast],
  );
}
