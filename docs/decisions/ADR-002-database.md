# ADR-002 — Database Hosting

**Date:** 2025  
**Status:** Decision Pending

---

## Options

### Option A — Neon (PostgreSQL serverless)
- Free tier: 0.5 GB storage, 1 database
- Serverless = scale to zero (cold starts possibles)
- Branchement Git intégré (preview environments)
- Compatible Vercel nativement

### Option B — Supabase
- Free tier: 500 MB, 2 projets
- PostgreSQL complet + extras (Auth, Storage, Realtime)
- Attention: projet pausé après 1 semaine d'inactivité (free tier)
- Plus de features mais plus de complexité

### Option C — Railway
- Free tier limité, payant après
- Simple à setup

---

## Recommandation

**Neon** pour démarrer:
- Meilleure intégration Vercel
- Pas de pause automatique
- Branchement preview environments gratuit

---

## Decision

- [ ] À confirmer
