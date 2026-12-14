---
name: audit-feature
description: >-
  Auditer une feature entière contre le standard du dépôt et restituer son état de conformité et ce
  qu'il lui reste à faire (résidus réels ou acceptables en l'état). Lance l'agent feature-auditor puis
  synthétise et priorise. À utiliser pour « où en est la feature X ? » ou avant de la déclarer au standard.
---

# /audit-feature : où en est une feature par rapport au standard

Argument : le **nom de la feature** (un dossier de `src/features`, ex. `contact`). À défaut, le demander.

## Procédure

1. **Lancer l'agent `feature-auditor`** sur la feature. S'il n'est pas enregistré comme type de
   sous-agent (session non rechargée), l'émuler : un agent générique qui lit
   `.claude/agents/feature-auditor.md` et le référentiel, puis l'exécute.
2. **Synthétiser** son rapport :
   - statut de chaque dimension (§1 à §5) en une ligne ;
   - **résidus réels priorisés**, BLOCKER d'abord, chacun avec son action ;
   - **acceptable en l'état**, dans un bloc séparé : choix assumés (§7), exceptions listées, pas de
     logique donc pas de test unitaire (TS-2) ;
   - **hors périmètre** : ce qui appartient à une autre feature ou à une library ;
   - **verdict** : au standard ? oui, ou non avec le nombre de résidus et de BLOCKER.
3. **Ne rien corriger** : l'audit est en lecture seule. Traiter un résidu est une nouvelle tranche
   (`/build-ability` ou une correction ciblée, avec sa revue et son gate).

## Rappels

- Référentiel : `.claude/conventions/feature-architecture.md`. Citer les IDs.
- Ne jamais signaler les choix assumés (§7).
- Le pourquoi des règles est dans `docs/decisions/`.
