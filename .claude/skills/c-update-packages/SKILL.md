---
name: c-update-packages
description: Dependency bump workflow for the site8 monorepo. Default mode edits package.json versions only; special mode upgrades TypeScript to 7.1 or later across all packages once the lint tooling supports it.
---

# Update Packages Skill

A structured workflow for updating dependency versions across the site8 monorepo (client, server, shared, plus the root manifest).

Interpretation rule: when a user asks to "update packages" without narrowing scope, treat it as "update all dependency and devDependency package versions to current" across shared, client, server, and the root manifest, except where TypeScript rules below require otherwise.

The golden rule: shared -> client -> server -> root.

---

## Scope

Default mode is limited to package manifest edits:

- Update version strings in:
  - shared/package.json
  - client/package.json
  - server/package.json
  - package.json (root; holds `@biomejs/biome` for the editor extension)
- In default "update packages" requests, update all dependency and devDependency version entries in those manifests to current versions.
- Keep the existing dependency section and ordering style.
- Do not introduce new dependencies unless the user explicitly asks.

Default mode runs only the read-only version lookups below (`npm outdated`, `npm view`). It must not run:

- npm i
- npm audit/audit fix
- build/typecheck/lint/test validation
- package-lock regeneration

Exception: TypeScript 7 rollout mode (see below) allows npm install and validation steps.

## Execution Order

Always edit manifests in this order:

1. shared/package.json
2. client/package.json
3. server/package.json
4. package.json (root)

Do not run install or verification steps between edits in default mode.

## Version Discovery

**Preferred method:** Run `npm outdated` in each package (shared/, client/, server/) and at the root to gather all outdated packages and their latest versions in a single operation. This is more efficient than checking versions individually.

```bash
cd shared && npm outdated
cd ../client && npm outdated
cd ../server && npm outdated
cd .. && npm outdated
```

The output includes columns: Current, Wanted, Latest. Use the **Latest** column as the target version for updates.

## Version Edit Rules

Default interpretation for "update packages":

- Update all dependency and devDependency versions in scope to current available versions (as shown in `npm outdated` Latest column).
- Preserve the existing range prefix when present (for example `^` or `~`) unless user intent says otherwise.

Version validity requirements (mandatory):

- Only write versions shown in the "Latest" column of `npm outdated` output, except for `@babel/core` (see below).
- Never guess versions, infer versions by incrementing numbers, or fabricate patch/minor values.
- The `npm outdated` command validates all versions against the npm registry automatically.
- If a target version is missing from the `npm outdated` output, keep the current version and report it as intentionally skipped.

Additional rules:

- Never change `@site8/shared` from `file:../shared` in client and server.
- Keep @typescript-eslint/parser and @typescript-eslint/eslint-plugin on the same version.
- Keep `@biomejs/biome` on the same version in all four manifests, and update the version in each `biome.json` `$schema` URL (client, server, shared) to match.
- Keep `eslint` and the ESLint plugins the three packages share (`eslint-plugin-import`, `eslint-plugin-perfectionist`, `eslint-plugin-unicorn` and so on) on the same version in client, server and shared.
- Keep cross-package shared dependencies aligned when required by repo conventions (for example `valibot`, which client, server and shared all use).
- Keep `@babel/core` in client on 7.x: use the **Wanted** column of the row whose "Depended by" is `client`, not Latest. `babel-plugin-react-compiler` 1.0 rejects default prop values under Babel 8. When a newer compiler is released, check whether it supports Babel 8; if so, propose removing this rule and the matching ignore in `.github/dependabot.yml`.
- Keep `typescript` unchanged unless TypeScript 7 rollout mode is explicitly requested.

## TypeScript 7 Rollout Mode

<!-- TypeScript 7.0 does not include a compiler API - which causes problems for certain tooling and features that rely on it, such as linters, type checkers, and code analyzers. TypeScript 7.1 introduces the compiler API, resolving these issues. -->

When the user requests TypeScript 7, this mode supersedes default manifest-only behavior.

1. Check both the TypeScript release and what the lint tooling supports:

```bash
npm view typescript version
npm view @typescript-eslint/parser@latest version peerDependencies.typescript
```

**Stop if the `typescript` peer range excludes the target version.** As of 2026-12-22, TypeScript 7.1.2 is released, but `@typescript-eslint/parser` 8.77.0 only accepts `>=4.8.4 <6.1.0`. A plain install stops with `ERESOLVE` on this mismatch. Do not get round it with `--legacy-peer-deps` or a new override. Report the blocker and leave TypeScript unchanged.

2. If the range includes the target version, update `typescript` in all three manifests to the registry's latest 7.x version, keeping the `^` prefix:

- shared/package.json
- client/package.json
- server/package.json

3. Install after each manifest edit to persist lockfile updates:

```bash
cd shared && npm i
cd ../client && npm i
cd ../server && npm i
```

3a. If npm warns that install scripts were blocked during these installs, list the blocked packages and ask the user before approving any of them:

```bash
npm install-scripts ls
npm install-scripts approve <pkg>
```

`unrs-resolver` (pulled in by `eslint-import-resolver-typescript`) is the package most likely to be blocked here. Once the user approves it, retry the interrupted install.

4. Update `@typescript-eslint/parser` and `@typescript-eslint/eslint-plugin` together in each package, to the version whose peer range you checked.

5. Validate: run `npm run build` in shared/, `npm run typecheck` in client/ and server/, then `npm run lint` and `npm run eslint` in each package. Report new failures rather than refactoring source code to fix them.

## Output Requirements

After edits, report:

1. A concise summary of what was updated (do not list every package change by default)
2. Which package.json files were updated
3. Any intentionally skipped packages and why
4. Whether TypeScript 7 rollout mode was used
5. In default mode: a note that install and validation were intentionally skipped
6. In TypeScript 7 rollout mode: the peer range found, install commands run, lockfile changes, and validation results
7. Confirmation that all written versions came from the npm registry (`npm outdated` or `npm view`)
8. If install-scripts approvals were required, list the approved package names and approval commands run

If the user explicitly asks for a detailed changelog, include package-by-package old version -> new version details (sourced from `npm outdated` output).

## Explicit Non-Goals

Outside TypeScript 7 rollout mode, do not:

- Run npm i or any command that changes installed packages
- Run audit/build/typecheck/lint/test commands

In any mode, do not:

- Edit lockfiles manually
- Refactor source code to accommodate upgraded packages
- Guess or fabricate dependency versions

If the user later requests install or validation, handle that as a separate follow-up task.
