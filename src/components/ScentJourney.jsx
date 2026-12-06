import { useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { products, getProduct } from "../data/products";
import { SCENTS, ingredientSrc } from "../data/scenes";
import { Button } from "./UI";
import ProductCard from "./ProductCard";
import FloatingBottle from "./FloatingBottle";
import { createJourney } from "../lib/journeyController";
import {
  MQ_MOTION_OK,
  MQ_WIDE,
  useGSAP,
  useMediaQuery,
} from "../lib/motion";

const image = (name) => `${import.meta.env.BASE_URL}images/${name}`;
const khus = products.find((p) => p.id === "khus");
const mitti = products.find((p) => p.id === "mitti");

/**
 * Decode every shell image before the shared bottle is allowed to take over.
 * Slow networks simply start the journey later (the in-flow images stay
 * visible meanwhile); only a genuinely failed image disables it.
 */
async function preload(imgs) {
  const results = await Promise.all(
    imgs.map((img) =>
      img.decode
        ? img
            .decode()
            .then(() => true)
            .catch(() => img.complete && img.naturalWidth > 0)
        : new Promise((resolve) => {
            if (img.complete) resolve(img.naturalWidth > 0);
            else {
              img.addEventListener("load", () => resolve(true), { once: true });
              img.addEventListener("error", () => resolve(false), { once: true });
            }
          }),
    ),
  );
  return results.every(Boolean);
}

function FacetTabs({ scent, index, active, onSelect, tabIndexable }) {
  const keys = scent.facets;
  return (
    <div
      className="note-tabs"
      role="tablist"
      aria-label={`Explore ${scent.id} scent story`}
    >
      {keys.map((f, i) => (
        <button
          key={f.key}
          id={`note-tab-${scent.id}-${f.key}`}
          role="tab"
          type="button"
          aria-selected={active === i}
          aria-controls={`note-panel-${scent.id}`}
          tabIndex={tabIndexable && active === i ? 0 : -1}
          onKeyDown={(e) => {
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key))
              return;
            e.preventDefault();
            const n = keys.length;
            const next =
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? n - 1
                  : (active + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
            onSelect(index, next);
            document
              .getElementById(`note-tab-${scent.id}-${keys[next].key}`)
              ?.focus();
          }}
          onClick={() => onSelect(index, i)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

export default function ScentJourney() {
  const root = useRef(null);
  const shell = useRef(null);
  const api = useRef(null);
  const wide = useMediaQuery(MQ_WIDE);
  const motionOk = useMediaQuery(MQ_MOTION_OK);
  const [failed, setFailed] = useState(false);
  const journey = wide && motionOk && !failed;
  const [scent, setScent] = useState(0);
  const [facets, setFacets] = useState([0, 0, 0]);

  // Everything GSAP creates here (ScrollTrigger, ticker callbacks, tweens) is
  // owned by this context and reverted on unmount / StrictMode re-run / when
  // the viewport stops matching.
  useGSAP(
    (context, contextSafe) => {
      if (!journey) return undefined;
      const rootEl = root.current;
      const shellEl = shell.current;
      let cancelled = false;
      let handle = null;
      const start = contextSafe(() => {
        try {
          handle = createJourney({
            root: rootEl,
            shell: shellEl,
            onScent: (i) => setScent(i),
          });
          api.current = handle;
          // Static in-flow duplicates are hidden only now that the shared
          // scene is confirmed to be running.
          shellEl.parentElement.style.visibility = "visible";
          rootEl.classList.add("journey-ready");
        } catch (error) {
          console.warn("Bottle journey disabled:", error);
          setFailed(true);
        }
      });
      preload([...shellEl.querySelectorAll("img")]).then((ok) => {
        if (cancelled) return;
        if (ok) start();
        else setFailed(true);
      });
      return () => {
        cancelled = true;
        handle?.destroy();
        api.current = null;
        rootEl.classList.remove("journey-ready");
      };
    },
    { scope: root, dependencies: [journey], revertOnUpdate: true },
  );

  const selectFacet = useCallback((i, f) => {
    setFacets((old) => old.map((v, k) => (k === i ? f : v)));
  }, []);
  const goScent = (i) => {
    if (journey && api.current) api.current.scrollToScent(i);
    else setScent(i);
  };
  const staticVars = journey
    ? undefined
    : Object.fromEntries(
        SCENTS.flatMap((_, i) => [
          [`--tw${i}`, scent === i ? 1 : 0],
          [`--sw${i}`, scent === i ? 1 : 0],
        ]),
      );

  return (
    <div className="journey" ref={root} data-mode={journey ? "journey" : "static"}>
      {journey && <FloatingBottle ref={shell} />}

      {/* ---- HERO ------------------------------------------------------- */}
      <section className="hero chapter" data-chapter id="top">
        <div className="hero-topline">
          <span>PERFUME OIL. PERSONAL FEELING.</span>
          <span>MEET YOUR EVERYDAY RITUAL</span>
        </div>
        <h1 className="display hero-heading">
          <span>INDIA,</span>
          <span>BOTTLED.</span>
        </h1>
        <div className="hero-orbit" aria-hidden="true">
          <div className="clay-disc" />
          <span className="orbit-word">ROOTED IN INDIA · MADE FOR YOU · </span>
        </div>
        <div className="hero-anchor" data-bottle-anchor="hero">
          <img
            className="product-bottle anchor-fallback"
            src={image(mitti.image)}
            alt="RAAG Mitti perfume oil, cobalt cap and glass bottle"
            width={681}
            height={1100}
            loading="eager"
            decoding="async"
          />
        </div>
        <div className="hero-copy">
          <h2>
            Old-world attar.
            <br />
            New-world attitude.
          </h2>
          <p>
            A little earth. A lot of feeling.
            <br />
            Meet a contemporary Indian fragrance ritual.
          </p>
          <button
            type="button"
            className="btn"
            onClick={() =>
              document
                .getElementById("finder")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            Find your note
          </button>
        </div>
        <div className="hero-side">
          <span>01 / MITTI</span>
          <span>EARTHY. WARM. RAIN.</span>
        </div>
        <div className="hero-bottom">
          <span>SCROLL TO UNBOTTLE</span>
          <span className="scroll-line" />
          <span>THREE SCENTS. YOUR OWN RHYTHM.</span>
        </div>
      </section>

      {/* ---- NOTES STORY: Mitti > Gulab > Khus --------------------------- */}
      <section
        className="notes-story"
        id="notes"
        data-journey-notes
        data-mode={journey ? "journey" : "static"}
        aria-label="The notes: Mitti, Gulab and Khus"
      >
        <div className="notes-stage" data-journey-stage style={staticVars}>
          <div className="scene-bgs" aria-hidden="true">
            {SCENTS.map((s, i) => (
              <i
                key={s.id}
                className="scene-bg"
                style={{ background: s.bg, opacity: `var(--sw${i})` }}
              />
            ))}
          </div>
          <div className="note-rings" aria-hidden="true" />

          {/* decorative ingredient art: HTML labels + SVG connector lines */}
          <div className="scene-art" aria-hidden="true">
            {SCENTS.map((s, i) => (
              <div
                className="art-set"
                key={s.id}
                data-active={scent === i}
                style={{ opacity: `var(--tw${i})`, "--lift": `calc((1 - var(--tw${i})) * 18px)` }}
              >
                {s.art.map((a) => (
                  <figure
                    className="ing"
                    data-ing={a.id}
                    key={a.id}
                    style={{
                      "--x": a.x,
                      "--y": a.y,
                      "--w": a.w,
                      "--rot": `${a.rot}deg`,
                    }}
                  >
                    <img
                      src={ingredientSrc(a.src)}
                      alt=""
                      width={a.dim[0]}
                      height={a.dim[1]}
                      loading="lazy"
                      decoding="async"
                    />
                    {a.label && (
                      <>
                        <svg
                          className="ing-line"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                        >
                          <line
                            x1={a.line[0]}
                            y1={a.line[1]}
                            x2={a.line[2]}
                            y2={a.line[3]}
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                        <i
                          className="ing-dot"
                          style={{ left: `${a.line[2]}%`, top: `${a.line[3]}%` }}
                        />
                        <figcaption
                          style={{ left: `${a.at[0]}%`, top: `${a.at[1]}%` }}
                        >
                          <b>{a.label}</b>
                          <span>{a.sub}</span>
                        </figcaption>
                      </>
                    )}
                  </figure>
                ))}
              </div>
            ))}
          </div>

          <div className="stage-head">
            <div className="section-kicker">
              <span>02 / THE NOTES</span>
              <nav className="scent-nav" aria-label="Choose a fragrance story">
                {SCENTS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goScent(i)}
                    aria-current={scent === i ? "true" : undefined}
                    className={scent === i ? "is-active" : ""}
                  >
                    {s.number} {s.id.toUpperCase()}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="scene-heads">
            {SCENTS.map((s, i) => (
              <h2
                className="display scene-head"
                key={s.id}
                data-active={scent === i}
                aria-hidden={scent === i ? undefined : true}
                style={{ opacity: `var(--tw${i})`, "--lift": `calc((1 - var(--tw${i})) * 14px)` }}
              >
                {s.headline.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h2>
            ))}
          </div>

          <div className="scene-infos">
            {SCENTS.map((s, i) => {
              const p = getProduct(s.id);
              const f = s.facets[facets[i]];
              const on = scent === i;
              return (
                <div
                  className="scene-info"
                  key={s.id}
                  data-active={on}
                  aria-hidden={on ? undefined : true}
                  inert={on ? undefined : true}
                  style={{ opacity: `var(--tw${i})` }}
                >
                  <FacetTabs
                    scent={s}
                    index={i}
                    active={facets[i]}
                    onSelect={selectFacet}
                    tabIndexable
                  />
                  <div
                    role="tabpanel"
                    id={`note-panel-${s.id}`}
                    aria-labelledby={`note-tab-${s.id}-${f.key}`}
                    tabIndex={0}
                  >
                    <p className="note-caption">{f.caption}</p>
                    <p>{f.text}</p>
                  </div>
                  <p className="scene-mood">
                    {p.number} / {p.name.toUpperCase()} · {p.mood}
                  </p>
                  <Link to={`/product/${p.id}`} className="text-link">
                    Get to know {p.name}
                  </Link>
                  <small>Fragrance story / concept notes</small>
                </div>
              );
            })}
          </div>

          <div className="notes-anchor" data-bottle-anchor="stage">
            <img
              key={scent}
              className="product-bottle anchor-fallback"
              src={image(getProduct(SCENTS[scent].id).image)}
              alt={`RAAG ${getProduct(SCENTS[scent].id).name} perfume oil, cobalt cap and glass bottle`}
              width={681}
              height={1100}
              loading="eager"
              decoding="async"
            />
          </div>

          <div className="scene-foots" aria-hidden="true">
            {SCENTS.map((s, i) => (
              <p
                className="notes-foot"
                key={s.id}
                data-active={scent === i}
                style={{ opacity: `var(--tw${i})` }}
              >
                {s.foot}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ---- RITUAL ------------------------------------------------------ */}
      <section className="ritual chapter" data-chapter id="ritual">
        <div className="section-kicker">
          <span>THE RITUAL</span>
          <span>SMALL GESTURE. PERSONAL SCENT.</span>
        </div>
        <h2 className="display">
          LESS SPRAY.
          <br className="mobile-only" /> MORE RITUAL.
        </h2>
        <div className="ritual-layout">
          <div className="ritual-product">
            <div className="ritual-disc" />
            <div className="ritual-anchor" data-bottle-anchor="ritual">
              <img
                className="product-bottle anchor-fallback"
                src={image(khus.image)}
                alt="RAAG Khus perfume oil, cobalt cap and glass bottle"
                width={679}
                height={1100}
                loading="lazy"
                decoding="async"
              />
            </div>
            <span className="eyebrow">A LITTLE GOES A LONG WAY IN FEELING.</span>
          </div>
          <div className="ritual-content">
            <img
              src={image("ritual.webp")}
              alt="Perfume oil being dabbed gently onto a wrist"
              width={1400}
              height={933}
              loading="lazy"
            />
            <div className="ritual-steps">
              <p>
                <span>01</span> Open
              </p>
              <p>
                <span>02</span> Dab lightly
              </p>
              <p>
                <span>03</span> Make it yours
              </p>
            </div>
            <p className="ritual-line">
              A small gesture.
              <br />A scent that stays personal.
            </p>
            <Button to="/faq" className="btn-outline">
              Explore the ritual
            </Button>
          </div>
        </div>
      </section>

      {/* ---- COLLECTION: the Khus bottle settles in the THIRD card -------- */}
      <section className="collection chapter" data-chapter id="collection">
        <div className="section-kicker">
          <span>THE COLLECTION</span>
          <span>YOUR MOOD. YOUR NOTE.</span>
        </div>
        <div className="collection-heading">
          <h2 className="display">FIND YOUR RAAG.</h2>
          <Link className="text-link" to="/shop">
            Shop all fragrances
          </Link>
        </div>
        <div className="product-grid">
          {products.slice(0, 3).map((p, i) => (
            <ProductCard
              product={p}
              key={p.id}
              index={i}
              bottleAnchor={p.id === "khus"}
            />
          ))}
        </div>
        <p className="sample-note">
          Concept collection · sample prices and sizes
        </p>
      </section>
    </div>
  );
}
