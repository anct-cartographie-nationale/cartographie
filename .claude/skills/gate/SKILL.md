---
name: gate
description: >-
  Exécuter la séquence de gate du dépôt avant un commit (types, Biome, architecture, tests ciblés),
  puis committer avec la discipline du dépôt (chemins PRÉCIS, jamais git add -A ; Commits
  Conventionnels ; hooks jamais contournés ; GPG). À utiliser pour figer proprement un incrément.
---

# /gate : vérifications puis commit discipliné (§6 PR-4 à PR-9)

## Séquence (dans l'ordre, s'arrêter au premier rouge)

Avec le Node de `.node-version`.

1. **Types** : `pnpm tsc`.
2. **Style** : `pnpm exec biome check --write <fichiers modifiés>`, sur des chemins précis.
3. **Architecture** : `pnpm lint:architecture` (imports du site, imports du web component,
   arborescence). Si un import est refusé : corriger le code d'abord ; une ligne de table dans
   `.dependency-cruiser/` seulement si l'import est voulu, et le signaler (PR-7).
4. **Tests ciblés** selon ce qui a changé :
   - unitaires : `pnpm test --run <fichier>` (sans `--` : avec, Vitest lance toute la suite) ;
   - domaine ou presenter : `pnpm test:coverage` (100 % par fichier, TS-5), puis
     `MUTATION_FICHIERS="$(git diff --name-only origin/main...HEAD)" pnpm test:mutation` (TS-6) ;
   - spécifications : `pnpm test:cucumber`, toujours la suite entière (un chemin en argument ne la
     restreint pas) ;
   - stories : `pnpm test:stories`, et `pnpm test:interactions` si une story d'interaction a changé ;
   - web component touché : `pnpm build:wc 2>&1 | grep -E "TS[0-9]+"` doit ne rien afficher (PR-9) ;
   - bout en bout : laissé à la CI. `pnpm test:e2e` réutilise un serveur déjà lancé sur les ports
     3000 et 5173, qui peut être une autre application ; ne le lancer en local qu'après avoir
     vérifié que ces ports sont libres, et comme la CI : `CI=1 pnpm test:e2e` construit le site, le
     sert avec `next start` et limite à 4 workers. Sous `next dev` avec un worker par cœur, les pages
     compilent à la demande et beaucoup de tests expirent sans défaut réel.
5. Tout vert : proposer le commit.

## Commit (PR-5, PR-6, PR-8)

- **Indexer des chemins PRÉCIS.** **Jamais `git add -A`.**
- Vérifier l'index : `git status --short | grep -v '^??'` ; seuls les fichiers voulus sont indexés, les
  changements parallèles de l'humain restent dehors sauf accord.
- Message en **Commits Conventionnels** (`@commitlint/config-conventional`), en français :
  `type(portée): description` au présent ; le corps donne le pourquoi, pas la liste des fichiers.
- Sur une branche préfixée (`feat/`, `fix/`, `chore/`…), jamais sur `main` : une fusion sur `main`
  déclenche la release et le déploiement.
- Les hooks tournent au commit (commitlint, lint-staged avec Biome, `pnpm lint:architecture`,
  gitleaks) et au push (historique linéaire, `pnpm lint`, `pnpm tsc`) : ne **jamais** les contourner
  (`--no-verify` interdit).
- Si GPG échoue (`signing failed`) : ne pas contourner ; demander à l'humain de déverrouiller sa clé,
  puis rejouer le **même** `git commit`.

## Garde-fous

- Ne committer qu'avec le go de l'humain (PR-2, point d'arrêt B).
- Vérifier avant de supprimer (PR-3) : le remplaçant existe **et** est branché, sur le site et dans le
  web component.
