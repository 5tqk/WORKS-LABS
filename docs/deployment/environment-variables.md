# 🔑 WORKS LABS — Environment Variables

> ⚠️ Ce fichier liste les variables SANS leurs valeurs.
> Les valeurs réelles sont dans `.env.local` (local) et Vercel Dashboard (production).
> JAMAIS committer des valeurs réelles dans Git.

---

## Variables Requises

### Database
```
DATABASE_URL=                    # PostgreSQL connection string (Neon/Supabase)
```

### Auth.js
```
NEXTAUTH_URL=                    # URL du site (ex: https://workslabs.com)
NEXTAUTH_SECRET=                 # Secret aléatoire fort (générer avec: openssl rand -base64 32)
```

### OAuth (Phase 2)
```
GOOGLE_CLIENT_ID=                # Google OAuth App Client ID
GOOGLE_CLIENT_SECRET=            # Google OAuth App Client Secret
```

### Email (Resend)
```
RESEND_API_KEY=                  # Clé API Resend
EMAIL_FROM=                      # ex: noreply@workslabs.com
```

### File Storage
```
# Option A: Vercel Blob
BLOB_READ_WRITE_TOKEN=           # Token Vercel Blob

# Option B: Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=
```

### Payment Processor (TBD)
```
PAYMENT_PROVIDER=                # ex: "paydunya"
PAYMENT_API_KEY=                 # Clé API du provider
PAYMENT_SECRET_KEY=              # Secret pour vérification webhook
PAYMENT_WEBHOOK_SECRET=          # Secret HMAC pour signatures webhook
```

### App Config
```
NEXT_PUBLIC_APP_URL=             # URL publique (ex: https://workslabs.com)
NEXT_PUBLIC_APP_NAME=            # "WORKS LABS"
```

---

## .env.example (à committer dans Git)

```env
# Database
DATABASE_URL="postgresql://..."

# Auth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"

# Email
RESEND_API_KEY="re_..."
EMAIL_FROM="noreply@workslabs.com"

# Storage
BLOB_READ_WRITE_TOKEN="vercel_blob_..."

# Payment (TBD)
PAYMENT_API_KEY=""
PAYMENT_WEBHOOK_SECRET=""

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="WORKS LABS"
```

---

## Règles

| Règle | Description |
|-------|-------------|
| `NEXT_PUBLIC_` prefix | Variable exposée au browser — jamais de secrets |
| Sans prefix | Variable server-only — jamais envoyée au client |
| `.env.local` | Jamais committé (dans .gitignore) |
| `.env.example` | Toujours à jour, committé sans valeurs |
| Rotation | Changer NEXTAUTH_SECRET = invalide toutes les sessions |
