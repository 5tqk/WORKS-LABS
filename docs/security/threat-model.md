# ⚠️ WORKS LABS — Threat Model

---

## Menaces Identifiées

### T1 — Accès fichier sans achat
**Risque:** HIGH  
**Scénario:** Un attaquant devine ou récupère l'URL d'un fichier produit et le télécharge sans payer.  
**Mitigation:** Signed URLs temporaires (15 min) + vérification license en DB avant génération URL.

---

### T2 — Partage de license key
**Risque:** MEDIUM  
**Scénario:** Un user achète une license et la partage avec d'autres.  
**Mitigation:** Limite maxDownloads par license + log IP/UserAgent + possibilité de révoquer.

---

### T3 — Webhook spoofing
**Risque:** HIGH  
**Scénario:** Un attaquant envoie un faux webhook de paiement pour obtenir accès à un produit sans payer.  
**Mitigation:** Vérification signature HMAC obligatoire + vérification montant en DB.

---

### T4 — Brute force login
**Risque:** MEDIUM  
**Scénario:** Attaque automatisée pour deviner des mots de passe.  
**Mitigation:** Rate limiting 5 tentatives / 15 min par IP + email + bcrypt cost 12.

---

### T5 — IDOR (Insecure Direct Object Reference)
**Risque:** HIGH  
**Scénario:** Un user modifie l'ID dans l'URL pour accéder aux commandes/licenses d'un autre user.  
**Mitigation:** Toujours filtrer par userId de la session, jamais par ID seul.

---

### T6 — Admin privilege escalation
**Risque:** HIGH  
**Scénario:** Un user modifie son JWT pour se donner le role ADMIN.  
**Mitigation:** Role vérifié en DB à chaque request admin, pas uniquement dans JWT.

---

### T7 — File upload malicieux (admin)
**Risque:** MEDIUM  
**Scénario:** Upload d'un fichier malicieux comme "produit".  
**Mitigation:** Validation type + taille, stockage isolé, jamais exécuté côté serveur.

---

### T8 — SQL Injection
**Risque:** LOW (mitigé par Prisma)  
**Scénario:** Injection SQL via inputs.  
**Mitigation:** Prisma utilise des requêtes paramétrées par défaut.

---

### T9 — XSS via description produit
**Risque:** MEDIUM  
**Scénario:** Un admin malicieux insère du JS dans la description d'un produit.  
**Mitigation:** Sanitisation HTML côté serveur avant sauvegarde + CSP headers.

---

### T10 — Enumération d'emails
**Risque:** LOW  
**Scénario:** Attaquant vérifie si un email est enregistré via l'endpoint de login/forgot-password.  
**Mitigation:** Réponse identique que l'email existe ou non.

---

## Risques Acceptés (avec justification)

| Risque | Raison d'acceptation |
|--------|---------------------|
| Partage de compte (un user = plusieurs devices) | Acceptable pour v1, mitigé par device tracking futur |
| Pas de 2FA en v1 | Complexité vs bénéfice pour v1, à ajouter en Phase 2 |
