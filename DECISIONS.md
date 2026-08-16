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
