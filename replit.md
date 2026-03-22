# Savaro — Home Ceramics E-Commerce

## Overview

pnpm workspace monorepo using TypeScript. Semi-luxury ceramics brand at **www.savaro.in** / Instagram @savarohomes.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24 / **TypeScript version**: 5.9
- **API framework**: Express 5 on port 8080
- **Database**: PostgreSQL + Drizzle ORM (`@workspace/db`)
- **Frontend**: React 18 + Vite 7 + Tailwind CSS + shadcn/ui
- **State**: Zustand (cart), localStorage persistence
- **Payments**: Razorpay (keys via env secrets)
- **Auth**: Stateless HMAC-signed admin tokens (signing key = ADMIN_PASSWORD)
- **File uploads**: multer → `artifacts/ceramics-store/public/uploads/`

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express API server. All routes under `/api`, uploads served at `/uploads/` (static middleware before API).

**Routes:**
- `GET /api/health`
- `GET|POST /api/cart`
- `GET /api/products[?category=X]`, `GET /api/products/:slug`
- `GET /api/slides`
- `GET /api/blogs` (published only), `GET /api/blogs/:slug`
- `GET /api/experiences` (published only), `GET /api/experiences/:slug`
- `POST /api/razorpay/create-order`, `POST /api/razorpay/verify`
- `POST /api/orders` (create order after payment)
- `GET /api/feed/facebook`
- **Admin (requires HMAC token):**
  - `POST /api/admin/login`
  - CRUD `/api/admin/products`
  - CRUD `/api/admin/orders`
  - CRUD `/api/admin/slides`
  - CRUD `/api/admin/blogs`
  - CRUD `/api/admin/experiences`
  - `POST /api/admin/upload` (image upload → `/uploads/filename`)

**Key files:**
- `src/app.ts` — Express setup; `/uploads/` static before `/api`
- `src/routes/admin-middleware.ts` — HMAC token verification
- `src/lib/startup-seed.ts` — seeds 26 products + default hero slide on start

### `artifacts/ceramics-store` (`@workspace/ceramics-store`)

React + Vite storefront.

**Public pages:**
- `/` — Home (hero carousel, category grid, bestsellers, experiences preview, blog preview, brand story)
- `/shop`, `/shop/:category` — product listing
- `/product/:slug` — product detail
- `/cart` — cart
- `/checkout` — Razorpay checkout with customer form
- `/order-confirmation/:orderNumber` — success page
- `/blog` — Journal listing (published posts)
- `/blog/:slug` — Blog post detail
- `/experiences` — Experiences listing
- `/experiences/:slug` — Experience detail

**Admin pages (protected, `/admin/*`):**
- `/admin/login`
- `/admin/dashboard`
- `/admin/products` — CRUD with image upload
- `/admin/orders` — status management
- `/admin/slides` — hero slide CRUD with image upload
- `/admin/blogs` — Journal CRUD (draft/published toggle, image, content)
- `/admin/experiences` — Experience CRUD (date, location, image, content)

**Key files:**
- `src/App.tsx` — all routes
- `src/pages/admin/AdminLayout.tsx` — sidebar nav (Dashboard, Products, Orders, Slides, Journal, Experiences)
- `src/components/admin/ImageUpload.tsx` — reusable URL/Upload tab image picker
- `src/hooks/use-admin-auth.ts` — adminFetch (FormData-aware) + token context
- `src/lib/utils.ts` — `formatPrice` (INR currency)

### `lib/db` (`@workspace/db`)

Drizzle ORM + PostgreSQL. Push schema: `pnpm --filter @workspace/db run push`

**Tables:**
- `products` — 26 catalogue items (seeded via startup-seed.ts)
- `orders` — customer orders with Razorpay payment info
- `heroSlides` — carousel slides (active, sortOrder)
- `blogs` — journal posts (slug, title, excerpt, content, coverImage, author, status, publishedAt)
- `experiences` — events/workshops (slug, title, excerpt, content, coverImage, location, eventDate, status, publishedAt)

## Environment Secrets

- `ADMIN_USERNAME`, `ADMIN_PASSWORD` — admin console credentials
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — backend Razorpay
- `VITE_RAZORPAY_KEY_ID` — frontend Razorpay public key
- `DATABASE_URL` — auto-provided by Replit PostgreSQL

## Image Upload

- API: `POST /api/admin/upload` → saves to `artifacts/ceramics-store/public/uploads/`
- Returns: `{ url: "/uploads/filename" }`
- Dev: Vite serves from `public/` directory
- Production: Express `app.use("/uploads", express.static(...))` before `/api` router

## Brand

- Colors: background `hsl(36 55% 95%)` (almond), primary `hsl(16 58% 38%)` (rustic clay)
- Font: Playfair Display (display), system sans (body)
- Instagram: https://www.instagram.com/savarohomes
- Deployment: autoscale, DNS A record 34.111.179.208 → www.savaro.in
