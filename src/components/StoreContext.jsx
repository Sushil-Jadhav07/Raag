import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { normalizeCart, changeCart, addToCart } from "../data/cart";
const StoreContext = createContext(null);
export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return normalizeCart(
        JSON.parse(localStorage.getItem("raag-bag") || "[]"),
      );
    } catch {
      return [];
    }
  });
  // The ref is always the latest cart, so rapid clicks never read a stale
  // closure and each accepted addition is applied exactly once.
  const cartRef = useRef(cart);
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem("raag-bag", JSON.stringify(cart));
    } catch {
      /* Storage is optional. */
    }
  }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    document.documentElement.dataset.modal = bagOpen ? "open" : "closed";
    return () => {
      document.documentElement.dataset.modal = "closed";
    };
  }, [bagOpen]);

  /**
   * Cart mutation. Never waits on, or depends on, any animation. Returns
   * { accepted, quantity } so callers can skip success feedback for capped
   * or invalid additions. Does NOT open the bag (the fly-to-bag animation
   * would otherwise be hidden behind the drawer).
   */
  const add = useCallback((id, quantity = 1) => {
    const result = addToCart(cartRef.current, id, quantity);
    if (result.accepted > 0) {
      cartRef.current = result.cart;
      setCart(result.cart);
    }
    return { accepted: result.accepted, quantity: result.quantity };
  }, []);
  const update = useCallback((id, quantity) => {
    const next = changeCart(cartRef.current, id, quantity);
    cartRef.current = next;
    setCart(next);
  }, []);
  const say = useCallback((message) => {
    // Alternate a zero-width suffix so identical consecutive messages are
    // still announced by the persistent live region.
    setAnnounce((old) => (old.endsWith("​") ? message : `${message}​`));
  }, []);
  const value = useMemo(
    () => ({
      cart,
      add,
      update,
      bagOpen,
      setBagOpen,
      toast,
      setToast,
      announce,
      say,
    }),
    [cart, add, update, bagOpen, toast, announce, say],
  );
  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}
export const useStore = () => useContext(StoreContext);
