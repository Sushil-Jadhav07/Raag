import { useState, useEffect, useRef, useCallback } from "react";
import {
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import {
  ShoppingBag,
  Menu,
  X,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  Check,
  Trash2,
  Droplets,
  Leaf,
  CircleHelp,
} from "lucide-react";
import { products, getProduct, money, faq } from "./data/products";
import { cartTotal } from "./data/cart";
import { useStore } from "./components/StoreContext";
import { Button, Quantity, Dialog } from "./components/UI";
import ProductVisual, { productImageSrc } from "./components/ProductVisual";
import ProductCard from "./components/ProductCard";
import ScentJourney from "./components/ScentJourney";
import MoodPanels from "./components/MoodPanels";
import FragranceFinder from "./components/FragranceFinder";
import { FlyToBagLayer, useAddToBag } from "./components/FlyToBag";
import { ingredientSrc } from "./data/scenes";
import { MOODS } from "./components/MoodPanels";
const MOOD_BY_ID = Object.fromEntries(MOODS.map((m) => [m.id, m]));
import { ScrollTrigger, useGSAP, useReveal, gsap, MQ_MOTION_OK } from "./lib/motion";

const image = (name) => `${import.meta.env.BASE_URL}images/${name}`;

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cart, setBagOpen } = useStore();
  const location = useLocation();
  useEffect(() => setOpen(false), [location]);
  // Compact sticky header: one ScrollTrigger toggles the state (no extra scroll loop).
  useGSAP(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => setScrolled(self.scroll() > 40),
      onRefresh: (self) => setScrolled(self.scroll() > 40),
    });
    return () => st.kill();
  }, []);
  const navigate = useNavigate();
  const go = (id) => {
    setOpen(false);
    navigate("/", { state: { section: id, stamp: Date.now() } });
  };
  const count = cart.reduce((n, i) => n + i.quantity, 0);
  return (
    <header
      className={`header ${location.pathname === "/" ? "header-home" : ""} ${scrolled ? "header-compact" : ""}`}
    >
      <Link to="/" className="brand" aria-label="RAAG home">
        RAAG<span>ATTAR / INDIA</span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <NavLink to="/shop">Shop</NavLink>
        <button onClick={() => go("notes")}>The Notes</button>
        <button onClick={() => go("ritual")}>The Ritual</button>
        <NavLink to="/about">Our Story</NavLink>
      </nav>
      <div className="flex items-center gap-4">
        <button
          className="bag-trigger"
          data-bag-pulse
          onClick={() => setBagOpen(true)}
          aria-label={`Open bag, ${count} items`}
        >
          <span data-bag-target className="bag-icon">
            <ShoppingBag size={19} />
          </span>
          <span>Bag ({count})</span>
        </button>
        <button
          className="mobile-menu icon-button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <Link to="/shop">Shop all</Link>
          <button onClick={() => go("notes")}>The Notes</button>
          <button onClick={() => go("ritual")}>The Ritual</button>
          <button onClick={() => go("finder")}>Find your note</button>
          <Link to="/about">Our Story</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  function subscribe(e) {
    e.preventDefault();
    try {
      localStorage.setItem("raag-newsletter-demo", email);
    } catch {}
    setSubscribed(true);
  }
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <p className="eyebrow">A LITTLE EARTH. A LOT OF FEELING.</p>
          <h2 className="display">
            STAY IN
            <br />
            THE NOTES.
          </h2>
        </div>
        <div className="newsletter">
          <p>Fresh stories. New notes. A little RAAG in your inbox.</p>
          {subscribed ? (
            <p className="newsletter-success" role="status">
              <Check size={20} /> Saved on this device. Email signup is a demo.
            </p>
          ) : (
            <form onSubmit={subscribe}>
              <label className="sr-only" htmlFor="newsletter">
                Your email address
              </label>
              <input
                id="newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                autoComplete="email"
              />
              <button type="submit">Count me in</button>
            </form>
          )}
          <small>Demo signup. No email is sent or shared.</small>
        </div>
      </div>
      <div className="footer-links">
        <p>
          Old-world attar.
          <br />
          New-world attitude.
        </p>
        <div>
          <Link to="/shop">Shop all</Link>
          <Link to="/product/discovery">Discovery set</Link>
          <Link to="/about">Our story</Link>
        </div>
        <div>
          <Link to="/contact">Contact</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/policies/shipping">Shipping & returns</Link>
        </div>
        <div>
          <Link to="/policies/privacy">Privacy</Link>
          <Link to="/policies/terms">Terms</Link>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Back to top
          </a>
        </div>
      </div>
      <Link className="footer-wordmark" to="/" aria-label="RAAG home">
        RAAG<span>®</span>
      </Link>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} RAAG. A concept, made with feeling.
        </span>
        <span>INDIAN IN SPIRIT. YOURS IN RITUAL.</span>
        <span>Demo storefront</span>
      </div>
    </footer>
  );
}

function FAQList() {
  return (
    <div className="faq-list">
      {faq.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus size={20} className="faq-plus" />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

function DiscoverySection() {
  const scope = useRef(null);
  const addToBag = useAddToBag();
  const set = products[3];
  // Staggered bottle entry. The hidden start state is applied by GSAP only,
  // so the set stays visible if animation setup ever fails.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ_MOTION_OK, () => {
        const imgs = gsap.utils.toArray(".disc-item img", scope.current);
        gsap.set(imgs, { autoAlpha: 0, y: 36 });
        ScrollTrigger.create({
          trigger: scope.current,
          start: "top 75%",
          once: true,
          onEnter: () =>
            gsap.to(imgs, {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.14,
            }),
        });
      });
      return () => mm.revert();
    },
    { scope },
  );
  return (
    <section className="discovery-section" ref={scope} data-fly-scope>
      <div className="discovery-visual">
        <span className="discovery-stamp">
          MEET
          <br />
          ALL THREE.
        </span>
        <div className="discovery-box">
          <ProductVisual product={set} flySource />
          <span>THE FIRST NOTE / RAAG DISCOVERY</span>
        </div>
      </div>
      <div className="discovery-copy">
        <p className="eyebrow">THE DISCOVERY SET</p>
        <h2 className="display">
          NOT SURE?
          <br />
          START SMALL.
        </h2>
        <p>
          Mitti. Gulab. Khus.
          <br />
          Three different feelings. One lovely place to start.
        </p>
        <p className="discovery-price">
          3 × 2 ml <span>{money(set.price)}</span>
        </p>
        <div className="discovery-actions">
          <Button to="/product/discovery">Meet your first RAAG</Button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={(e) =>
              addToBag(set, 1, e.currentTarget.closest("[data-fly-scope]"))
            }
          >
            <ShoppingBag size={18} aria-hidden="true" /> Add to bag
          </button>
        </div>
      </div>
    </section>
  );
}

function StorySection() {
  const scope = useRef(null);
  // Restrained mask reveal on the single brand photo.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ_MOTION_OK, () => {
        const photo = scope.current.querySelector(".story-photo");
        const img = photo.querySelector("img");
        gsap.set(photo, { clipPath: "inset(0 0 100% 0)" });
        gsap.set(img, { scale: 1.08 });
        ScrollTrigger.create({
          trigger: scope.current,
          start: "top 70%",
          once: true,
          onEnter: () => {
            gsap.to(photo, {
              clipPath: "inset(0 0 0% 0)",
              duration: 1,
              ease: "power3.inOut",
              clearProps: "clipPath",
            });
            gsap.to(img, { scale: 1, duration: 1.3, ease: "power2.out" });
          },
        });
      });
      return () => mm.revert();
    },
    { scope },
  );
  return (
    <section className="story-section" ref={scope}>
      <div className="story-photo">
        <img
          src={image("story.webp")}
          alt="Tactile clay, Indian rose and vetiver still life"
          width={1400}
          height={933}
          loading="lazy"
        />
      </div>
      <div className="story-copy">
        <p className="eyebrow" data-reveal>
          ROOTED IN A FEELING
        </p>
        <h2 className="display" data-reveal>
          OLD ROOTS.
          <br />
          YOUR RITUAL.
        </h2>
        <p data-reveal>
          Some things don’t need reinventing.
          <br />
          Just a new way to make them your own.
        </p>
        <p data-reveal>
          RAAG is a contemporary expression of Indian attar. A meeting of
          familiar memories, expressive scents and a very personal daily ritual.
        </p>
        <Button to="/about" className="btn-outline">
          Meet RAAG
        </Button>
      </div>
    </section>
  );
}

function Home() {
  const page = useRef(null);
  const [quote, setQuote] = useState(0);
  const location = useLocation();
  const concepts = [
    [
      "A scent can take you somewhere you haven’t been in years.",
      "MITTI / THE MEMORY OF RAIN",
      "mitti",
    ],
    [
      "Some days call for a rose. Some days, a whole new rhythm.",
      "GULAB / THE FLORAL MOOD",
      "gulab",
    ],
    [
      "A little slower. A little greener. A little more you.",
      "KHUS / FIND YOUR GROUND",
      "khus",
    ],
  ];
  const quoted = getProduct(concepts[quote][2]);
  useEffect(() => {
    if (location.state?.section) {
      const timer = setTimeout(
        () =>
          document
            .getElementById(location.state.section)
            ?.scrollIntoView({ behavior: "smooth" }),
        100,
      );
      return () => clearTimeout(timer);
    }
  }, [location]);
  return (
    <main ref={page}>
      <ScentJourney />
      <MoodPanels />
      <FragranceFinder />
      <DiscoverySection />
      <section className="feeling-section">
        <div className="section-kicker">
          <span>WORN. REMEMBERED.</span>
          <span>A NOTE TO REMEMBER</span>
        </div>
        <div className="feeling-layout">
          <div>
            <span className="quote-mark" aria-hidden="true">
              “
            </span>
            <h2 key={quote} className="quote-text">
              {concepts[quote][0]}
            </h2>
            <p className="eyebrow">{concepts[quote][1]}</p>
            <div className="quote-controls">
              <button
                className="circle-button"
                aria-label="Previous fragrance story"
                onClick={() => setQuote((quote + 2) % 3)}
              >
                <ChevronLeft />
              </button>
              <span>{quote + 1} / 3</span>
              <button
                className="circle-button"
                aria-label="Next fragrance story"
                onClick={() => setQuote((quote + 1) % 3)}
              >
                <ChevronRight />
              </button>
            </div>
            <p className="sample-note">
              Brand stories. Customer reviews will appear here when available.
            </p>
          </div>
          <Link
            to={`/product/${quoted.id}`}
            className="feeling-product"
            style={{ background: quoted.bg }}
            aria-label={`View ${quoted.name}`}
          >
            <img
              key={quoted.id}
              src={productImageSrc(quoted)}
              alt=""
              width={681}
              height={1100}
              loading="lazy"
            />
            <span>
              {quoted.number} / {quoted.name.toUpperCase()} · {quoted.tagline}
            </span>
          </Link>
        </div>
      </section>
      <StorySection />
      <section className="faq-section">
        <div data-reveal>
          <p className="eyebrow">GOOD TO KNOW</p>
          <h2 className="display">
            A FEW GOOD
            <br />
            ANSWERS.
          </h2>
          <p>
            New to perfume oils?
            <br />
            Let’s start here.
          </p>
        </div>
        <FAQList />
      </section>
    </main>
  );
}

function Shop() {
  const [family, setFamily] = useState("All");
  const [sort, setSort] = useState("featured");
  const shown = products
    .filter((p) => family === "All" || p.family === family)
    .slice()
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : 0,
    );
  return (
    <main className="inner-page shop-page">
      <div className="section-kicker">
        <span>THE RAAG COLLECTION</span>
        <span>CONCEPT STORE / SAMPLE PRICES</span>
      </div>
      <h1 className="display page-heading">
        A NOTE
        <br />
        FOR EVERY YOU.
      </h1>
      <div className="shop-intro">
        <p>
          Earthy, floral or somewhere green.
          <br />
          Find the feeling you want to wear.
        </p>
        <span>{shown.length} fragrances</span>
      </div>
      <div className="shop-controls">
        <div className="filter-pills" aria-label="Filter by fragrance family">
          {["All", "Earthy", "Floral", "Green", "Discovery"].map((f) => (
            <button
              className={family === f ? "selected" : ""}
              onClick={() => setFamily(f)}
              key={f}
              aria-pressed={family === f}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="sort-label">
          Sort by{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>
      </div>
      <div className="product-grid shop-grid" key={`${family}-${sort}`}>
        {shown.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </main>
  );
}

function ProductPage() {
  const location = useLocation();
  const id = location.pathname.split("/").at(-1);
  const product = getProduct(id);
  const [quantity, setQuantity] = useState(1);
  const addToBag = useAddToBag();
  useEffect(() => setQuantity(1), [id]);
  if (!product) return <NotFound />;
  return (
    <main className="inner-page product-page">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/shop">All fragrances</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>
      <div
        className="pdp-grid"
        data-fly-scope
        data-fly-src={product.id === "discovery" ? undefined : productImageSrc(product)}
      >
        <div className="pdp-visual" style={{ background: product.bg }}>
          <span className="eyebrow">RAAG / {product.family.toUpperCase()}</span>
          <div className="pdp-disc" />
          <ProductVisual product={product} eager flySource />
          <span className="pdp-bottom">
            PERFUME OIL / {product.size.toUpperCase()}
          </span>
        </div>
        <div className="pdp-copy">
          <p className="eyebrow">{product.number} / PERFUME OIL</p>
          <h1 className="display">{product.name.toUpperCase()}</h1>
          <p className="pdp-tagline">{product.tagline}</p>
          <p>{product.description}</p>
          <div className="note-chips">
            {product.notes.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
          <div className="pdp-price">
            <strong>{money(product.price)}</strong>
            <span>{product.size} / sample price</span>
          </div>
          <div className="pdp-buy">
            <Quantity value={quantity} onChange={setQuantity} />
            <Button
              onClick={(e) =>
                addToBag(
                  product,
                  quantity,
                  e.currentTarget.closest("[data-fly-scope]"),
                )
              }
            >
              <ShoppingBag size={18} /> Add to bag
            </Button>
          </div>
          <div className="pdp-info">
            <p>
              <Droplets size={18} /> Oil format, a personal ritual
            </p>
            <p>
              <CircleHelp size={18} /> Concept product · demo shopping
            </p>
          </div>
          <details open>
            <summary>
              The feeling <Plus size={18} />
            </summary>
            <p>
              {product.mood}. {product.detail}
            </p>
          </details>
          <details>
            <summary>
              How to wear <Plus size={18} />
            </summary>
            <p>
              Dab a small amount onto a pulse point. Start lightly and follow
              the final product label. Avoid eyes and irritated skin.
            </p>
          </details>
          <details>
            <summary>
              Product & delivery information <Plus size={18} />
            </summary>
            <p>
              This is an illustrative product. Ingredients, size, packaging,
              prices, availability, shipping and returns must be confirmed
              before launch. Checkout does not place a real order.
            </p>
          </details>
        </div>
      </div>
      {MOOD_BY_ID[product.id] && (
        <section className="pdp-mood" aria-label={`${product.name} mood`}>
          <img
            src={ingredientSrc(MOOD_BY_ID[product.id].image)}
            alt={MOOD_BY_ID[product.id].alt}
            width={1536}
            height={1024}
            loading="lazy"
          />
          <div>
            <p className="eyebrow">WEAR YOUR MOOD</p>
            <h2 className="display">{MOOD_BY_ID[product.id].title.toUpperCase()}</h2>
          </div>
        </section>
      )}
      <section className="related-products">
        <p className="eyebrow">ANOTHER FEELING?</p>
        <h2 className="display">KEEP EXPLORING.</h2>
        <div className="product-grid">
          {products
            .filter((p) => p.id !== id)
            .slice(0, 3)
            .map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
        </div>
      </section>
    </main>
  );
}

function About() {
  return (
    <main className="about-page inner-page">
      <p className="eyebrow">MEET RAAG</p>
      <h1 className="display page-heading">
        OLD ROOTS.
        <br />
        NEW RHYTHM.
      </h1>
      <div className="about-intro" data-reveal>
        <p>
          India has a way of staying with you.
          <br />
          In a memory. In a moment. In a scent.
        </p>
        <p>
          RAAG is a modern Indian attar concept, inspired by the personal
          connection between fragrance and feeling. Familiar notes, a
          contemporary expression, and a ritual you make your own.
        </p>
      </div>
      <img
        className="about-photo"
        data-reveal
        width={1400}
        height={933}
        src={image("story.webp")}
        alt="Clay, roses and vetiver roots photographed in warm sunlight"
      />
      <div className="about-principles" data-reveal>
        <div>
          <span className="display">FEEL.</span>
          <p>Fragrance as a feeling, not just a list of notes.</p>
        </div>
        <div>
          <span className="display">WEAR.</span>
          <p>A small, deliberate moment in your everyday.</p>
        </div>
        <div>
          <span className="display">REPEAT.</span>
          <p>Find your own rhythm. Make the ritual yours.</p>
        </div>
      </div>
      <Button to="/shop">Find your RAAG</Button>
    </main>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <main className="inner-page contact-page">
      <p className="eyebrow">LET’S TALK</p>
      <h1 className="display page-heading">
        GOOD SCENTS.
        <br />
        GOOD COMPANY.
      </h1>
      <div className="contact-grid" data-reveal>
        <div>
          <p>
            Questions about a note?
            <br />
            Curious about the ritual?
            <br />
            We’re glad you’re here.
          </p>
          <p className="sample-note">
            This contact form demonstrates the interaction. Messages are not
            sent. Add your business email or form service before launch.
          </p>
          <Link className="text-link" to="/faq">
            Find a quick answer
          </Link>
        </div>
        {sent ? (
          <div className="form-success" role="status">
            <Check size={36} />
            <h2>Message preview complete.</h2>
            <p>No message was sent in this demo.</p>
            <Button onClick={() => setSent(false)} className="btn-outline">
              Write another
            </Button>
          </div>
        ) : (
          <form
            className="contact-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <label>
              Your name
              <input name="name" required autoComplete="name" maxLength={100} />
            </label>
            <label>
              Email address
              <input name="email" required type="email" autoComplete="email" />
            </label>
            <label>
              What’s on your mind?
              <textarea name="message" required rows={5} maxLength={3000} />
            </label>
            <Button type="submit">Preview message</Button>
          </form>
        )}
      </div>
    </main>
  );
}

function Policy() {
  const key = useLocation().pathname.split("/").at(-1);
  const policies = {
    shipping: [
      "Shipping & returns",
      "Shipping rates, delivery areas, dispatch times and returns eligibility are not finalised for this concept store. No real orders are accepted.",
      "Before launch, publish the actual dispatch timeline, shipping charges, return conditions, cancellation process and customer-support contact.",
    ],
    privacy: [
      "Privacy",
      "This demonstration stores your shopping bag and a demo newsletter entry in your browser’s local storage. It does not send these entries to a server. The contact form does not transmit your message.",
      "You can clear saved data in your browser’s site settings. No analytics, advertising trackers, payment services or account system are integrated. Replace this notice with an accurate policy when services are connected.",
    ],
    terms: [
      "Terms",
      "RAAG is a concept storefront. Product images, fragrance descriptions, sizes and prices are illustrative. No real payment is collected, and checkout does not create a commercial order.",
      "Brand ownership, business details, final product information and commercial terms must be established before public trading.",
    ],
  };
  if (!policies[key]) return <NotFound />;
  const [title, ...paragraphs] = policies[key];
  return (
    <main className="inner-page policy-page">
      <p className="eyebrow">THE SMALL PRINT</p>
      <h1 className="display page-heading">{title.toUpperCase()}</h1>
      {paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <Button to="/shop" className="btn-outline">
        Back to fragrances
      </Button>
    </main>
  );
}

function Checkout() {
  const { cart, setBagOpen } = useStore();
  const [complete, setComplete] = useState(false);
  if (!cart.length)
    return (
      <main className="inner-page empty-page">
        <h1 className="display">
          YOUR NEXT NOTE
          <br />
          IS WAITING.
        </h1>
        <p>Your bag is empty.</p>
        <Button to="/shop">Explore fragrances</Button>
      </main>
    );
  return (
    <main className="inner-page checkout-page">
      <p className="eyebrow">DEMO CHECKOUT</p>
      <h1 className="display page-heading">ALMOST YOURS.</h1>
      <p className="checkout-notice">
        Preview your bag. No payment is collected and no order will be placed.
      </p>
      <div className="checkout-grid">
        <section>
          <h2>Your details</h2>
          {complete ? (
            <div className="form-success" role="status">
              <Check size={40} />
              <h2>That’s the demo.</h2>
              <p>
                Your bag is saved. No payment was collected, no details were
                submitted and no order was placed.
              </p>
              <Button to="/shop">Keep exploring</Button>
            </div>
          ) : (
            <form
              className="contact-form"
              onSubmit={(e) => {
                e.preventDefault();
                setComplete(true);
              }}
            >
              <label>
                Name
                <input autoComplete="name" required name="name" />
              </label>
              <label>
                Email
                <input
                  autoComplete="email"
                  required
                  type="email"
                  name="email"
                />
              </label>
              <label>
                City
                <input autoComplete="address-level2" required name="city" />
              </label>
              <p className="sample-note">
                Details stay in this form only. Payment integration is not
                connected.
              </p>
              <Button type="submit">Finish demo preview</Button>
            </form>
          )}
        </section>
        <aside className="checkout-summary">
          <h2>Your bag</h2>
          {cart.map((item) => {
            const p = getProduct(item.id);
            return (
              <div className="checkout-line" key={item.id}>
                <ProductVisual product={p} />
                <div>
                  <strong>{p.name}</strong>
                  <p>
                    {p.size} · Qty {item.quantity}
                  </p>
                </div>
                <span>{money(p.price * item.quantity)}</span>
              </div>
            );
          })}
          <div className="total-row">
            <strong>Subtotal</strong>
            <strong>{money(cartTotal(cart))}</strong>
          </div>
          <p>Shipping and final taxes are not calculated in this demo.</p>
          <button className="text-link" onClick={() => setBagOpen(true)}>
            Edit bag
          </button>
        </aside>
      </div>
    </main>
  );
}

function Bag() {
  const { cart, update, bagOpen, setBagOpen } = useStore();
  const close = useCallback(() => setBagOpen(false), [setBagOpen]);
  if (!bagOpen) return null;
  return (
    <Dialog
      title={`Your bag (${cart.reduce((n, i) => n + i.quantity, 0)})`}
      close={close}
    >
      {!cart.length ? (
        <div className="empty-bag">
          <ShoppingBag size={44} />
          <h3>
            A little feeling,
            <br />
            waiting to happen.
          </h3>
          <p>Your bag is empty.</p>
          <Button to="/shop" onClick={close}>
            Find your note
          </Button>
        </div>
      ) : (
        <>
          <div className="bag-items">
            {cart.map((item) => {
              const p = getProduct(item.id);
              return (
                <article className="bag-item" key={item.id}>
                  <Link
                    to={`/product/${p.id}`}
                    onClick={close}
                    className="bag-photo"
                    style={{ background: p.bg }}
                  >
                    <ProductVisual product={p} />
                  </Link>
                  <div className="bag-item-info">
                    <Link to={`/product/${p.id}`} onClick={close}>
                      <h3>{p.name}</h3>
                    </Link>
                    <p>{p.size} / Perfume oil</p>
                    <Quantity
                      value={item.quantity}
                      onChange={(q) => update(item.id, q)}
                      name={`${p.name} quantity`}
                    />
                  </div>
                  <div className="bag-item-price">
                    <strong>{money(p.price * item.quantity)}</strong>
                    <button
                      aria-label={`Remove ${p.name}`}
                      className="icon-button"
                      onClick={() => update(item.id, 0)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="bag-summary">
            <div className="total-row">
              <span>Subtotal</span>
              <strong>{money(cartTotal(cart))}</strong>
            </div>
            <p>Sample prices. No real payments or orders.</p>
            <Button to="/checkout" onClick={close}>
              Continue to demo checkout
            </Button>
            <button className="text-link" onClick={close}>
              Keep exploring
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

function NotFound() {
  return (
    <main className="inner-page empty-page">
      <p className="eyebrow">THAT NOTE IS MISSING</p>
      <h1 className="display">
        LET’S FIND
        <br />
        YOUR RHYTHM.
      </h1>
      <Button to="/">Back to RAAG</Button>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const navType = useNavigationType();
  const { toast, announce } = useStore();
  const pageRef = useRef(null);
  const latestY = useRef(0);
  const saved = useRef(new Map());

  // Gentle section reveals for whatever [data-reveal] the current route renders.
  useReveal(pageRef, [location.pathname]);

  // Remember the scroll position of each history entry (read only, no loop).
  useEffect(() => {
    const onScroll = () => {
      latestY.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const key = location.key;
    const wantsSection = Boolean(location.state?.section);
    const go = (y) => window.scrollTo({ top: y, left: 0, behavior: "instant" });
    if (navType === "POP" && saved.current.has(key)) go(saved.current.get(key));
    else if (!wantsSection) go(0);
    const titles = {
      "/": "India, bottled.",
      "/shop": "Find your RAAG",
      "/about": "Our story",
      "/contact": "Let’s talk",
      "/checkout": "Demo checkout",
    };
    document.title = `RAAG — ${titles[location.pathname] || "Your fragrance ritual"}`;
    return () => {
      saved.current.set(key, latestY.current);
    };
  }, [location.pathname, location.key]);

  // Geometry for a NEW route is measured once its content exists. Same-route
  // section navigation must not refresh: that would cancel the smooth scroll.
  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [location.pathname]);

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById("main-content");
          main?.focus();
          main?.scrollIntoView();
        }}
      >
        Skip to content
      </a>
      <Header />
      <div
        id="main-content"
        tabIndex={-1}
        ref={pageRef}
        key={location.pathname}
        className="route-shell"
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/faq"
            element={
              <main className="inner-page faq-page">
                <p className="eyebrow">GOOD TO KNOW</p>
                <h1 className="display page-heading">
                  A FEW GOOD
                  <br />
                  ANSWERS.
                </h1>
                <FAQList />
              </main>
            }
          />
          <Route path="/policies/:id" element={<Policy />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
      <Bag />
      <FlyToBagLayer />
      {/* One persistent live region for cart / finder confirmations. */}
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
      {toast && (
        <div className="toast" aria-hidden="true">
          {toast}
        </div>
      )}
    </>
  );
}
