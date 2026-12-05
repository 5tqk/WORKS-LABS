# 🔒 WORKS LABS — Security Model

---

## Principes Fondamentaux

| Principe | Application |
|----------|-------------|
| Defense in Depth | Plusieurs couches de sécurité |
| Least Privilege | Chaque composant accède uniquement à ce dont il a besoin |
| Zero Trust | Vérification à chaque layer, pas de confiance implicite |
| Secure by Default | Config sécurisée par défaut, pas optionnelle |

---

## Route Protection

```
Routes Publiques:
  / (landing)
  /products
  /products/[slug]
  /login, /register

Routes User (auth required):
  /dashboard/*
  /purchases/*
  /licenses/*
  /settings/*

Routes Admin (auth + role ADMIN required):
  /admin/*
  /api/admin/*
```

**Règle:** La vérification du role ADMIN se fait en DB à chaque request, pas uniquement dans le JWT.

---

## API Security

| Mesure | Implémentation |
|--------|---------------|
| Input validation | Zod sur chaque API route |
| Rate limiting | Vercel Edge + middleware custom |
| CSRF | Auth.js gère automatiquement |
| SQL Injection | Prisma = requêtes paramétrées (protégé) |
| XSS | React échappe automatiquement, CSP headers |
| Auth check | Middleware Next.js sur toutes routes protégées |

---

## File Security

```
INTERDIT:
  - URL publique directe vers les fichiers produits
  - Accès fichier sans vérification d'achat

OBLIGATOIRE:
  - Vérification: user possède une license ACTIVE pour ce produit
  - Génération signed URL (expiration: 15 minutes max)
  - Log du téléchargement dans Download table
  - Limite: maxDownloads par license
```

---

## Payment Security

```
OBLIGATOIRE sur /api/webhooks/payment:
  - Vérifier signature HMAC du provider
  - Si signature invalide → 400, ne pas traiter
  - Idempotency: vérifier si orderId déjà traité
  - Répondre 200 vite (< 5s)
  - Ne jamais faire confiance au montant envoyé dans webhook
    → Vérifier le montant en DB (order créé avant)
```

---

## Password Security

```
- Hashing: bcrypt, cost factor 12
- Reset token: cryptographically random, expiration 1h
- Brute force: rate limit 5 tentatives / 15min par IP + email
- Minimum: 8 caractères
```

---

## Headers HTTP

```typescript
// next.config.ts
headers: [
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'self'; ..."
]
```

---

## Ce Qu'on Ne Fait JAMAIS

1. ❌ Exposer des fichiers produits avec URL directe
2. ❌ Faire confiance au role dans le JWT sans vérification DB pour actions admin
3. ❌ Logger des passwords, tokens, ou clés de licence
4. ❌ Utiliser des secrets en dur dans le code
5. ❌ Faire confiance au montant reçu dans le webhook (toujours vérifier en DB)
6. ❌ Permettre download sans vérification d'achat
7. ❌ Exposer des stack traces en production
