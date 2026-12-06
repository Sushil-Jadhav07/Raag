# RAAG — consolidated implementation brief for Claude Code

PROJECT_PATH = the current Claude Code project directory, unless the user supplies another path
ASSET_KIT_PATH = the extracted kit folder supplied by the user (the folder containing this prompt)

Implement this entire brief in the existing project. Inspect first, then implement and verify. Do not stop after a plan or return snippets for me to assemble. Preserve unrelated user changes. Do not deploy or push unless separately asked.

## 1. Base, skills and inspection

Use the attached ORIGINAL `RAAG-React-Store-Complete.zip` / its extracted React project as the design baseline. This is the 2D image version, not the experimental 3D editions. Preserve React + JavaScript + Tailwind + Vite. Do not introduce TypeScript, Three.js, WebGL, generated replacement bottles or a new backend. Keep `npm install` then `npm run dev` working without API keys.

Read repository AGENTS.md / CLAUDE.md and applicable local skills. Use an installed frontend-design skill for art direction and an installed browser/webapp-testing skill for verification when present. Discover rather than pretending those names are installed. For the motion work, read applicable official GSAP skills: gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-react and gsap-performance. Official source: https://github.com/greensock/gsap-skills . If absent, the user authorizes installing the official skill package into the current project using its documented `npx skills add https://github.com/greensock/gsap-skills` flow; select Claude Code/project-local scope, not unrelated global settings. If unavailable, state that and use current official GSAP documentation. Never block the implementation just because a skill is missing. Report which skills were actually read.

Inspect package.json, src/App.jsx, src/styles.css, src/hooks/useBottleJourney.js, ProductVisual.jsx, StoreContext.jsx, UI.jsx and cart helpers before changing architecture. Check the actual router. The original has HashRouter: preserve functional routing; a screenshot containing `/login` is not a request to add authentication or a login page.

Use GSAP + ScrollTrigger and @gsap/react for one coordinated animation system if not already present. Avoid combining GSAP, Framer Motion, Lenis and an additional homegrown scroll loop. Native scrolling is preferred. Read the sources in RESEARCH.md for inspiration, not as code to copy.

## 2. Confirmed original problems to fix

These findings come from inspecting the uploaded original ZIP, not assumptions about a live server:

- `.traveller` has z-index 5, while `.ritual h2` and `.ritual-content` have z-index 6. The heading/photo can cover the bottle. Notes also uses isolation; audit ancestor stacking contexts instead of only increasing one number.
- `.journey` clips overflow. Check whether the overlay or its shadows are clipped across boundaries.
- `useBottleJourney` continuously interpolates four document-space anchors. There is no explicit hold/settle beat. Adding arbitrary page height, viewport multipliers or z-index alone will not fix the choreography.
- The current implementation hardcodes `products[0]` in the traveller, note copy and first collection anchor. It cannot accurately change to Gulab/Khus without synchronising the whole scene and final destination.
- StoreContext.add updates the cart and immediately opens the bag. Opening it mid-flight would obstruct a fly-to-bag animation.

Fix these root causes. Do not ship another version where a bottle disappears behind a headline, photo or section background.

## 3. Preserve the art direction

Keep RAAG, existing cobalt-capped glass bottle cutouts, saffron orange, cobalt blue, warm ivory, Anton headings and DM Sans body type. Retain bold editorial scale and clean spacing. Use the supplied image references for composition, not as full-page background screenshots. Build real text, links and buttons.

Keep readable text: around 16 px body / 14 px important controls on mobile. Avoid noisy neon, glow, fog, custom cursor, excessive blur, infinite marquees, large empty gaps or moving every element at once. Retain a clear direct shopping path from the header.

## 4. One coherent bottle journey: Mitti → Gulab → Khus

Build named phases driven by a single scroll timeline / explicit scene configuration:

1. HERO — `01 / MITTI`, amber bottle, saffron hero, existing India, bottled heading.
2. MITTI NOTES — cobalt scene; warm clay, root and oil cutouts. Preserve “What first rain feels like.”
3. GULAB NOTES — change to the exact supplied Gulab bottle with its own 02 label. Pink petals, “A rose, with a little attitude.” Update mood text, active navigation, note information and product CTA to Gulab.
4. KHUS NOTES — change to supplied Khus bottle with 03 label. Root/green imagery, “Find your ground.” Update all associated content and CTA to Khus.
5. RITUAL — retain the Khus bottle while moving it into the dedicated left slot. Right side remains the wrist/dabber photo and three application steps. Universal ritual copy must not incorrectly name Mitti.
6. COLLECTION — settle the travelling Khus bottle into the THIRD / Khus product position. Mitti and Gulab are already in their own positions. Do not accidentally settle the 03 bottle in the old hardcoded first/Mitti slot.

Recommended structure: keep the hero, ritual and collection normal sections. Only the notes story may use a sticky/pinned stage with three well-paced beats. Use roughly 70–100 vh scroll distance per note, then tune by actual feel; do not pin the entire site or create minutes of required scrolling. Each phase must have a distinct readable hold, followed by a shorter transfer/crossfade. Forward and reverse scrubbing must be deterministic. Rapid scroll/jumps must resolve to the correct state.

Use one shared bottle POSITION shell containing a variant crossfade group. Preload/decode all three cutouts before transitions. Keep product images at the same apparent height and base alignment; normalise padding without recolouring the cap or stretching the silhouette. Use real image swaps with a small overlapping opacity transition, not a CSS hue filter, morphing labels, or an invented 3D rotation. A 2D tilt is fine; do not pretend this provides new camera angles.

Separate transform responsibilities: outer shell = scroll x/y/scale/tilt; inner float wrapper = idle bob; child variant layers = opacity. Two animations must never overwrite the same transform. Add a gentle 4–6 px bob, at most ~0.6 degree tilt, 4–6 second sine cycle during stable visible holds; reduce to ~3 px in the collection if used. Freeze/dampen it during transfers and disable when offscreen, modal open, tab hidden or reduced motion is requested. Animate the shadow very slightly too.

### Layering, layout and settle rules

Define explicit background/decor/content/product/header/modal layers. A body portal for the active fixed-position product shell is a good option to escape clip/isolation issues, but use a coherent coordinate system and lifecycle. Never mix document coordinates with viewport coordinates. Measure `getBoundingClientRect()` anchors and fit the complete product within safe bounds. Account for header height and tablet widths.

Product must render above the scene art/headline at intended overlaps, while its path stays clear of text, tabs, links and ritual photo. Pointer events on decorative overlays must be none. Header and cart/modal remain above the product. It is not enough to hide copy behind a giant bottle.

Recalculate measured geometry after fonts are ready, images decode, resize/orientation changes, relevant layout changes and restored route/scroll states. Prefer function-based ScrollTrigger values and invalidateOnRefresh. Scope and clean up GSAP contexts/triggers/tweens/observers on unmount and React StrictMode; no duplicate pin spacers or lingering overlays after route changes.

At collection end, match the measured Khus image rectangle precisely and perform a seamless handoff to the actual Khus card visual (or keep the shared visual correctly attached to its moving slot). Exactly ONE visible Khus bottle at rest, no blinking empty card, no stacked duplicate, no floating overlay remaining fixed while the collection scrolls away. Reversing scroll must reverse the handoff reliably.

Start from visible in-flow fallback images. Hide static duplicates only after the shared scene is successfully initialised. If animation setup fails, all product information must remain visible.

## 5. Restore missing image elements

Read `asset-manifest.json` and copy production assets into an organised folder under public/images/raag-upgrade. Use BASE_URL-safe paths. The reference screenshots are reference material only.

- wet-clay.png, vetiver-roots.png and amber-oil.png: separated ingredients in the Mitti Notes composition, with HTML labels and SVG/CSS connector lines. Do not bake labels into images.
- rose-petals.png: Gulab transition/notes art; keep it away from the product label.
- terracotta-plinth.png: optional product pedestal, with a CSS shadow adjusted to the bottle.
- editorial/*-moment.webp: new mood section and optional corresponding product-page editorial band.
- products/*.webp: reuse the existing accurate bottle cutouts; do not substitute generated approximations.
- editorial/ritual.webp: existing wrist photo, not a photo of a spray bottle.

Treat the images as concept art, not proof of actual ingredients, origin or production. Keep existing sample-product disclaimers accurate. Decorative images get empty alt; meaningful editorial/product images get useful alt text. Set dimensions/aspect ratios to prevent layout shift.

## 6. Two useful new sections, plus existing section upgrades

Do not pad the page with generic cards. Add exactly these two distinct sections and improve existing discovery/story sections:

A. WEAR YOUR MOOD — after Collection. Three bold editorial panels: Mitti / After the rain; Gulab / A softer kind of bold; Khus / Find your ground. Use the three supplied moment photographs, large clear typography, subtle 6–12 px reveal and at most 20 px image parallax. Each panel links to its actual product page. Desktop may stagger panel heights slightly; mobile stacks cleanly. Keyboard focus gets the same affordance as hover.

B. FIND YOUR NOTE — before Discovery Set. A short 2–3 question fragrance-finder, no login or email gate. Questions about earthy/floral/green preference, mood and preferred moment. Store answers in component state; deterministic weighted recommendation from the three actual products, tie-break documented in code. Provide Back, Restart, View fragrance and Add to bag. Explain it is a style suggestion, not a medical/personalised scientific claim. Keep the result and price from the catalogue, not hardcoded duplicates. Animate step changes gently without moving focus unexpectedly; announce result accessibly.

Discovery Set: improve existing three-bottle composition with staggered entry, balanced typography and a clear CTA. Preserve the actual existing set contents and sample pricing. Do not invent customised sample sizes or new checkout features.

Brand Story: use one strong photo, short text and a restrained mask/reveal. Do not fabricate an artisan, workshop location, heritage history, all-natural claims or longevity data. Keep the existing quote section labelled as brand stories until genuine customer reviews exist.

Keep FAQ, newsletter and complete footer; improve accordion spacing and gentle height transitions, and retain honest demo form feedback. Combine redundant copy rather than repeating three identical photo sections.

## 7. Fly-to-bag interaction, correct cart behaviour

Keep the existing cart validation, 1–10 quantity limits, INR subtotal and localStorage persistence. Add animation as a visual enhancement; the animation must never be responsible for applying the cart mutation.

On accepted Add to bag:
- Update cart exactly once immediately. Determine accepted quantity before firing animation: capped/no-op additions must not display false success or launch a flight.
- Get the currently clicked product image's screen rectangle and the visible bag icon target rectangle. On PDP include the active quantity. Handle discovery-set visuals gracefully, not a missing single-image selector.
- Create a pointer-events-none clone in a top-level fixed overlay; move it along a tasteful short curved path to the bag icon, shrink and fade, approximately 650–850 ms. No huge rotation or trail of particles. Target stays visible via a compact sticky header/bag control.
- Pulse the bag icon/badge gently on arrival. Provide aria-live confirmation with correct accepted quantity.
- Do not open the cart drawer while the bottle is flying. Keep the bag closed after Add and show feedback; the user can open it. If bag is already open, add directly with an inline pulse rather than flying behind the drawer.
- If source is unavailable or motion reduced, skip flight and update normally. Cart functionality must survive image load failure.
- Rapid clicks must each apply a valid cart update once, with bounded visual concurrency; cancel/clean clones on navigation, resize and unmount. Clicking bag during a flight must work. Never wait for a tween promise to update business state.

Use shared helpers and data attributes, not fragile selectors tied to array order. Handle sticky header offsets and scroll at all page positions. Preserve cart dialog focus trap, Escape close and focus return.

## 8. Other pages and responsive behaviour

Shop: retain functional filters and price sorting; short opacity/y stagger on changed results, stable card sizes and no repeated entrance animations on every render. Subtle image tilt/lift on hover only for fine pointers.

Product pages: clean entrance, locally loaded accurate bottle, note chips and accessible product information disclosures. Optional corresponding mood photo below main details. Add to bag uses the same shared fly helper. Preserve quantity, related links and cart state. Do not invent a 360-degree viewer for a single photo.

About/Contact/FAQ/policy pages: consistent 200–350 ms route entry and modest section reveals. No unnecessary full-screen route wipe. Contact/newsletter/checkout stay explicitly frontend demos; no fake successful email or order claim.

Routing: preserve current architecture. Handle same-route section navigation, direct product URLs, back/forward, refresh and route changes while a scroll story is pinned. Clean up old triggers before measuring the next route. Restore scroll sensibly.

Mobile (<768 px): no desktop fixed traveller/pinned three-screen maze. Use a visible in-flow image per active scent, swipe-free scroll-readable sections or accessible tabs, short crossfade, normal document scrolling. No hover-only controls. At 768–1024 px tune the composition explicitly; do not merely shrink the desktop bottle. At 320 px ensure text, quantity/buttons and cart fit.

Reduced motion: static in-flow images, no idle bob, parallax, flights or scrub movement; all content, product switching, quiz, navigation and shopping remain fully usable. Support zoom and keyboard access, visible focus, semantic headings and buttons, touch scrolling and image fallbacks.

## 9. Implementation structure and verification

Suggested separation: ScentJourney / FloatingBottle / IngredientScene / MoodPanels / FragranceFinder / FlyToBagLayer / shared motion helpers, plus data-driven scent-scene config. Refactor the large App.jsx where useful without rebuilding unrelated features. Do not leave giant scattered timeouts or global killAll calls affecting unrelated animations.

Run npm test and npm run build. Add meaningful targeted tests for phase/variant/target mapping, accepted cart quantity and quiz scoring. Build success alone is not visual verification.

Use browser testing when available. Actually scroll forward/back and verify at 1440×900, 1920×1080, 1024×768, 768×1024, 390×844 and 320×740, plus reduced motion. Inspect the screenshot reproducing the original issue. Test:
- No bottle disappears behind backgrounds/headings/photos; no horizontal overflow.
- Holds remain readable; 01→02→03 and reverse update image, number, copy and product links together.
- Exactly one bottle after settling into Khus, correct third slot after refresh/resize/back navigation.
- No old floating bottle on Shop, product, Contact or checkout routes.
- Cart: repeated clicks, quantities near the cap, existing-open bag, keyboard Add, reduced motion, empty bag, removal and persistence after reload; totals remain right.
- Fly target is actually visible; no orphan clones, blocked buttons or missed cart mutations.
- Quiz Back/Restart/ties/result add works with catalogue prices.
- Slow/missing images leave visible fallback content.
- No console errors, broken routes, duplicated pin spacers or accumulating event listeners after repeated navigation.

Finish with implemented files, concise change summary, actual test results and any real limitations. If browser access is unavailable, state exactly what could not be checked; do not claim visual PASS. Complete implementation rather than merely describing how I could do it.
