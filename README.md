# KYVRO — Streetwear Store (Next.js + PostgreSQL + Drizzle)

Full-stack Algerian streetwear store with product catalog, color image variants, cart, checkout with all 69 wilayas / 1541 communes, Yalidine delivery pricing (Home / Stop Desk), WhatsApp order delivery, and an admin orders dashboard.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env` with PostgreSQL connection:
   ```bash
   DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
   ```
3. Push the database schema (products auto-seed on first request):
   ```bash
   npx drizzle-kit push
   ```
4. Run the app:
   ```bash
   npm run dev
   ```

## Pages
- `/` — Storefront (Hero, Hoodies, Pants, Ensemble)
- `/wilayas` — All 69 wilayas & 1541 communes with search
- `/admin` — Orders dashboard (status, revenue, delivery info)

## Optional: Direct server-side WhatsApp sending
Seller number defaults to `+213 799 74 69 56`. To send order messages directly from the server without the buyer pressing Send, add Meta WhatsApp Cloud API credentials to `.env`:
```
WHATSAPP_ACCESS_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_SELLER_NUMBER=213799746956
```
Without these, confirming an order opens `wa.me` with the full order message pre-filled.

## Main files
- `src/app/page.tsx` — Server component loading seeded products
- `src/components/Store.tsx` — Full storefront, cart, modal, checkout, confirmation
- `src/app/wilayas/page.tsx` — Wilayas & communes browser
- `src/app/admin/page.tsx` — Orders admin
- `src/app/api/products/route.ts` — Products API
- `src/app/api/orders/route.ts` — Create/list orders
- `src/app/api/orders/[id]/route.ts` — Update/delete order
- `src/app/api/orders/notify/route.ts` — WhatsApp delivery
- `src/app/api/config/route.ts` — WhatsApp config flag
- `src/db/schema.ts` — Drizzle tables + seed catalog
- `src/db/seed.ts` — Idempotent seeding & color defaults
- `src/lib/wilayas.ts` — 69 wilayas / 1541 communes
- `src/lib/delivery.ts` — Yalidine tariff zones (Home / Stop Desk)
- `src/app/globals.css` — KYVRO design system
