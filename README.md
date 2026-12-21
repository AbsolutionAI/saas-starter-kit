# SaaS Starter Kit — React + Node.js + Stripe

Launch a SaaS in days. Full-stack starter with **auth**, **Stripe subscriptions**, **API keys**, and a polished **admin dashboard**.

## Stack
- **Web:** React + Vite + TypeScript + Tailwind (dark mode, charts, tables)
- **API:** Express + Prisma + JWT + Zod
- **Billing:** Stripe Checkout, Customer Portal, webhooks
- **API keys:** generate / list / revoke
- **Plans:** free · pro · enterprise
- **Docker:** API + Web (Prisma + SQLite on a named volume)
- **CI:** GitHub Actions

## Quick start

```bash
cp .env.example .env
npm install
npm run db:push -w apps/api
npm run db:seed -w apps/api
npm run dev:api   # terminal 1 — http://localhost:4000
npm run dev:web   # terminal 2 — http://localhost:5173
```

Demo login after seed: `admin@example.com` / `password123`

`.env` (repo root, or `apps/api/.env`) is loaded automatically by the API and the
`db:*` scripts (Node 20.12+); real environment variables take precedence. Set
`JWT_SECRET` to 32+ random characters before deploying. With `NODE_ENV=production`
the API refuses to start on a missing or placeholder secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Stripe setup
1. Create products/prices in Stripe test mode (see above)
2. Put price IDs in `.env` (`STRIPE_PRICE_PRO`, `STRIPE_PRICE_ENTERPRISE`)
3. Forward webhooks: `stripe listen --forward-to localhost:4000/api/billing/webhook`

## Docker
```bash
cp .env.example .env   # then set JWT_SECRET to 32+ random characters
docker compose up --build
```
Compose runs the API (`NODE_ENV=production`, so it refuses a missing or placeholder
`JWT_SECRET`) and the web dashboard. The database is SQLite, the same Prisma
provider as local dev, stored on the `sqlite_data` volume. Seed the demo admin with
`docker compose exec api node prisma/seed.js`.

## Stripe
Billing uses **Stripe test mode only**. Put `sk_test_...` keys in `.env`; the API
refuses to start with a live-mode key (`sk_live_...` / `rk_live_...`).

## Project layout
```
apps/api   — Express API, Prisma, Stripe, API keys
apps/web   — React admin dashboard
```

## License
MIT — see LICENSE

## Aspen Grove
Standalone product package (**MIT**). Meta mesh: [aspen-grove](https://github.com/AbsolutionAI/aspen-grove).  
Third-party: `THIRD_PARTY.md`. Run `make smoke`.
