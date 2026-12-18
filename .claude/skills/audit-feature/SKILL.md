---
name: audit-feature
description: >-
  Audit a whole feature against the repository standard and report its compliance status and what it
  still needs (actual residual issues, or ones acceptable as they stand). Runs the feature-auditor agent,
  then summarises and prioritises. Use for "where does feature X stand?" or before declaring it up to standard.
---

# /audit-feature: where a feature stands against the standard

Argument: the **name of the feature** (a folder of `src/features`, e.g. `contact`). If missing, ask for it.

## Procedure

1. **Run the `feature-auditor` agent** on the feature. If it is not registered as a subagent type
   (session not reloaded), emulate it: a general-purpose agent that reads
   `.claude/agents/feature-auditor.md` and the conventions reference, then carries it out.
2. **Summarise** its report:
   - status of each dimension (§1 to §5) in one line;
   - **actual residual issues, prioritised**, BLOCKER first, each with its action;
   - **acceptable as it stands**, in a separate block: deliberate choices (§7), listed exceptions, no
     logic and therefore no unit test (TS-2);
   - **out of scope**: what belongs to another feature or to a library;
   - **verdict**: up to standard? yes, or no with the number of residual issues and of BLOCKERs.
3. **Fix nothing**: the audit is read-only. Handling a residual issue is a new slice
   (`/build-ability` or a targeted fix, with its review and its gate).

## Reminders

- Conventions reference: `.claude/conventions/feature-architecture.md`. Cite the IDs.
- Never report the deliberate choices (§7).
- The why of the rules is in `docs/decisions/`.
