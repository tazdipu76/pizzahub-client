# PizzaHub — Client

Pizza ordering & delivery marketplace (Assignment 9). Next.js 16 App Router
frontend with Better Auth (MongoDB adapter + JWT plugin) inside Next.js.
All marketplace business APIs live in the separate Express server
(`pizzahub-server`); this app only contains UI, Better Auth, and the
required Better Auth handler at `/api/auth/[...all]`.

## Run locally

```bash
cp .env.example .env   # fill in values (see below)
npm install
npm run dev            # http://localhost:3000
npm run build          # production build
npm run lint           # Biome
```

Start the Express server first (port 8000) — see the server README.

## Environment variables

`BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGO_URI`, `DB_NAME`
(must match Express exactly; existing data lives in `wedding-planner`),
`GOOGLE_CLIENT_ID/SECRET`, `GITHUB_CLIENT_ID/SECRET`,
`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
Stripe secret, webhook secret and ImgBB key live **only** in Express.

## Roles & dashboards

- **Customer** (`/dashboard/customer`): stats, my orders, cancel pending,
  favorites, reviews. Orders need no Stripe payment.
- **Vendor** (`/dashboard/vendor`): menu CRUD with ImgBB image upload
  (new items are `pending`), incoming orders, subscription. Free plan =
  max 3 active items; Premium via Stripe Checkout (webhook-activated)
  = unlimited + featured placement.
- **Admin** (`/dashboard/admin`): platform stats, user search/filter +
  block/unblock, menu approval, read-only transactions. Admins are never
  created via public signup — promote manually in MongoDB (below).

## Authentication & JWT flow

Better Auth (email/password + Google/GitHub) issues sessions in Next.js.
The JWT client plugin (`authClient.token()`, see `src/lib/getTokenClient.ts`)
fetches a JWT that the app sends as `Authorization: Bearer <JWT>` to
Express, which verifies it via JWKS (`/api/auth/jwks`) using `jose` and
always re-reads role/subscription from MongoDB. `src/proxy.ts` gates
dashboards by session; Express enforces every role/ownership rule again.

## Advanced search & sorting

Browse page (`/menu`) calls `GET /api/menu` with `search`, `category`,
`location`, `sort` (`newest` | `price_asc` | `price_desc`), `featured=true`,
`page`, `limit` — filtering/sorting/pagination all run server-side.

## MongoDB (actual)

Database `wedding-planner`: Better Auth collections `user`, `session`,
`account`, `jwks` (preserved), plus Express-managed `menuItems`, `orders`,
`transactions`, `reviews`. One shared `MongoClient` singleton per process
(`src/lib/mongo.ts`); never closed per request.

## Admin setup

Promote an existing user in Atlas (collection `user`, string `_id`):

```js
db.user.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## Optional features implemented

Reviews & ratings, favorites/wishlist, dark/light mode, order status
timeline on the customer dashboard.

## Deployment

Client (Vercel): set all env vars above; `NEXT_PUBLIC_API_URL` must be the
public Express URL **at build time**. Server: set its own env vars, expose
Stripe webhook at `https://<server>/webhooks/stripe`, and point
`AUTH_JWKS_URL` / `CLIENT_URL` at the deployed client origin.
See `PROJECT_CONTEXT.md` for the full architecture.
