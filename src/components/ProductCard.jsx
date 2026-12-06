import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { money } from "../data/products";
import ProductVisual, { productImageSrc } from "./ProductVisual";
import { ingredientSrc } from "../data/scenes";
import { useAddToBag } from "./FlyToBag";

/**
 * Background-only photo scenes (they already contain the display platform).
 * `base` = where the bottle's visible base rests, as % of the scene height,
 * tuned per scene against the platform's top surface. `pos` = background
 * position of the (square) artwork inside the (square) card.
 */
export const CARD_SCENES = {
  mitti: { src: "collection-scenes/mitti-scene.webp", base: 79, pos: "50% 50%" },
  gulab: { src: "collection-scenes/gulab-scene.webp", base: 83, pos: "50% 50%" },
  khus: { src: "collection-scenes/khus-scene.webp", base: 81, pos: "50% 50%" },
};

/**
 * Product card. `bottleAnchor` marks the card whose bottle slot the shared
 * journey bottle settles into (the THIRD / Khus card in the collection). For
 * scene cards the bottle box itself is the anchor, so the travelling bottle
 * lands on exactly the same bounds as the card's own image. While it is
 * travelling the controller sets data-owner="shell" which hides this copy.
 */
export default function ProductCard({
  product,
  bottleAnchor = false,
  index = 0,
}) {
  const addToBag = useAddToBag();
  const isSet = product.id === "discovery";
  const scene = CARD_SCENES[product.id];
  return (
    <article
      className="product-card"
      style={{ "--product-bg": product.bg, "--i": index }}
      data-fly-scope
      data-fly-src={isSet ? undefined : productImageSrc(product)}
    >
      <Link
        to={`/product/${product.id}`}
        className={`product-stage ${scene ? "product-stage--scene" : ""}`}
        aria-label={`View ${product.name}`}
        style={
          scene
            ? {
                "--scene-img": `url("${ingredientSrc(scene.src)}")`,
                "--base": `${scene.base}%`,
                "--scene-pos": scene.pos,
              }
            : undefined
        }
      >
        {scene && <span className="scene-bg" aria-hidden="true" />}
        <span className="product-family">
          {product.family} / {product.size}
        </span>
        {scene ? (
          <span
            className="scene-bottle"
            data-fly-source
            {...(bottleAnchor
              ? { "data-bottle-anchor": "collection", "data-owner": "card" }
              : {})}
          >
            <span className="scene-shadow" aria-hidden="true" />
            <span className="scene-lift">
              <ProductVisual
                product={product}
                className={bottleAnchor ? "anchor-fallback" : ""}
              />
            </span>
          </span>
        ) : (
          <>
            <div className="product-disc" />
            <ProductVisual product={product} flySource />
          </>
        )}
        <span className="stage-label">
          {product.number} / {product.name.toUpperCase()}
        </span>
      </Link>
      <div className="product-caption">
        <div>
          <Link to={`/product/${product.id}`}>
            <h3>{product.name}</h3>
          </Link>
          <p>{product.tagline}</p>
        </div>
        <span>{money(product.price)}</span>
      </div>
      <div className="product-actions">
        <Link to={`/product/${product.id}`}>View fragrance</Link>
        <button
          type="button"
          onClick={(e) =>
            addToBag(product, 1, e.currentTarget.closest("[data-fly-scope]"))
          }
          aria-label={`Add ${product.name} to bag`}
        >
          <Plus size={18} />
          <span>Add to bag</span>
        </button>
      </div>
    </article>
  );
}
