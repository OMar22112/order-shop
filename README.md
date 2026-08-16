# نقش سيوة — Naqsh Siwa

A bilingual (Arabic-first RTL / English) e-commerce site for a wood-engraving
craftsman in Siwa Oasis, Egypt. Next.js 15 App Router + TypeScript + Tailwind 4 +
Prisma (SQLite in dev, Postgres-ready) + Framer Motion + Zustand + Zod.

## Quick start

```bash
cp .env.example .env        # fill in at least ADMIN_* and NEXT_PUBLIC_WHATSAPP_NUMBER
npm install                 # also runs `prisma generate`
npm run db:push             # creates prisma/dev.db (SQLite)
npm run db:seed             # 4 categories, 12 products, 2 promo codes (SIWA10, WELCOME50)
npm run dev                 # http://localhost:3000
```

Admin panel: `http://localhost:3000/admin` — sign in with `ADMIN_EMAIL` /
`ADMIN_PASSWORD` from `.env`.

Useful scripts: `npm run build` · `npm start` · `npm run typecheck`.

## Adding real product photos

> Written for a non-developer. You never need to touch code for this.

Right now every product shows a **drawn wood-slice placeholder** because there
are no product photos yet. The moment a photo with the right name exists, the
site shows it automatically.

**The easy way (recommended):**

1. Open `yoursite.com/admin` and sign in.
2. Go to **Products** and click **Edit** next to a product.
3. Scroll to **Photos**. There are 3 slots. Click **Upload** under a slot and
   choose a photo from your phone or computer (JPG, PNG, or WebP, up to 6 MB).
4. That's it. The shop page shows the photo immediately. **Replace** or
   **Remove** work the same way.

**The manual way (copying files):**

Every product has a "slug" — the short English name in its web address, for
example `olive-slice-keychain`. Name your photo files exactly:

```
public/media/products/olive-slice-keychain-1.jpg   ← main photo
public/media/products/olive-slice-keychain-2.jpg   ← second photo (optional)
public/media/products/olive-slice-keychain-3.jpg   ← third photo (optional)
```

Copy them into the `public/media/products/` folder and refresh the page.
Photos must be `.jpg` files for the manual way. Square photos (same width and
height) look best. Slots you leave empty keep showing the drawn placeholder —
nothing ever looks broken.

## Environment variables

Copy `.env.example` → `.env`. Everything is documented inline there. Summary:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | `file:./dev.db` for SQLite, or a `postgresql://…` URL |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site (used for SEO, Paymob callbacks, cookie security) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | International format, digits only: `2010…` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_SESSION_SECRET` | Admin login + session signing |
| `NEXT_PUBLIC_INSTAPAY_ADDRESS` / `NEXT_PUBLIC_VODAFONE_CASH_NUMBER` | Shown at checkout for manual transfers |
| `PAYMOB_*` | Card payments (see below). Empty = mock provider in dev |
| `SMTP_*` / `MAIL_FROM` | Order-confirmation email. Empty = printed to server console |

## Payments

- **Cash on delivery** — works end to end, no configuration.
- **InstaPay / Vodafone Cash** — customer transfers manually, enters the
  reference number and/or uploads a receipt; the order lands as
  `pending_verification` and you confirm it in the admin after checking your
  wallet. Set your numbers via the two `NEXT_PUBLIC_*` variables.
- **Card via Paymob** — behind a `PaymentProvider` interface
  (`lib/payments/`). With no keys set, a **MockProvider** simulates the whole
  flow (`/checkout/mock-payment`), so dev and demos work fully offline.

### Going live with Paymob

1. Create an account at [accept.paymob.com](https://accept.paymob.com) and
   complete merchant verification.
2. Dashboard → **Settings → Account Info**: copy the **Secret key** →
   `PAYMOB_SECRET_KEY` and **Public key** → `PAYMOB_PUBLIC_KEY`.
3. Create a **card integration**; its ID → `PAYMOB_INTEGRATION_ID`.
4. Settings → Account Info → **HMAC secret** → `PAYMOB_HMAC_SECRET`
   (verifies webhooks).
5. Set the transaction-processed webhook URL to
   `https://your-site.com/api/payments/paymob/webhook`.
6. Make sure `NEXT_PUBLIC_SITE_URL` is your real https URL.

The mock provider deactivates automatically once the three main keys exist.

## SQLite → Postgres

The schema is Postgres-compatible (list-ish fields are stored as JSON strings,
no SQLite-only types). To switch:

1. In `prisma/schema.prisma` change `provider = "sqlite"` to
   `provider = "postgresql"` (Prisma requires this one-line edit — the
   provider cannot come from an env var).
2. Set `DATABASE_URL="postgresql://USER:PASS@HOST:5432/DB"` in `.env`.
3. `npm run db:push && npm run db:seed`.

## Deploying to Vercel

1. Push this repo to GitHub and import it in Vercel.
2. Add all env vars from `.env.example` in Vercel → Project → Settings →
   Environment Variables. Use a hosted Postgres (Vercel Postgres, Neon,
   Supabase…) for `DATABASE_URL` — SQLite files don't persist on Vercel.
3. Do the Postgres switch above before the first deploy.
4. **Uploads caveat:** Vercel's filesystem is read-only at runtime, so the
   admin photo uploader and receipt uploads need a cloud storage backend
   there. Storage is behind the `FileStorage` interface in `lib/storage.ts` —
   implement `save`/`remove` against S3/R2/Supabase Storage and swap the
   export. On a normal VPS (or any server where `public/` is writable),
   uploads work as-is.
5. Set `NEXT_PUBLIC_SITE_URL` to the production URL (admin cookie becomes
   `Secure` automatically on https).

## Project map

```
app/                    pages + API route handlers (app/api/**)
components/             storefront UI (components/admin/* = admin UI)
lib/                    db, i18n dictionaries, pricing (server price authority),
                        payments (Paymob + mock), storage, auth, validation
prisma/                 schema + seed
public/media/           real photos & video (workshop assets)
public/media/products/  real product photos ({slug}-N.jpg) — empty until you add them
public/uploads/         customer receipts & custom-request reference images
```

Notable behaviors:

- **Prices are always server-side.** The client cart is advisory; every quote
  and order is re-priced from the database (`lib/pricing.ts`), and stock is
  decremented atomically at checkout.
- **Locale** is a cookie (`naqsh_locale`, default `ar`); the header switcher
  flips it and the whole tree re-renders with `dir="rtl"`/`ltr`.
- **Rate limits** protect checkout, custom requests, uploads, and admin login
  (in-memory — swap for Redis if you ever run more than one instance).
- Custom-request and checkout inputs are Zod-validated and sanitized.
