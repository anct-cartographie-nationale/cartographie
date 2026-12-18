---
name: gate
description: >-
  Run the repository's gate sequence before a commit (types, Biome, architecture, targeted tests),
  then commit with the repository's discipline (PRECISE paths, never git add -A; Conventional
  Commits; hooks never bypassed; GPG). Use it to freeze an increment cleanly.
---

# /gate: checks, then a disciplined commit (§6 PR-4 to PR-9)

## Sequence (in order, stop at the first red)

With the Node version from `.node-version`.

1. **Types**: `pnpm tsc`.
2. **Style**: `pnpm exec biome check --write <fichiers modifiés>`, on precise paths.
3. **Architecture**: `pnpm lint:architecture` (site imports, web component imports,
   tree). If an import is refused: fix the code first; add a table line in
   `.dependency-cruiser/` only if the import is intended, and flag it (PR-7).
4. **Targeted tests** depending on what changed:
   - unit: `pnpm test --run <fichier>` (without `--`: with it, Vitest runs the whole suite);
   - domain or presenter: `pnpm test:coverage` (100% per file, TS-5), then
     `MUTATION_FICHIERS="$(git diff --name-only origin/main)" pnpm test:mutation` (TS-6), which
     compares the working tree, uncommitted changes included, with `origin/main`;
   - specifications: `pnpm test:cucumber`, always the whole suite (a path given as an argument does not
     restrict it);
   - stories: `pnpm test:stories`, and `pnpm test:interactions` if an interaction story changed;
   - web component touched: `pnpm build:wc > /tmp/build-wc.log 2>&1 || cat /tmp/build-wc.log` must
     succeed, then `grep -E "TS[0-9]+" /tmp/build-wc.log` must print nothing (PR-9): the build exits 0
     even with type errors from its declaration plugin;
   - end to end: left to CI. `pnpm test:e2e` reuses a server already running on ports
     3000 and 5173, which may be another application; run it locally only after checking
     that these ports are free, and the way CI does: `CI=1 pnpm test:e2e` builds the site, serves it
     with `next start` and limits it to 2 workers. Under `next dev` with one worker per core, pages
     compile on demand and many tests time out without any real defect.
5. All green: propose the commit.

## Commit (PR-5, PR-6, PR-8)

- **Stage PRECISE paths.** **Never `git add -A`.**
- Check the index: `git status --short | grep -v '^??'`; only the intended files are staged, the
  human's parallel changes stay out unless they agree.
- Message in **Conventional Commits** (`@commitlint/config-conventional`), in French:
  `type(portée): description` in the present tense; the body gives the why, not the list of files.
- On a prefixed branch (`feat/`, `fix/`, `chore/`…), never on `main`: a merge into `main`
  triggers the release and the deployment.
- Hooks run on commit (commitlint, lint-staged with Biome, `pnpm lint:architecture`,
  gitleaks) and on push (linear history, `pnpm lint`, `pnpm tsc`): **never** bypass them
  (`--no-verify` forbidden).
- If GPG fails (`signing failed`): do not bypass it; ask the human to unlock their key,
  then replay the **same** `git commit`.

## Safeguards

- Commit only with the human's go-ahead (PR-2, checkpoint B).
- Check before deleting (PR-3): the replacement exists **and** is wired, on the site and in the
  web component.
