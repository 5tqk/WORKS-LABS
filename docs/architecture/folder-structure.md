# 📁 WORKS LABS — Next.js Folder Structure

---

```
works-labs/
│
├── .env.local                        ← Variables locales (jamais committé)
├── .env.example                      ← Template des variables (committé)
├── .gitignore
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── prisma/
│   ├── schema.prisma                 ← Database schema
│   └── migrations/                  ← Migration files (auto-générés)
│
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   └── og-image.png                 ← Open Graph image
│
├── src/
│   │
│   ├── app/                         ← Next.js App Router
│   │   │
│   │   ├── layout.tsx               ← Root layout
│   │   ├── page.tsx                 ← Landing page (/)
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   │
│   │   ├── (public)/                ← Route group: pages publiques
│   │   │   ├── products/
│   │   │   │   ├── page.tsx         ← /products (catalogue)
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx     ← /products/[slug] (détail)
│   │   │   ├── about/
│   │   │   │   └── page.tsx
│   │   │   └── contact/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (auth)/                  ← Route group: auth pages
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── forgot-password/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/             ← Route group: user dashboard (auth required)
│   │   │   ├── layout.tsx           ← Dashboard layout avec sidebar
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx         ← /dashboard (overview)
│   │   │   ├── purchases/
│   │   │   │   └── page.tsx         ← /purchases (mes achats)
│   │   │   ├── licenses/
│   │   │   │   └── page.tsx         ← /licenses (mes licences)
│   │   │   └── settings/
│   │   │       └── page.tsx         ← /settings (profil)
│   │   │
│   │   ├── (admin)/                 ← Route group: admin (admin role required)
│   │   │   ├── layout.tsx           ← Admin layout
│   │   │   ├── admin/
│   │   │   │   └── page.tsx         ← /admin (stats overview)
│   │   │   ├── admin/products/
│   │   │   │   ├── page.tsx         ← Liste produits
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx     ← Créer produit
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx     ← Modifier produit
│   │   │   ├── admin/orders/
│   │   │   │   └── page.tsx
│   │   │   ├── admin/users/
│   │   │   │   └── page.tsx
│   │   │   └── admin/licenses/
│   │   │       └── page.tsx
│   │   │
│   │   └── api/                     ← API Routes
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts     ← Auth.js handler
│   │       ├── products/
│   │       │   ├── route.ts         ← GET /api/products
│   │       │   └── [id]/
│   │       │       └── route.ts     ← GET /api/products/[id]
│   │       ├── orders/
│   │       │   └── route.ts         ← POST /api/orders (créer commande)
│   │       ├── downloads/
│   │       │   └── [licenseId]/
│   │       │       └── route.ts     ← GET download (signed URL)
│   │       ├── admin/
│   │       │   ├── products/
│   │       │   │   └── route.ts     ← Admin CRUD produits
│   │       │   ├── orders/
│   │       │   │   └── route.ts
│   │       │   └── users/
│   │       │       └── route.ts
│   │       └── webhooks/
│   │           └── payment/
│   │               └── route.ts     ← Webhook payment processor
│   │
│   ├── components/                  ← Composants React
│   │   ├── ui/                      ← shadcn/ui components (auto-générés)
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── MobileNav.tsx
│   │   ├── products/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductGrid.tsx
│   │   │   ├── ProductFilters.tsx
│   │   │   └── ProductDetail.tsx
│   │   ├── checkout/
│   │   │   └── CheckoutButton.tsx
│   │   ├── dashboard/
│   │   │   ├── PurchasesList.tsx
│   │   │   └── LicenseCard.tsx
│   │   └── admin/
│   │       ├── ProductForm.tsx
│   │       └── StatsCard.tsx
│   │
│   ├── lib/                         ← Utilitaires et configurations
│   │   ├── auth.ts                  ← Auth.js config
│   │   ├── db.ts                    ← Prisma client singleton
│   │   ├── validations.ts           ← Zod schemas
│   │   ├── utils.ts                 ← Helpers généraux
│   │   ├── license.ts               ← License key generation
│   │   ├── storage.ts               ← File storage helpers
│   │   └── email.ts                 ← Email helpers (Resend)
│   │
│   ├── server/                      ← Server-only code (jamais importé côté client)
│   │   ├── services/
│   │   │   ├── product.service.ts   ← Business logic produits
│   │   │   ├── order.service.ts     ← Business logic commandes
│   │   │   ├── license.service.ts   ← Business logic licences
│   │   │   └── user.service.ts      ← Business logic users
│   │   └── repositories/
│   │       ├── product.repo.ts      ← DB queries produits
│   │       ├── order.repo.ts        ← DB queries commandes
│   │       └── user.repo.ts         ← DB queries users
│   │
│   ├── middleware.ts                ← Next.js middleware (auth, rate limiting)
│   │
│   └── types/                       ← TypeScript types
│       ├── index.ts
│       ├── product.ts
│       ├── order.ts
│       └── user.ts
│
└── docs/                            ← (ce dossier)
```

---

## Règles Importantes

| Règle | Description |
|-------|-------------|
| `server/` | Code server-only uniquement — jamais importé dans composants client |
| `lib/` | Utilitaires partagés — attention au code server-only |
| `components/ui/` | Jamais modifié manuellement — généré par shadcn CLI |
| `.env.local` | Jamais committé dans Git |
| `prisma/migrations/` | Toujours committé dans Git |
| `api/webhooks/` | Vérification signature obligatoire avant traitement |
