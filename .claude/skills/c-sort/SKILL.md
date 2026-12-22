---
name: c-sort
description: "Find and fix ESLint sorting findings that Biome does not cover, in client, server and shared: JSX props, object keys, destructured params, interfaces, object types, union types, enums, maps, sets, switch cases and named exports (perfectionist/sort-*). Applies only sort fixes and leaves all other lint findings alone. Use when the user says 'c-sort', 'fix sorting', 'sort props', 'sort keys', or pastes a perfectionist/sort-* error."
argument-hint: "Optional: client, server, shared, or file paths. Default: all three"
---

# Sort Skill

Biome sorts imports and exports. Every other sort rule comes from `eslint-plugin-perfectionist`, which often appears in the same ESLint output as `unicorn`.

Do not use `npm run eslint:fix` for this: it also applies the fixes of every other rule. The script below applies only `perfectionist/*` fixes, using each package's own ESLint config.

## Workflow

Run from the repository root. Add `client`, `server`, `shared` or file paths to narrow any of the script commands; with none, all three packages are checked.

1. **Note existing changes.** Run `git status --short`, so you can tell the sort changes from work already in progress.

2. **Report.** Exit code 1 means there are findings.

   ```bash
   node .claude/skills/c-sort/scripts/sort.mjs
   ```

   If there are none, say so and stop.

3. **Check the reported places where order has meaning**, before fixing:

   | Finding | Risk |
   | --- | --- |
   | `sort-enums` | Members without explicit values are numbered by position, so sorting changes their values. Off in client, where enums are banned |
   | `sort-maps`, `sort-sets` | Iteration follows insertion order, which may drive display order or precedence |
   | `sort-objects` | Same, when the object is read with `Object.keys`, `Object.values` or `Object.entries`, or serialized and compared as text |
   | `sort-switch-case` | Order matters with `switch (true)` and with fall-through cases. Off in client |

   If sorting would change behavior, do not fix that file. Tell the user and let them choose between a code change and an exception. Never add an `eslint-disable` or change a rule without approval; see `.github/instructions/lint-policy.instructions.md`.

4. **Fix.** To leave out a file from step 3, pass the other files by path.

   ```bash
   node .claude/skills/c-sort/scripts/sort.mjs --fix
   ```

   Sort any remaining finding by hand: ascending, natural order (`item2` before `item10`), ignoring case.

5. **Verify.**
   - Read `git diff` for the fixed files. Lines should only have moved, and each comment should still sit with the line it describes.
   - In each package that changed, run `npx biome check <fixed files>` and `npm run typecheck`. For a formatting failure, run `npx biome format --write <fixed files>`.
   - Run the step 2 command again. It should exit 0, apart from files left out on purpose.

6. **Report** the files fixed per package, and anything left unsorted with the reason.

## What is not sorted

- **Positional function parameters.** No rule sorts them, and reordering them breaks callers. Only destructured params (`({ a, b })`) are sorted, by `sort-objects`.
- **Union types in server.** `sort-union-types` is off there.
- **Enums and switch cases in client.** `sort-enums` and `sort-switch-case` are off there.
- **Imports and exports.** Biome's `organizeImports` owns these. Run `npx biome check --write <file>`. The ESLint configs still turn on `perfectionist/sort-imports`, `sort-named-imports`, `sort-exports` and `sort-named-exports` in all three packages, so the script reports and fixes them too; if Biome and perfectionist disagree on an order, stop and ask which rule should go.
- **Class members.** `@typescript-eslint/member-ordering` sets the order of member kinds (fields, constructor, methods) and has no automatic fix. Within a kind, `perfectionist/sort-classes` is also on in all three packages; if the two conflict, report it rather than reordering by hand.

The rules are set in each package's own `eslint.config.perfectionist.mjs` (`client/`, `server/`, `shared/`); there is no common file. If this list and the configs disagree, the configs are right.
