---
name: build-feature
description: >-
  Build a WHOLE feature to the repository standard, vertically, one ability at a time. Splits the
  feature into behaviours, orders them, models the shared domain (domain-modeler), then runs
  /build-ability on each one, and ends with an audit. Run it for a new feature, or to replace an
  existing one end to end.
---

# /build-feature: vertical construction of a complete feature

You orchestrate the construction of a feature end to end. **One ability = one PR.** Most of the work is
delegated to `/build-ability`; this skill handles the **split, the order, the shared domain and the end**.

Argument: the **name of the feature**. Conventions reference: `.claude/conventions/feature-architecture.md`;
the why: ADR-0003 (web component and site from the same code) and ADR-0004 (features and
abilities), in `docs/decisions/`.

## Human checkpoints (PR-2)

- **A. After the split**: validate the list of abilities and their order.
- **B. Domain model**: validate the proposal from `domain-modeler`.
- Plus the checkpoints of each `/build-ability`.

## Steps

1. **Delimit.** A feature is a self-contained business capability (ADR-0004). Check that it does not
   overlap an existing feature in `src/features`: if it does, extend that one rather than create another.
   What would serve several features goes into the library of its subject, under `libraries/` (AR-4). State whether it lives on the site only, or also in the web component.
2. **Split.** List the behaviours, one per ability, named after their intention (ST-10). Set the
   **order**: the smallest and clearest first, a read before whatever depends on it. When replacing,
   locate the old code and **all** its consumers (`src`, `.storybook`,
   `.storybook-wc`, `playwright.fixtures.ts`). **Wait (A).**
3. **Model the shared domain.** Run **`domain-modeler`** once for the feature, present, settle the
   open questions, **wait (B)**. Then create `domain/` (types, pure functions,
   ports, tests at 100%) and `action/` for the keys shared by the abilities.
4. **Run `/build-ability`** on each ability, in order: scenario, implementation,
   wiring into both assemblies, stories, self-review, gate, PR. When replacing:
   coexistence, nothing deleted without a wired replacement (PR-3).
5. **Finish.** Delete the code that has become dead (first check that nothing imports it any more;
   dependency-cruiser refuses orphans), then run **`/audit-feature`**, aiming for 0 actual residual
   issues. A new piece of recurring feedback is added to the conventions reference.

## Safeguards

- Every PR is deployable, production stays intact, existing tests stay green (PR-1).
- No dependency between features (AR-1): shared key and injection from the entry points.
- Every added key is provided on the site, in the web component and in the stories (AR-6).
