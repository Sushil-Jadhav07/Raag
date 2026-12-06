Update only the collection product-card visuals in my existing RAAG React store. Inspect the current components and CSS first; preserve working shopping behavior and existing product data.

Asset directory on my machine:
C:\Users\suraj\Downloads\RAAG-React-Store-Complete\raag-store\RAAG-Claude-Upgrade-Kit\assets\collection-scenes

Use mitti-scene.webp for Mitti, gulab-scene.webp for Gulab, khus-scene.webp for Khus. These are background-only scenes, not complete product photos. Copy them into the appropriate public asset directory and use valid public URLs.

Keep the existing original transparent RAAG bottle images above these backgrounds. Do not regenerate bottles, recolor their labels, or use a background image as the product image. Remove the old flat-color scene, circular outline, and separate terracotta-plinth overlay from THESE cards only, because the new scenes already include platforms. Preserve headings, prices and both shopping links as accessible HTML outside the artwork.

Use a relative card scene with an absolute inset background and a separately positioned bottle. Start with square artwork, background-size: cover and centered positioning. Set the bottle to object-fit: contain; place its visible base on the platform surface around 80% of the scene height. Inspect each source image for transparent padding before setting its dimensions. Match the bottle's visible scale across all three products; do not stretch it. Add a small soft contact shadow under each bottle, and verify it rests on the platform at every breakpoint. The generated platforms are approximate: tune each background position/bottle base separately after visually checking rather than assuming one magic pixel offset works.

Allow a very gentle 4px hover rise and 1-2 degree rotation of the bottle only on pointer-capable devices. Keep the platform and background still. Respect prefers-reduced-motion, and do not compete with the shared travelling-bottle scroll animation or render duplicate bottles during its collection handoff. If this card is the destination of the travelling bottle, reuse the current handoff logic and maintain matching bounds.

Check all three cards at desktop, tablet and mobile sizes. No cropped caps or labels, no double platforms, no stretched images, no accidental text overlap. Keep View fragrance and Add to bag functional, preserve keyboard focus, and run the existing build/checks. Report the changed files and actual verification results.
