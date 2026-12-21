<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

Consignes pour les agents qui travaillent dans ce dépôt. Elles valent aussi pour toute personne qui y contribue.

## Le projet

La Cartographie nationale des lieux d'inclusion numérique affiche les lieux d'inclusion numérique de France. Les données viennent de l'API du Dataspace de l'ANCT (Agence nationale de la cohésion des territoires).

Le même code produit deux choses :

- **le site**, une application Next.js, déployée chez Scaleway ;
- **le web component** `<cartographie-inclusion-numerique>`, construit avec Vite et publié sur npm.

Les décisions d'architecture et leurs raisons sont dans [`docs/decisions`](./docs/decisions/README.md).

## Commandes

Node.js, dans la version de `.node-version`, et pnpm, dans la version de `packageManager`.

```bash
pnpm dev                  # site sur http://localhost:3000
pnpm dev:wc               # web component, dans sa page de démonstration
pnpm dev:email            # aperçu des courriels
pnpm build                # construction du site
pnpm build:wc             # construction du web component, dans dist-wc/
```

```bash
pnpm test -- --run        # tests unitaires, une fois (sans --run : en continu)
pnpm test --run <f>       # un seul fichier (avec --, Vitest lance toute la suite)
pnpm test:coverage        # tests unitaires avec leur couverture, dans coverage/
pnpm test:cucumber        # spécifications exécutables des abilities (*.ability.md), en mémoire
pnpm test:e2e             # tests Playwright : le site sur le port 3000, le web component sur le 5173
pnpm test:infra           # tests de nginx sur l'image Docker, après pnpm build
```

```bash
pnpm storybook            # Storybook sur http://localhost:6006
pnpm build-storybook      # Storybook statique, dans storybook-static/
pnpm test:storybook-publie  # chaque story du Storybook statique, servi sur le port 6116, après pnpm build-storybook
pnpm test:stories         # toutes les stories dans Chromium : rendu, interactions, accessibilité et validité du HTML
pnpm test:stories:captures  # les mêmes sans les interactions, avec les captures comparées à captures/
pnpm test:interactions    # les seules stories étiquetées 'interaction' ; --coverage pour leur couverture
```

Les stories demandent Chromium : `pnpm exec playwright install chromium`. Le validateur HTML du W3C demande Java ; sans lui, le HTML n'est pas validé en local, et la CI le fait. `--update` refait les captures de référence ; elles ne vont pas dans git.

```bash
pnpm code:check           # corrige le style avec Biome, et vérifie la configuration de nginx
pnpm biome:ci             # vérifie le style, sans corriger
pnpm tsc                  # types
pnpm lint:architecture    # imports (dependency-cruiser) et arborescence (alint)
pnpm lint:structure       # arborescence et nommage seuls (alint, .alint.yml)
pnpm lint:adr             # décisions d'architecture (mdbook-lint et markdownlint)
pnpm lint:commit          # messages de commit depuis main
pnpm lint:historique      # absence de commits de fusion
pnpm lint:workflows       # workflows GitHub (actionlint et zizmor), avec Docker
pnpm lint:sans-marianne   # absence de Marianne et de fichier de police dans dist-wc/, après pnpm build:wc
```

```bash
pnpm docs:build           # site de documentation, dans docs/site/dist
pnpm docs:dev             # le même, sur http://localhost:4321
pnpm docs:collect         # seulement son contenu
```

## Architecture

### Arborescence

- `src/app/` : points d'entrée de Next.js
  - `(main)/(with-map)/` : pages avec la carte ; `(main)/(full-page)/` : listes et fiches, sans la carte
  - `(integration)/` : générateur de code d'intégration ; `(legal)/` : pages légales, en MDX, et plan du site
  - `api/` : API du site, que le web component appelle aussi ; `_actions/` : server actions
  - `cartographie/` : redirections des anciennes adresses
- `src/web-components/` : points d'entrée du web component, avec son routeur TanStack ; `index.ts` déclare la balise et lui fournit l'API HTTP et la carte, `configuration.ts` lit les attributs de la balise, `injection/` contient ses clés propres, `demo/` contient la page de démonstration
- `src/features/` : capacités métier, découpées en `abilities/`
- `src/libraries/` : bibliothèques techniques, sans feature ; ce qui sert à plusieurs features vit dans celle de son sujet (`map`, `filtre-de-territoire`…)
- `src/configuration/` : branchement de Next.js et de la télémétrie
- `src/generated/` : code généré, hors de git
- `src/env.client.ts`, `src/env.server.ts` : variables d'environnement, validées à leur lecture ; celles du serveur par Zod, celles du client par des fonctions pures, pour que le navigateur ne charge pas Zod
- `accessibilite/` : contrôles d'accessibilité communs aux stories et aux tests de bout en bout
- `infrastructure/` : ressources Scaleway (OpenTofu) et configuration de nginx
- `docs/` : documentation ; `docs/site` est généré et ignoré par git

### Règles d'imports

`pnpm lint:architecture` les vérifie. Les principales :

- une feature n'importe ni une autre feature, ni `src/app` ;
- une ability n'importe aucune autre ability ;
- le domaine d'une feature n'importe que lui-même, Zod, `libraries/model`, `libraries/result` et, par une ligne de `couches.json`, le référentiel pur `libraries/collectivites` ;
- l'interface d'une feature n'importe pas ses implémentations ;
- un point d'entrée importe le fichier qui définit le symbole, pas une entrée de feature ;
- une bibliothèque s'importe par son `index.ts` ou celui d'un de ses sujets, et n'importe que celles déclarées pour elle dans `.dependency-cruiser.cjs` ;
- le web component n'importe pas `src/app`.

### Règles d'arborescence

`pnpm lint:structure` vérifie `.alint.yml` : dossiers admis, nommage, catégories rangées dans leur dossier, un test à côté de chaque source du domaine, une story à côté de chaque page de feature, de chaque courriel et de chaque composant des libraries, une spécification par ability. L'existant qui n'y satisfait pas encore est listé en négation (`!chemin`) dans la règle concernée : qui ajoute le test, la story ou la spécification retire la ligne.

### Structure d'une feature

Elle suit celle de la Coop de la médiation numérique :

```text
src/features/<feature>/
├── domain/             # facultatif : modèle pur
├── middlewares/        # facultatif : middlewares de pages et de routes
├── action/ ui/ implementations/  # facultatifs : code commun à plusieurs abilities
└── abilities/<ability>/
    ├── action/         # clés d'injection, validation des saisies
    ├── domain/         # modèle et ports de l'ability
    ├── implementations/<technique>/  # email/, rxjs/…
    └── ui/             # pages, layouts, slots, components, forms, hooks, labels, presenters…
```

| Type                                    | Nom                                                            | Exemple                               |
| --------------------------------------- | -------------------------------------------------------------- | ------------------------------------- |
| Page                                    | `ui/pages/<Nom>Page.tsx`                                       | `LieuxAutourPage.tsx`                 |
| Formulaire                              | `ui/forms/<Nom>Form.tsx`                                       | `ContactForm.tsx`                     |
| Composant injecté par un point d'entrée | `ui/slots/<Nom>.slot.tsx`                                      | `ContactAction.slot.tsx`              |
| Presenter                               | `ui/presenters/<nom>.presenter.ts`                             | `contact-mailto.presenter.ts`         |
| Libellés                                | `ui/labels/<nom>.labels.ts`                                    | `envoyer-un-message-echecs.labels.ts` |
| Clé d'injection                         | `action/<nom>.key.ts`                                          | `envoyer-un-message.key.ts`           |
| Saisie validée                          | `action/<nom>.validation.ts`                                   | `envoyer-un-message.validation.ts`    |
| Envoi, lecture, flux                    | `implementations/<technique>/<nom>.{mutation,query,stream}.ts` | `envoyer-un-message.mutation.ts`      |
| Test unitaire                           | `<nom>.spec.ts`                                                | `filter-lieux.spec.ts`                |
| Story                                   | `<nom>.stories.tsx`                                            | `ContactAction.slot.stories.tsx`      |
| Test de bout en bout                    | `<nom>.e2e.ts`                                                 | `page.e2e.ts`                         |

Le détail des règles est dans [`.claude/conventions/feature-architecture.md`](./.claude/conventions/feature-architecture.md).

À l'intérieur d'une feature, les imports sont relatifs. Les autres imports depuis `src/` passent par l'alias `@/`.

### Web component : substitution ou injection

Quand Vite construit le web component, un fichier `.wc.ts(x)` remplace le fichier du même nom (`vite-plugin-file-replacement.ts`). Par exemple, `navigation.wc.tsx` remplace `navigation.tsx` et utilise TanStack Router au lieu de Next.js.

| Besoin                                                              | Moyen                                           |
| ------------------------------------------------------------------- | ----------------------------------------------- |
| Liens, navigation, paramètres de recherche                          | substitution, dans `src/libraries/nextjs/shim/` |
| Variables d'environnement du client                                 | substitution, `src/env.client.wc.ts`            |
| Adresse de l'API, filtre de territoire, position, mesure d'audience | injection                                       |

Ne jamais importer `next/link` ou `next/navigation` depuis une feature : passer par les façades. Ne pas réexporter de code serveur depuis un fichier que le web component importe : il entrerait dans le composant publié, et casserait à son chargement.

### Injection de dépendances

Avec [piqure](https://github.com/Gnuk/piqure) :

```ts
export const API_BASE_URL = key<string>('api-base-url');

provide(API_BASE_URL, '/api');

const baseUrl = inject(API_BASE_URL);
```

Une clé est déclarée par ce qui la lit : une feature, dans `action/`, ou la bibliothèque de son sujet ; celle du rapporteur d'erreurs est dans `src/configuration/telemetry`. Quand une feature a besoin d'un composant d'une autre, elle déclare la clé et les props attendues ; l'autre feature déclare les siennes, et TypeScript les compare là où le point d'entrée appelle `provide`. Le site fournit les valeurs dans `ConfigProvider` (`src/app/config.provider.tsx`), le web component dans `src/web-components/app.tsx`, depuis les attributs de sa balise. Une clé ajoutée se fournit des deux côtés, sauf les clés propres au web component, dans `src/web-components/injection/`.

### Carte réactive

L'état de la carte vit dans des flux RxJS, et la vue en découle. Les flux de la carte sont dans `src/libraries/map/streams/` (`map$`, `zoom$`, `vue$`, `hoveredLieu$`…). Pour les consommer : `Subscribe`, `useSubscribe` et `useTap`, dans `src/libraries/reactivity`. Pour un nouvel état partagé entre la carte et la liste, ajouter un flux plutôt qu'un état impératif.

### Données

- Le serveur charge tous les lieux en mémoire au démarrage (`src/libraries/lieux-cache`). L'import des données les fait recharger par `POST /api/cache/reset`.
- Les appels au Dataspace passent par `inclusionNumeriqueFetchApi()`, dans `src/libraries/inclusion-numerique-api/`, au format PostgREST et depuis le serveur seulement.
- Next.js charge un même module dans plusieurs couches du serveur : un état global du serveur passe par `sharedAcrossBundles`.

### Plan du site

`pnpm generate:plan-du-site`, lancé à l'installation, par `pnpm dev` et par `pnpm build`, lit le titre de chaque page à adresse fixe et écrit `src/generated/plan-du-site.ts`. La page `/plan-du-site` et `sitemap.xml` en partent, et y ajoutent les régions et les départements. Une page ajoutée y entre donc d'elle-même ; celle qui n'y a pas sa place s'exclut dans `scripts/plan-du-site/pages-du-site.mjs`. La génération échoue si le titre d'une page est introuvable. Elle passe par `prepare` et non `postinstall`, qui s'exécuterait chez ceux qui installent le paquet npm.

### Police

Le site s'affiche en Marianne, la police du DSFR, chargée par `next/font/local` depuis `src/configuration/nextjs/polices`, sans préchargement. Le document déclare la variable `--font-marianne`, et `globals.css` l'applique au `body` quand un layout du site porte l'attribut `data-police-du-site` : les portails, montés sous le `body`, la reçoivent aussi. Les conditions du DSFR la réservent aux sites en .gouv.fr : le web component et les pages en iframe (`?integration=iframe`) gardent la police du système, et les pages d'erreur aussi ; en iframe, les liens légaux du pied de page s'ouvrent dans un nouvel onglet. Ne jamais nommer Marianne dans `globals.wc.css` ni dans un composant que le web component affiche. Voir [l'ADR de la police](./docs/decisions/0015-police-marianne-sur-le-site-seulement.md).

### Télémétrie

Erreurs dans Sentry, requêtes journalisées par nginx, événements applicatifs par pino : voir [`docs/observabilité.md`](./docs/observabilité.md). Le code utilise le rapporteur de `src/configuration/telemetry`, pas Sentry directement.

## Tests

La logique est extraite dans des fonctions pures, et ce sont elles qui sont testées. Jamais de mock ni d'espion : un test donne des valeurs et vérifie le résultat. Les composants React n'ont pas de test unitaire ; les parcours sont testés avec Playwright, à côté des pages.

### Tests de bout en bout

- Après un clic qui change de page, attendre la nouvelle adresse avec `page.waitForURL` avant toute assertion sur la page : sur un runner chargé, l'ancienne page reste affichée plusieurs secondes, et ses éléments répondent à la place de la nouvelle.
- Chercher un lien ou un bouton dans son repère (fil d'Ariane, navigation, liste), et pas dans toute la page : la carte porte aussi des liens au nom des régions, des départements et des lieux.
- Sur une branche, le job Burn-in E2E rejoue cinq fois, sans nouvel essai, les tests de bout en bout que la branche modifie, ou dont elle modifie une dépendance (`playwright test --only-changed`). Un test instable y échoue avant d'atteindre la file de fusion.

### Accessibilité des pages

`defautsDAccessibilite(page)`, dans `playwright.fixtures.ts`, contrôle une page de bout en bout. Il vérifie, en 1280 px puis en 320 px de large, les règles A et AA d'axe (WCAG 2.1), un seul `h1` visible, l'absence de saut de niveau de titre, le nom de chaque `nav`, une seule zone d'en-tête, le même balisage que les stories (`accessibilite/balisage.ts`), et à 320 px l'absence de défilement horizontal, hors tableaux et blocs de code. Corriger la page ; n'exclure qu'un rendu tiers.

- `plan-du-site/page.e2e.ts` l'applique à chaque page du plan du site : une page ajoutée est contrôlée d'elle-même.
- Une page à paramètres au gabarit nouveau ajoute un test dans son `page.e2e.ts`, qui attend d'abord son contenu. Un exemple par gabarit suffit.
- Le web component n'a pas de zone d'en-tête, pour ne pas en ajouter une seconde à la page qui l'accueille : sa configuration de l'en-tête porte `enTeteDeLaPage: false`, et son test passe `enTetesAttendus: 0`.

Une carte s'affiche avec `MapLibre` de `@/libraries/ui/map`, qui nomme ses commandes en français.

### Stories

Chaque page d'une feature et chaque composant des libraries a sa story à côté de lui. Voir [l'ADR des stories](./docs/decisions/0014-stories-executees-et-comparees-dans-la-ci.md).

- Une page s'affiche entièrement dans le navigateur. Ses données lui sont passées en exemple, ses dépendances lui sont fournies par `provide` dans un décorateur, avec des implémentations en mémoire : jamais de `vi.mock`, de `vi.fn`, de `vi.spyOn` ni de `fn()` de Storybook.
- La carte MapLibre n'est pas rendue dans les pages : ses tuiles viennent du réseau. Les marqueurs et les contrôles s'affichent sur `CarteSansTuiles`, au style en mémoire.
- Une story qui teste un comportement porte l'étiquette `'interaction'` et joue un scénario dans `play`. Une action injectée est remplacée par une doublure de `src/libraries/temoin` (`actionTemoin`, `Recus`, `recus`) qui affiche ce qu'elle reçoit ; le test lit l'écran. Avec `parameters: { adresses: '?…' }`, la story part de cette adresse et affiche l'adresse courante de la page, ce qui permet de lire les filtres appliqués.
- L'analyse d'axe, avec la taille des cibles (`target-size`), fait échouer une story en cas de violation. Corriger le composant ; une exception se justifie dans la story, avec `parameters.a11y`.
- Le HTML de chaque story passe au validateur du W3C, et un défaut fait échouer le lancement. Corriger le composant ; un écart dû à une dépendance s'ajoute à la liste de `.storybook/validite-du-html.reporter.ts`, avec le nom de la dépendance.
- `.storybook/accessibilite.setup.ts` contrôle ensuite chaque story, du site et du web component, shadow DOM compris : texte hors de tout paragraphe, liste ou titre, tableau sans nom ou aux en-têtes sans `scope`, contrastes quand le système est en thème sombre, débordement à 320 px avec et sans texte espacé, texte coupé quand son espacement augmente, arrêts de tabulation sans nom, sans rôle ou sans contour de focus entier (un `outline` ou une ombre qui n'apparaît qu'au focus). Corriger le composant ; une dérogation se justifie dans l'ADR des stories. Les courriels en ont une, pour le débordement en texte espacé.
- Un écart de capture n'empêche ni ces contrôles ni la validation du HTML : seule une panne les arrête (`.storybook/apres-chaque-story.ts`).
- Les captures se font à 1200 px de large. Les pages (`*Page.stories.tsx`), l'en-tête, le pied de page et l'application du web component sont capturés aussi à 320 px : `.storybook/captures.setup.ts` les reconnaît au nom de leur fichier. Cette seconde capture porte le nom de la story suivi de `320-px`, et `(320 px)` dans la liste des écarts.
- L'heure est figée au 15 juin 2026, 10 h à Paris.
- `pnpm test:stories` exécute les stories depuis leurs sources, pas le Storybook publié dans la documentation. `pnpm test:storybook-publie` ouvre chaque story de `storybook-static/` avec Playwright, comme le recommande Storybook à la place de `@storybook/test-runner`, abandonné en version 11. La CI l'exécute sur l'artefact publié, construit sans `.env`.
- Les stories de `src/web-components` s'exécutent avec `.storybook-wc` : Storybook pour React et Vite, sans Next.js, avec la substitution des fichiers `.wc` du build du web component. Elles rendent l'application et la balise ; l'API et la carte leur sont fournies par injection, avec les doublures de `src/web-components/doublures.tsx`, qui affichent les appels reçus.

## Style

- **Aucun commentaire** dans le code ni la configuration, sauf la version à côté d'une empreinte (`# v1.2.3`). Le raisonnement va dans le message de commit ou dans un ADR.
- Textes en français, sans point médian.
- Biome : guillemets simples, points-virgules, pas de virgule finale, 128 colonnes. Accolades obligatoires, pas de ternaire imbriqué, complexité cognitive limitée à 15, pas d'`async` sans `await`. Pas d'export par défaut, sauf là où Next.js, React Email ou un outil l'exigent (overrides de `biome.json`).
- TypeScript strict, avec `noUncheckedIndexedAccess` et `exactOptionalPropertyTypes`.

## Documentation

- Un ADR suit le modèle et les règles de [`docs/decisions/README.md`](./docs/decisions/README.md).
- Le site de documentation rassemble les ADR, les guides de `docs/`, les graphes d'imports et les rapports. `scripts/documentation/collecter.mjs` en génère le contenu ; il lui faut Graphviz (`dot`). Une page dont la source manque est sautée : spécifications (`*.ability.md`), couverture (`coverage/`), Storybook (`storybook-static/`), rapport des stories (`rapport-stories/`), infrastructure (fichiers `.tf`, avec `tofu` et `terraform-docs`), bundles (`pnpm next analyze --output`).
- Un lien interne cassé fait échouer sa construction. `BASE` et `ORIGINE` règlent son adresse ; vides en local.
- Les guides de `docs/` ne changent pas de chemin : des liens publics pointent vers eux, et la release met à jour la version dans `docs/integration-web-component.md`.

## Agents et skills

Le dossier `.claude/` versionne ce qui aide un agent à écrire une feature au standard du dépôt. Les règles, avec des identifiants stables, sont dans [`.claude/conventions/feature-architecture.md`](./.claude/conventions/feature-architecture.md) ; leurs raisons restent dans les ADR.

- Agents, en lecture seule : `domain-modeler` propose le modèle du domaine avant tout code ; `convention-reviewer` note un diff contre les règles avant la relecture humaine ; `feature-auditor` mesure où en est une feature entière.
- Skills : `/build-feature` découpe une feature en abilities et les enchaîne ; `/build-ability` construit une ability de bout en bout, sur le site et dans le web component ; `/build-form` écrit un formulaire avec `@arckit/form` et sa server action ; `/gate` lance les vérifications puis committe ; `/audit-feature` restitue l'audit d'une feature ; `/sentry-triage` trie les erreurs ouvertes de Sentry, prouve chaque classement et corrige les vrais défauts.
- Workflow : `review-increment` enchaîne `convention-reviewer` et une contre-lecture de ses constats, pour écarter les faux positifs.

Les consignes de `.claude/` (skills, agents, conventions, workflows) sont écrites en anglais ; le code, les commits, les PR et les textes de l'interface restent en français.

Une règle qui change se change dans l'outil qui la vérifie et dans ce référentiel, dans le même commit. `settings.local.json` et les skills installées localement restent hors de git.

## Branches, CI et release

- Préfixes de branche : `build/`, `chore/`, `ci/`, `docs/`, `feat/`, `fix/`, `perf/`, `refactor/`, `revert/`, `style/`, `test/`. Les autres ne sont pas admis.
- Commits Conventionnels, signés. Historique linéaire : rebaser, ne pas fusionner `main`.
- Ne jamais contourner les hooks (`--no-verify`). Au commit : Biome, ADR, architecture, secrets. Au push : historique, Biome, architecture, types.
- Une PR passe toute la CI, puis la file de fusion, qui la fusionne en squash. Son titre devient le message du commit : il suit les Commits Conventionnels.
- Les noms des jobs de `ci.yml` et `pr-title.yml` sont des checks obligatoires : en renommer un bloque toutes les fusions.
- Sur `main`, la CI ne relance que les jobs qui produisent quelque chose : tests et couverture, stories et captures de référence, Storybook et documentation. Les vérifications seules (style, types, architecture, workflows, constructions, infrastructure, Storybook publié) sont sautées : la file de fusion les a passées sur le même arbre.
- Les jobs Stories, Interactions et Storybook exécutent les stories. Sur une branche, Stories compare ses captures aux références de la dernière fusion sur `main` et signale sans bloquer un changement d'apparence, ainsi que les captures des stories nouvelles ou renommées, qui n'ont pas de référence à comparer ; sur `main`, il refait les références et les garde avec le run. Le résumé du run donne toujours le lien du rapport des stories, avec la liste des écarts ou « Aucun changement d'apparence ». Ce rapport et le Storybook sont des artefacts du run, et rejoignent la documentation sur `main`.
- Une fusion sur `main` lance la release (`release.yml`) : semantic-release publie la version sur npm, puis le site est déployé depuis son tag. La CI publie ensuite la documentation, à part.
- Renovate propose les montées de dépendances. Une version publiée depuis moins de 15 jours est refusée : ne pas abaisser ce délai. Seules les versions mineures et correctives de Node.js y échappent.

## Variables d'environnement

Partir de `.env.example`. Obligatoires : `NEXT_PUBLIC_APP_NAME`, `INCLUSION_NUMERIQUE_API_TOKEN` (jeton du Dataspace) et `CACHE_RESET_TOKEN`. Les variables `NEXT_PUBLIC_*` sont figées à la construction.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
