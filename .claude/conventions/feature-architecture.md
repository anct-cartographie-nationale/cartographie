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
  - **Forme du domaine** : les plugins GritQL de Biome dans `biome/`, branchés par les `overrides`
    de `biome.json` sur les `domain/` et les `action/` des features, lancés par `pnpm biome:ci`. Leurs
    messages citent l'ID de la règle.
  - **Couverture et mutation** : `vitest.domaine.config.mjs` (`pnpm test:coverage`) et
    `stryker.config.mjs` (`pnpm test:mutation`).
  - Une règle qui change se change dans l'outil **et** ici, dans le même commit (PR-7).

---

## 1. Arborescence et nommage (ST)

Les features suivent la structure de la Coop de la médiation numérique.

```text
src/features/<feature>/
├── <sujet>.cucumber.ts          # facultatif : hooks et steps partagés par les spécifications
├── <feature>.feature.md         # feature sans ability qui porte une règle (+ <feature>.steps.ts)
├── domain/                      # modèle pur (§3), partagé par les abilities ; index.ts admis
├── fixtures/                    # données de test en TypeScript
├── middlewares/                 # with-<nom>.ts, à plat
├── action/ · implementations/ · ui/ # dossiers d'ability remontés quand plusieurs abilities s'en servent
└── abilities/<ability>/
    ├── <ability>.ability.md     # spécification Gherkin, en français
    ├── <ability>.steps.ts       # ses steps Cucumber
    ├── action/                  # .key.ts (toute clé d'injection), .validation.ts (schéma de la saisie), .errors.ts, .transfer.ts
    ├── domain/                  # modèle propre à l'ability ; ports.ts pour ses ports ; index.ts admis
    ├── implementations/<technique>/ # email/, rxjs/… : <nom>.<catégorie>.ts ; index.ts admis
    └── ui/{pages,layouts,slots,components,forms,hooks,labels,presenters,search-params,filtres,columns}/
```

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| ST-1 | **Racine d'une feature** : comme dossiers, seuls `abilities`, `action`, `domain`, `fixtures`, `implementations`, `middlewares` (à plat) et `ui` ; comme fichiers, `*.cucumber.ts`, `<feature>.feature.md` et `<feature>.steps.ts`. Aucun fichier n'est posé directement dans `features/`, `libraries/` ou `configuration/`. | BLOCKER | outil : alint `dossiers-d-une-feature`, `racine-d-une-feature`, `dossiers-sans-fichier`, `middlewares-a-plat`, dependency-cruiser `couche-connue` |
| ST-2 | **Racine d'une ability** : sa spécification et ses steps, et les dossiers `action`, `domain`, `implementations` et `ui`. | BLOCKER | outil : alint `dossiers-d-une-feature`, `racine-d-une-ability` |
| ST-3 | **Un dossier, un rôle** : `action/` ne contient que des `.key`, `.validation`, `.errors` et `.transfer` ; `domain/` que des `<nom>.ts` sans catégorie ; `implementations/` un dossier par technique et aucun fichier à sa racine, chaque fichier portant une catégorie : `.query` (lit), `.mutation` (écrit ou envoie), `.transfer` (traduit un format extérieur), `.client`, `.sql`, `.where`, `.select`, `.order-by`, `.payload`, `.params`, `.response`, `.middleware`, `.classeur`, `.adapter`, `.email.tsx`, `.email-fragment.tsx`, et `.stream` (flux) ou `.cache` dans `implementations/rxjs/` seulement. Une catégorie ne vit que dans le dossier de son rôle. | BLOCKER | outil : alint `contrats-d-action`, `domaine`, `nom-d-un-fichier-du-domaine`, `dossiers-sans-fichier-d-une-feature`, `nom-d-une-implementation`, `fixtures`, `categorie-dans-son-dossier`, `categorie-hors-de-son-dossier` |
| ST-4 | **Nommage** : fichiers et dossiers en kebab-case ; un `.tsx` dont l'export principal est un composant est en PascalCase. Dans `libraries/` et `configuration/`, il porte le nom exact du composant, genre compris (`LieuLogo.tsx`, `MapSkeleton.tsx`) ; un fichier sans composant principal (façade, plusieurs composants) reste en kebab-case et figure dans les exceptions de la règle. Les segments de route suivent les conventions de Next. | BLOCKER | outil : alint `nommage`, `composants`, `composant-partage-en-pascal-case`, `dossiers-en-kebab-case`, `segments-de-route` |
| ST-5 | **Entrées** : dans une feature, un `index.ts` n'est admis que dans `domain/` et `implementations/<technique>/` ; ailleurs, on importe le fichier qui définit le symbole. Un `index.ts` ne contient que des réexports nommés, ni code ni directive, jamais `export *`. Une library s'importe par son `index.ts`, en TypeScript pur, ou par l'`index.ts` d'un sujet, que chaque sujet porte ; ses composants vivent dans un sujet. Les exceptions sont les lignes de `.dependency-cruiser/entrees.json`. | BLOCKER | outil : alint `barrels-d-une-feature`, `entree-sans-code`, `entree-d-un-sujet-de-library`, `racine-de-library-en-typescript-pur`, Biome `noReExportAll`, dependency-cruiser `entrees-de-la-library` |
| ST-6 | **Au plus 32 fichiers à plat** par dossier de `src`, tests non comptés : au-delà, regrouper par sujet ou scinder la feature. | BLOCKER | outil : alint `au-plus-32-fichiers` |
| ST-7 | **Jumeau du web component** : un `.wc.ts`, `.wc.tsx` ou `.wc.css` vit à côté du fichier du même nom qu'il remplace à la construction du web component, et personne ne l'importe. | BLOCKER | outil : alint `substitution-du-web-component-*`, dependency-cruiser `jumeau-du-web-component-jamais-importe` |
| ST-8 | Un hook `use-<nom>.ts(x)` commence par `'use client'` (hors `src/web-components`) ; un `.d.ts` vit dans `src/@types`. | BLOCKER | outil : alint `hook-client`, `declarations-de-types` |
| ST-9 | Un orchestrateur d'ability `domain/<ability>.ts` a ses ports à côté de lui, dans `domain/ports.ts`. | BLOCKER | outil : alint `ports-d-un-orchestrateur` |
| ST-10 | **Vocabulaire** : une ability porte un nom d'intention, en français ; français pour le métier, anglais pour la technique (`email/`, `.mutation`). Les scénarios, les steps et les textes affichés sont en français. | INFO | relecture |
| ST-11 | **Police du site** : Marianne, la police du DSFR, ne s'applique qu'au `body` d'une page dont un layout du site porte `data-police-du-site`, jamais en iframe ; ses fichiers woff2 sont les seuls du dépôt, dans `configuration/nextjs/polices`. Le web component et les pages en iframe n'en portent aucune trace (ADR-0015). | BLOCKER | outil : alint `police-du-site`, script `lint:sans-marianne` sur `dist-wc/`, parcours de la liste des lieux en mode iframe |

---

## 2. Dépendances, données et carte (AR)

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| AR-1 | **Une feature n'importe aucune autre feature**, ni `src/app`, ni `src/web-components`. Quand une feature a besoin d'un composant ou d'une valeur d'une autre, elle déclare dans son `action/` la clé et les props qu'elle attend (ex. `CONTACT_ACTION` dans `brand`, `EDIT_LIEU_ACTION` dans `lieux-inclusion-numerique`). La feature qui fournit le composant déclare ses propres props, sans connaître la clé ; TypeScript compare les deux là où un point d'entrée fournit la valeur. | BLOCKER | outil : dependency-cruiser `feature-isolee`, `feature-sans-app`, Biome `noRestrictedImports` |
| AR-2 | **Une ability n'importe aucune autre ability.** Le code commun remonte à la racine de la feature, dans le dossier du même rôle, ou dans la library de son sujet. La racine d'une feature n'importe pas ses abilities. | BLOCKER | outil : dependency-cruiser `ability-isolee`, `racine-d-une-feature-sans-ses-abilities` |
| AR-3 | **Couches** : chaque dossier n'importe que ses couches voisines, de son ability ou de la racine de sa feature, son socle et les lignes de `.dependency-cruiser/couches.json`. Voisines : `domain` → `domain` ; `action` → `domain`, `action` ; `implementations/<technique>` → `domain` et sa propre technique ; `middlewares` → `domain`, `implementations`, `middlewares` ; `ui/<rôle>` → `domain`, les `.key` et `.validation` d'`action`, `ui` ; **jamais `implementations` depuis `ui`**. Un socle par technique et par rôle de `ui/`, dans `SOCLES_DES_COUCHES` ; une technique qui n'y est pas n'a aucun socle. Un `.ts` d'`ui/` n'importe aucun composant. Tout autre import admis est une ligne de table, écrite par cible avec la liste exacte des dossiers qui l'importent. | BLOCKER | outil : dependency-cruiser `couche-*`, `ui-sans-jsx-sans-composant` |
| AR-4 | **Zones** : une library n'importe ni `app`, ni une feature, ni `configuration`, ni `web-components`, et seulement les lignes de `libraries.json` ; un module de configuration n'importe ni `app`, ni une feature, ni `web-components` ; les web components ne sont importés par personne et n'importent pas `app`. Une library est sans feature ; ce qui sert à plusieurs features (clé, hook, flux) vit dans celle de son sujet : `map`, `filtre-de-territoire`, `inclusion-numerique-api`. Il n'y a pas de dossier `shared/`. | BLOCKER | outil : dependency-cruiser `library-sans-metier`, `configuration-sans-metier`, `web-components-*`, alint `zones-de-src` |
| AR-5 | **Les points d'entrée composent.** Une page de `src/app` se construit avec `pageBuilder()` de `@/configuration/nextjs`, ses middlewares (ceux des features et `@arckit/nextjs/page/middlewares`), `withFetch` pour les données et `withClientBinder(KEY, valeur)` pour une injection, puis rend **une** page de feature. Une server action vit dans `src/app/_actions/<feature>/<ability>.action.ts`, construite avec `actionBuilder()` de `@arckit/nextjs/action`, `withInput` sur la `.validation` de l'ability, `withActionLogger` et `withErrorReporter` de `@/configuration/telemetry/*/server`. Le web component compose dans `src/web-components` (pages, layouts, routeur TanStack). **Un point d'entrée importe le fichier qui définit le symbole** : pages, layouts, slots, presenters, filtres, clés, domaine et implémentations d'une feature, jamais ses `components/` ni ses `forms/`. Ce qu'une route ou une action importe est borné par `IMPORTS_D_UNE_ROUTE`, `IMPORTS_D_UNE_SERVER_ACTION` et `.dependency-cruiser/app.json`. | BLOCKER | outil pour les imports (`imports-d-une-route`, `imports-d-une-server-action`, `imports-des-web-components`) ; relecture pour une page de `app` qui porte du balisage ou de la logique au lieu de rendre une page de feature (WARN) |
| AR-6 | **Injection par piqure** : une clé se déclare avec `key` ou `keyFor` de `piqure`, dans le dossier `action/` de son ability ou de sa feature, qu'elle porte ou non une server action, dans la library ou le module de configuration de son sujet si plusieurs features la lisent, ou dans `src/web-components/injection/` si le web component est seul à s'en servir. Elle se lit avec `inject` de `@/libraries/injection`. **Une clé ajoutée se fournit des deux côtés** : pour le site dans `ConfigProvider` (`src/app/config.provider.tsx`) ou par `withClientBinder` dans la page, pour le web component dans `src/web-components/app.tsx` ; et dans les stories qui affichent le composant. Seule exception : une server action, qui n'existe pas dans le web component, où le composant qui la déclenche a un jumeau `.wc.tsx` (ST-7). | BLOCKER | relecture : `rg "provide\((NOM_DE_LA_CLE)" src` doit trouver le site et le web component ; outil pour les stories : dependency-cruiser `cle-sans-story` |
| AR-7 | **Substitution plutôt qu'import de Next.js** : seuls `src/app`, `src/proxy.ts`, `src/libraries/nextjs` et les `middlewares/` importent `next`. Liens, navigation et paramètres de recherche passent par les façades de `@/libraries/nextjs/shim`, remplacées par leurs jumeaux `.wc.tsx` dans le web component. `Link` ne sert qu'à la navigation interne : une adresse externe, un `mailto:` ou un `tel:` passe par `ExternalLink` de `@/libraries/ui/primitives`, ou `ButtonLink` de `@arckit/daisyui`, qui rendent un simple `<a>`. | BLOCKER | outil : dependency-cruiser `confinement (next)` |
| AR-8 | **Pas de code serveur côté client** : un module `'use client'` n'atteint, même indirectement, ni `env.server.ts`, ni `libraries/email`, ni `libraries/lieux-cache`, ni un `.server.ts`, ni la journalisation. Ne pas réexporter de code serveur depuis un fichier que le web component importe : il entrerait dans le composant publié et casserait à son chargement. | BLOCKER | outil : dependency-cruiser `client-sans-serveur`, `pnpm lint:imports:wc` ; relecture pour un `index.ts` qui mêle client et serveur |
| AR-9 | **Données** : le Dataspace ne s'appelle que depuis le serveur, par `inclusionNumeriqueFetchApi()` de `libraries/inclusion-numerique-api`. Les lieux se lisent dans le cache mémoire de `libraries/lieux-cache` : une requête reçoit sa source en paramètre (`fetchLieuxFrom(source)`), le point d'entrée lui passe `lieuxSource`, les spécifications `inMemoryLieuxSource`. Une transformation des données du Dataspace vit dans `libraries/inclusion-numerique-api/transfer/` avec son test. Un état global du serveur passe par `sharedAcrossBundles`. | BLOCKER | relecture : `rg "fetch\(" src/features` ; outil : alint `transfert-teste` |
| AR-10 | **Carte réactive** : un état partagé entre la carte et la liste est un flux RxJS (`src/libraries/map/streams/`, ou un `.stream.ts` dans `implementations/rxjs/`), consommé par `Subscribe`, `useSubscribe` ou `useTap` de `@/libraries/reactivity`. Pas d'état impératif tenu à côté d'un flux ; un effet sur la carte passe par un abonnement. | WARN | relecture : `useState`/`useEffect` qui recopie un flux ou commande la carte |
| AR-11 | **Pas d'affichage côté Node** : les domaines, les implémentations, les steps, la racine d'une library et les entrées serveur de la configuration n'atteignent, même indirectement, ni `@arckit/daisyui` ni une feuille de style. La logique qu'un scénario exécute vit donc hors des composants. | BLOCKER | outil : dependency-cruiser `node-sans-composant-ni-css` |

---

## 3. Domaine (DM)

> **À satisfaire avant de coder le domaine.** Le domaine de la carto est léger : des schémas Zod, des
> types et des fonctions pures. `domain-modeler` répond à chaque point et fait valider le modèle.

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| DM-1 | **Domaine pur** : il n'importe que lui-même, `zod`, `libraries/model`, `libraries/result` et, par une ligne de `couches.json`, le référentiel pur `libraries/collectivites`. Il ne contient pas de JSX. | BLOCKER | outil : dependency-cruiser `couche-domain-*`, alint `domaine` |
| DM-2 | **Horloge en entrée** : l'instant entre par un paramètre (`maintenant: Date`, ou `now: number`) ; ni `new Date()` ni `Date.now()` dans `domain/`. Le point d'entrée lit l'horloge. | BLOCKER | outil : Biome `domaine-pur.grit` |
| DM-3 | **Ni exception, ni classe, ni valeur par défaut** dans le domaine : ni `throw`, ni `try`, ni `.catch(fonction)`, ni `.then(ok, ko)`, ni paramètre ou déstructuration par défaut. Une issue prévue est une valeur de retour (union discriminée). | BLOCKER | outil : Biome `domaine-pur.grit` |
| DM-4 | **Un schéma Zod par saisie**, dans `action/<ability>.validation.ts`. Le vocabulaire de la saisie (listes de choix) et son type vivent dans le domaine, que la validation importe. Le même schéma valide le formulaire (`validators.onSubmit`), l'entrée de la server action (`withInput`) et le scénario Cucumber. Pas de seconde validation écrite à la main. | BLOCKER | relecture : validation dupliquée dans un composant ou une action |
| DM-5 | **Port** : quand le domaine a besoin d'un effet ou d'une source, il déclare un type, fonction ou objet de fonctions dans `domain/ports.ts`, implémenté dans `implementations/` et branché par le point d'entrée ou l'injection. Jamais un type `*Dependances*`. | BLOCKER | outil : Biome `ports-du-domaine.grit` ; relecture pour un import d'implémentation |
| DM-6 | **Un état = une union discriminée** (ex. `ThrottleDecision`), plutôt qu'un booléen qui conditionne d'autres champs, deux champs qui encodent un seul état, ou un `null` qui cache un état. Aucun type du domaine n'admet `null` : une absence légitime est une propriété facultative, et une exception justifiée s'écrit dans `biome.json`. | BLOCKER | outil : Biome `domaine-immuable.grit` pour `null` ; relecture pour les booléens et les champs facultatifs : `rg "\?: " src/features/*/domain src/features/*/abilities/*/domain` |
| DM-7 | **Pas de `as` pour fabriquer une valeur du domaine** : on la construit ou on la parse avec son schéma. `as const` reste admis hors des tests du domaine. | WARN | relecture : `rg " as [A-Z]" <fichiers du diff>` |
| DM-8 | **Calibrer** : une feature d'affichage n'a pas besoin de domaine ; une règle qui peut se tromper (filtrer, trier, calculer, limiter un envoi) y va, pure et testée. Ne pas sur-modéliser. | INFO | relecture |
| DM-9 | **Types brandés** : une valeur qui a sa propre règle de validation (courriel, lien d'un lieu, code de territoire) se définit avec `defineModel` de `libraries/model` et se crée par son constructeur ; la `.validation` compose son `.schema`. Un texte libre reste une chaîne. | BLOCKER | relecture : `rg -g "**/action/*.ts" "z\.(email\|url)\(" src/features` |
| DM-10 | **Orchestrateur** d'une ability qui écrit, dans `domain/<ability>.ts` : ses ports d'abord, puis **un objet** d'entrée, avec `maintenant: Date` si l'instant compte ; il rend un `Result` de `libraries/result` qui porte sa **décision** (ce qui a été transmis, programmé ou ignoré). Les implémentations lisent ou écrivent, sans rien décider. Une panne imprévue (SMTP) lève et remonte au point d'entrée, donc à Sentry. | BLOCKER | outil : alint `ports-d-un-orchestrateur` ; relecture pour le reste |
| DM-11 | **Domaine immuable** : toute propriété d'un type est `readonly`, et aucune fonction ne modifie ce qu'elle reçoit ni ce qu'elle construit : ni affectation, ni `delete`, ni méthode qui modifie (`push`, `sort`, `set`…). On rend une nouvelle valeur, avec `toSorted`, `reduce` ou `Map.groupBy`. | BLOCKER | outil : Biome `domaine-immuable.grit` |
| DM-12 | **Erreurs** : celles que le domaine prévoit sont toutes dans `domain/errors.ts`, celui de l'ability, ou celui de la feature si plusieurs abilities les partagent. Chacune est un type `{ readonly _tag: '…' }` et sa fonction de construction : ni constante, ni littéral écrit sur place, ni classe, ni chaîne. Leur union, `EchecDe<NomDeLAbility>`, y est déclarée, et l'orchestrateur la rend dans son `Result` (DM-10). | BLOCKER | outil : alint `erreurs-du-domaine` ; relecture pour la forme |
| DM-13 | **Toute saisie est bornée** : dans une `.validation` d'`action/` et dans un type brandé du domaine (DM-9), chaque texte (`z.string`, `z.url`, `z.email`) et chaque liste (`z.array`, même d'un `z.enum`, que des doublons allongent) a une longueur maximale, `.max()` ou `.length()`, posée avant toute transformation. Repères : 500 caractères pour un nom ou un titre, 5 000 pour un texte long ou un lien avec ses filtres, 254 pour une adresse e-mail. Le message d'un champ que la personne remplit est en français et s'affiche sous ce champ. Les paramètres de recherche des routes suivent la même règle dans leur schéma de `libraries/`, hors du plugin. | BLOCKER | outil : Biome `saisies-bornees.grit` ; relecture pour le message et les schémas de `libraries/` |

---

## 3 bis. Style du code (CS)

| ID | Règle | Sévérité | Détection |
|---|---|---|---|
| CS-1 | **Zéro `let`, zéro `else`, zéro boucle** : une valeur se calcule en `const`, par retour anticipé, ternaire, table, `map`, `filter`, `flatMap`, `reduce` ou `find`. | BLOCKER | outil : Biome `style-declaratif.grit`, sauf les fichiers que `biome.json` exclut : deux boucles qui ne font que produire un effet sur le DOM ou la carte |
| CS-2 | **Zéro `as`** (sauf `as const`) et **zéro `!`** : annoter la valeur, la lire avec un schéma Zod ou la construire. | BLOCKER | outil : Biome `style-declaratif.grit`, `noNonNullAssertion`, sauf `libraries/collections/object.ts` et `libraries/nextjs/shared-across-bundles.ts`, dont TypeScript ne sait pas suivre les clés |
| CS-3 | **Aucun commentaire, aucune suppression d'outil** (`biome-ignore`, `@ts-expect-error`) dans `src` : le raisonnement va dans le commit ou un ADR, une exception dans la configuration. | BLOCKER | outil : alint `pas-de-commentaire`, `pas-de-contournement-des-outils` |
| CS-4 | **Des tables plutôt que des cascades** de conditions ; on extrait une fonction pour **nommer**, pas pour la taille. | INFO | relecture |
| CS-5 | **Zéro mutation** hors du domaine aussi (DM-11) : on construit une nouvelle valeur. Restent admis ce qui n'existe que pour être modifié : un cache, une référence React, le DOM, la carte, un `URLSearchParams` ou des `Headers` construits sur place. | WARN | relecture : `push(`, `splice(`, une affectation à une propriété |

## 4. Interface (UI)

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| UI-1 | **Composant humble** : un composant reçoit des valeurs et les affiche. La mise en forme va dans un `.presenter.ts` pur, dans `ui/presenters/`, avec son test ; une règle va dans le domaine. | WARN | relecture : calcul, tri, format de date ou de distance dans un `.tsx` |
| UI-2 | **Page de feature** : `<Nom>Page.tsx` dans `ui/pages/`, avec sa story `<Nom>Page.stories.tsx` à côté. Elle reçoit ses données par props ; c'est la page de `app` (ou du web component) qui les prépare. | BLOCKER | outil : alint `pages`, `page-avec-story` |
| UI-3 | **Formulaires** avec `@arckit/form` : `useAppForm`, `<form.AppField name>` et les composants `field.*` (`Input`, `Textarea`, `Select`, `Label`, `Error`, `Checkbox`, `CheckboxGroup`, `Combobox`, `Counter`, `SelectedItems`, `Submit`), `validators: { onSubmit: schema }` (DM-4), `onSubmit: handleAction(action)`, `<form onSubmit={handleSubmit(form)} noValidate>` : les messages du navigateur ne suivent pas la langue du site. La server action arrive par `useServerAction(inject(KEY), { onSuccess, onError })` de `@/configuration/nextjs/client`. | BLOCKER | outil : alint `formulaire-sans-validation-du-navigateur` ; relecture : `useState` par champ, `onChange` à la main, validation hors schéma |
| UI-4 | **Accessibilité** : chaque story passe l'analyse d'axe en mode bloquant, taille des cibles comprise ; une exception se justifie dans la story qui la porte. Elle garde ses contrastes en thème sombre, tient dans 320 px avec et sans texte espacé, ne coupe pas un texte espacé, et chaque arrêt de tabulation a un nom et un contour de focus entier. Un texte est dans un paragraphe, une liste ou un titre ; un tableau a un nom, et ses `th` un `scope`. Une carte s'affiche avec `MapLibre` de `@/libraries/ui/map`, en français. Un message affiché sans rechargement est annoncé (`role='status'` ou `'alert'`) ; une dérogation s'inscrit dans `.storybook/accessibilite.setup.ts` et se justifie dans l'ADR-0014. Son HTML passe aussi au validateur du W3C ; seul un écart dû à une dépendance s'écarte, en la nommant dans `.storybook/validite-du-html.reporter.ts`. | BLOCKER | outil : `pnpm test:stories`, alint `carte-en-francais` ; relecture pour les annonces |
| UI-5 | **Textes** affichés en français, sans point médian (tournure neutre). | WARN | relecture : `rg "·" <fichiers du diff>` |
| UI-6 | **`ui/` par rôle** : `pages/` (`<Nom>Page.tsx`), `layouts/` (`<Nom>Layout.tsx`), `slots/` (`<Nom>.slot.tsx`, composant qu'un point d'entrée injecte dans une autre feature, une page ou un layout), `components/` (`<Nom>.tsx`), `forms/` (`<Nom>Form.tsx`, `<Nom>Fields.tsx`, `<Nom>Field.tsx`, `<Nom>ComboBox.tsx` et leurs `.validation`, `.form-options`, `.form-data`), `hooks/` (`use-<nom>.ts`), `labels/` (`.labels.ts(x)`), `presenters/` (`.presenter.ts`), `search-params/` (`.search-params.ts`), `filtres/` (`.filtre.ts`), `columns/` (`.columns.ts(x)`). Un jumeau `.wc` est admis à côté de son original. Un slot n'est injecté que par un point d'entrée : aucun autre composant ne l'importe. | BLOCKER | outil : alint `pages`, `layouts`, `slots`, `composants`, `formulaires`, `hooks`, `libelles`, `presenters-d-une-ui`, `etat-d-url`, `filtres`, `colonnes`, dependency-cruiser `slot-injecte-par-un-point-d-entree` |
| UI-7 | **Échecs d'action en vocabulaire fermé** : la clé d'une server action déclare les codes d'échec qu'elle peut rendre, `actionBuilder()` rend `internal-error` pour toute exception ; la phrase affichée vit dans `ui/labels/<ability>-echecs.labels.ts`, un enregistrement typé par ces codes, et le formulaire affiche `ECHECS[code]`. Aucune phrase d'échec dans un composant, aucun texte d'exception dans un résultat. | BLOCKER | relecture ; `tsc` refuse un code sans phrase |
| UI-8 | **Un titre par page** : une page de `app` qui affiche un contenu exporte `metadata` avec un `title`, ou `generateMetadata`. Une page qui ne fait que rediriger figure dans les exceptions de la règle. | BLOCKER | outil : alint `titre-de-page` |
| UI-9 | **Un message qui refuse un format donne un exemple de saisie** (RGAA 11.11) : « Adresse e-mail invalide. Exemple : nom@domaine.fr ». | BLOCKER | outil : alint `exemple-dans-les-messages-d-erreur` |

---

## 5. Tests (TS)

| ID   | Règle | Sévérité | Détection |
|------|-------|----------|-----------|
| TS-1 | **Une spécification exécutable par ability** : `<ability>.ability.md` (Gherkin en Markdown, mots-clés français) et `<ability>.steps.ts`. Les steps appellent les fonctions de la feature (`domain/`, `action/`, `implementations/`, `ui/presenters/`) avec des données écrites dans le scénario (`inMemoryLieuxSource`, aides de `<feature>.cucumber.ts`), sans réseau. Phrasés uniques entre fichiers. Une feature sans ability qui porte une règle a `<feature>.feature.md` et `<feature>.steps.ts`. Aucune ability n'en est exemptée ; une règle qui ne tient qu'à l'affichage renvoie à la story d'interaction qui l'exécute. | BLOCKER | outil : alint `specification-de-l-ability`, `specification-en-francais` ; `pnpm test:cucumber` |
| TS-2 | **Tests unitaires sur la logique pure seulement**, sans mock ni espion : un test donne des valeurs et vérifie le résultat (ADR-0005). Pas de test unitaire de composant React. Une requête sans logique n'a que son scénario. | BLOCKER | relecture : `rg "vi\.(fn\|mock\|spyOn)\|jest\." <tests du diff>` ; outil dans le domaine |
| TS-3 | **Tests du domaine** : ni `vi.*`, ni `as const`, ni `if`, ni ternaire, ni boucle, ni `let`, ni `.map(` ; pas d'`expect` conditionnel, pas de `.only` ni `.skip`. | BLOCKER | outil : Biome `tests-du-domaine.grit`, `noConditionalExpect`, `useExpect`, `noFocusedTests`, `noSkippedTests` |
| TS-4 | **Un test porte le nom de sa source et vit à côté d'elle** : chaque source du domaine a son `<nom>.spec.ts` (sauf `index.ts`, `ports.ts` et les exceptions de `.alint.yml`), chaque presenter son `.presenter.spec.ts`, chaque `.validation` et chaque `.transfer` le sien. Un test s'appelle `.spec.ts(x)` ou `.e2e.ts`, jamais `.test` ni `.integration`. | BLOCKER | outil : alint `un-test-a-cote-de-*`, `presenter-teste`, `contrat-d-action-teste`, `traduction-testee`, `tests-executes` |
| TS-5 | **Couverture à 100 %** par fichier de `domain/`, des presenters et des `.validation` et `.transfer` d'`action/`. | BLOCKER | outil : `pnpm test:coverage` |
| TS-6 | **Mutation** : Stryker mute les sources du domaine, d'`action/`, d'`implementations/<technique>/`, d'`ui/` et des libraries qui ont un test ; seuil de rupture 90. La CI le lance sur les fichiers modifiés de la PR et chaque nuit sur tout le code. | BLOCKER | outil : `MUTATION_FICHIERS="$(git diff --name-only origin/main...HEAD)" pnpm test:mutation` |
| TS-7 | **Stories** : chaque page de feature, chaque composant des `libraries` (hors gabarits de courriel et doublures de test) et chaque courriel (sauf exceptions de `.alint.yml`) a sa story. Elle s'affiche sans serveur : ses dépendances lui sont fournies par `provide`, avec des implémentations en mémoire ; une action est un `actionTemoin` de `@/libraries/temoin`, qui affiche ce qu'elle reçoit (`Recus`), jamais un espion `fn()`. Un comportement = une story `tags: ['interaction']` avec un `play` et un `name` qui l'énonce ; pour une action : les données envoyées, le succès, l'échec, l'annulation quand elle existe. Un écran qui s'ouvre, se ferme ou change teste aussi où va le focus ; un menu, une liste ou une fenêtre se teste au clavier ; un message qui apparaît se teste par son rôle (`status`, `alert`). Les composants du web component ont leurs stories dans `.storybook-wc`. | BLOCKER | outil : alint `page-avec-story`, `composant-de-librairie-avec-story`, `courriel-avec-story` ; `pnpm test:stories`, `pnpm test:interactions` ; relecture pour les comportements oubliés |
| TS-8 | **Bout en bout** avec Playwright : `page.e2e.ts` à côté de son `page.tsx`, `route.e2e.ts` à côté de son `route.ts`, `src/web-components/web-component.e2e.ts` pour le web component. Un test de bout en bout n'importe que `@playwright/test` et `playwright.fixtures.ts`. Les pages du plan du site passent d'elles-mêmes le contrôle d'accessibilité, dans `plan-du-site/page.e2e.ts` ; une page à paramètres au gabarit nouveau l'ajoute dans son test : `expect(await defautsDAccessibilite(page)).toEqual([])`, une fois son contenu affiché. Chaque `route.ts` de `app` a son `route.spec.ts`, chaque `page.tsx` son `page.spec.tsx` (exceptions dans `.alint.yml`). | BLOCKER | outil : alint `parcours-de-bout-en-bout`, `chaque-route-a-son-test`, `chaque-page-a-son-test`, dependency-cruiser `test-de-bout-en-bout-isole` |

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
| DV-1 | Le modèle complet du domaine (DM-9, DM-10) ne s'impose qu'aux **abilities qui écrivent** ; une ability de lecture se contente de types et de fonctions pures. | La carto lit et affiche surtout ; ce modèle protège une décision, pas un affichage (ADR-0005). |
| DV-2 | Toutes les **clés d'injection** vivent dans `action/`, y compris celles qui ne portent pas une server action, alors que la Coop n'y range que des server actions. | La carto injecte aussi des sources, des flux et des composants, parce que deux assemblages partagent ses features (ADR-0003). |
| DV-3 | Les **spécifications et les stories** utilisent des implémentations en mémoire (`inMemoryLieuxSource`, `actionTemoin`, style de carte sans tuile). | Pas de base de données : les lieux viennent du Dataspace et sont gardés en mémoire (ADR-0007, ADR-0014). |
| DV-4 | Une page de `app` se construit avec `pageBuilder()` et ses middlewares. | Point d'entrée du dépôt (`src/configuration/nextjs`). |
| DV-6 | Un jumeau `.wc.ts(x)` est admis à côté de son original dans `implementations/` et dans chaque rôle d'`ui/`. | Substitution du web component (ST-7). |
| DV-7 | Les **exceptions listées** dans `.alint.yml` et les tables de `.dependency-cruiser/` : abilities sans spécification, courriels sans story, imports admis. | Décidées et relues ; on ne les re-signale pas. |
| DV-8 | Un composant qui déclenche une server action a un **jumeau `.wc.tsx`** (souvent un lien `mailto:`) au lieu de l'action dans le web component. | Le web component n'a pas de serveur (ADR-0003). |

---

## 8. Ce sur quoi insister (radar)

- Clé ajoutée → fournie sur le site, dans le web component et dans les stories → AR-6.
- Pas de code serveur atteignable par le client ni par le web component ; `next` seulement par les façades → AR-7, AR-8.
- Lieux lus par une source passée en paramètre, Dataspace seulement côté serveur → AR-9.
- État partagé carte et liste en flux RxJS, pas en état impératif → AR-10.
- Un seul schéma Zod par saisie, pour le formulaire, l'action et le scénario → DM-4, UI-3.
- Domaine immuable, sans `null`, erreurs dans `errors.ts` → DM-6, DM-11, DM-12.
- Logique hors des composants, dans un presenter ou le domaine, testée sans mock, couverte à 100 % → UI-1, TS-2, TS-5.
- Une spécification par ability, une story par page, un comportement par story d'interaction → TS-1, TS-7.
- Vérifier le remplaçant avant de supprimer, sur les deux assemblages → PR-3.
- Jamais `git add -A`, gate avant commit, présenter puis attendre → PR-2, PR-4, PR-5.

---

### Maintenance de ce fichier

Quand un retour récurrent apparaît : ajouter une règle **avec ID** dans la bonne section et une ligne
au §8. Quand un outil change (`.alint.yml`, `.dependency-cruiser*`, `biome/`), mettre à jour la règle
qui le cite dans le même commit.
