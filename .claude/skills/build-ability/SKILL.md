---
name: build-ability
description: >-
  Construire UNE ability (un comportement) d'une feature au standard du dépôt, en tranche verticale =
  une PR. Orchestre la boucle : domaine conçu d'abord (domain-modeler), scénario Gherkin écrit avant
  le code, implémentation (domaine, requête, presenter, interface, injection), branchement sur le site
  ET le web component, stories, auto-revue (convention-reviewer) AVANT la relecture humaine, puis gate.
  À lancer pour chaque nouveau comportement, une ability à la fois.
---

# /build-ability : tranche verticale d'une ability (= une PR)

Tu construis **une seule ability**, de bout en bout, en devançant les retours. Deux comportements
portent tout le gain : **(1) décider le domaine AVANT de coder**, **(2) te relire contre les
conventions AVANT de montrer le travail.**

## Référentiel

- Les règles : **`.claude/conventions/feature-architecture.md`**, appliquées par ID. Ce skill est le
  **process** ; le référentiel est la **règle**.
- Le pourquoi : `docs/decisions/`, en particulier ADR-0002 (carte réactive), ADR-0003 (web component
  et site depuis le même code), ADR-0004 (features et abilities), ADR-0005 (tests sans mock), ADR-0007
  (lieux en mémoire), ADR-0014 (stories).
- Agents : `domain-modeler` (conception), `convention-reviewer` (auto-revue). S'ils ne sont pas
  enregistrés comme types de sous-agents, les émuler : un agent générique qui lit
  `.claude/agents/<nom>.md` et le référentiel, puis l'exécute.

## Points d'arrêt humains (PR-2 : présenter, puis attendre)

- **A. Après la proposition de `domain-modeler`**, si l'ability apporte une règle ou une saisie :
  valider le modèle et trancher les questions ouvertes avant tout code.
- **B. Avant le commit** : présenter le diff et le rapport de `convention-reviewer`, attendre le go.

Le reste, mécanique, avance.

## Étapes

### 0. Cadrer

- Nommer l'ability par son intention, comme ses voisines (ST-10), et situer sa feature. Si aucune ne
  l'accueille naturellement, le dire plutôt que de forcer.
- Fixer son contrat : ce qu'elle lit (lieux du cache, API, flux de la carte), ce qu'elle affiche, ce
  qu'elle envoie (server action).
- Dire où elle apparaît : site seulement, ou site et web component.
- Si elle remplace du code, en trouver **tous** les consommateurs (`src`, `.storybook`,
  `.storybook-wc`, `playwright.fixtures.ts`) (PR-3).

### 1. Domaine d'abord (point d'arrêt A)

- Règle ou saisie nouvelle : lancer **`domain-modeler`**, présenter son modèle et ses questions,
  **attendre** (A).
- Une fois validé : `domain/` (schémas Zod, fonctions pures, ports) selon §3, chaque source avec son
  `.spec.ts` écrit d'abord, qui échoue, puis le code minimal (TS-2, TS-4). Couverture 100 % (TS-5).

### 2. Scénario d'abord

- Écrire `<ability>.ability.md` (Gherkin en français, dans du Markdown) et `<ability>.steps.ts`
  **avant** l'implémentation (TS-1). Les steps appellent les fonctions de `query/`, `presenter/` et
  `domain/` avec des données écrites dans le scénario : `inMemoryLieuxSource` de
  `@/libraries/lieux-cache`, aides partagées dans `<feature>.cucumber.ts` (ex. `Étant donné les lieux :`,
  `nous sommes le …`). Phrasés uniques entre fichiers.

### 3. Implémenter (structure §1)

```text
abilities/<ability>/
├── <ability>.ability.md · <ability>.steps.ts
├── index.ts                     # réexporte ce que la feature expose ; absent d'une ability purement serveur (DV-5)
├── domain/                      # §3
├── query/                       # lecture : source passée en paramètre (AR-9), flux .stream.ts, code serveur .server.ts
├── presenter/                   # mise en forme pure, <nom>.presenter.ts + spec (UI-1)
├── implementations/             # courriel .email.tsx, service extérieur
├── injection/                   # clés .key.ts (AR-6)
└── ui/                          # composants humbles ; ui/pages/<nom>.page.tsx + story (UI-2)
```

- Imports : couches voisines et socle (AR-3). Un import en plus est une ligne de
  `.dependency-cruiser/couches.json`, à justifier (PR-7).
- Ni autre ability (AR-2), ni autre feature (AR-1) : clé partagée dans `src/shared/injection/keys/`.
- Pas de `next/*` : façades de `@/libraries/nextjs/shim` (AR-7). Pas de code serveur atteignable par
  un `'use client'` ni par le web component (AR-8).
- Un état partagé avec la carte : un flux RxJS, consommé par `Subscribe`, `useSubscribe` ou `useTap`
  (AR-10).

### 4. Brancher, sur les deux assemblages

- **Page du site** : `src/app/.../page.tsx` avec `pageBuilder()`, middlewares, `withFetch` et
  `withClientBinder` ; elle rend la page de la feature (AR-5). Son `page.spec.tsx` à côté (TS-8).
- **Route d'API** si le web component a besoin des données : `src/app/api/.../route.ts` et son
  `route.spec.ts`.
- **Server action** : `src/app/_actions/<feature>/<ability>.action.ts` avec `actionBuilder()`,
  `withInput` sur le schéma, `withActionLogger`, `withErrorReporter`. Le composant la reçoit par
  `inject(KEY)` ; formulaire : `/build-form`.
- **Clés** : fournies dans `config.provider.tsx` ou par `withClientBinder`, **et** dans
  `src/web-components/app.tsx`, **et** dans les stories (AR-6). Sans serveur dans le web component,
  le composant qui déclenche une action a un jumeau `.wc.tsx` (ST-7, DV-8).
- **Web component** : page dans `src/web-components/pages/` et route dans `router.tsx`, si l'ability
  y apparaît.
- Remplacement : coexistence le temps de la transition, suppression une fois le remplaçant branché
  sur les deux assemblages (PR-3).

### 5. Stories et parcours

- Une story par page de feature, sans serveur : dépendances par `provide`, en mémoire (TS-7).
- Un comportement = une story `tags: ['interaction']` avec `play` ; une action est un `actionTemoin`
  et le test lit `Recus` à l'écran, jamais un espion.
- Un parcours qui traverse plusieurs pages ou le web component : `page.e2e.ts` ou
  `web-component.e2e.ts` (TS-8).

### 6. Auto-revue, AVANT de montrer

- Lancer **`convention-reviewer`** (ou le workflow `review-increment`) sur le diff.
- **Corriger toi-même les BLOCKER** et les WARN, sauf justification explicite, avant le point B.

### 7. Gate et commit (point d'arrêt B)

- `/gate`.
- Présenter : résumé du diff et rapport de `convention-reviewer`, puis **attendre le go (B)**.

## Définition de « terminé »

Structure §1 conforme · domaine §3 · spécification (TS-1) · stories et interactions (TS-7) · clés
fournies des deux côtés (AR-6) · `convention-reviewer` : 0 BLOCKER · gate vert · code remplacé
supprimé seulement si le remplaçant est branché (PR-3) · une PR focalisée (PR-1). Un **nouveau**
retour récurrent s'ajoute au référentiel (section « Maintenance »).
