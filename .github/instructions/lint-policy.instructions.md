---
applyTo: "**/*.{ts,tsx,js,jsx,mjs,cjs},**/biome.json"
description: "Use when fixing lint errors. Requires user approval for lint exceptions and lint config changes."
name: Lint Policy Guardrails
---

# Lint Policy

This is the only copy of the lint exception policy. `.github/hooks/lint-guard.cjs` asks for confirmation when a change appears to break it.

## Rules

- Do not add a lint exception without explicit user approval. Exceptions are `biome-ignore`, `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, disabled rules, and ignore patterns.
- Lint config is each package's `eslint.config.*.mjs` files, `biome.json`, and `.eslintignore`. Changing any of them also needs the user's approval.
- If two rules or config layers conflict, including when `ESLintCircularFixesWarning` appears, stop and ask which should win before editing config.
- Fix lint issues in the files you are changing. Report unrelated existing failures separately, and do not expand into broad cleanup without direction.

## Asking for an Exception

1. Rule ID
2. File location
3. Why a code-only fix is not suitable
4. Smallest exception that would work
5. Question: Approve this exception?

## Reporting a Conflict

1. Conflict: rule A and rule B
2. Where it appears
3. Why it happens
4. Option 1: change the code to suit rule A
5. Option 2: change the code to suit rule B
6. Option 3: targeted config change (no blanket disable)
7. Question: Which option should be applied?
