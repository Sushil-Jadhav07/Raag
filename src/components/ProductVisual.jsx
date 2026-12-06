export const productImageSrc = (product) =>
  `${import.meta.env.BASE_URL}images/${product.image}`;

export default function ProductVisual({
  product,
  className = "",
  eager = false,
  flySource = false,
}) {
  const fly = flySource ? { "data-fly-source": "" } : {};
  if (product.id === "discovery")
    return (
      <div
        className={`discovery-bottles ${className}`}
        aria-label="Mitti, Gulab and Khus discovery set"
        {...fly}
      >
        {["mitti", "gulab", "khus"].map((name, i) => (
          <span
            className="disc-item"
            key={name}
            style={{
              transform: `rotate(${(i - 1) * 13}deg) translateY(${i === 1 ? "-15%" : 0})`,
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}images/${name}.webp`}
              alt={`${name} perfume oil bottle`}
              width={681}
              height={1100}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
            />
          </span>
        ))}
      </div>
    );
  return (
    <img
      className={`product-bottle ${className}`}
      src={productImageSrc(product)}
      alt={`RAAG ${product.name} perfume oil, cobalt cap and glass bottle`}
      width={681}
      height={1100}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...fly}
    />
  );
}
