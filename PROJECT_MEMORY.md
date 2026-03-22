# PROJECT_MEMORY.md — Savaro Full Context

> **Purpose**: This file gives any developer or AI agent instant, full context on the project without needing to read every source file. Keep this updated after significant changes.

---

## What Is Savaro

A **semi-luxury home ceramics e-commerce** brand, deployed at **www.savaro.in**. Instagram: [@savarohomes](https://www.instagram.com/savarohomes).

---

## Architecture Overview

```
savaro/                      ← pnpm monorepo root
├── artifacts/
│   ├── api-server/          ← Express 5 API Server (@workspace/api-server)
│   └── ceramics-store/      ← React 19 + Vite 7 storefront (@workspace/ceramics-store)
├── lib/
│   ├── db/                  ← Drizzle ORM + PostgreSQL client (@workspace/db)
│   ├── api-client-react/    ← React hooks wrapping the API (@workspace/api-client-react)
│   ├── api-spec/            ← OpenAPI / typed API spec (@workspace/api-spec)
│   └── api-zod/             ← Zod schemas shared between API + frontend (@workspace/api-zod)
├── scripts/                 ← post-merge.sh, utility scripts
├── .replit                  ← Replit config (modules, deployment, post-merge)
├── .env.local               ← Local env vars (git-ignored) — copy and fill in
├── run-local.ps1            ← Start both services locally (Windows PowerShell)
├── pnpm-workspace.yaml      ← Workspace + catalog dependencies
└── PROJECT_MEMORY.md        ← This file
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 24 |
| Language | TypeScript 5.9 |
| Package manager | pnpm workspaces |
| API framework | Express 5 (port `8080`) |
| Frontend | React 19 + Vite 7 + Tailwind CSS v4 + shadcn/ui |
| Routing (frontend) | `wouter` |
| State management | Zustand (cart), localStorage persistence |
| Data fetching | TanStack Query v5 |
| Database | PostgreSQL + Drizzle ORM |
| Auth | Stateless HMAC-signed admin tokens (signing key = `ADMIN_PASSWORD`) |
| Payments | Razorpay |
| File uploads | `multer` → stored in `artifacts/api-server/uploads/` (configurable via `UPLOAD_DIR`) |
| Logging | `pino` + `pino-http` |
| Deployment | Replit autoscale, DNS A record `34.111.179.208` → `www.savaro.in` |

---

## Package Details

### `@workspace/api-server` (`artifacts/api-server`)

Express API. All routes prefixed with `/api`.  
Runs on `PORT` env var (Replit sets `8080`; local dev defaults to `8080`).

**Static uploads**: served at `/api/uploads/` before API routes.

**Routes:**
```
GET  /api/health
GET|POST /api/cart
GET  /api/products            ?category=X
GET  /api/products/:slug
GET  /api/slides
GET  /api/blogs               (published only)
GET  /api/blogs/:slug
GET  /api/experiences         (published only)
GET  /api/experiences/:slug
POST /api/razorpay/create-order
POST /api/razorpay/verify
POST /api/orders
GET  /api/feed/facebook

── Admin (requires HMAC token header) ──
POST   /api/admin/login
CRUD   /api/admin/products
CRUD   /api/admin/orders
CRUD   /api/admin/slides
CRUD   /api/admin/blogs
CRUD   /api/admin/experiences
POST   /api/admin/upload      → /api/uploads/<filename>
```

**Key files:**
- `src/index.ts` — entry point, listens on `PORT`, calls `seedIfEmpty()`
- `src/app.ts` — Express setup (CORS, pino-http, JSON body parsing)
- `src/routes/index.ts` — assembles all routers; serves `/api/uploads/` as static
- `src/routes/upload.ts` — multer config; `UPLOAD_DIR` defaults to `<cwd>/uploads`
- `src/routes/admin-middleware.ts` — HMAC token verification
- `src/lib/startup-seed.ts` — seeds 26 products + default hero slide on first start
- `build.ts` — esbuild bundler for production (`dist/index.cjs`)

### `@workspace/ceramics-store` (`artifacts/ceramics-store`)

React + Vite storefront. Dev server at port `5173` locally (or `PORT` on Replit).

**Public pages:**
| Path | Description |
|---|---|
| `/` | Home: hero carousel, category grid, bestsellers, experiences preview, blog preview, brand story |
| `/shop`, `/shop/:category` | Product listing |
| `/product/:slug` | Product detail |
| `/cart` | Cart |
| `/checkout` | Razorpay checkout with customer form |
| `/order-confirmation/:orderNumber` | Success page |
| `/blog` | Journal listing |
| `/blog/:slug` | Blog post detail |
| `/experiences` | Experiences listing |
| `/experiences/:slug` | Experience detail |

**Admin pages (protected, `/admin/*`):**
- `/admin/login` — login form
- `/admin/dashboard` — overview
- `/admin/products` — CRUD with image upload
- `/admin/orders` — status management
- `/admin/slides` — hero slide CRUD
- `/admin/blogs` — Journal CRUD (draft/published, image, content)
- `/admin/experiences` — Experience CRUD (date, location, image, content)

**Key files:**
- `src/App.tsx` — all routes (wouter)
- `src/pages/admin/AdminLayout.tsx` — sidebar nav
- `src/components/admin/ImageUpload.tsx` — URL/Upload tab image picker
- `src/hooks/use-admin-auth.ts` — `adminFetch` (FormData-aware) + token context
- `src/lib/utils.ts` — `formatPrice` (INR currency)
- `vite.config.ts` — `PORT`/`BASE_PATH` strict checks guarded by `REPL_ID` (local = defaults)

### `@workspace/db` (`lib/db`)

Drizzle ORM + PostgreSQL.

**Tables:**
| Table | Purpose |
|---|---|
| `products` | 26 catalogue items (seeded on startup) |
| `orders` | Customer orders with Razorpay payment info |
| `heroSlides` | Carousel slides (`active`, `sortOrder`) |
| `blogs` | Journal posts (`slug`, `title`, `excerpt`, `content`, `coverImage`, `author`, `status`, `publishedAt`) |
| `experiences` | Events/workshops (`slug`, `title`, `excerpt`, `content`, `coverImage`, `location`, `eventDate`, `status`, `publishedAt`) |

**Useful commands:**
```bash
pnpm --filter @workspace/db run push        # push schema to DB
pnpm --filter @workspace/db run push-force  # force push (drops & recreates)
pnpm --filter @workspace/db run seed        # seed manually
```

---

## Environment Variables

| Variable | Where Used | Notes |
|---|---|---|
| `PORT` | API server (`index.ts`), Vite (on Replit) | API uses `8080`; Replit injects automatically |
| `DATABASE_URL` | `lib/db/src/index.ts` | PostgreSQL connection string |
| `ADMIN_USERNAME` | Admin login | Username for admin console |
| `ADMIN_PASSWORD` | Admin auth (HMAC signing key) | **Keep secret** |
| `RAZORPAY_KEY_ID` | `artifacts/api-server` | Backend Razorpay key |
| `RAZORPAY_KEY_SECRET` | `artifacts/api-server` | Backend Razorpay secret |
| `VITE_RAZORPAY_KEY_ID` | `artifacts/ceramics-store` | Frontend Razorpay public key |
| `BASE_PATH` | Vite (on Replit only) | URL base path; defaults to `/` locally |
| `UPLOAD_DIR` | `src/routes/upload.ts` | Override upload directory |

> For local dev, copy `.env.local` and fill in values. `DATABASE_URL` is required; Razorpay keys are optional for dev.

---

## Local Development

### Prerequisites
- Node.js 20+
- pnpm (`npm i -g pnpm`)
- PostgreSQL running locally (or a remote connection string)

### Steps

```powershell
# 1. Install dependencies
pnpm install

# 2. Set up your local database (if needed)
createdb savaro

# 3. Copy env template and fill in DATABASE_URL at minimum
# (edit .env.local – it's already gitignored)

# 4. Push DB schema (first time or after schema changes)
$env:DATABASE_URL="postgresql://localhost:5432/savaro"
pnpm --filter @workspace/db run push

# 5. Run both servers
.\run-local.ps1
```

- **API health check**: http://localhost:8080/api/health
- **Frontend**: http://localhost:5173
- **Admin login**: http://localhost:5173/admin/login

> The API server auto-seeds 26 products + a default hero slide on first start.

---

## Replit Deployment

- **Replit config**: `.replit` — uses `nodejs-24` + `postgresql-16` modules, autoscale deployment
- **Artifact configs**: `.replit-artifact/artifact.toml` in each artifact defines ports and run commands
  - API runs `pnpm --filter @workspace/api-server run dev` in development
  - Production: builds to `artifacts/api-server/dist/index.cjs`, runs with `node`
- **Post-merge hook**: `scripts/post-merge.sh` — runs `pnpm install --frozen-lockfile` + `pnpm --filter db push`
- **DNS**: A record `34.111.179.208` → `www.savaro.in`
- **GitHub integration**: Replit 1.0.0 GitHub connector in use

---

## Brand / Design

- **Colors**: background `hsl(36 55% 95%)` (almond), primary `hsl(16 58% 38%)` (rustic clay)
- **Fonts**: Playfair Display (display/headings), system sans-serif (body)
- **UI library**: shadcn/ui on top of Radix UI primitives + Tailwind CSS v4
- **Animations**: Framer Motion

---

## Image Upload Flow

1. Admin uploads image via `POST /api/admin/upload` (multipart/form-data, field `image`)
2. multer saves file to `UPLOAD_DIR` (default: `artifacts/api-server/uploads/`)
3. API returns `{ url: "/api/uploads/<filename>" }`
4. Frontend uses the URL directly; Vite dev server proxies `/api/*` to the API server

---

## Last Changes (as of 2026-03-22)

- **`artifacts/ceramics-store/vite.config.ts`**: Relaxed strict `PORT`/`BASE_PATH` validation to only throw when running inside Replit (`REPL_ID` present). Locally, defaults to port `5173` and base `/`.
- **`.env.local`**: Added local dev environment template file (git-ignored).
- **`run-local.ps1`**: Added PowerShell script to load `.env.local` and start both API + Vite dev servers concurrently.
- **`PROJECT_MEMORY.md`**: This file — created to give agents/developers full project context instantly.
