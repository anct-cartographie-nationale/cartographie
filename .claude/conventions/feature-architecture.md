# Architecture d'une feature : conventions du dépôt (Cartographie nationale)

> **Source de vérité normative** pour écrire une feature au standard du dépôt. Ce fichier est le
> **« quoi »**, citable règle par règle ; le **« pourquoi »** est dans les ADR de `docs/decisions/` ;
> la présentation générale est dans `AGENTS.md`.

| Sections                         | ADR                                                                                          |
|----------------------------------|----------------------------------------------------------------------------------------------|
| §1 Arborescence, §2 Dépendances  | 0003 (web component et site depuis le même code), 0004 (features et abilities)               |
| §2 Données et carte              | 0002 (carte réactive en RxJS), 0007 (lieux en mémoire vidés par l'import)                    |
| §3 Domaine, §5 Tests             | 0005 (objets humbles et tests sans mock), 0014 (stories exécutées et comparées dans la CI)    |
| §4 UI                            | 0003, 0005, 0014                                                                              |
| §6 Process                       | 0010 (release depuis le tag), 0011 (branche protégée et file de fusion)                       |

## 0. Mode d'emploi (agents et skills)

- **Chaque règle a un ID stable** (`ST-3`, `AR-7`…). Le citer, ne pas paraphraser.
- **Sévérités** : `BLOCKER` (corriger avant commit) · `WARN` (corriger ou justifier explicitement) · `INFO` (préférence).
- **Colonne Détection** : `outil` dit quel outil vérifie déjà la règle. Un relecteur ne la re-signale pas
  à la main : il lance l'outil ou laisse le gate le faire. `relecture` dit que seule la lecture la
  vérifie : c'est là que les agents apportent quelque chose. Un signal `rg` qui matche est un
  **candidat** à confirmer en lisant, pas une certitude.
- **`convention-reviewer`** note un diff : une ligne par violation, `‹ID› ‹cible› — constat — correctif`,
  où `cible` est un `path:line` réel, ou `path/` pour une absence ou un mauvais emplacement. Jamais
  de `:line` inventé. Ne signale **jamais** ce qui est en §7 (choix assumés).
- **`domain-modeler`** : §3 est la checklist de conception à satisfaire **avant** d'écrire du code.
- **`feature-auditor`** : parcourt §1 à §5 dimension par dimension et liste les résidus.
- **Skills `/build-ability`, `/build-feature`, `/build-form`** : §1 est la structure à produire, §6 le
  process, §3 et §4 la qualité.
- **Outils** :
  - **Arborescence** : alint, `.alint.yml`, par `pnpm lint:structure`.
  - **Imports** : dependency-cruiser, `.dependency-cruiser.cjs` pour les règles et
    `.dependency-cruiser/<zone>.json` pour les imports admis en plus, écrits par cible avec la liste
    exacte des fichiers ou dossiers qui l'importent ; `.dependency-cruiser.wc.cjs` pour ce que le web
    component embarque. `pnpm lint:imports`, `pnpm lint:imports:wc`, les deux avec la structure dans
    `pnpm lint:architecture`. `pnpm lint:imports:tables` reconstruit les tables à partir des seuls
    imports encore refusés.
  - **Forme du domaine** : trois plugins GritQL de Biome dans `biome/`, branchés par les `overrides`
    de `biome.json` sur `src/features/**/domain/**`, lancés par `pnpm biome:ci`.
  - **Couverture et mutation** : `vitest.domaine.config.mjs` (`pnpm test:coverage`) et
    `stryker.config.mjs` (`pnpm test:mutation`).
  - Une règle qui change se change dans l'outil **et** ici, dans le même commit (PR-7).

---

## 1. Arborescence et nommage (ST)

Arbre d'une feature, tel que `.alint.yml` l'admet :

```text
src/features/<feature>/
├── index.ts                     # entrée : réexporte ses abilities et ses clés
├── <feature>.cucumber.ts        # facultatif : hooks et steps partagés par les spécifications
├── <feature>.feature.md         # feature sans ability qui porte une règle (+ <feature>.steps.ts)
├── domain/                      # modèle pur (§3), partagé par les abilities
├── fixtures/                    # données de test en TypeScript
├── injection/                   # clés d'injection .key.ts et leur index.ts
├── middlewares/{page,route}/    # with-<nom>.ts et leur index.ts
└── abilities/<ability>/
    ├── <ability>.ability.md     # spécification Gherkin, en français
    ├── <ability>.steps.ts       # ses steps Cucumber
    ├── index.ts                 # entrée de l'ability, sauf si elle est purement serveur (DV-5)
    ├── domain/                  # modèle propre à l'ability
    ├── query/                   # lecture des données, flux RxJS (.stream.ts), code serveur (.server.ts)
    ├── presenter/               # <nom>.presenter.ts et leurs tests
    ├── implementations/         # adaptateurs : courriel, service extérieur
    ├── injection/               # clés de l'ability
    └── ui/                      # composants ; ui/pages/ et ui/sections/ au besoin
```

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| ST-1 | **Dossiers d'une feature** : à la racine, seuls `abilities`, `domain`, `fixtures`, `injection`, `middlewares` (avec `page/` et `route/`) ; et comme fichiers `index.ts`, `*.cucumber.ts`, `<feature>.feature.md`, `<feature>.steps.ts`. | BLOCKER | outil : alint `dossiers-d-une-feature`, `racine-d-une-feature`, dependency-cruiser `couche-connue` |
| ST-2 | **Dossiers d'une ability** : `domain`, `implementations`, `injection`, `presenter`, `query`, `ui` (avec `ui/pages/` et `ui/sections/`) ; à sa racine, du TypeScript et `<ability>.ability.md`. | BLOCKER | outil : alint `dossiers-d-une-feature`, `racine-d-une-ability` |
| ST-3 | **Un dossier, un rôle** : `injection/` ne contient que des `.key.ts` et `index.ts` ; `domain/` que du `.ts`, nommé `<nom>.ts` ou `<nom>.schema.ts` ; `presenter/` que des `.presenter.ts` ; `implementations/` du `.ts` et des courriels `.email.tsx` ; `middlewares/{page,route}/` des `with-<nom>.ts` ; `fixtures/` du `.ts` ; `ui/pages/` des `<nom>.page.tsx` ; `ui/sections/` des `.tsx`. Une catégorie (`.presenter`, `.key`, `.action`, `.email`, `.provider`, `.page`, `.layout`) ne vit que dans le dossier de son rôle. | BLOCKER | outil : alint `injection`, `domaine`, `nom-d-un-fichier-du-domaine`, `presenters`, `implementations`, `middlewares`, `fixtures`, `pages-d-une-ability`, `sections`, `categorie-dans-son-dossier` |
| ST-4 | **Nommage** : fichiers et dossiers en kebab-case ; un `.tsx` dont l'export principal est un composant peut être en PascalCase. Les segments de route suivent les conventions de Next. | BLOCKER | outil : alint `nommage`, `dossiers-en-kebab-case`, `segments-de-route` |
| ST-5 | **Entrées** : un `index.ts` ne contient que des réexports nommés, ni code ni directive, jamais `export *`. L'entrée d'une feature ne réexporte que ses abilities et ses clés ; celle d'une ability, que ses propres modules. Un module d'une feature n'importe pas l'entrée de sa propre feature. Une library s'importe par son `index.ts` ou l'`index.ts` d'un sujet, sauf ligne de `.dependency-cruiser/entrees.json`. | BLOCKER | outil : alint `entree-sans-code`, Biome `noReExportAll`, dependency-cruiser `entree-d-une-feature`, `entree-d-une-ability`, `feature-sans-son-entree`, `entrees-de-la-library` |
| ST-6 | **Au plus 32 fichiers à plat** par dossier de `src`, tests non comptés : au-delà, regrouper par sujet ou scinder la feature. | BLOCKER | outil : alint `au-plus-32-fichiers` |
| ST-7 | **Jumeau du web component** : un `.wc.ts`, `.wc.tsx` ou `.wc.css` vit à côté du fichier du même nom qu'il remplace à la construction du web component, et personne ne l'importe. | BLOCKER | outil : alint `substitution-du-web-component-*`, dependency-cruiser `jumeau-du-web-component-jamais-importe` |
| ST-8 | Un hook `use-<nom>.ts(x)` commence par `'use client'` (hors `src/web-components`) ; un `.d.ts` vit dans `src/@types`. | BLOCKER | outil : alint `hook-client`, `declarations-de-types` |
| ST-9 | Un orchestrateur d'ability `domain/<ability>.ts` a ses ports à côté de lui, dans `domain/ports.ts`. | BLOCKER | outil : alint `ports-d-un-orchestrateur` |
| ST-10 | **Vocabulaire** : un nouveau nom suit ses voisins. Les abilities existantes portent un nom d'intention en anglais (`list-view`, `send-message`, `report-lieu-error`) ; les scénarios, les steps et les textes affichés sont en français. | INFO | relecture |

---

## 2. Dépendances, données et carte (AR)

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| AR-1 | **Une feature n'importe aucune autre feature**, ni `src/app`, ni `src/web-components`. Quand une feature a besoin d'un composant ou d'une valeur d'une autre, elle passe par une clé partagée de `src/shared/injection/keys/` (ex. `CONTACT_ACTION`, `EDIT_LIEU_ACTION`), fournie par les points d'entrée. | BLOCKER | outil : dependency-cruiser `feature-isolee`, `feature-sans-app`, Biome `noRestrictedImports` |
| AR-2 | **Une ability n'importe aucune autre ability.** Le code commun remonte à la racine de la feature (`domain/`, `injection/`, `fixtures/`, `middlewares/`), ou dans `libraries/` ou `shared/`. La racine d'une feature n'importe pas ses abilities, sauf son `index.ts` et les lignes de `racine-d-une-feature-admise` dans `.dependency-cruiser/global.json`. | BLOCKER | outil : dependency-cruiser `ability-isolee`, `racine-d-une-feature-sans-ses-abilities` |
| AR-3 | **Couches** : chaque dossier d'une feature ou d'une ability n'importe que ses couches voisines, son socle et les lignes de `.dependency-cruiser/couches.json`. Voisines : `domain` → `domain` ; `query` → `domain`, `injection`, `query` ; `presenter` → `domain`, `presenter` ; `injection` → `domain`, `injection` ; `implementations` → `domain`, `implementations` ; `middlewares` → `domain`, `middlewares` ; `ui` → `domain`, `injection`, `presenter`, `query`, `ui`. Socles (`SOCLES_DES_COUCHES`), entre autres : `zod` pour le domaine ; `rxjs`, `libraries/inclusion-numerique-api` et `libraries/lieux-cache` pour les requêtes ; `piqure` pour les clés ; `react`, `@arckit/daisyui`, `libraries/ui`, `libraries/reactivity`, `libraries/injection`, `libraries/nextjs`, `shared/*` pour l'UI. Tout autre import admis est une ligne de table, écrite par cible avec la liste exacte des dossiers qui l'importent. | BLOCKER | outil : dependency-cruiser `couche-*` |
| AR-4 | **Zones** : une library n'importe ni `app`, ni une feature, ni `configuration`, ni `web-components`, et seulement les lignes de `libraries.json` ; un module de configuration n'importe ni `app`, ni une feature, ni `shared`, ni `web-components` ; `shared/` n'importe pas `web-components` ; les web components ne sont importés par personne et n'importent pas `app`. Une library est technique, sans métier ; `shared/` porte ce qui est propre à la cartographie et sert à plusieurs features (hooks, clés, fournisseurs, interface). | BLOCKER | outil : dependency-cruiser `library-sans-metier`, `configuration-sans-metier`, `shared-sans-web-components`, `web-components-*` |
| AR-5 | **Les points d'entrée composent.** Une page de `src/app` se construit avec `pageBuilder()` de `@/configuration/nextjs`, ses middlewares (ceux des features et `@arckit/nextjs/page/middlewares`), `withFetch` pour les données et `withClientBinder(KEY, valeur)` pour une injection, puis rend **une** page de feature. Une server action vit dans `src/app/_actions/<feature>/<ability>.action.ts`, construite avec `actionBuilder()` de `@arckit/nextjs/action`, `withInput` sur le schéma du domaine, `withActionLogger` et `withErrorReporter` de `@/configuration/telemetry/*/server`. Le web component compose dans `src/web-components` (pages, layouts, routeur TanStack). Ce qu'une route ou une action importe est borné par `IMPORTS_D_UNE_ROUTE`, `IMPORTS_D_UNE_SERVER_ACTION` et `.dependency-cruiser/app.json`. | BLOCKER | outil pour les imports (`imports-d-une-route`, `imports-d-une-server-action`) ; relecture pour une page de `app` qui porte du balisage ou de la logique au lieu de rendre une page de feature (WARN) |
| AR-6 | **Injection par piqure** : une clé se déclare avec `key` ou `keyFor` de `piqure`, dans le dossier `injection/` de sa feature ou de son ability, dans `src/shared/injection/keys/` si plusieurs features la partagent, ou dans la library qui la définit. Elle se lit avec `inject` de `@/libraries/injection`. **Une clé ajoutée se fournit des deux côtés** : pour le site dans `ConfigProvider` (`src/shared/injection/providers/config.provider.tsx`) ou par `withClientBinder` dans la page, pour le web component dans `src/web-components/app.tsx` ; et dans les stories qui affichent le composant. Seule exception : une server action, qui n'existe pas dans le web component, où le composant qui la déclenche a un jumeau `.wc.tsx` (ST-7). | BLOCKER | relecture : `rg "provide\((NOM_DE_LA_CLE)" src` doit trouver le site, le web component et les stories |
| AR-7 | **Substitution plutôt qu'import de Next.js** : seuls `src/app`, `src/proxy.ts`, `src/libraries/nextjs` et les `middlewares/` importent `next`. Liens, navigation et paramètres de recherche passent par les façades de `@/libraries/nextjs/shim`, remplacées par leurs jumeaux `.wc.tsx` dans le web component. | BLOCKER | outil : dependency-cruiser `confinement (next)` |
| AR-8 | **Pas de code serveur côté client** : un module `'use client'` n'atteint, même indirectement, ni `env.server.ts`, ni `libraries/email`, ni `libraries/lieux-cache`, ni un `.server.ts`, ni la journalisation. Ne pas réexporter de code serveur depuis un fichier que le web component importe : il entrerait dans le composant publié et casserait à son chargement. | BLOCKER | outil : dependency-cruiser `client-sans-serveur`, `pnpm lint:imports:wc` ; relecture pour un `index.ts` qui mêle client et serveur |
| AR-9 | **Données** : le Dataspace ne s'appelle que depuis le serveur, par `inclusionNumeriqueFetchApi()` de `libraries/inclusion-numerique-api`. Les lieux se lisent dans le cache mémoire de `libraries/lieux-cache` : une requête reçoit sa source en paramètre (`fetchLieuxFrom(source)`), le point d'entrée lui passe `lieuxSource`, les spécifications `inMemoryLieuxSource`. Une transformation des données du Dataspace vit dans `libraries/inclusion-numerique-api/transfer/` avec son test. Un état global du serveur passe par `sharedAcrossBundles`. | BLOCKER | relecture : `rg "fetch\(" src/features` ; outil : alint `transfert-teste` |
| AR-10 | **Carte réactive** : un état partagé entre la carte et la liste est un flux RxJS (`src/libraries/map/streams/`, ou un `.stream.ts` dans `query/`), consommé par `Subscribe`, `useSubscribe` ou `useTap` de `@/libraries/reactivity`. Pas d'état impératif tenu à côté d'un flux ; un effet sur la carte passe par un abonnement. | WARN | relecture : `useState`/`useEffect` qui recopie un flux ou commande la carte |

---

## 3. Domaine (DM)

> **À satisfaire avant de coder le domaine.** Le domaine de la carto est léger : des schémas Zod, des
> types et des fonctions pures. `domain-modeler` répond à chaque point et fait valider le modèle.

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| DM-1 | **Domaine pur** : il n'importe que lui-même et `zod`, et ne contient pas de JSX. | BLOCKER | outil : dependency-cruiser `couche-domain-*`, alint `domaine` |
| DM-2 | **Horloge en entrée** : l'instant entre par un paramètre (`maintenant: Date`, ou `now: number`) ; ni `new Date()` ni `Date.now()` dans `domain/`. Le point d'entrée lit l'horloge. | BLOCKER | outil : Biome `domaine-pur.grit` |
| DM-3 | **Ni exception, ni classe, ni valeur par défaut** dans le domaine : ni `throw`, ni `try`, ni `.catch(fonction)`, ni `.then(ok, ko)`, ni paramètre ou déstructuration par défaut. Une issue prévue est une valeur de retour (union discriminée). | BLOCKER | outil : Biome `domaine-pur.grit` |
| DM-4 | **Un schéma Zod par saisie**, dans `<nom>.schema.ts`, avec son type par `z.infer`. Le même schéma valide le formulaire (`validators.onSubmit`), l'entrée de la server action (`withInput`) et le scénario Cucumber. Pas de seconde validation écrite à la main. | BLOCKER | relecture : validation dupliquée dans un composant ou une action |
| DM-5 | **Port** : quand le domaine a besoin d'un effet ou d'une source, il déclare un type, fonction ou objet de fonctions (ex. `SendContactMessage`, `TerritoireSource`), implémenté dans `implementations/` ou `query/` et branché par le point d'entrée ou l'injection. Jamais un type `*Dependances*`. | BLOCKER | outil : Biome `ports-du-domaine.grit` ; relecture pour un import d'implémentation |
| DM-6 | **Un état = une union discriminée** (ex. `ThrottleDecision`), plutôt qu'un booléen qui conditionne d'autres champs, deux champs qui encodent un seul état, ou un `null` qui cache un état. | WARN | relecture : `rg "\| null\|\?: " src/features/*/domain src/features/*/abilities/*/domain` |
| DM-7 | **Pas de `as` pour fabriquer une valeur du domaine** : on la construit ou on la parse avec son schéma. `as const` reste admis hors des tests du domaine. | WARN | relecture : `rg " as [A-Z]" <fichiers du diff>` |
| DM-8 | **Calibrer** : une feature d'affichage n'a pas besoin de domaine ; une règle qui peut se tromper (filtrer, trier, calculer, limiter un envoi) y va, pure et testée. Ne pas sur-modéliser. | INFO | relecture |

---

## 4. Interface (UI)

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| UI-1 | **Composant humble** : un composant reçoit des valeurs et les affiche. La mise en forme va dans un `.presenter.ts` pur, dans `presenter/`, avec son test ; une règle va dans le domaine. | WARN | relecture : calcul, tri, format de date ou de distance dans un `.tsx` |
| UI-2 | **Page de feature** : `<nom>.page.tsx` dans `ui/` ou `ui/pages/` de son ability, avec sa story `<nom>.page.stories.tsx` à côté. Elle reçoit ses données par props ; c'est la page de `app` (ou du web component) qui les prépare. | BLOCKER | outil : alint `page-avec-story`, `categorie-dans-son-dossier` |
| UI-3 | **Formulaires** avec `@arckit/form` : `useAppForm`, `<form.AppField name>` et les composants `field.*` (`Input`, `Textarea`, `Select`, `Label`, `Error`, `Checkbox`, `CheckboxGroup`, `Combobox`, `Counter`, `SelectedItems`, `Submit`), `validators: { onSubmit: schema }` (DM-4), `onSubmit: handleAction(action)`, `<form onSubmit={handleSubmit(form)}>`. La server action arrive par `useServerAction(inject(KEY), { onSuccess, onError })` de `@/configuration/nextjs/client`. | BLOCKER | relecture : `useState` par champ, `onChange` à la main, validation hors schéma |
| UI-4 | **Accessibilité** : chaque story passe l'analyse d'axe en mode bloquant ; une exception se justifie dans la story qui la porte. | BLOCKER | outil : `pnpm test:stories` |
| UI-5 | **Textes** affichés en français, sans point médian (tournure neutre). | WARN | relecture : `rg "·" <fichiers du diff>` |

---

## 5. Tests (TS)

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| TS-1 | **Une spécification exécutable par ability** : `<ability>.ability.md` (Gherkin en Markdown, mots-clés français) et `<ability>.steps.ts`. Les steps appellent les fonctions de `query/`, `presenter/` et `domain/` avec des données écrites dans le scénario (`inMemoryLieuxSource`, aides de `<feature>.cucumber.ts`), sans réseau. Phrasés uniques entre fichiers. Une feature sans ability qui porte une règle a `<feature>.feature.md` et `<feature>.steps.ts`. Les abilities exemptées sont listées dans `.alint.yml` (`specification-de-l-ability`). | BLOCKER | outil : alint `specification-de-l-ability`, `specification-en-francais` ; `pnpm test:cucumber` |
| TS-2 | **Tests unitaires sur la logique pure seulement**, sans mock ni espion : un test donne des valeurs et vérifie le résultat (ADR-0005). Pas de test unitaire de composant React. Une requête sans logique n'a que son scénario. | BLOCKER | relecture : `rg "vi\.(fn\|mock\|spyOn)\|jest\." <tests du diff>` ; outil dans le domaine |
| TS-3 | **Tests du domaine** : ni `vi.*`, ni `as const`, ni `if`, ni ternaire, ni boucle, ni `let`, ni `.map(` ; pas d'`expect` conditionnel, pas de `.only` ni `.skip`. | BLOCKER | outil : Biome `tests-du-domaine.grit`, `noConditionalExpect`, `useExpect`, `noFocusedTests`, `noSkippedTests` |
| TS-4 | **Un test porte le nom de sa source et vit à côté d'elle** : chaque source du domaine a son `<nom>.spec.ts` (sauf `index.ts`, `ports.ts` et les exceptions de `.alint.yml`), chaque presenter son `.presenter.spec.ts`. Un test s'appelle `.spec.ts(x)` ou `.e2e.ts`, jamais `.test` ni `.integration`. | BLOCKER | outil : alint `un-test-a-cote-de-*`, `presenter-teste`, `tests-executes` |
| TS-5 | **Couverture à 100 %** par fichier de `src/features/**/domain/**` et `src/features/**/presenter/**`. | BLOCKER | outil : `pnpm test:coverage` |
| TS-6 | **Mutation** : Stryker mute les sources du domaine, des presenters et des libraries qui ont un test ; seuil de rupture 88. La CI le lance sur les fichiers modifiés de la PR et chaque nuit sur tout le code. | BLOCKER | outil : `MUTATION_FICHIERS="$(git diff --name-only origin/main...HEAD)" pnpm test:mutation` |
| TS-7 | **Stories** : chaque page de feature, chaque composant de `libraries/ui` et chaque courriel (sauf exceptions de `.alint.yml`) a sa story. Elle s'affiche sans serveur : ses dépendances lui sont fournies par `provide`, avec des implémentations en mémoire ; une action est un `actionTemoin` de `@/libraries/temoin`, qui affiche ce qu'elle reçoit (`Recus`), jamais un espion `fn()`. Un comportement = une story `tags: ['interaction']` avec un `play` et un `name` qui l'énonce ; pour une action : les données envoyées, le succès, l'échec, l'annulation quand elle existe. Les composants du web component ont leurs stories dans `.storybook-wc`. | BLOCKER | outil : alint `page-avec-story`, `composant-de-librairie-avec-story`, `courriel-avec-story` ; `pnpm test:stories`, `pnpm test:interactions` ; relecture pour les comportements oubliés |
| TS-8 | **Bout en bout** avec Playwright : `page.e2e.ts` à côté de son `page.tsx`, `route.e2e.ts` à côté de son `route.ts`, `src/web-components/web-component.e2e.ts` pour le web component. Un test de bout en bout n'importe que `@playwright/test` et `playwright.fixtures.ts`. Chaque `route.ts` de `app` a son `route.spec.ts`, chaque `page.tsx` son `page.spec.tsx` (exceptions dans `.alint.yml`). | BLOCKER | outil : alint `parcours-de-bout-en-bout`, `chaque-route-a-son-test`, `chaque-page-a-son-test`, dependency-cruiser `test-de-bout-en-bout-isole` |

---

## 6. Process et discipline (PR)

| ID   | Règle | Sévérité |
|------|-------|----------|
| PR-1 | **Un incrément = une PR** focalisée sur un cas d'usage, déployable, tests existants verts. Son titre devient le message du commit de squash : il suit les Commits Conventionnels. | BLOCKER |
| PR-2 | **Concevoir d'abord** : présenter le plan ou le modèle et **attendre** la validation avant d'éditer ; une décision à plusieurs options valides devient une question ciblée. | BLOCKER |
| PR-3 | **Vérifier avant de supprimer** : ne rien supprimer sans avoir vérifié qu'un remplaçant existe **et** est branché, sur le site **et** dans le web component. Quand on déplace du code, chercher tous ses consommateurs (`src`, `.storybook`, `.storybook-wc`, `playwright.fixtures.ts`, configuration). | BLOCKER |
| PR-4 | **Gate avant chaque commit** : voir `/gate`. | BLOCKER |
| PR-5 | **Jamais `git add -A`** : indexer des chemins précis. | BLOCKER |
| PR-6 | **Commits** : Commits Conventionnels en français, signés ; branche préfixée (`build/`, `chore/`, `ci/`, `docs/`, `feat/`, `fix/`, `perf/`, `refactor/`, `revert/`, `style/`, `test/`) ; historique linéaire, rebaser sans fusionner `main` ; jamais `--no-verify`. Le corps donne le pourquoi, pas la liste des fichiers. | BLOCKER |
| PR-7 | **Règles d'architecture** : un changement de `biome.json`, `biome/`, `knip.json`, `.alint.yml`, `.dependency-cruiser.cjs`, `.dependency-cruiser.wc.cjs` ou `.dependency-cruiser/` demande une approbation dans la CI (job « Approve architecture rules ») : le signaler dans la PR. Une règle qui change se change aussi ici. | WARN |
| PR-8 | Si GPG échoue (`signing failed`) : ne pas contourner ; la personne déverrouille sa clé, puis on rejoue le même `git commit`. | INFO |
| PR-9 | Un outil qui rend la main en 0 n'a pas toujours fait son travail : `pnpm build:wc` sort en 0 malgré des erreurs de types du plugin dts, à chercher dans sa sortie (`grep -E "TS[0-9]+"`). | INFO |

---

## 7. Choix assumés (DV) : ne pas signaler

> Ces choix sont **décidés**, et certains s'écartent de la Coop de la médiation numérique, dont ce
> référentiel est adapté. Un agent ne les signale **jamais** comme des écarts.

| ID   | Choix | Pourquoi |
|------|-------|----------|
| DV-1 | Le domaine est fait de **schémas Zod, de types et de fonctions pures**, sans type brandé, sans `Result` ni orchestrateur à deux étages. | La carto lit et affiche ; ses règles sont peu nombreuses (ADR-0005). |
| DV-2 | Les **clés d'injection** vivent dans `injection/`, pas dans un dossier `action/` ; une ability n'a ni `action/` ni `.validation.ts`. | Structure imposée par `.alint.yml`. |
| DV-3 | Les **spécifications et les stories** utilisent des implémentations en mémoire (`inMemoryLieuxSource`, `actionTemoin`, style de carte sans tuile). | Pas de base de données : les lieux viennent du Dataspace et sont gardés en mémoire (ADR-0007, ADR-0014). |
| DV-4 | Une page de `app` se construit avec `pageBuilder()` et ses middlewares. | Point d'entrée du dépôt (`src/configuration/nextjs`). |
| DV-5 | Une feature et une ability ont une **entrée `index.ts`** ; `query/` et `ui/` peuvent en avoir une. Une ability **purement serveur** n'en a pas : `count`, `export`, `exporters`, `mediateurs-search` et `lieux-search`. `app` importe son module par son chemin ; seul `exporters/to-csv`, qui ne fait que mettre en forme, passe par l'entrée de la feature. `stats-query` garde son entrée, que celle de sa feature ne réexporte pas. | Règles `entree-d-une-feature` et `entree-d-une-ability`. Réexporté par l'entrée de la feature, un code serveur entrerait dans le web component, qui l'importe (AR-8). |
| DV-6 | Des composants en kebab-case (`contact-action.tsx`) ; des noms d'abilities en anglais. | Admis par alint ; état du dépôt. |
| DV-7 | Les **exceptions listées** dans `.alint.yml` et les tables de `.dependency-cruiser/` : abilities sans spécification, courriels sans story, imports admis. | Décidées et relues ; on ne les re-signale pas. |
| DV-8 | Un composant qui déclenche une server action a un **jumeau `.wc.tsx`** (souvent un lien `mailto:`) au lieu de l'action dans le web component. | Le web component n'a pas de serveur (ADR-0003). |

---

## 8. Ce sur quoi insister (radar)

- Clé ajoutée → fournie sur le site, dans le web component et dans les stories → AR-6.
- Pas de code serveur atteignable par le client ni par le web component ; `next` seulement par les façades → AR-7, AR-8.
- Lieux lus par une source passée en paramètre, Dataspace seulement côté serveur → AR-9.
- État partagé carte et liste en flux RxJS, pas en état impératif → AR-10.
- Un seul schéma Zod par saisie, pour le formulaire, l'action et le scénario → DM-4, UI-3.
- Logique hors des composants, dans un presenter ou le domaine, testée sans mock, couverte à 100 % → UI-1, TS-2, TS-5.
- Une spécification par ability, une story par page, un comportement par story d'interaction → TS-1, TS-7.
- Vérifier le remplaçant avant de supprimer, sur les deux assemblages → PR-3.
- Jamais `git add -A`, gate avant commit, présenter puis attendre → PR-2, PR-4, PR-5.

---

### Maintenance de ce fichier

Quand un retour récurrent apparaît : ajouter une règle **avec ID** dans la bonne section et une ligne
au §8. Quand un outil change (`.alint.yml`, `.dependency-cruiser*`, `biome/`), mettre à jour la règle
qui le cite dans le même commit.
