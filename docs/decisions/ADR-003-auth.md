# ADR-003 — Authentication Strategy

**Date:** 2025  
**Status:** Accepted

---

## Décision

Auth.js (NextAuth v5) avec:
- Email + Password (credentials provider)
- Google OAuth (phase 2)
- JWT sessions

---

## Pourquoi Auth.js

- Standard Next.js ecosystem
- Gère sessions, CSRF, rotation tokens automatiquement
- Support OAuth providers facile à ajouter
- Compatible App Router (Next.js 15)

## Flux Complet

```
1. User s'inscrit → email + password → hash bcrypt → DB
2. Email de vérification envoyé (Resend)
3. User vérifie email → emailVerified = now()
4. User login → credentials vérifié → JWT session créée
5. Middleware vérifie JWT sur routes protégées
6. Admin role vérifié séparément (jamais dans JWT seul)
```

## Règles Sécurité Auth

- Password hashé avec bcrypt (cost factor 12)
- JWT signé (secret fort en env variable)
- Session expiration: 30 jours
- Email verification obligatoire avant achat
- Rate limiting sur /api/auth/signin (5 tentatives / 15 min)
- Role vérifié en DB sur chaque request admin (pas seulement dans token)

## Alternatives Rejetées

| Alternative | Raison |
|-------------|--------|
| Clerk | Payant après quota, vendor lock-in |
| Lucia Auth | Bon mais Auth.js plus mature |
| Custom JWT | Trop de risques sécurité à gérer manuellement |
