import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { getProduct } from "../data/products";
import { ingredientSrc } from "../data/scenes";
import {
  MQ_MOTION_OK,
  MQ_WIDE,
  ScrollTrigger,
  gsap,
  useGSAP,
} from "../lib/motion";

export const MOODS = [
  {
    id: "mitti",
    title: "After the rain",
    image: "editorial/mitti-moment.webp",
    alt: "A terracotta cup on a wet clay ledge in a monsoon garden",
  },
  {
    id: "gulab",
    title: "A softer kind of bold",
    image: "editorial/gulab-moment.webp",
    alt: "Deep pink roses and loose petals on warm sunlit stone",
  },
  {
    id: "khus",
    title: "Find your ground",
    image: "editorial/khus-moment.webp",
    alt: "A tied bundle of vetiver roots on a sunlit stone among green grass",
  },
];

/** WEAR YOUR MOOD: three editorial panels, each linking to its real product page. */
export default function MoodPanels() {
  const scope = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ_MOTION_OK, () => {
        const panels = gsap.utils.toArray(".mood-panel", scope.current);
        // 6-12px reveal. The hidden state is applied by GSAP, never by CSS.
        gsap.set(panels, { autoAlpha: 0, y: 12 });
        ScrollTrigger.batch(panels, {
          start: "top 90%",
          once: true,
          interval: 0.1,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
              stagger: 0.1,
              overwrite: true,
            }),
        });
        // <= 20px image parallax, desktop only (images are slightly oversized).
        mm.add(MQ_WIDE, () => {
          gsap.utils.toArray(".mood-panel img", scope.current).forEach((img) => {
            gsap.fromTo(
              img,
              { y: -10 },
              {
                y: 10,
                ease: "none",
                scrollTrigger: {
                  trigger: img.closest(".mood-panel"),
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  return (
    <section className="mood-section" ref={scope} aria-labelledby="mood-heading">
      <div className="section-kicker">
        <span>WEAR YOUR MOOD</span>
        <span>THREE MOODS. THREE MOMENTS.</span>
      </div>
      <h2 className="display mood-heading" id="mood-heading">
        WHICH MOOD
        <br />
        IS YOURS TODAY?
      </h2>
      <div className="mood-grid">
        {MOODS.map((m, i) => {
          const p = getProduct(m.id);
          return (
            <Link
              key={m.id}
              to={`/product/${p.id}`}
              className={`mood-panel mood-panel-${i + 1}`}
              aria-label={`${p.name}: ${m.title}. View fragrance`}
            >
              <span className="mood-photo">
                <img
                  src={ingredientSrc(m.image)}
                  alt={m.alt}
                  width={1536}
                  height={1024}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="mood-copy">
                <span className="mood-no">
                  {p.number} / {p.name.toUpperCase()}
                </span>
                <span className="display mood-title">{m.title}</span>
                <span className="mood-cta">
                  View fragrance <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
