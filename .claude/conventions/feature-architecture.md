# Feature architecture: repository conventions (Cartographie nationale)

> **Normative source of truth** for writing a feature to the repository standard. This file is the
> **"what"**, citable rule by rule; the **"why"** lives in the ADRs in `docs/decisions/`;
> the general overview is in `AGENTS.md`.

| Sections                              | ADR                                                                                          |
|---------------------------------------|----------------------------------------------------------------------------------------------|
| §1 Tree, §2 Dependencies              | 0003 (web component and site from the same code), 0004 (features and abilities)             |
| §2 Data and map                       | 0002 (reactive map with RxJS), 0007 (lieux in memory, flushed by the import)                 |
| §3 Domain, §5 Tests                   | 0005 (humble objects and tests without mocks), 0014 (stories run and compared in CI)         |
| §4 UI                                 | 0003, 0005, 0014                                                                              |
| §6 Process                            | 0010 (release from the tag), 0011 (protected branch and merge queue)                         |

## 0. How to use this file (agents and skills)

- **Language**: the instructions in `.claude/` (skills, agents, conventions, workflows) are written in
  English. The code, the commits, the pull requests and the user-facing texts stay in French, and so do
  the names this file quotes from them: files, folders, functions, types, features, abilities, tool
  rule names, scenario phrasings and displayed messages.
- **Every rule has a stable ID** (`ST-3`, `AR-7`…). Cite it, do not paraphrase it.
- **Severities**: `BLOCKER` (fix before committing) · `WARN` (fix, or justify explicitly) · `INFO` (preference).
- **Detection column**: `tool` names the tool that already checks the rule. A reviewer does not report
  it again by hand: they run the tool or leave it to the gate. `review` means only reading checks it:
  that is where agents add value. A matching `rg` signal is a **candidate** to confirm by reading, not
  a certainty.
- **`convention-reviewer`** grades a diff: one line per violation, `‹ID› ‹target› — finding — fix`,
  where `target` is a real `path:line`, or `path/` for something missing or misplaced. Never an
  invented `:line`. It **never** reports what is in §7 (deliberate choices).
- **`domain-modeler`**: §3 is the design checklist to satisfy **before** writing code.
- **`feature-auditor`**: walks §1 to §5 dimension by dimension and lists the residual issues.
- **Skills `/build-ability`, `/build-feature`, `/build-form`**: §1 is the structure to produce, §6 the
  process, §3 and §4 the quality.
- **Tools**:
  - **Tree**: alint, `.alint.yml`, through `pnpm lint:structure`.
  - **Imports**: dependency-cruiser, `.dependency-cruiser.cjs` for the rules and
    `.dependency-cruiser/<zone>.json` for the additionally allowed imports, written per target with the
    exact list of files or folders that import it; `.dependency-cruiser.wc.cjs` for what the web
    component bundles. `pnpm lint:imports`, `pnpm lint:imports:wc`, both together with the structure in
    `pnpm lint:architecture`. `pnpm lint:imports:tables` rebuilds the tables from the imports that are
    still refused.
  - **Domain shape**: the Biome GritQL plugins in `biome/`, wired through the `overrides` of
    `biome.json` onto the `domain/` and `action/` folders of features, run by `pnpm biome:ci`. Their
    messages cite the rule ID.
  - **Coverage and mutation**: `vitest.domaine.config.mjs` (`pnpm test:coverage`) and
    `stryker.config.mjs` (`pnpm test:mutation`).
  - A rule that changes is changed in the tool **and** here, in the same commit (PR-7).

---

## 1. Tree and naming (ST)

Features follow the structure of the Coop de la médiation numérique.

```text
src/features/<feature>/
├── <sujet>.cucumber.ts          # optional: hooks and steps shared by the specifications
├── <feature>.feature.md         # feature without an ability that carries a rule (+ <feature>.steps.ts)
├── domain/                      # pure model (§3), shared by the abilities; index.ts allowed
├── fixtures/                    # test data in TypeScript
├── middlewares/                 # with-<nom>.ts, flat
├── action/ · implementations/ · ui/ # ability folders moved up when several abilities use them
└── abilities/<ability>/
    ├── <ability>.ability.md     # Gherkin specification, in French
    ├── <ability>.steps.ts       # its Cucumber steps
    ├── action/                  # .key.ts (every injection key), .validation.ts (input schema), .errors.ts, .transfer.ts
    ├── domain/                  # model specific to the ability; ports.ts for its ports; index.ts allowed
    ├── implementations/<technique>/ # email/, rxjs/…: <nom>.<catégorie>.ts; index.ts allowed
    └── ui/{pages,layouts,slots,components,forms,hooks,labels,presenters,search-params,filtres,columns}/
```

| ID   | Rule | Severity | Detection |
|------|------|----------|-----------|
| ST-1 | **Root of a feature**: as folders, only `abilities`, `action`, `domain`, `fixtures`, `implementations`, `middlewares` (flat) and `ui`; as files, `*.cucumber.ts`, `<feature>.feature.md` and `<feature>.steps.ts`. No file sits directly in `features/`, `libraries/` or `configuration/`. | BLOCKER | tool: alint `dossiers-d-une-feature`, `racine-d-une-feature`, `dossiers-sans-fichier`, `middlewares-a-plat`, dependency-cruiser `couche-connue` |
| ST-2 | **Root of an ability**: its specification and its steps, and the folders `action`, `domain`, `implementations` and `ui`. | BLOCKER | tool: alint `dossiers-d-une-feature`, `racine-d-une-ability` |
| ST-3 | **One folder, one role**: `action/` holds only `.key`, `.validation`, `.errors` and `.transfer` files; `domain/` only `<nom>.ts` files without a category; `implementations/` one folder per technique and no file at its root, each file carrying a category: `.query` (reads), `.mutation` (writes or sends), `.transfer` (translates an external format), `.client`, `.sql`, `.where`, `.select`, `.order-by`, `.payload`, `.params`, `.response`, `.middleware`, `.classeur`, `.adapter`, `.email.tsx`, `.email-fragment.tsx`, and `.stream` (stream) or `.cache` in `implementations/rxjs/` only. A category lives only in the folder of its role. | BLOCKER | tool: alint `contrats-d-action`, `domaine`, `nom-d-un-fichier-du-domaine`, `dossiers-sans-fichier-d-une-feature`, `nom-d-une-implementation`, `fixtures`, `categorie-dans-son-dossier`, `categorie-hors-de-son-dossier` |
| ST-4 | **Naming**: files and folders in kebab-case; a `.tsx` whose main export is a component is in PascalCase. In `libraries/` and `configuration/`, it bears the exact name of the component, grammatical gender included (`LieuLogo.tsx`, `MapSkeleton.tsx`); a file without a main component (facade, several components) stays in kebab-case and is listed in the rule's exceptions. Route segments follow Next's conventions. | BLOCKER | tool: alint `nommage`, `composants`, `composant-partage-en-pascal-case`, `dossiers-en-kebab-case`, `segments-de-route` |
| ST-5 | **Entry points**: in a feature, an `index.ts` is allowed only in `domain/` and `implementations/<technique>/`; elsewhere, import the file that defines the symbol. An `index.ts` contains only named re-exports, neither code nor directive, never `export *`. A library is imported through its `index.ts`, in pure TypeScript, or through the `index.ts` of a subject, which every subject has; its components live in a subject. The exceptions are the lines of `.dependency-cruiser/entrees.json`. | BLOCKER | tool: alint `barrels-d-une-feature`, `entree-sans-code`, `entree-d-un-sujet-de-library`, `racine-de-library-en-typescript-pur`, Biome `noReExportAll`, dependency-cruiser `entrees-de-la-library` |
| ST-6 | **At most 32 flat files** per folder of `src`, tests not counted: beyond that, group by subject or split the feature. | BLOCKER | tool: alint `au-plus-32-fichiers` |
| ST-7 | **Web component twin**: a `.wc.ts`, `.wc.tsx` or `.wc.css` lives next to the file of the same name that it replaces when the web component is built, and nothing imports it. | BLOCKER | tool: alint `substitution-du-web-component-*`, dependency-cruiser `jumeau-du-web-component-jamais-importe` |
| ST-8 | A `use-<nom>.ts(x)` hook starts with `'use client'` (outside `src/web-components`); a `.d.ts` lives in `src/@types`. | BLOCKER | tool: alint `hook-client`, `declarations-de-types` |
| ST-9 | An ability orchestrator `domain/<ability>.ts` has its ports next to it, in `domain/ports.ts`. | BLOCKER | tool: alint `ports-d-un-orchestrateur` |
| ST-10 | **Vocabulary**: an ability bears an intention name, in French; French for the business domain, English for technical terms (`email/`, `.mutation`). Scenarios, steps and displayed texts are in French. | INFO | review |
| ST-11 | **Site font**: Marianne, the DSFR font, applies only to the `body` of a page one of whose site layouts carries `data-police-du-site`, never in an iframe; its woff2 files are the only ones in the repository, in `configuration/nextjs/polices`. The web component and iframe pages carry no trace of it (ADR-0015). | BLOCKER | tool: alint `police-du-site`, script `lint:sans-marianne` on `dist-wc/`, walkthrough of the lieux list in iframe mode |

---

## 2. Dependencies, data and map (AR)

| ID   | Rule | Severity | Detection |
|------|------|----------|-----------|
| AR-1 | **A feature imports no other feature**, nor `src/app`, nor `src/web-components`. When a feature needs a component or a value from another, it declares in its `action/` the key and the props it expects (e.g. `CONTACT_ACTION` in `brand`, `EDIT_LIEU_ACTION` in `lieux-inclusion-numerique`). The feature that provides the component declares its own props, without knowing the key; TypeScript compares the two where an entry point provides the value. | BLOCKER | tool: dependency-cruiser `feature-isolee`, `feature-sans-app`, Biome `noRestrictedImports` |
| AR-2 | **An ability imports no other ability.** Shared code moves up to the root of the feature, into the folder of the same role, or into the library of its subject. The root of a feature does not import its abilities. | BLOCKER | tool: dependency-cruiser `ability-isolee`, `racine-d-une-feature-sans-ses-abilities` |
| AR-3 | **Layers**: each folder imports only its neighbouring layers, from its ability or from the root of its feature, its base set and the lines of `.dependency-cruiser/couches.json`. Neighbours: `domain` → `domain`; `action` → `domain`, `action`; `implementations/<technique>` → `domain` and its own technique; `middlewares` → `domain`, `implementations`, `middlewares`; `ui/<rôle>` → `domain`, the `.key` and `.validation` files of `action`, `ui`; **never `implementations` from `ui`**. One base set per technique and per `ui/` role, in `SOCLES_DES_COUCHES`; a technique that is not listed there has no base set. A `.ts` in `ui/` imports no component. Any other allowed import is a table line, written per target with the exact list of folders that import it. | BLOCKER | tool: dependency-cruiser `couche-*`, `ui-sans-jsx-sans-composant` |
| AR-4 | **Zones**: a library imports neither `app`, nor a feature, nor `configuration`, nor `web-components`, and only the lines of `libraries.json`; a configuration module imports neither `app`, nor a feature, nor `web-components`; the web components are imported by nothing and do not import `app`. A library has no feature; what serves several features (key, hook, stream) lives in the library of its subject: `map`, `filtre-de-territoire`, `inclusion-numerique-api`. There is no `shared/` folder. | BLOCKER | tool: dependency-cruiser `library-sans-metier`, `configuration-sans-metier`, `web-components-*`, alint `zones-de-src` |
| AR-5 | **Entry points compose.** A page of `src/app` is built with `pageBuilder()` from `@/configuration/nextjs`, its middlewares (those of the features and `@arckit/nextjs/page/middlewares`), `withFetch` for data and `withClientBinder(KEY, valeur)` for an injection, then renders **one** feature page. A server action lives in `src/app/_actions/<feature>/<ability>.action.ts`, built with `actionBuilder()` from `@arckit/nextjs/action`, `withInput` on the ability's `.validation`, `withActionLogger` and `withErrorReporter` from `@/configuration/telemetry/*/server`. The web component composes in `src/web-components` (pages, layouts, TanStack router). **An entry point imports the file that defines the symbol**: a feature's pages, layouts, slots, presenters, filters, keys, domain and implementations, never its `components/` or its `forms/`. What a route or an action imports is bounded by `IMPORTS_D_UNE_ROUTE`, `IMPORTS_D_UNE_SERVER_ACTION` and `.dependency-cruiser/app.json`. | BLOCKER | tool for imports (`imports-d-une-route`, `imports-d-une-server-action`, `imports-des-web-components`); review for an `app` page that carries markup or logic instead of rendering a feature page (WARN) |
| AR-6 | **Injection with piqure**: a key is declared with `key` or `keyFor` from `piqure`, in the `action/` folder of its ability or feature, whether or not it carries a server action; in the library or configuration module of its subject if several features read it; or in `src/web-components/injection/` if the web component alone uses it. It is read with `inject` from `@/libraries/injection`. **An added key is provided on both sides**: for the site in `ConfigProvider` (`src/app/config.provider.tsx`) or through `withClientBinder` in the page, for the web component in `src/web-components/app.tsx`; and in the stories that display the component. Sole exception: a server action, which does not exist in the web component, where the component that triggers it has a `.wc.tsx` twin (ST-7). | BLOCKER | review: `rg "provide\((NOM_DE_LA_CLE)" src` must find the site and the web component; tool for stories: dependency-cruiser `cle-sans-story` |
| AR-7 | **Substitution rather than importing Next.js**: only `src/app`, `src/proxy.ts`, `src/libraries/nextjs` and the `middlewares/` import `next`. Links, navigation and search params go through the facades of `@/libraries/nextjs/shim`, replaced by their `.wc.tsx` twins in the web component. `Link` serves only internal navigation: an external address, a `mailto:` or a `tel:` goes through `ExternalLink` from `@/libraries/ui/primitives`, or `ButtonLink` from `@arckit/daisyui`, which render a plain `<a>`. | BLOCKER | tool: dependency-cruiser `confinement (next)` |
| AR-8 | **No server code on the client side**: a `'use client'` module reaches, even indirectly, neither `env.server.ts`, nor `libraries/email`, nor `libraries/lieux-cache`, nor a `.server.ts`, nor logging. Do not re-export server code from a file that the web component imports: it would end up in the published component and break it when it loads. | BLOCKER | tool: dependency-cruiser `client-sans-serveur`, `pnpm lint:imports:wc`; review for an `index.ts` that mixes client and server |
| AR-9 | **Data**: the Dataspace is called only from the server, through `inclusionNumeriqueFetchApi()` from `libraries/inclusion-numerique-api`. Lieux are read from the in-memory cache of `libraries/lieux-cache`: a query receives its source as a parameter (`fetchLieuxFrom(source)`), the entry point passes it `lieuxSource`, the specifications `inMemoryLieuxSource`. A transformation of Dataspace data lives in `libraries/inclusion-numerique-api/transfer/` with its test. Global server state goes through `sharedAcrossBundles`. | BLOCKER | review: `rg "fetch\(" src/features`; tool: alint `transfert-teste` |
| AR-10 | **Reactive map**: state shared between the map and the list is an RxJS stream (`src/libraries/map/streams/`, or a `.stream.ts` in `implementations/rxjs/`), consumed through `Subscribe`, `useSubscribe` or `useTap` from `@/libraries/reactivity`. No imperative state kept alongside a stream; an effect on the map goes through a subscription. | WARN | review: `useState`/`useEffect` that copies a stream or drives the map |
| AR-11 | **No rendering on the Node side**: domains, implementations, steps, the root of a library and the server entries of the configuration reach, even indirectly, neither `@arckit/daisyui` nor a stylesheet. The logic that a scenario runs therefore lives outside the components. | BLOCKER | tool: dependency-cruiser `node-sans-composant-ni-css` |

---

## 3. Domain (DM)

> **To satisfy before coding the domain.** The carto domain is light: Zod schemas, types and pure
> functions. `domain-modeler` answers each point and has the model validated.

| ID   | Rule | Severity | Detection |
|------|------|----------|-----------|
| DM-1 | **Pure domain**: it imports only itself, `zod`, `libraries/model`, `libraries/result` and, through a line of `couches.json`, the pure reference data of `libraries/collectivites`. It contains no JSX. | BLOCKER | tool: dependency-cruiser `couche-domain-*`, alint `domaine` |
| DM-2 | **Clock as input**: the current instant comes in as a parameter (`maintenant: Date`, or `now: number`); neither `new Date()` nor `Date.now()` in `domain/`. The entry point reads the clock. | BLOCKER | tool: Biome `domaine-pur.grit` |
| DM-3 | **No exception, no class, no default value** in the domain: no `throw`, no `try`, no `.catch(fonction)`, no `.then(ok, ko)`, no default parameter or default in destructuring. An expected outcome is a return value (discriminated union). | BLOCKER | tool: Biome `domaine-pur.grit` |
| DM-4 | **One Zod schema per input**, in `action/<ability>.validation.ts`. The input's vocabulary (lists of choices) and its type live in the domain, which the validation imports. The same schema validates the form (`validators.onSubmit`), the server action's input (`withInput`) and the Cucumber scenario. No second hand-written validation. | BLOCKER | review: validation duplicated in a component or an action |
| DM-5 | **Port**: when the domain needs an effect or a source, it declares a type, a function or an object of functions in `domain/ports.ts`, implemented in `implementations/` and wired by the entry point or by injection. Never a `*Dependances*` type. | BLOCKER | tool: Biome `ports-du-domaine.grit`; review for an import of an implementation |
| DM-6 | **One state = one discriminated union** (e.g. `ThrottleDecision`), rather than a boolean that conditions other fields, two fields that encode a single state, or a `null` that hides a state. No domain type allows `null`: a legitimate absence is an optional property, and a justified exception is written in `biome.json`. | BLOCKER | tool: Biome `domaine-immuable.grit` for `null`; review for booleans and optional fields: `rg "\?: " src/features/*/domain src/features/*/abilities/*/domain` |
| DM-7 | **No `as` to fabricate a domain value**: build it, or parse it with its schema. `as const` remains allowed outside domain tests. | WARN | review: `rg " as [A-Z]" <fichiers du diff>` |
| DM-8 | **Calibrate**: a display feature needs no domain; a rule that can go wrong (filter, sort, compute, throttle a send) goes there, pure and tested. Do not over-model. | INFO | review |
| DM-9 | **Branded types**: a value with its own validation rule (email address, link to a lieu, territory code) is defined with `defineModel` from `libraries/model` and created through its constructor; the `.validation` composes its `.schema`. Free text stays a string. | BLOCKER | review: `rg -g "**/action/*.ts" "z\.(email\|url)\(" src/features` |
| DM-10 | **Orchestrator** of an ability that writes, in `domain/<ability>.ts`: its ports first, then **one** input object, with `maintenant: Date` if the instant matters; it returns a `Result` from `libraries/result` that carries its **decision** (what was sent, scheduled or ignored). Implementations read or write, without deciding anything. An unexpected failure (SMTP) throws and bubbles up to the entry point, hence to Sentry. | BLOCKER | tool: alint `ports-d-un-orchestrateur`; review for the rest |
| DM-11 | **Immutable domain**: every property of a type is `readonly`, and no function modifies what it receives or what it builds: no assignment, no `delete`, no mutating method (`push`, `sort`, `set`…). Return a new value, with `toSorted`, `reduce` or `Map.groupBy`. | BLOCKER | tool: Biome `domaine-immuable.grit` |
| DM-12 | **Errors**: those the domain expects are all in `domain/errors.ts`, the ability's, or the feature's if several abilities share them. Each one is a `{ readonly _tag: '…' }` type and its constructor function: no constant, no literal written in place, no class, no string. Their union, `EchecDe<NomDeLAbility>`, is declared there, and the orchestrator returns it in its `Result` (DM-10). | BLOCKER | tool: alint `erreurs-du-domaine`; review for the shape |
| DM-13 | **Every input is bounded**: in a `.validation` of `action/` and in a branded domain type (DM-9), every text (`z.string`, `z.url`, `z.email`) and every list (`z.array`, even of a `z.enum`, which duplicates lengthen) has a maximum length, `.max()` or `.length()`, set before any transformation. Reference values: 500 characters for a name or a title, 5,000 for a long text or a link with its filters, 254 for an email address. The message of a field that the person fills in is in French and is displayed under that field. The search params of routes follow the same rule in their schema in `libraries/`, outside the plugin. | BLOCKER | tool: Biome `saisies-bornees.grit`; review for the message and the schemas in `libraries/` |

---

## 3 bis. Code style (CS)

| ID | Rule | Severity | Detection |
|---|---|---|---|
| CS-1 | **Zero `let`, zero `else`, zero loop**: a value is computed in a `const`, through early return, ternary, table, `map`, `filter`, `flatMap`, `reduce` or `find`. | BLOCKER | tool: Biome `style-declaratif.grit`, except the files that `biome.json` excludes: two loops whose only job is an effect on the DOM or the map |
| CS-2 | **Zero `as`** (except `as const`) and **zero `!`**: annotate the value, read it with a Zod schema or build it. | BLOCKER | tool: Biome `style-declaratif.grit`, `noNonNullAssertion`, except `libraries/collections/object.ts` and `libraries/nextjs/shared-across-bundles.ts`, whose keys TypeScript cannot track |
| CS-3 | **No comment, no tool suppression** (`biome-ignore`, `@ts-expect-error`) in `src`: the reasoning goes in the commit or an ADR, an exception in the configuration. | BLOCKER | tool: alint `pas-de-commentaire`, `pas-de-contournement-des-outils` |
| CS-4 | **Tables rather than cascades** of conditions; extract a function to **name** something, not because of size. | INFO | review |
| CS-5 | **Zero mutation** outside the domain too (DM-11): build a new value. Still allowed: what exists only to be modified: a cache, a React ref, the DOM, the map, a `URLSearchParams` or `Headers` built in place. | WARN | review: `push(`, `splice(`, an assignment to a property |

## 4. Interface (UI)

| ID   | Rule | Severity | Detection |
|------|------|----------|-----------|
| UI-1 | **Humble component**: a component receives values and displays them. Formatting goes in a pure `.presenter.ts`, in `ui/presenters/`, with its test; a rule goes in the domain. | WARN | review: computation, sorting, date or distance formatting in a `.tsx` |
| UI-2 | **Feature page**: `<Nom>Page.tsx` in `ui/pages/`, with its story `<Nom>Page.stories.tsx` next to it. It receives its data through props; the `app` page (or the web component's) prepares them. | BLOCKER | tool: alint `pages`, `page-avec-story` |
| UI-3 | **Forms** with `@arckit/form`: `useAppForm`, `<form.AppField name>` and the `field.*` components (`Input`, `Textarea`, `Select`, `Label`, `Error`, `Checkbox`, `CheckboxGroup`, `Combobox`, `Counter`, `SelectedItems`, `Submit`), `validators: { onSubmit: schema }` (DM-4), `onSubmit: handleAction(action)`, `<form onSubmit={handleSubmit(form)} noValidate>`: the browser's messages do not follow the site's language. The server action arrives through `useServerAction(inject(KEY), { onSuccess, onError })` from `@/configuration/nextjs/client`. | BLOCKER | tool: alint `formulaire-sans-validation-du-navigateur`; review: `useState` per field, hand-written `onChange`, validation outside the schema |
| UI-4 | **Accessibility**: every story passes the axe analysis in blocking mode, target size included; an exception is justified in the story that carries it. It keeps its contrasts in dark theme, fits in 320 px with and without spaced text, does not clip spaced text, and every tab stop has a name and a full focus outline. Text sits in a paragraph, a list or a heading; a table has a name, and its `th` a `scope`. A map is displayed with `MapLibre` from `@/libraries/ui/map`, in French. A message displayed without reload is announced (`role='status'` or `'alert'`); a waiver is recorded in `.storybook/accessibilite.setup.ts` and justified in ADR-0014. Its HTML also goes through the W3C validator; only a discrepancy caused by a dependency is set aside, naming that dependency in `.storybook/validite-du-html.reporter.ts`. | BLOCKER | tool: `pnpm test:stories`, alint `carte-en-francais`; review for announcements |
| UI-5 | **Displayed texts** in French, without the median dot (use a neutral phrasing). | WARN | review: `rg "·" <fichiers du diff>` |
| UI-6 | **`ui/` by role**: `pages/` (`<Nom>Page.tsx`), `layouts/` (`<Nom>Layout.tsx`), `slots/` (`<Nom>.slot.tsx`, a component that an entry point injects into another feature, a page or a layout), `components/` (`<Nom>.tsx`), `forms/` (`<Nom>Form.tsx`, `<Nom>Fields.tsx`, `<Nom>Field.tsx`, `<Nom>ComboBox.tsx` and their `.validation`, `.form-options`, `.form-data`), `hooks/` (`use-<nom>.ts`), `labels/` (`.labels.ts(x)`), `presenters/` (`.presenter.ts`), `search-params/` (`.search-params.ts`), `filtres/` (`.filtre.ts`), `columns/` (`.columns.ts(x)`). A `.wc` twin is allowed next to its original. A slot is injected only by an entry point: no other component imports it. | BLOCKER | tool: alint `pages`, `layouts`, `slots`, `composants`, `formulaires`, `hooks`, `libelles`, `presenters-d-une-ui`, `etat-d-url`, `filtres`, `colonnes`, dependency-cruiser `slot-injecte-par-un-point-d-entree` |
| UI-7 | **Action failures in a closed vocabulary**: the key of a server action declares the failure codes it can return, `actionBuilder()` returns `internal-error` for any exception; the displayed sentence lives in `ui/labels/<ability>-echecs.labels.ts`, a record typed by those codes, and the form displays `ECHECS[code]`. No failure sentence in a component, no exception text in a result. | BLOCKER | review; `tsc` refuses a code without a sentence |
| UI-8 | **One title per page**: an `app` page that displays content exports `metadata` with a `title`, or `generateMetadata`. A page that only redirects is listed in the rule's exceptions. | BLOCKER | tool: alint `titre-de-page` |
| UI-9 | **A message that rejects a format gives an input example** (RGAA 11.11): « Adresse e-mail invalide. Exemple : nom@domaine.fr ». | BLOCKER | tool: alint `exemple-dans-les-messages-d-erreur` |

---

## 5. Tests (TS)

| ID   | Rule | Severity | Detection |
|------|------|----------|-----------|
| TS-1 | **One executable specification per ability**: `<ability>.ability.md` (Gherkin in Markdown, French keywords) and `<ability>.steps.ts`. The steps call the feature's functions (`domain/`, `action/`, `implementations/`, `ui/presenters/`) with data written in the scenario (`inMemoryLieuxSource`, helpers from `<feature>.cucumber.ts`), without network. Phrasings are unique across files. A feature without an ability that carries a rule has `<feature>.feature.md` and `<feature>.steps.ts`. No ability is exempt; a rule that depends only on display refers to the interaction story that runs it. | BLOCKER | tool: alint `specification-de-l-ability`, `specification-en-francais`; `pnpm test:cucumber` |
| TS-2 | **Unit tests on pure logic only**, without mocks or spies: a test gives values and checks the result (ADR-0005). No unit test of a React component. A query without logic has only its scenario. | BLOCKER | review: `rg "vi\.(fn\|mock\|spyOn)\|jest\." <tests du diff>`; tool in the domain |
| TS-3 | **Domain tests**: no `vi.*`, no `as const`, no `if`, no ternary, no loop, no `let`, no `.map(`; no conditional `expect`, no `.only` or `.skip`. | BLOCKER | tool: Biome `tests-du-domaine.grit`, `noConditionalExpect`, `useExpect`, `noFocusedTests`, `noSkippedTests` |
| TS-4 | **A test bears the name of its source and lives next to it**: every domain source has its `<nom>.spec.ts` (except `index.ts`, `ports.ts` and the exceptions in `.alint.yml`), every presenter its `.presenter.spec.ts`, every `.validation` and every `.transfer` its own. A test is named `.spec.ts(x)` or `.e2e.ts`, never `.test` or `.integration`. | BLOCKER | tool: alint `un-test-a-cote-de-*`, `presenter-teste`, `contrat-d-action-teste`, `traduction-testee`, `tests-executes` |
| TS-5 | **100% coverage** per file of `domain/`, of the presenters and of the `.validation` and `.transfer` files of `action/`. | BLOCKER | tool: `pnpm test:coverage` |
| TS-6 | **Mutation**: Stryker mutates the sources of the domain, of `action/`, of `implementations/<technique>/`, of `ui/` and of the libraries that have a test; break threshold 90. CI runs it on the files changed by the PR and every night on the whole code. | BLOCKER | tool: `MUTATION_FICHIERS="$(git diff --name-only origin/main...HEAD)" pnpm test:mutation` |
| TS-7 | **Stories**: every feature page, every component of the `libraries` (except email templates and test doubles) and every email (except the exceptions in `.alint.yml`) has its story. It displays without a server: its dependencies are provided through `provide`, with in-memory implementations; an action is an `actionTemoin` from `@/libraries/temoin`, which displays what it receives (`Recus`), never an `fn()` spy. One behaviour = one story with `tags: ['interaction']`, a `play` and a `name` that states it; for an action: the data sent, success, failure, and cancellation when it exists. A screen that opens, closes or changes also tests where the focus goes; a menu, a list or a dialog is tested with the keyboard; a message that appears is tested by its role (`status`, `alert`). The web component's components have their stories in `.storybook-wc`. | BLOCKER | tool: alint `page-avec-story`, `composant-de-librairie-avec-story`, `courriel-avec-story`; `pnpm test:stories`, `pnpm test:interactions`; review for forgotten behaviours |
| TS-8 | **End to end** with Playwright: `page.e2e.ts` next to its `page.tsx`, `route.e2e.ts` next to its `route.ts`, `src/web-components/web-component.e2e.ts` for the web component. An end-to-end test imports only `@playwright/test` and `playwright.fixtures.ts`. The pages of the site map pass the accessibility check on their own, in `plan-du-site/page.e2e.ts`; a page with parameters and a new template adds it in its test: `expect(await defautsDAccessibilite(page)).toEqual([])`, once its content is displayed. Every `route.ts` of `app` has its `route.spec.ts`, every `page.tsx` its `page.spec.tsx` (exceptions in `.alint.yml`). | BLOCKER | tool: alint `parcours-de-bout-en-bout`, `chaque-route-a-son-test`, `chaque-page-a-son-test`, dependency-cruiser `test-de-bout-en-bout-isole` |

---

## 6. Process and discipline (PR)

| ID   | Rule | Severity |
|------|------|----------|
| PR-1 | **One increment = one PR** focused on one use case, deployable, existing tests green. Its title becomes the squash commit message: it follows Conventional Commits. | BLOCKER |
| PR-2 | **Design first**: present the plan or the model and **wait** for validation before editing; a decision with several valid options becomes a targeted question. | BLOCKER |
| PR-3 | **Check before deleting**: delete nothing without checking that a replacement exists **and** is wired, on the site **and** in the web component. When moving code, find all its consumers (`src`, `.storybook`, `.storybook-wc`, `playwright.fixtures.ts`, configuration). | BLOCKER |
| PR-4 | **Gate before every commit**: see `/gate`. | BLOCKER |
| PR-5 | **Never `git add -A`**: stage precise paths. | BLOCKER |
| PR-6 | **Commits**: Conventional Commits in French, signed; prefixed branch (`build/`, `chore/`, `ci/`, `docs/`, `feat/`, `fix/`, `perf/`, `refactor/`, `revert/`, `style/`, `test/`); linear history, rebase without merging `main`; never `--no-verify`. The body gives the why, not the list of files. | BLOCKER |
| PR-7 | **Architecture rules**: a change to `biome.json`, `biome/`, `knip.json`, `.alint.yml`, `.dependency-cruiser.cjs`, `.dependency-cruiser.wc.cjs` or `.dependency-cruiser/` requires an approval in CI (job "Approve architecture rules"): flag it in the PR. A rule that changes is also changed here. | WARN |
| PR-8 | If GPG fails (`signing failed`): do not bypass it; the person unlocks their key, then the same `git commit` is replayed. | INFO |
| PR-9 | A tool that exits with 0 has not always done its job: `pnpm build:wc` exits with 0 despite type errors from the dts plugin, to be searched for in its output (`grep -E "TS[0-9]+"`). | INFO |

---

## 7. Deliberate choices (DV): do not report

> These choices are **decided**, and some depart from the Coop de la médiation numérique, from which
> this reference is adapted. An agent **never** reports them as deviations.

| ID   | Choice | Why |
|------|--------|-----|
| DV-1 | The full domain model (DM-9, DM-10) is required only of **abilities that write**; a read ability makes do with types and pure functions. | The carto mostly reads and displays; this model protects a decision, not a display (ADR-0005). |
| DV-2 | All **injection keys** live in `action/`, including those that do not carry a server action, whereas the Coop puts only server actions there. | The carto also injects sources, streams and components, because two assemblies share its features (ADR-0003). |
| DV-3 | **Specifications and stories** use in-memory implementations (`inMemoryLieuxSource`, `actionTemoin`, map style without tiles). | No database: lieux come from the Dataspace and are kept in memory (ADR-0007, ADR-0014). |
| DV-4 | An `app` page is built with `pageBuilder()` and its middlewares. | The repository's entry point (`src/configuration/nextjs`). |
| DV-6 | A `.wc.ts(x)` twin is allowed next to its original in `implementations/` and in every `ui/` role. | Web component substitution (ST-7). |
| DV-7 | The **listed exceptions** in `.alint.yml` and in the tables of `.dependency-cruiser/`: abilities without a specification, emails without a story, allowed imports. | Decided and reviewed; they are not reported again. |
| DV-8 | A component that triggers a server action has a **`.wc.tsx` twin** (often a `mailto:` link) instead of the action in the web component. | The web component has no server (ADR-0003). |

---

## 8. What to insist on (radar)

- Key added → provided on the site, in the web component and in the stories → AR-6.
- No server code reachable by the client or by the web component; `next` only through the facades → AR-7, AR-8.
- Lieux read through a source passed as a parameter, Dataspace only on the server side → AR-9.
- State shared by the map and the list as an RxJS stream, not as imperative state → AR-10.
- A single Zod schema per input, for the form, the action and the scenario → DM-4, UI-3.
- Immutable domain, without `null`, errors in `errors.ts` → DM-6, DM-11, DM-12.
- Logic outside components, in a presenter or the domain, tested without mocks, 100% covered → UI-1, TS-2, TS-5.
- One specification per ability, one story per page, one behaviour per interaction story → TS-1, TS-7.
- Check the replacement before deleting, on both assemblies → PR-3.
- Never `git add -A`, gate before commit, present then wait → PR-2, PR-4, PR-5.

---

### Maintaining this file

When a recurring piece of review feedback appears: add a rule **with an ID** in the right section and a
line in §8. When a tool changes (`.alint.yml`, `.dependency-cruiser*`, `biome/`), update the rule that
cites it in the same commit.
