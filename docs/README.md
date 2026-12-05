# 📁 WORKS LABS — Project Documentation

> Dossier central de toute la documentation du projet.
> **La règle:** Kol 9rart muhima katktb hna — walo kat-tdir mn ras.

---

## 📂 Structure dyal Docs

```
docs/
├── README.md                        ← (nta hna)
├── planning/
│   ├── project-overview.md          ← Vision, goals, scope
│   ├── features.md                  ← Liste complète dyal features
│   └── roadmap.md                   ← Phases dyal développement
├── architecture/
│   ├── system-design.md             ← Architecture générale
│   ├── folder-structure.md          ← Structure dyal project Next.js
│   ├── database-schema.md           ← Schema dyal base de données
│   └── api-contracts.md             ← Endpoints + request/response
├── decisions/
│   ├── ADR-001-stack.md             ← Pourquoi Next.js + TypeScript
│   ├── ADR-002-database.md          ← Pourquoi PostgreSQL + Prisma
│   ├── ADR-003-auth.md              ← Stratégie d'authentification
│   ├── ADR-004-payments.md          ← Stratégie de paiement
│   └── ADR-005-deployment.md        ← Pourquoi Vercel
├── security/
│   ├── security-model.md            ← Modèle de sécurité global
│   ├── threat-model.md              ← Menaces identifiées + mitigations
│   └── auth-flow.md                 ← Flow complet d'authentification
└── deployment/
    ├── environment-variables.md     ← Toutes les env vars (sans valeurs)
    ├── vercel-config.md             ← Configuration Vercel
    └── checklist-launch.md          ← Checklist avant go-live
```

---

## 🔴 Règles Importantes

1. **Walo katbdl f architecture** bla ma tktb ADR (Architecture Decision Record)
2. **Kol feature jadida** katdiriha f `features.md` 9bal ma tbda timplimentha
3. **Kol env variable** katdiriha f `environment-variables.md`
4. **Database schema changes** katdiriha f `database-schema.md` 9bal migration
5. **Had docs** hia single source of truth — machi juste decoration

---

## 📌 Project Status

| Item | Status |
|------|--------|
| Documentation | 🟡 In Progress |
| Architecture Design | 🟡 In Progress |
| Development | ⚪ Not Started |
| Testing | ⚪ Not Started |
| Deployment | ⚪ Not Started |

---

*Dernière mise à jour: 2025*
