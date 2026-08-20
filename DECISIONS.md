# DECISIONS

One-line log of choices made autonomously during the build.

- **Brand name "نقش سيوة / Naqsh Siwa"** — the assets are unmistakably Siwa
  (Shali fortress poster, Siwan market table); "naqsh" = engraving/inscription,
  reads naturally in both scripts.
- **Palette tuned from the actual photos** — anchored on the briefed hexes but
  shifted toward what the images contain: sand `#f1e7d4`, paper `#f7f0e3`,
  burnt `#362114` (charred live edges), oak `#c08a4e` unchanged, clay
  `#a8452c` (the red mug / Shali arch), palm `#4a5d3a`, brass `#c9a227`
  (gold embroidery + yellow rope).
- **Locale via cookie, not routed `/en` paths** — one URL space keeps carts,
  checkout, and admin simple for a small shop; `<html lang dir>` set
  server-side from the cookie, so SSR is fully RTL/LTR correct.
- **Images column stored as a JSON string** — works identically on SQLite and
  Postgres (SQLite has no native arrays); Prisma's provider still needs a
  one-line literal change to switch to Postgres, documented in README (an env
  var cannot set the provider — Prisma limitation, not a choice).
- **Placeholder resolution happens server-side** (`lib/productImages.ts`
  checks the filesystem) — the client never gets a broken image URL, and real
  files appear on the next request with zero code changes.
- **Shipping = flat per-governorate table + free over 1500 EGP**
  (`lib/governorates.ts`) — simple, editable in one file; Matrouh (home
  governorate) cheapest at 50 EGP.
- **Admin UI is English-only and unbranded** — the brief asked for plain and
  functional; the craftsman-facing storefront carries the brand instead.
- **Admin auth = HMAC-signed cookie from env credentials** — no user table
  needed for a single-owner shop; sessions last 12h; the `Secure` flag follows
  the site URL protocol so `npm start` on plain http still works locally.
- **Deleting a product that has orders archives it (stock 0)** instead of
  deleting — keeps order history and its FK intact.
- **Mock card payments get a real page** (`/checkout/mock-payment`) with
  success/failure buttons — the mock API refuses to run once Paymob keys
  exist, so it can't be abused in production.
- **Paymob = Intention API / unified checkout** with webhook HMAC-SHA512
  verification; our `orderNumber` rides in `special_reference` so the webhook
  can find the order.
- **Video poster is the workbench photo** — no usable ffmpeg on this machine
  (system has none; Playwright's build lacks h264), so no frame could be
  extracted from the MP4. Drop a real frame at
  `public/media/workshop-video-poster.jpg` and point `poster=` at it if wanted.
- **Original files kept in `./assets/`** — the brief said "move", but they are
  the user's only local copies, so they were copied into `public/media/` with
  kebab-case names and the originals left untouched.
- **Test orders left in dev.db** — a few COD/card orders created by the
  automated end-to-end tests remain; handy for demoing the admin. Delete
  `prisma/dev.db` and re-run `db:push && db:seed` for a clean slate.
- **Rate limiting is in-memory** — right-sized for a single-instance shop;
  the module documents the Redis swap if it ever scales out.
- **Gallery reuses the 3 photos as 6 entries via distinct crops** — the brief
  wants a rich masonry from very few files; every crop is framed differently
  so nothing reads as a repeat.
- **No committing/pushing from the assistant** — per the user's instruction
  mid-build, the last stages are left uncommitted for the user to commit;
  remote `origin` is configured to github.com/OMar22112/order-shop.

## Redesign round 2 (user feedback)

- **Arabic fonts replaced: Alexandria (display) + IBM Plex Sans Arabic (body)**
  — the old "Arabic falls through the Latin stack" setup was broken: next/font's
  metric-adjusted Times fallback for Fraunces rendered the Arabic glyphs itself,
  so Aref Ruqaa/Tajawal never applied. Fonts are now switched per-language via
  `html[lang="ar"]` CSS variables; verified applied at runtime.
- **Header is `fixed` (not sticky)** so the full-bleed hero starts at y=0
  beneath the floating pill. Page clearance comes from one CSS rule
  (`main > * > :first-child:not([data-bleed])`), and the hero opts out with a
  `data-bleed` attribute.
- **Hero image regenerated at 2400px** from the original (lanczos3 upscale +
  mild sharpen + q92 mozjpeg, bottom 6% watermark cropped); `quality={95}` on
  the next/image. A 896px source can only be improved so far — a higher-res
  original would still help.
- **Mashrabiya section divider reduced to a plain hairline** — the user circled
  the lattice cells ("⊕ row") as noise. The footer band keeps the motif.
- **Custom-order section: poster shown whole as art** (1:1, no overlay, no
  dimming) next to a plain-white modern form (labels above 48px inputs, rounded
  corners, clay focus ring, dashed upload drop-zone, full-width submit).
- **Story section densified** — bigger video card plus a three-point feature
  row (fire engraving / real Siwan wood / no two alike) with new i18n strings
  `story.points`, tighter vertical padding.

## 2026-08-19 redesign (white ground, image hero, pill nav)

- **Hero watermark cropped away** — `assets/image 11.jpeg` carries a small
  "Bazaar El-Amir" plate bottom-right; the copy at
  `public/media/hero-showcase.jpg` trims the bottom 6% with sharp to hide it.
- **Burn-in title animation removed** — the new full-bleed image hero uses a
  simple staggered fade/rise (reduced-motion aware); the sessionStorage
  "naqsh-burned" flag is gone. Scroll parallax and the second hero CTA were
  dropped to match the minimal reference.
- **White ground via token repoint** — body is `#ffffff` and the global paper
  noise texture is removed; `--color-paper` → pure white (cards, light text on
  dark stays correct) and `--color-sand` → `#f6f3ec`, a faint warm tint so
  inputs/fills stay visible on white. No per-component sweep needed. The dark
  Process band and footer stay as intentional brand contrast sections.
- **Header is a floating pill** — sticky white rounded-full bar (in flow, so
  no overlap hacks on inner pages); "اطلب قطعتك" became the solid CTA button
  and was dropped from the plain link list; the mobile menu is a rounded card
  under the pill. `id="cart-target"` kept for the fly-to-cart animation.
- **Story video swapped and squared** — `wood-shop-ad-1x1.mp4` (1:1) in a
  square rounded card, video-first on mobile; the old rotated stitched frame
  and mashrabiya motif went away with the white restructure. The old poster
  was dropped (16:9 workbench shot doesn't fit a square video).
- **Gallery rebuilt on the 7 real showcase photos** + one market-stall
  atmosphere shot for rhythm — the 6-crops-of-3-photos trick is gone.
- **Category cards now use real work photos** (coasters/signs/custom) —
  updated in both `prisma/seed.ts` and the live dev.db; keychains keeps the
  real market-table photo.
- **OG image switched to the hero showcase photo.**

## 2026-08-20 round 3 (HIRAKU-style hero: full image + video card)

- **Hero backdrop is now a cinematic composite** — the user replaced the
  source with a 1024×1024 `assets/image 11.jpg`. `hero-showcase.jpg` is a
  3200×2000 sharp composite: watermark strip cropped (bottom ~6%), the whole
  square photo scaled to canvas height as a sharp lanczos3 center panel with
  feathered edges, sides filled by a blurred (σ45) darkened copy of the same
  photo. Nothing of the product photo is cropped on desktop anymore.
- **Ad video moved into the hero** — `wood-shop-ad-1x1.mp4` plays in a large
  rounded 1:1 card (max-w 660px) centered under the CTAs, autoplay muted loop
  with a mute toggle, reduced-motion aware. Negative bottom margin makes it
  straddle the seam between the photo and the white Story section (reference:
  HIRAKU landing page). Scroll cue removed — the cut card is the cue.
- **CTA pair like the reference** — primary white pill "اطلب قطعتك" → 
  `#custom-order` (arrow flips for RTL), secondary translucent pill
  "شاهد أعمالنا" → new `#gallery` anchor; trust row (handmade / ships across
  Egypt / COD) under them via new `hero.trust` i18n strings.
- **Story lost the video** (it lives in the hero) — replaced with the carved
  coffee-mug showcase photo + new `story.photoCaption` strings; VideoPlayer
  component is now unused but kept.
- **EN headline sizing** — 64px cap and a max-w-6xl text container so the
  English title breaks as two balanced lines like the Arabic.
