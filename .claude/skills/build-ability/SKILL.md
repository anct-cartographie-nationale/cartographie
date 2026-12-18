---
name: build-ability
description: >-
  Build ONE ability (one behaviour) of a feature to the repository standard, as a vertical slice =
  one PR. Orchestrates the loop: domain designed first (domain-modeler), Gherkin scenario written before
  the code, implementation (domain, query, presenter, interface, injection), wiring into the site
  AND the web component, stories, self-review (convention-reviewer) BEFORE the human review, then gate.
  Run it for each new behaviour, one ability at a time.
---

# /build-ability: vertical slice of an ability (= one PR)

You build **a single ability**, end to end, anticipating the review feedback. Two behaviours
carry the whole gain: **(1) decide the domain BEFORE coding**, **(2) review yourself against the
conventions BEFORE showing the work.**

## Conventions reference

- The rules: **`.claude/conventions/feature-architecture.md`**, applied by ID. This skill is the
  **process**; the conventions reference is the **rule**.
- The why: `docs/decisions/`, in particular ADR-0002 (reactive map), ADR-0003 (web component
  and site from the same code), ADR-0004 (features and abilities), ADR-0005 (tests without mocks), ADR-0007
  (lieux in memory), ADR-0014 (stories).
- Agents: `domain-modeler` (design), `convention-reviewer` (self-review). If they are not
  registered as subagent types, emulate them: a general-purpose agent that reads
  `.claude/agents/<nom>.md` and the conventions reference, then carries it out.

## Human checkpoints (PR-2: present, then wait)

- **A. After the proposal from `domain-modeler`**, if the ability brings a rule or an input:
  validate the model and settle the open questions before any code.
- **B. Before the commit**: present the diff and the `convention-reviewer` report, wait for the go-ahead.

The rest, mechanical, moves on.

## Steps

### 0. Frame

- Name the ability after its intention, like its neighbours (ST-10), and locate its feature. If none
  naturally hosts it, say so rather than forcing it.
- Set its contract: what it reads (lieux from the cache, API, map streams), what it displays, what
  it sends (server action).
- State where it appears: site only, or site and web component.
- If it replaces code, find **all** the consumers of that code (`src`, `.storybook`,
  `.storybook-wc`, `playwright.fixtures.ts`) (PR-3).

### 1. Domain first (checkpoint A)

- New rule or input: run **`domain-modeler`**, present its model and its questions,
  **wait** (A).
- Once validated: `domain/` (types, pure functions, ports) and `action/` (input validation) according to §3, each source with its
  `.spec.ts` written first, failing, then the minimal code (TS-2, TS-4). 100% coverage (TS-5).

### 2. Scenario first

- Write `<ability>.ability.md` (Gherkin in French, inside Markdown) and `<ability>.steps.ts`
  **before** the implementation (TS-1). The steps call the functions of `domain/`, `action/`,
  `implementations/` and `ui/presenters/` with data written in the scenario: `inMemoryLieuxSource` from
  `@/libraries/lieux-cache`, helpers shared in `<feature>.cucumber.ts` (e.g. `Étant donné les lieux :`,
  `nous sommes le …`). Phrasings are unique across files.

### 3. Implement (structure §1)

```text
abilities/<ability>/
├── <ability>.ability.md · <ability>.steps.ts
├── domain/                      # §3
├── action/                      # keys .key.ts (AR-6), input .validation.ts (DM-4)
├── implementations/<technique>/ # email/, rxjs/…: .query (source as a parameter, AR-9), .mutation, .stream, .email.tsx
└── ui/                          # by role (UI-6): pages/<Nom>Page.tsx + story, forms/, components/, presenters/…
```

- Imports: neighbouring layers and base set (AR-3). An additional import is a line of
  `.dependency-cruiser/couches.json`, to be justified (PR-7).
- Neither another ability (AR-2), nor another feature (AR-1): the key and the expected props are declared
  in the `action/` of the ability that reads the value, and the entry point provides it.
- No `next/*`: facades of `@/libraries/nextjs/shim` (AR-7). No server code reachable from
  a `'use client'` module or from the web component (AR-8).
- State shared with the map: an RxJS stream, consumed through `Subscribe`, `useSubscribe` or `useTap`
  (AR-10).

### 4. Wire, into both assemblies

- **Site page**: `src/app/.../page.tsx` with `pageBuilder()`, middlewares, `withFetch` and
  `withClientBinder`; it renders the feature's page (AR-5). Its `page.spec.tsx` next to it (TS-8).
- **API route** if the web component needs the data: `src/app/api/.../route.ts` and its
  `route.spec.ts`.
- **Server action**: `src/app/_actions/<feature>/<ability>.action.ts` with `actionBuilder()`,
  `withInput` on the schema, `withActionLogger`, `withErrorReporter`. The component receives it through
  `inject(KEY)`; for a form: `/build-form`.
- **Keys**: provided in `config.provider.tsx` or through `withClientBinder`, **and** in
  `src/web-components/app.tsx`, **and** in the stories (AR-6). With no server in the web component,
  the component that triggers an action has a `.wc.tsx` twin (ST-7, DV-8).
- **Web component**: page in `src/web-components/pages/` and route in `router.tsx`, if the ability
  appears there.
- Replacement: coexistence during the transition, deletion once the replacement is wired
  into both assemblies (PR-3).

### 5. Stories and journeys

- One story per feature page, without a server: dependencies through `provide`, in memory (TS-7).
- One behaviour = one story with `tags: ['interaction']` and a `play`; an action is an `actionTemoin`
  and the test reads `Recus` on screen, never a spy.
- A journey that crosses several pages or the web component: `page.e2e.ts` or
  `web-component.e2e.ts` (TS-8).

### 6. Self-review, BEFORE showing

- Run **`convention-reviewer`** (or the `review-increment` workflow) on the diff.
- **Fix the BLOCKERs yourself**, and the WARNs unless explicitly justified, before checkpoint B.

### 7. Gate and commit (checkpoint B)

- `/gate`.
- Present: summary of the diff and the `convention-reviewer` report, then **wait for the go-ahead (B)**.

## Definition of "done"

Structure §1 compliant · domain §3 · specification (TS-1) · stories and interactions (TS-7) · keys
provided on both sides (AR-6) · `convention-reviewer`: 0 BLOCKER · gate green · replaced code
deleted only if the replacement is wired (PR-3) · one focused PR (PR-1). A **new** piece of
recurring feedback is added to the conventions reference (section "Maintaining this file").
