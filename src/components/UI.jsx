import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, X } from "lucide-react";
export function Button({ children, to, className = "", ...props }) {
  return to ? (
    <Link className={`btn ${className}`} to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button className={`btn ${className}`} {...props}>
      {children}
    </button>
  );
}
export function Quantity({ value, onChange, name = "Quantity" }) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label={`Decrease ${name}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} />
      </button>
      <output aria-label={name}>{value}</output>
      <button
        type="button"
        aria-label={`Increase ${name}`}
        disabled={value >= 10}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
export function Dialog({ title, children, close, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const handle = (e) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const els = [
        ...ref.current.querySelectorAll(
          'a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]',
        ),
      ];
      const first = els[0],
        last = els.at(-1);
      if (!els.length) return;
      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === ref.current)
      ) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handle);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", handle);
      previous?.focus();
    };
  }, [close]);
  return (
    <div
      className="modal-shade"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <section
        className={`dialog ${wide ? "dialog-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
        tabIndex={-1}
      >
        <div className="flex items-center justify-between gap-4 border-b pb-5">
          <h2 className="dialog-title">{title}</h2>
          <button
            className="icon-button"
            onClick={close}
            aria-label={`Close ${title}`}
          >
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
