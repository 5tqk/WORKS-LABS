# ADR-004 — Payment Processor

**Date:** 2025  
**Status:** BLOCKER — Decision Required

---

## Problème

On a besoin d'un payment processor compatible avec le Maroc.

---

## Options à Investiguer

### Option A — CMI (Centre Monétique Interbancaire)
- Payment officiel Maroc (Visa/Mastercard)
- Nécessite compte entreprise + contrat bancaire
- Intégration technique complexe (documentation limitée)
- Délai ouverture compte: plusieurs semaines

### Option B — PayDunya
- Supporte Maroc, Sénégal, Côte d'Ivoire
- API moderne, documentation correcte
- Mobile money + cartes bancaires
- Frais: à vérifier

### Option C — Chari.ma / autres wallets locaux
- À investiguer selon disponibilité API

### Option D — Crypto (USDT, BTC)
- Pas de restriction géographique
- Clientèle internationale possible
- Complexité légale / fiscale au Maroc
- Peut être option complémentaire

### Option E — PayPal
- Disponible au Maroc mais avec restrictions
- Retraits limités (pas de retrait bancaire direct au Maroc)
- Utile pour clientèle internationale

---

## Critères de Choix

| Critère | Importance |
|---------|-----------|
| Compatible Maroc (retrait bancaire) | Obligatoire |
| API Webhook fiable | Obligatoire |
| Documentation correcte | Haute |
| Délai setup | Haute |
| Frais de transaction | Moyenne |
| Support international | Moyenne |

---

## Webhook Requirements (quel que soit le provider)

```
1. Endpoint: /api/webhooks/payment
2. Vérification signature (HMAC) obligatoire
3. Idempotency: traiter le même webhook 2x = résultat identique
4. Response 200 rapide (< 5s) sinon retry du provider
5. Traitement asynchrone si nécessaire
```

---

## Action Required

- [ ] Contacter PayDunya pour vérifier availability + frais
- [ ] Vérifier CMI requirements (entreprise requise?)
- [ ] Évaluer option Crypto comme complément
- [ ] Prendre décision finale avant démarrage Phase 1
