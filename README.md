# PizzaHub — Client

<p align="center">
  <strong>PizzaHub</strong><br />
  A role-based pizza ordering and delivery marketplace
</p>

<p align="center">
  <a href="https://pizzahub-client-swart.vercel.app/"><strong>🚀 View Live Website</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/tazdipu76/pizzahub-client">Client Repository</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/tazdipu76/pizzahub-server">Server Repository</a>
</p>

---

## Overview

PizzaHub is a role-based pizza ordering and delivery marketplace developed for Assignment 9. Customers can discover menu items, place orders, track order progress, save favorites, and submit reviews. Vendors can manage their menu and customer orders, while administrators manage users, moderate menu items, and review platform transactions.

The frontend uses Next.js 16 App Router and Better Auth. Marketplace business APIs are handled by a separate Express backend.

## Screenshots

Place your application screenshots in `docs/screenshots/` and update the image paths below if your filenames differ.

### Home Page

![PizzaHub home page](./docs/screenshots/home-page.png)

### Browse Menu

![PizzaHub browse menu](./docs/screenshots/browse-menu.png)

### Customer Dashboard

![PizzaHub customer dashboard](./docs/screenshots/customer-dashboard.png)

### Vendor Dashboard

![PizzaHub vendor dashboard](./docs/screenshots/vendor-dashboard.png)

### Admin Dashboard

![PizzaHub admin dashboard](./docs/screenshots/admin-dashboard.png)

## Features

### Authentication and Authorization
- Email/password authentication using Better Auth.
- Google and GitHub social login.
- Separate Customer, Vendor, and Admin dashboards.
- JWT authentication between the Next.js frontend and Express backend.
- Frontend route protection and independent backend authorization.
- Admin accounts are not created through public registration.

### Customer
- Browse menu items with search, category, and location filters.
- Sort results by newest, lowest price, or highest price.
- View menu item details and vendor information.
- Place orders and view order history.
- Cancel pending orders.
- Manage favorites/wishlist.
- Submit reviews and ratings.
- Follow order progress through a status timeline.

### Vendor
- Create, view, update, and delete menu items.
- Upload menu images through ImgBB.
- Submit new menu items for admin approval.
- View incoming customer orders and accept or reject them.
- View vendor statistics.
- Manage subscription and profile information.

### Admin
- View platform statistics.
- Search and filter users.
- Block and unblock users.
- Approve, reject, or delete menu items.
- Review platform orders and read-only transaction records.

### Other
- Responsive UI with dark and light themes.
- Framer Motion animations.
- Toast notifications using `react-hot-toast`.
- Custom 404 page and application error handling.

## Technology Stack

| Technology / Package | Purpose |
|---|---|
| Next.js 16 | App Router framework |
| React 19 | UI library |
| Better Auth | Authentication and session management |
| `@better-auth/mongo-adapter` | MongoDB adapter for Better Auth |
| `jose` | JWT/JWKS functionality |
| MongoDB | Authentication data storage |
| Tailwind CSS 4 | Styling |
| shadcn/ui | UI components |
| Framer Motion | Animations |
| Lucide React | Icons |
| React Icons | Additional and brand icons |
| React Hot Toast | Toast notifications |
| Biome | Linting and formatting |

## Roles and Dashboards

| Role | Dashboard Route | Main Capabilities |
|---|---|---|
| Customer | `/dashboard/customer` | Browse, order, track orders, favorites, and reviews |
| Vendor | `/dashboard/vendor` | Menu management, customer orders, subscription, and profile |
| Admin | `/dashboard/admin` | User management, menu moderation, and transaction review |

Changing a URL does not grant access to another role's dashboard or resources. The frontend and Express backend both enforce access rules.

## Authentication and JWT Flow

1. A user signs in or registers through Better Auth in the Next.js application.
2. The frontend obtains a JWT using the Better Auth JWT client plugin.
3. The frontend sends the token to the Express API in the `Authorization: Bearer <JWT>` header.
4. The Express backend verifies the token against the Better Auth JWKS endpoint using `jose`.
5. The backend looks up the user in MongoDB and uses the database record as the source of truth for role, subscription, and blocked status.

The backend does not trust role or subscription values supplied by the client.

Admin accounts are not available through public registration. Public sign-up is limited to Customer and Vendor roles. Admin access is assigned by promoting an existing user securely in MongoDB.

## Getting Started

### Prerequisites
- Node.js and npm
- A MongoDB database
- The PizzaHub Express server running locally or deployed

### 1. Clone the repository

```bash
git clone https://github.com/tazdipu76/pizzahub-client.git
cd pizzahub-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root. Use `.env.example` as a reference if it is available.

| Variable | Description | Required |
|---|---|---|
| `BETTER_AUTH_URL` | Better Auth base URL, e.g. `http://localhost:3000` | Yes |
| `BETTER_AUTH_SECRET` | Better Auth session secret | Yes |
| `MONGO_URI` | MongoDB connection string | Yes |
| `DB_NAME` | MongoDB database name | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Optional |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Optional |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | Optional |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | Optional |
| `NEXT_PUBLIC_API_URL` | Public URL of the Express API | Yes |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key, if used by the client | Optional |

> **Security:** Never commit `.env` files. Stripe secret keys, Stripe webhook secrets, and the ImgBB API key must remain in the server environment and must never be exposed in the frontend.

### 4. Start the application

Start the Express backend first. Then, from the client project directory, run:

```bash
npm run dev
```

The Next.js app runs at `http://localhost:3000` by default.

### Available Scripts

```bash
npm run dev
npm run build
npm run lint
npm run format
```

## Payment Flow

Vendors can use Stripe Checkout to upgrade to the Premium plan. The Express backend creates the checkout session and verifies payment through trusted server-side processing, including Stripe webhook/session verification. A frontend success redirect alone must never activate Premium access.

Customer pizza orders do not use Stripe; customers pay the vendor on delivery.

For Stripe testing, use the Stripe test card `4242 4242 4242 4242` with any future expiration date and any CVC.

## Demo Accounts

These demo accounts are provided for role-based evaluation:

| Role | Email | Password |
|---|---|---|
| Admin | `admin1@gmail.com` | `Pa$$w0rd!` |
| Vendor | `bumeny@mailinator.com` | `Pa$$w0rd!` |

> **Important:** These credentials will be visible to anyone who can access this public repository. Use them only if they are dedicated, disposable assignment accounts with no reused passwords or access to personal data. Rotate or disable them after evaluation. For a public portfolio repository, the safer option is to remove the password column and share passwords privately with the evaluator.

## Deployment and Links

- **Live website:** https://pizzahub-client-swart.vercel.app/
- **Client repository:** https://github.com/tazdipu76/pizzahub-client
- **Server repository:** https://github.com/tazdipu76/pizzahub-server

Configure the client environment variables in Vercel. `NEXT_PUBLIC_API_URL` must point to the deployed Express API and be available during the build.

For production, verify that the homepage and nested routes load correctly, private routes survive browser refresh, and API requests do not encounter CORS, 404, or 504 errors.
