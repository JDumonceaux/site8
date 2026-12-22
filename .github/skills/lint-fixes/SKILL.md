---
name: lint-fixes
description: "Systematic lint-fix workflow for the site8 monorepo. Use when lint fails, Biome or ESLint rules conflict, or when deciding whether a lint exception is acceptable. Triggers: fix lint, lint errors, biome failing, eslint failing, lint conflict, disable rule."
argument-hint: "Scope and lint command (for example: client, npm run lint)"
---

# Lint Fixes

Make the smallest code changes that resolve the lint errors without changing behavior.

Read `.github/instructions/lint-policy.instructions.md` first. It defines when to stop and ask, and the formats for exception requests and conflict reports.

## Commands

Run these inside `client/`, `server/` or `shared/`:

```bash
npm run lint                      # Biome, whole package
npx biome check --write <file>    # Biome safe fixes, one file
npx eslint <file>                 # ESLint, one file
npm run eslint                    # ESLint, whole package source
```

For sort-only ESLint findings (`perfectionist/sort-*`), use the `c-sort` skill.

## Procedure

1. Reproduce the failures in the requested scope.
2. Group them by file and rule ID, and note which linter reported each.
3. Fix with minimal code changes. Prefer local fixes over broad rewrites.
4. Re-run the linter on the smallest affected scope, and repeat until the touched files are clean.
5. If the same file and rule fail twice, stop editing and find the root cause.
6. If a fix needs an exception, or rules conflict, stop and ask as the policy describes.
7. Type-check the package (`npm run typecheck`), and run the tests that cover the changed code.

For large batches, work through 3 to 5 files at a time and re-run lint after each batch.

## Report

- What was fixed
- Decisions waiting for the user
- Unrelated existing failures, left unchanged
