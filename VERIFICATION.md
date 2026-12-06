# Verification performed (upgrade pass)

## Automated

- `npm test`: 23 tests pass. Cart validation (existing five), accepted-quantity adds incl. cap/no-op/rapid clicks, finder scoring incl. ties and catalogue prices, journey phase / variant / target mapping, deterministic scrubbing and the settle point on the third (Khus) card.
- `npm run build`: succeeds.

## Browser (real Chrome 158, headless, scripted with Playwright)

49 scripted checks passed, including:

- Journey starts; exactly one shared bottle shell; 01 → 02 → 03 → 02 → 01 updates the bottle image, number, headline, copy, tab and product link together; rapid jumps resolve to the correct note.
- Collection settle: the shared bottle matches the Khus card image within 0 px horizontally and height (6 px of scroll difference accounts for the vertical delta), then hands off to the card image; exactly one bottle at rest; reversing restores the shared bottle. The third card is the Khus card.
- Layering: bottle layer (z 20) is below header (60) and the bag dialog; `pointer-events: none`; the dialog is the topmost element over the bottle and the idle bob freezes while it is open.
- No shell / layer / pin spacer after navigating to Shop, product, Contact and About; still exactly one shell after repeated Home ↔ Shop navigation; header navigation, browser back and resize desktop → mobile → desktop recover correctly.
- Cart: flight clone appears and the drawer does not open; cart changes once; clone removed after landing; target icon visible; aria-live confirmation; 14 rapid clicks cap at 10 with no orphan clones; capped add shows a limit message and no flight; bag openable mid-flight; subtotal ₹16,590 for 10 × Mitti + 1 × Gulab; Escape closes and returns focus; add while the bag is open is direct; persistence after reload; removal and empty bag; keyboard Add; PDP flight shows ×3 and adds exactly 3; Discovery Set flight clones all three bottles.
- Finder: Back keeps the answer, a tie resolves to Gulab by the documented rule, price ₹1,690 comes from the catalogue, result announced via a live region, Add to bag adds once, Restart resets.
- Reduced motion: static mode, no shared shell, all four in-flow bottle images visible, switching notes via the nav updates image, copy and link, no flight, route animation off.
- A blocked Gulab image disables the journey and leaves all content and in-flow images visible.
- No console errors or warnings other than React Router's own v7 future-flag notices.

Screenshots were reviewed at 1440×900, 1920×1080, 1024×768, 768×1024, 390×844 and 320×740 (no horizontal overflow at any size).

## Limits

- Not a real mobile-device, Safari/Firefox or screen-reader certification; only Chrome (headless, desktop emulation for narrow widths) was driven.
- The idle bob, parallax and reveals were verified by state (values, freezing, no clones), not judged by eye in motion.
- The scripted browser suite lives outside the project (it needs Playwright); the unit tests above are the ones that ship in `tests/`.
- No live ecommerce/payment/email backend is connected. Commercial catalogue, imagery and policy details remain illustrative.

## Collection card scenes (Mitti / Gulab / Khus)

- Scene cards use `public/images/raag-upgrade/collection-scenes/*-scene.webp` as an absolute background with the original transparent bottle on top (same height on all three, native 681:1100 ratio, no stretching, no transparent padding in the cutouts). Per-scene bottle base: Mitti 79%, Gulab 83%, Khus 81% (tuned visually against each platform).
- Checked at 1440, 1024, 768, 390 and 320 px: bottle sits on the platform with a contact shadow, no cropped cap/label, no double platform, no text overlap.
- Hover (fine pointer, motion allowed): bottle rises 4px and rotates 1.5deg; background/platform unchanged; none of it applies under reduced motion. Keyboard Tab reaches View fragrance and Add to bag; focus ring visible. Add to bag from a scene card works.
- Khus card bottle box is the journey anchor: shared bottle vs card image after handoff differ by 0.1px horizontally and 0px in height; the card's contact shadow is hidden while the shared bottle travels. Full browser suite still 49/49, unit tests 23/23.
