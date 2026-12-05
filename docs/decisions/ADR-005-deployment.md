# ADR-005 — Deployment Strategy

**Date:** 2025  
**Status:** Accepted

---

## Décision

Vercel pour le déploiement principal.

---

## Pourquoi Vercel

- Zero-config pour Next.js (même maker)
- Edge Network global (CDN intégré)
- Preview deployments automatiques (par PR/branch)
- Analytics intégrés
- Free tier généreux pour démarrer
- Vercel Blob pour file storage (option)

## Limites Free Tier à Surveiller

| Limite | Valeur Free | Action si dépassé |
|--------|-------------|-------------------|
| Bandwidth | 100 GB/mois | Upgrade ou Cloudflare CDN |
| Serverless executions | 100k/mois | Upgrade |
| Build minutes | 6000/mois | Suffisant |
| File storage (Blob) | 500 MB inclus, puis payant | Migrer vers R2 si nécessaire |

## Environments

| Environment | Branch | URL |
|-------------|--------|-----|
| Production | `main` | workslabs.com |
| Preview | PR branches | *.vercel.app |
| Local | - | localhost:3000 |

## Variables d'Environnement par Environment

- Production: configurées dans Vercel Dashboard
- Preview: configurées dans Vercel Dashboard (séparées)
- Local: `.env.local` (jamais committé)

## Domaine Custom

- Acheter domaine: workslabs.com (ou .ma pour Maroc)
- Configurer DNS dans Vercel
- SSL automatique (Let's Encrypt via Vercel)
