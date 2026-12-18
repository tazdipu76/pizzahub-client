# PizzaHub Client — Project Context

## Stack
Next.js 16.5.2 (App Router, Turbopack), React 19, TypeScript, Tailwind 4,
shadcn/ui primitives, Framer Motion, react-hot-toast, lucide-react,
Better Auth 1.7 with `@better-auth/mongo-adapter`.

## Auth (Better Auth — Next.js only)
- `src/lib/auth.ts`: MongoDB adapter over the shared singleton client
  (`src/lib/mongo.ts`), email/password (min 6 chars), Google/GitHub,
  `jwt()` plugin, `nextCookies()`, additional user fields
  (`role`, `businessName`, `isBlocked`, `subscriptionPlan`,
  `subscriptionExpiresAt`). A create-hook forces public signups to
  `customer`/`vendor` only.
- `src/lib/auth-client.ts`: `jwtClient()` + `inferAdditionalFields`.
- `src/app/api/auth/[...all]/route.ts`: the only API route (Better Auth).
- `src/lib/getTokenClient.ts` / `getTokenServer.ts`: JWT via
  `authClient.token()` / `auth.api.getToken()`. Express verifies these
  JWTs against `/api/auth/jwks` with `jose`.
- `src/proxy.ts`: sign-in gate + role-based dashboard redirects.

## MongoDB singleton (root-cause fix)
Historical `MongoTopologyClosedError` came from duplicate/per-request
clients. Now one global-cached `MongoClient` (`src/lib/mongo.ts`) serves
both the adapter and app code; it is never closed per request. Actual
database: `wedding-planner` (existing Better Auth records preserved);
collections `user/session/account/jwks` + `menuItems/orders/transactions/reviews`.

## Routes
`/` home (hero, featured, categories, why PizzaHub, how it works),
`/menu` browse (server search/filter/sort/pagination), `/menu/[id]`
details + order form + reviews/favorites (Server Component awaits
Next 16 `params` once — fixes `use(use(params))` crash),
`/product/[id]` legacy redirect, `/login`, `/signup`,
`/dashboard/customer` (+`/favorites`), `/dashboard/vendor`
(+`/menu/new`, `/menu/[id]/edit`, `/orders`), `/dashboard/admin`,
`/profile`. All business data goes to Express via `src/lib/api.ts`.

## Key flows
Sign-up (role/businessName/optional ImgBB profile image) → role dashboard.
Customer order → Express validates item/price → vendor accepts/rejects.
Vendor Premium → Stripe Checkout → verified webhook activates Premium.
