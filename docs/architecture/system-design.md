# 🏗️ WORKS LABS — System Design

---

## Architecture Globale

```
                        ┌─────────────────────────────────┐
                        │          Vercel CDN              │
                        │    (Edge Network + Caching)      │
                        └──────────────┬──────────────────┘
                                       │
                        ┌──────────────▼──────────────────┐
                        │        Next.js App               │
                        │   (Frontend + Backend API)       │
                        │                                  │
                        │  ┌─────────┐  ┌──────────────┐  │
                        │  │  Pages  │  │  API Routes  │  │
                        │  │  (RSC)  │  │  /api/...    │  │
                        │  └─────────┘  └──────┬───────┘  │
                        └─────────────────────┬┘──────────┘
                                              │
              ┌───────────────────────────────┼────────────────────────┐
              │                               │                        │
  ┌───────────▼──────────┐      ┌────────────▼──────────┐  ┌─────────▼────────┐
  │   PostgreSQL          │      │   File Storage         │  │  Email Service   │
  │   (Neon / Supabase)  │      │   (Vercel Blob /       │  │  (Resend)        │
  │                       │      │    Cloudflare R2)      │  │                  │
  │  - Users              │      │                        │  │  - Reçus         │
  │  - Products           │      │  - Product files       │  │  - Verification  │
  │  - Orders             │      │  - Screenshots         │  │  - Notifications │
  │  - Licenses           │      │  - Thumbnails          │  └──────────────────┘
  │  - Downloads          │      └────────────────────────┘
  └───────────────────────┘
              │
  ┌───────────▼──────────┐
  │   Payment Processor  │
  │   (TBD — Maroc)      │
  │                       │
  │  Webhook → API Route  │
  │  → Order confirmed    │
  │  → License generated  │
  │  → Email sent         │
  └───────────────────────┘
```

---

## Stack Technique

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| Framework | Next.js 15 (App Router) | SSR + SSG + API Routes = fullstack |
| Language | TypeScript | Type safety, maintenabilité |
| Styling | Tailwind CSS + shadcn/ui | Rapide, cohérent, professionnel |
| ORM | Prisma | Type-safe, migrations, DX excellent |
| Database | PostgreSQL (Neon) | Fiable, SQL complet, free tier correct |
| Auth | Auth.js (NextAuth v5) | Standard, secure, facile à extend |
| Validation | Zod | Runtime + compile-time validation |
| Email | Resend | Simple API, templates React |
| File Storage | Vercel Blob / Cloudflare R2 | Intégré Vercel ou pas cher |
| Deployment | Vercel | Zero-config, edge, analytics |
| Payment | TBD (compatible Maroc) | Blocker actuel |

---

## Rendering Strategy

| Page | Strategy | Pourquoi |
|------|----------|---------|
| Landing page | SSG | Statique, rapide, SEO |
| Catalogue produits | ISR (revalidate 60s) | SEO + fraîcheur données |
| Page produit | ISR (revalidate 60s) | SEO + fraîcheur |
| Dashboard user | SSR | Données privées, auth requise |
| Admin dashboard | SSR | Données privées, auth requise |
| Checkout | SSR | Sécurité, données fraîches |

---

## Security Layers

```
Request
  │
  ▼
[Vercel Edge] → Rate limiting, DDoS protection
  │
  ▼
[Next.js Middleware] → Auth check, route protection
  │
  ▼
[API Route] → Input validation (Zod), CSRF check
  │
  ▼
[Service Layer] → Business logic, authorization check
  │
  ▼
[Prisma / DB] → Parameterized queries (no SQL injection)
  │
  ▼
[Response] → Data sanitization, no sensitive data leak
```

---

## Payment Flow

```
User clique "Acheter"
  │
  ▼
Création Order (status: PENDING) en DB
  │
  ▼
Redirect vers Payment Processor
  │
  ▼
Paiement effectué
  │
  ▼
Webhook → /api/webhooks/payment
  │
  ▼
Vérification signature webhook
  │
  ▼
Order status → COMPLETED
  │
  ├── Génération License Key unique
  ├── Création Download record
  ├── Email reçu → user
  └── User peut accéder dashboard
```

---

## File Download Security

```
User demande download
  │
  ▼
Vérification: user possède cet achat?
  │
  ▼
Génération Signed URL (expiration: 15 minutes)
  │
  ▼
User télécharge via URL temporaire
  │
  ▼
URL expire → plus accessible
```

> Les fichiers ne sont JAMAIS exposés directement.
> Toujours via signed URLs avec expiration courte.

---

## Decisions en Attente

| Décision | Options | Deadline |
|----------|---------|----------|
| Payment Processor | CMI, PayDunya, Chari.ma, Crypto | Avant Phase 1 |
| File Storage | Vercel Blob vs Cloudflare R2 | Avant Phase 1 |
| Database hosting | Neon vs Supabase | Avant Phase 1 |
