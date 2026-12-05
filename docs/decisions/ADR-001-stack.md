# ADR-001 — Tech Stack

**Date:** 2025  
**Status:** Accepted

---

## Décision

Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui + Prisma + PostgreSQL

---

## Pourquoi Next.js

- Fullstack dans un seul projet (frontend + API routes)
- SSR + SSG + ISR = SEO excellent
- Server Components = performance optimale
- Vercel deployment natif (zero-config)
- Ecosystem le plus large (React)

## Pourquoi TypeScript

- Type safety = moins de bugs en production
- Meilleure DX avec autocompletion
- Contrats explicites entre frontend et backend

## Pourquoi Prisma

- Type-safe database queries
- Migrations gérées proprement
- Compatible PostgreSQL, MySQL, SQLite

## Pourquoi PostgreSQL

- ACID complet
- Decimal type pour les prix financiers
- Relations complexes (orders, licenses, users)
- Neon / Supabase = free tier correct pour démarrer

## Alternatives Rejetées

| Alternative | Raison du rejet |
|-------------|----------------|
| Vue + Nuxt | Ecosystem plus petit, React skills plus courants |
| Remix | Moins mature, déploiement Vercel moins optimisé |
| Express séparé | Complexité inutile pour ce projet |
| MongoDB | Prix financiers = besoin de Decimal strict |
| Drizzle | Bon outil mais Prisma plus facile au départ |
