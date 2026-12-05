# ✅ WORKS LABS — Launch Checklist

> À compléter avant chaque go-live important.

---

## 🔒 Security

- [ ] Toutes les variables d'environnement configurées en production
- [ ] NEXTAUTH_SECRET est fort et unique (jamais partagé)
- [ ] Payment webhook secret configuré
- [ ] Headers HTTP sécurisés configurés (X-Frame-Options, CSP, etc.)
- [ ] Rate limiting actif sur /api/auth et /api/webhooks
- [ ] Aucun secret dans le code ou les logs

---

## 🗄️ Database

- [ ] DATABASE_URL pointe vers production (pas local ou staging)
- [ ] Toutes les migrations appliquées
- [ ] Indexes vérifiés
- [ ] Backup configuré

---

## 💳 Payments

- [ ] Webhook URL configurée chez le provider
- [ ] Test webhook reçu et traité correctement
- [ ] Vérification signature active
- [ ] Test achat complet effectué (sandbox)

---

## 📦 File Storage

- [ ] Bucket configuré en production
- [ ] Accès public désactivé sur les fichiers produits
- [ ] Signed URLs testées (génération + expiration)
- [ ] Upload admin testé

---

## 📧 Email

- [ ] Domaine email vérifié dans Resend
- [ ] Email de vérification testé
- [ ] Email de reçu après achat testé

---

## 🚀 Déploiement

- [ ] Build passe sans erreurs
- [ ] Pas de TypeScript errors
- [ ] Variables d'env configurées dans Vercel
- [ ] Domaine custom configuré
- [ ] SSL actif (HTTPS)
- [ ] Redirection HTTP → HTTPS active

---

## 🧪 Tests Fonctionnels

- [ ] Inscription + vérification email
- [ ] Login / Logout
- [ ] Catalogue produits visible
- [ ] Page produit visible
- [ ] Achat complet (paiement → license → download)
- [ ] Dashboard user (mes achats, mes licences)
- [ ] Download fonctionne
- [ ] Admin: créer un produit
- [ ] Admin: voir les commandes

---

## 📊 Monitoring

- [ ] Vercel Analytics actif
- [ ] Error tracking configuré (optionnel: Sentry)
- [ ] Alertes en cas d'erreur critiques

---

## 📋 Legal (optionnel mais recommandé)

- [ ] Page CGV (Conditions Générales de Vente)
- [ ] Page Politique de Confidentialité
- [ ] Mentions légales
