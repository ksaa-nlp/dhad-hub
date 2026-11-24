# Home hero slides

The home hero is a carousel. Slide order and promo copy live in
`src/lib/hero-slides.ts`. The first entry is the platform hero (`kind: "hub"`);
everything after that is a marketing slide (`kind: "promo"`).

## Add a slide

1. Open `src/lib/hero-slides.ts`.
2. Append a `kind: "promo"` object to the `heroSlides` array. The array order
   is the carousel order. Keep the hub slide first.
3. Fill in Arabic and English fields. Use only claims the tool's own site
   makes. If the site has no English text, write a faithful translation and
   record that in `sourceNote`.
4. If you include a logo or a product screenshot, add the file under
   `/public/promos` and credit the official source in
   `/public/promos/CREDITS.md`. Prefer the tool's official mark or a real
   screenshot of the product. Do not invent a logo, and do not hotlink it.
   Optional `previewWebp` / `previewPng` (and `previewAvif` if it is
   lossless or q≥90 and smaller than the WebP) fields show a product
   screenshot or promo card as-is (no extra frame if the asset is already
   composed), with the official mark kept as a small badge beside the
   credit. Capture or export assets large enough for retina (at least 2×
   the CSS display size) and avoid stretching them past native size.
5. Set `href` to the official URL. No other code change is required; the home
   page renders every promo slide from this list.

`HERO_AUTOPLAY_MS` in the same file controls autoplay. Autoplay pauses on hover
and focus, and is disabled when the visitor prefers reduced motion.
