import { forwardRef } from "react";
import { createPortal } from "react-dom";
import { products } from "../data/products";
import { SCENT_IDS } from "../data/scenes";

const byId = Object.fromEntries(products.map((p) => [p.id, p]));

/**
 * The ONE shared bottle. Rendered into document.body (a portal) so it escapes
 * every ancestor's overflow clipping, isolation and stacking context, and sits
 * on its own explicit layer (--z-product) below the header and modals.
 *
 * Transform responsibilities, kept strictly separate:
 *   .bottle-shell    -> scroll-driven x / y / scale / tilt   (journeyController)
 *   .bottle-float    -> idle bob + tiny tilt                 (journeyController)
 *   [data-variant]   -> opacity cross-fade only              (journeyController)
 */
const FloatingBottle = forwardRef(function FloatingBottle(_, shellRef) {
  return createPortal(
    <div className="bottle-layer" aria-hidden="true">
      <div className="bottle-shell" ref={shellRef} data-bottle-shell>
        <div className="bottle-float" data-bottle-float>
          <span className="bottle-shadow" data-bottle-shadow />
          <div className="bottle-variants">
            {SCENT_IDS.map((id, i) => (
              <img
                key={id}
                data-variant={id}
                src={`${import.meta.env.BASE_URL}images/${byId[id].image}`}
                alt=""
                width={681}
                height={1100}
                decoding="async"
                loading="eager"
                draggable={false}
                style={{ opacity: i === 0 ? 1 : 0 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
});

export default FloatingBottle;
