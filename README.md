# Huurbaken

Website for **Huurbaken**, a fictional German company that buys rented homes and buildings directly from their owners.
**Primary goal:** property owners leave their details so Huurbaken can contact them.

> Built for the Marstark 24-Hour Build Challenge. **All content, names, addresses and data are test data.**

## Live

| | |
|---|---|
| Website | `https://<your-vercel-domain>` (`/nl`, `/en`) |
| API docs | `https://<your-api-domain>/docs` |

## Assumptions (stated up front)

1. The brief says "German company", but the site must be Dutch + English and the name is Dutch (*huur* = rent, *baken* = beacon). I made **Dutch the default language**, English second, and the company a Berlin-based GmbH (fictional address) targeting Dutch-speaking owners. The Impressum is included for that reason.
2. Only the **lead form** needs a backend. I still chose a real NestJS + Postgres + Redis setup (my strongest stack) and kept it small and defensive.
3. No stock photos: visuals are original SVG (skyline with a beacon), so nothing to license and nothing to load.

## Architecture

```
Browser ──► Next.js (Vercel)  /nl  /en
              │  POST /api/leads  (zod-validated JSON)
              ▼
         NestJS API (Render / Koyeb, Docker)
   RateLimitGuard ─► ZodValidationPipe ─► LeadsService
        │                                   │  honeypot → silent drop
        ▼                                   │  duplicate (email+phone, 10 min) → 409
     Redis (Upstash)                        ▼
                                       Postgres (Neon) via Prisma ──► optional Resend email
```

```
apps/web        Next.js 15 (App Router), TypeScript, Tailwind, next-intl, react-hook-form
apps/api        NestJS 10, Prisma, ioredis, Swagger, Helmet
packages/shared Zod schema = single source of truth for validation (browser AND server)
```

### Why Redis (and not "because I can")
- **Rate limiting:** max 5 submissions / IP / minute (fixed window, `INCR` + `EXPIRE`).
- **Duplicate protection:** `SET NX EX 600` on a hash of email+phone, so double-clicks and retries don't create duplicate leads.
- **Fails open:** if Redis is down, a real owner can still submit; protection degrades, the lead is never lost.

### Key decisions
| Decision | Why |
|---|---|
| Shared Zod schema | Same rules in browser and API, error *codes* are translated in the UI (NL/EN) |
| `/nl` + `/en` path routing, localized slugs (`/nl/verkopen`) | SEO-friendly, hreflang per page, switch keeps the current page |
| Honeypot + Redis rate limit | Spam protection without a captcha hurting conversion |
| DB first, email second | The lead is persisted before notification; email failure never fails the request |
| IP stored hashed (salted) | GDPR: no raw IPs |
| No tracking cookies | No consent banner needed; only a functional language cookie (`NEXT_LOCALE`) |
| Cold-start handling | Free API tiers sleep: 50 s timeout, "server is waking up" message, optional Web3Forms fallback so no lead is lost |

## Pages
Home · Verkopen / Sell (main conversion page) · Hoe het werkt / How it works · Over ons / About · FAQ (+ FAQPage JSON-LD) · Contact · Privacy · Voorwaarden & Impressum · branded 404. Success state is inline after submit. A sticky CTA is on every page (header on desktop, bottom bar on mobile).

## Local setup

Requirements: Node 20+, Docker.

```bash
npm install                      # also builds packages/shared and generates the Prisma client
docker compose up -d             # Postgres + Redis
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
npm run prisma:migrate -w @huurbaken/api   # first run: applies the init migration
npm run dev:api                  # http://localhost:4000  (docs: /docs, health: /health)
npm run dev:web                  # http://localhost:3000
```

Quality gates: `npm run lint && npm run typecheck && npm test && npm run build` (also run in GitHub Actions).

> The first `npm install` creates `package-lock.json`. Commit it.

## Environment variables

**apps/web/.env.local**
| Var | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph |
| `NEXT_PUBLIC_API_URL` | API base incl. `/api`, e.g. `https://xxx.onrender.com/api` |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Optional fallback if the API is unreachable (public key by design) |

**apps/api/.env**
| Var | Purpose |
|---|---|
| `DATABASE_URL` | Postgres (Neon connection string in production) |
| `REDIS_URL` | Redis (Upstash `rediss://` URL in production); optional |
| `CORS_ORIGINS` | Comma-separated allowed origins (your Vercel domain) |
| `RATE_LIMIT_PER_MINUTE`, `DUPLICATE_WINDOW_SECONDS` | Spam protection tuning |
| `IP_HASH_SALT` | Salt for hashing IPs |
| `RESEND_API_KEY`, `NOTIFY_FROM`, `NOTIFY_TO` | Optional email notification |

## Deploy (all free tiers, check current limits before you start)

1. **Neon**: create a project, copy the connection string.
2. **Upstash**: create a Redis database, copy the `rediss://` URL.
3. **Render (Docker)**: new Web Service from this repo, Dockerfile path `apps/api/Dockerfile`, context `.`; set the API env vars. The container runs `prisma migrate deploy` on start. Health check path: `/health`.
4. **UptimeRobot**: ping `https://<api>/health` every 5 min so the free instance stays warm.
5. **Vercel**: import the repo, **Root Directory = `apps/web`**, set the web env vars. HTTPS is automatic.
6. Set `CORS_ORIGINS` on the API to the final Vercel URL and redeploy.
7. Submit one real test lead in NL and one in EN, check it in Postgres (`Lead` table).

## Brand identity

**Concept:** *Huurbaken* = "rent beacon". A house outline with a beacon inside: shelter plus a guiding light for owners who are unsure whether to sell. Night-sky navy and beacon amber carry the whole system.

| Token | Hex | Use |
|---|---|---|
| Night | `#0A1830` | Header, hero, footer |
| Ink | `#10233D` | Text, logo strokes |
| Beacon | `#FFB02E` | Primary CTA, accents (navy text on amber, contrast ≈ 9:1) |
| Beacon deep | `#B36B00` | Amber text on light backgrounds |
| Paper | `#F3F5F7` | Page background |
| Moss | `#2E7D5B` | Success states |
| Brick | `#B3261E` | Errors |

**Fonts:** *Newsreader* (headings, a serif with editorial calm) + *Public Sans* (body, neutral and highly legible), loaded via `next/font` (self-hosted at build time, no runtime request to Google).

**Logo files** (`apps/web/public/brand/`): `logo.svg`, `logo-on-dark.svg`, `logo-mark.svg`, `favicon.svg`, `favicon-32.png`, `favicon-180.png`, `favicon-512.png`, `favicon.ico`. Next.js serves `src/app/icon.svg`, `apple-icon.png` and `favicon.ico`. The wordmark in `logo.svg` references Newsreader with a Georgia fallback; convert text to outlines before using it outside the web.

## i18n
- `next-intl`, locales `nl` (default) and `en`, always-prefixed URLs, localized slugs.
- Language switcher = real links to the same page in the other locale; choice stored in the `NEXT_LOCALE` cookie.
- `<html lang>`, per-locale titles/descriptions, canonical + `hreflang` (+ `x-default`), localized Open Graph image, sitemap with alternates.
- Form labels, validation errors, legal pages, 404 and alt/ARIA text are all translated. Message files have identical key sets.

## Accessibility & SEO
Skip link, visible focus ring, labelled fields with `aria-invalid`/`aria-describedby`, error summary, focus moves to success/error panels, `prefers-reduced-motion` honoured, native `<details>` FAQ, AA contrast. Metadata API, `sitemap.xml`, `robots.txt`, Organization + FAQPage JSON-LD, security headers.

## Manual test checklist
- [ ] Phone: open both languages, menu, form, sticky CTA
- [ ] Submit in NL and EN → row in Postgres (and email if configured)
- [ ] Submit the same email+phone twice → duplicate message
- [ ] 6 quick submissions → rate-limit message
- [ ] Fill the hidden `website` field in devtools → request "succeeds", nothing stored
- [ ] Stop the API → friendly network error (or fallback if the Web3Forms key is set)
- [ ] `/nl/nope` and `/en/nope` → branded 404 in the right language
- [ ] Lighthouse on `/nl`, `/nl/verkopen`, `/en`

## How I used AI
Claude drafted the requirements analysis, stack decisions, copy (NL/EN) and most of the code; I reviewed every decision (stack, Redis justification, fail-open behaviour, cold-start strategy). The Dutch copy should still be reviewed by a native speaker before production.

## Trade-offs / next steps
This is a marketing site with one write endpoint. In production the leads would flow into a CRM (HubSpot/Pipedrive) and the admin side (lead status, assignment) would get an authenticated dashboard. Not done here: e2e tests (Playwright), real photography, cookie-free analytics.

---

## Enhancements (Senior-level upgrade)

### Theme system (Light / Dark / System)
- Full CSS-variable driven theme with Tailwind `darkMode: 'class'`
- `next-themes` + ThemeToggle in the header (☀️ / 🌙 / 💻)
- Smooth color transitions; respects `prefers-reduced-motion`
- All surfaces, cards, forms, and text adapt correctly

### Admin panel
- Route: `/nl/admin` or `/en/admin`
- Protected by `X-Admin-Key` header (env `ADMIN_API_KEY`)
- Features:
  - Login with API key (stored in localStorage for demo)
  - Live stats cards (total, last 7 days, by status)
  - Filterable lead table
  - Inline status updates (NEW → CONTACTED → CLOSED)
- API endpoints (Swagger documented):
  - `GET /api/leads` — list (paginated, filterable)
  - `GET /api/leads/stats`
  - `GET /api/leads/:id`
  - `PATCH /api/leads/:id/status`

### Swagger / OpenAPI
- Already present at `/docs`
- Enhanced description, API key auth support, persistAuthorization
- Admin routes fully documented

### Motion & modern visuals
- Framer Motion entrance animations (`MotionSection`, `MotionStagger`)
- Hero SVG with floating animation + soft glow
- Card hover effects with beacon accent + shadow glow
- Gradient accents on hero
- Fully responsive (phone / tablet / desktop) with touch-friendly targets

### Brand identity (unchanged, already created)
- Logo: SVG + favicon set in `apps/web/public/brand/`
- Colors: Night `#0A1830`, Beacon `#FFB02E`, Ink `#10233D`, Paper `#F3F5F7`
- Fonts: Newsreader (display) + Public Sans (body)

### Default admin key (demo)
```
ADMIN_API_KEY=huurbaken-admin-demo-key-change-me
NEXT_PUBLIC_ADMIN_API_KEY=huurbaken-admin-demo-key-change-me
```
Change these before any real deployment.
