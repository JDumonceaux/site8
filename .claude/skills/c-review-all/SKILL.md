---
name: c-review-all
description: "Run every recurring review of the site8 monorepo, or chosen ones: sorting, ESLint top 10, dead code, bugs, repeated patterns, code that belongs in shared, client/server contract gaps, modern TypeScript, JavaScript, React and CSS, React Compiler readiness, UI consistency, TanStack Query, JSON data files, performance, Storybook, test coverage, config files, data safety, security and privacy, dependencies, package.json files, automation, accessibility, end-to-end journeys, failure handling, type strictness, and the project's own skills and docs. Reports one numbered plan and edits only what the user approves. Use when the user says 'c-review-all', 'run all the checks', 'full review', 'review everything', 'which checks are there', or asks for a deep review of a folder or package, what should move to shared, a performance, security, accessibility or data safety review, or a review of a skill, config, package.json, or story and test coverage. Not for reviewing a diff or pull request; use code-review for that."
argument-hint: "Optional: check names and/or a scope, for example 'css react client/src/common', 'skills', or 'list'"
---

# Review All

One checklist for every recurring review. Where a check has its own skill, that skill holds the rules; the rest are described below. This skill decides what to run, in what order, and how to report it. Do not copy rules from those skills into this one.

## Arguments

- **Nothing**: run every check on the whole repo, in the batches below.
- **Check names**: run only those.
- **A path or package**: run only the checks that apply to it. `/common` means `client/src/common`, and likewise for `/feature` and `/hooks`.
- **`list`**: show the table and stop.

## Checks

| Batch | Check | Scope | How |
| --- | --- | --- | --- |
| 1 | `sort` | all | `c-sort`, report step only |
| 1 | `eslint` | all | [ESLint top 10](#eslint-top-10) |
| 1 | `dead-code` | all | [Dead code](#dead-code) |
| 2 | `bugs` | all | [Bugs](#bugs) |
| 2 | `patterns` | all | [Repeated patterns](#repeated-patterns) |
| 2 | `shared` | all | [Shared code](#shared-code) |
| 2 | `contracts` | all | [Contracts](#contracts) |
| 3 | `typescript` | all | `c-modern-typescript`, through its plan phase |
| 3 | `javascript` | all | `c-modern-javascript`, audit |
| 4 | `react` | client | `c-modern-react`, audit |
| 4 | `css` | client | `c-modern-css`, audit |
| 4 | `ui` | client | `c-material-ui`, "Reviewing UI" |
| 4 | `query` | client | Compare hooks and mutations with the rules in `tanstack-query` |
| 4 | `compiler` | client | [React Compiler](#react-compiler) |
| 5 | `data` | server | Compare data services and handlers with the rules and pitfalls in `c-json-data` |
| 5 | `performance` | client, server | [Performance](#performance) |
| 6 | `stories` | `client/src/common` | [Stories](#stories) |
| 6 | `storybook` | client | [Storybook](#storybook) |
| 6 | `tests` | all | [Tests](#tests) |
| 7 | `skills` | `.claude/`, `.agents/`, `.github/`, READMEs | [Skills and docs](#skills-and-docs) |
| 7 | `config` | all | [Config files](#config-files) |
| 8 | `data-safety` | server | [Data safety](#data-safety) |
| 8 | `security` | all | [Security and privacy](#security-and-privacy) |
| 8 | `failures` | client, server | [Failure handling](#failure-handling) |
| 9 | `dependencies` | all | [Dependencies](#dependencies) |
| 9 | `packages` | all | [Package files](#package-files) |
| 9 | `automation` | all | [Automation](#automation) |
| 9 | `strictness` | all | [Type strictness](#type-strictness) |
| 10 | `accessibility` | client | [Accessibility](#accessibility) |
| 10 | `journeys` | client, server | [End-to-end journeys](#end-to-end-journeys) |

## Workflow

1. **Note the starting state.** Run `git status --short`. If files you did not touch change during the review, another session is probably editing: say so, and do not edit those files.
2. **Run one batch at a time**, loading each skill when its check starts. For a large scope, go through it in parts: `common`, `feature`, then the rest of the client.
3. **Read the code behind each finding** before reporting it. "Nothing worth changing" is a valid result; do not pad the list.
4. **Report the batch** in the format below, then wait. Edit nothing until the user approves, even where a check's own skill would go straight to fixing.
5. **Apply only the approved items.** For a bug, write a failing test first. Lint exceptions and rule changes need separate approval; see `.github/instructions/lint-policy.instructions.md`.
6. **Verify each package you changed**: `npm run typecheck`, `npm run lint`, `npx eslint <changed files>`, and the related client tests. Rebuild `shared` first if it changed.
7. **Offer a second pass** over the same scope, then the next batch. Second passes have regularly found things the first one missed.

**"Redo analysis"** means: repeat the last check on the same scope from scratch. Read the current code instead of relying on earlier findings, and say what is new, fixed or still open.

## Report format

- Start with which checks ran, on what scope, and which were skipped or could not run.
- Use one numbered list across all checks in the batch, so the user can answer "fix 1, 3, 5". Put bugs first, then order by value.
- For each item: check name, file and line, the problem, the proposed change, and any risk.
- List what you ruled out in a line or two, and which checks are left.
- End with a question that names what would be changed.

## Checks without their own skill

### ESLint top 10

From the repository root, for each package in scope:

```bash
node .claude/skills/c-review-all/scripts/eslint-top.mjs client
```

Give the total, then the top 10 rules with count, files and an example location. Point out:

- rules that can reveal real bugs, such as `require-atomic-updates`
- the quickest mechanical fixes
- rules that duplicate each other or may deserve a config change, as a question for the user

Sorting findings belong to `sort`.

### Dead code

- Exports and components that nothing imports, ignoring their own tests and stories. Search for the name across all three packages before calling it unused.
- Placeholder components, empty folders, duplicate copies of a component, and leftover reports, probe files or screenshots at the repository root. Another session may still be using these, so ask.
- Run `npx fallow` at the root as a starting point; it reads `.fallowrc.json` (see the `fallow` skill in `.agents/skills/`).

### Bugs

Read the code in scope closely, looking for wrong results rather than style. These have turned up real bugs here:

- **Saved data**: opening and saving an item unchanged must not alter it. Check fields a handler copies by hand (as `useTravelMutations` lists every `Place` field), dates, coordinates (`lat`, `lon`) in all four directions, and fields a Valibot schema strips.
- **Filters that match everyone**: a query option the server ignores, such as an unknown `matched` or `folder` value on `/api/images`, then used by a bulk action such as moving images.
- **Drifted copies**: near-identical code where only one copy has a fix, such as the two snackbar folders.
- **Leftovers**: code that no longer does anything, such as `const trimmed = value`, and garbled characters in text.
- **Files read, changed and written back**: simultaneous saves that lose entries, duplicate IDs from `getNextId`, or one invalid entry that blocks or empties the whole list.
- **Failures**: a multi-file change that stops half way, stale data after a save, or a timeout passed in the wrong argument.

Confirm each bug by running the logic on sample input where possible, and say which ones you only read. Work on a copy of the data files, never the originals in `server/data/`. If bad data may already be saved, count the affected records read-only and offer a repair as a separate item.

### Repeated patterns

- Handlers, hooks, rows or queries that differ only by a name, endpoint or label: propose a factory or a config table.
- Local copies of helpers that already exist, such as the generic handlers in `server/src/lib/http/`, `createSimpleRouter`, `createQueryHook`, validation in `server/src/middleware/` and `client/src/lib/validation/`, and cache invalidation.
- Inline item conversions where a `map*` function exists or fits the convention, such as `mapPageMenuToMenuItem`.
- Checks that can never fail because the router already did them.

Compare copies line by line before proposing a merge. Where they differ, say so: the difference may be a bug or may be intended. Estimate the lines saved, and put bugs found on the way under `bugs`.

### Shared code

- **Move in**: API types declared on both sides (compare `client/src/types/` with `shared/src/types/`), and logic that client and server must agree on, such as validation rules, path building and default settings.
- **Move out**: exports that only one package uses.
- **Merge**: types that repeat another and could be `Pick`, `Omit` or an alias.
- **Leave**: code that looks alike but follows different rules.

### Contracts

Compare each shared request and response type with what the client sends and the server reads and returns.

- Fields the server ignores, drops or rejects, and unknown fields it accepts silently.
- Fields the type promises but the response lacks, and large extras the response sends.
- Optional fields whose default changes the saved data.
- Rules enforced only in the client, and client and server timeouts that disagree.
- Test mocks that contain fields the real response does not.

### React Compiler

The compiler rules in `eslint-plugin-react-hooks` 7 run in client ESLint (`client/eslint.config.react.mjs`), but the compiler itself does not: `babel-plugin-react-compiler` is installed, and `react()` in `client/vite.config.mts` has no `compiler` option. That option of `@vitejs/plugin-react` 6 needs `oxc-transform-react`; the other route, `reactCompilerPreset` with `@rolldown/plugin-babel`, needs that package and `@babel/core`. None of these is installed.

1. **Is it on?** Read `react()` in `client/vite.config.mts` and check which of the packages above are installed. If it is still off, say so first.
2. **Rule findings**: count client findings per `react-hooks/*` rule:

   ```bash
   cd client && npx eslint src --format json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const c={};for(const f of JSON.parse(s))for(const m of f.messages)if(m.ruleId?.startsWith("react-hooks/"))c[m.ruleId]=(c[m.ruleId]??0)+1;console.log(c)})'
   ```

   Read each one. `purity`, `immutability`, `refs`, `set-state-in-render` and `globals` are usually real bugs, whether or not the compiler runs; put them under `bugs`. `preserve-manual-memoization` means a `useMemo` or `useCallback` the compiler would not keep as written, often a dependency list that differs from what the body reads.
3. **Code the compiler would skip**: `incompatible-library` and `unsupported-syntax` warnings, components that opt out with `"use no memo"`, and `eslint-disable` comments for `react-hooks/*` rules. List each with its reason.
4. **Manual memoization**: count the `useMemo`, `useCallback` and `memo` calls outside tests and stories (109 in 41 files on 2026-12-23). Do not propose removing any while the compiler is off. Once it runs and a component compiles without bailing out, its memoization is a candidate, except where a value's identity is used outside React (effect dependencies, a `Map` key, a third-party prop that compares by reference).
5. **Turning it on** is a separate item for the user: the packages to add, the `react()` change, a setting that skips a component the compiler cannot handle rather than failing the build (`panicThreshold: "none"` for the Babel preset; check `oxc-transform-react`'s own options for the `compiler` route), and a production build timed before and after. Keep this consistent with the `c-modern-react` constraint "React Compiler does not run".

### Performance

Measure before proposing anything, and use the worst realistic case, such as the largest data file (`images.json`, `pages.json`) or image folder.

- **Server**: time uncached calls. Look for whole files read on every request, a file read inside a loop, synchronous `fs` calls (they block every request), and data loaded then discarded.
- **Client**: time a production build. Look for whole lists re-rendering on each keystroke or selection, costly components repeated per row, and content that flashes away while new data loads.
- Report before and after times for the same action, from a prototype in a temporary folder if needed. Say when a figure is an estimate.
- Check that the faster version returns the same results, and list what is not worth changing.

### Stories

Compare the components in `client/src/common` with the `*.stories.tsx` files.

- List visible components with no story of their own and none through a parent.
- For those with stories, list missing states: disabled, error, required, read-only, and each variant or placement prop.
- Skip hooks, style constants, `Meta`, and internal parts that a parent's story shows.

### Storybook

The client has Storybook 10 packages, a `storybook` script and stories in `src`, but no `.storybook/` config folder, so it does not build yet. Report that first; once a config exists, build it to a temporary folder and load every story in a browser.

- Every story renders without console errors, and its interaction tests pass.
- Each story shows what its name says, and its controls work.
- Dark mode reaches dialogs, menus, side sheets and tooltips, which render outside the story's wrapper.
- No story loads anything from an outside site.
- Sidebar titles are consistent.
- Stories import `@storybook/react` directly, which `storybook/no-renderer-packages` flags; the framework package to use comes with the config.

### Tests

For the client, run this in `client/`, changing both paths to the scope:

```bash
npx vitest run src/common --coverage --coverage.reporter=text --coverage.include="src/common/**" --coverage.exclude="**/*.{test,stories}.{ts,tsx}"
```

Server tests run with Vitest in Node (`npm --prefix server test`) and so far cover only a few pure functions; shared has no tests or runner. Report the riskiest untested logic (data services, handlers that write, shared utilities), and propose a shared runner as a separate item. Use the `c-testing` skill for the conventions.

- Rank gaps by risk: real logic and widely used files first, thin wrappers and icons last.
- Coverage shows that code ran, not that a test checked it. Look at the assertions before calling a file tested.
- Client tests run in Vitest browser mode (Chromium). Note tests that mock away a browser API they are meant to check.

### Skills and docs

Review the files in `.claude/skills/`, `.claude/agents/`, `.agents/skills/`, `.github/instructions/` and `.github/skills/`, plus `CLAUDE.md`, `.claude/config.md`, `.github/copilot-instructions.md` and the READMEs. For each one:

- **Accurate**: every path, command, API and version it names still exists and works. Run the commands that only read, and test scripts on sample data in a temporary folder. Never write to the real files in `server/data/`.
- **Current**: compare with the installed package versions and, for outside APIs, the official docs.
- **Consistent**: it agrees with the code, the instruction files and the other skills.
- **Complete**: it covers the cases its description promises, including failures and how to verify the result.
- **Findable**: the description says when to use it and does not overlap another skill.
- **Needed**: something still uses it. If not, propose deleting it.

### Config files

Review `.vscode/`, `.claude/settings.json`, `.github/hooks/`, `.github/dependabot.yml`, `.fallowrc.json`, `.gitattributes`, and the TypeScript, Biome, ESLint, Vite, Vitest and Storybook configs. `packages` covers the `package.json` files.

- **Works**: run the read-only tasks and scripts each one defines, and feed hooks sample input. Include cases that should not trigger them.
- **Covers everything**: client, server, shared and the root are all included, and lint rules apply to TypeScript files, not only JavaScript.
- **Agrees**: tool versions match across packages, and configs match the docs. Biome and ESLint should not both own the same rule (for example import sorting).
- **Still used**: no ignored files, settings for tools that are not installed (Prettier and husky leftovers), or ignore patterns that match nothing.
- **Permissions**: no auto-approved command that rewrites files.
- **Secrets**: list tracked `.env*` files by name with `git ls-files`. Never open or search inside them. Report every tracked one, and say which look intended (`.env.example`, `.env.test`) and which may hold keys (`server/.env.production`, `client/.env.production`, `client/.env`), so the user can check.

### Data safety

Follow every path that writes to a file in `server/data/` or to the image folder (`client/public/images`). Test writes only on a temporary copy. See `c-json-data` for how writes work.

- **Recovery**: the data files are tracked in git, which is the backup. Report writes to files that are not tracked, and bulk actions (moving or deleting images, rewriting `images.json`) that run without a confirmation.
- **All or nothing**: a change that touches several files (an image file and `images.json`, a page in `pages.json` and its `pages/*.txt`) leaves them consistent if it fails part way.
- **Scope**: an empty, missing or unknown filter or ID list never widens a write to every item. Bulk actions show a count and ask first.
- **References**: deletes leave no orphans, such as menu entries for a removed page, `images.json` entries for a deleted file, or place images that no longer exist.
- **Concurrent use**: two requests or two tabs that read, change and write the same file. Every write replaces the whole file with no lock, so the second save can drop the first.
- **Files**: writes go to a temporary file and are then renamed. `FileService.writeFile` writes in place today, so a crash mid-write can leave a truncated file.

### Security and privacy

- **Reach**: which network addresses the server listens on, who can call the API, and what CORS allows, including requests with no origin. Note whether write routes need sign-in: `USE_AUTH` is parsed in `server/src/utils/env.ts`, but check whether anything enforces it.
- **Input**: file paths and uploads stay in their folder (`FileService` checks against `server/data`; check the image paths too), URLs the server fetches are restricted, and page HTML from `pages/*.txt` is never rendered unescaped without need.
- **Secrets and people**: no keys or personal data in git, logs, error responses or requests to outside services (Gemini) without need. List tracked data files by name.
- Run `security-review` as well when there are pending changes.

### Failure handling

Try each case on the main pages: server down, slow response, save that times out after it succeeded, invalid response, 400, 404, 409 and 429, and two tabs editing one item.

- The user sees what happened and what to do next, and keeps what they typed.
- A repeated click or retry does not save twice. Both `apiClient` and the `QueryClient` retry mutations; see `tanstack-query`.
- One failed panel does not blank the page.

### Dependencies

In each package and the root, run `npm audit` and `npm outdated`.

- For each advisory, say whether the affected code is reachable here, and whether it is used at runtime or only in development.
- List deprecated and unmaintained packages, and licenses that restrict use. Unused ones belong to `packages`.
- Never run `npm audit fix --force`. Apply version changes with `c-update-packages`.

### Package files

Review the four `package.json` files for entries that are unneeded, missing or wrong. Test removals on copies of the manifests in a temporary folder, with `npm i --package-lock-only --ignore-scripts`, then compare versions and `npm audit`.

- **Unused packages**: search source, configs and scripts for each name. No import is not proof: check `npm explain` for command-line tools, `@types/*`, the ESLint import resolver and peers. npm installs required peers, so a package listed only to satisfy a peer may now be removable; test that on a copy too.
- **Undeclared packages**: anything imported or run by a script but present only through another package.
- **Overrides**: remove each one in the copy. Propose deleting it if the versions and audit results stay the same.
- **Install scripts**: packages whose install scripts npm blocks (`npm install-scripts ls`), and whether each one is needed.
- **Scripts and exports**: each command runs, each path exists (for example `tools/git-commit-message.*`), and nothing bypasses `c-update-packages`.
- **Agreement**: version ranges, `engines`, `packageManager` and `license` match across packages and the local install. Client-only or server-only differences can be intended.

### Automation

- There are no GitHub workflows yet (`.github/` has only `dependabot.yml`, hooks, instructions and skills). Propose one that runs typecheck, lint, ESLint, tests and build for all three packages on every push or pull request, with `shared` built first.
- The checks fail when they should, and finish fast enough that nobody skips them.
- Node versions agree between `engines`, automation and the local install.

### Type strictness

- Compare the strict options across the three `tsconfig.json` files. For each one that is off, turn it on temporarily from the command line and count the errors.
- List `any`, non-null `!`, casts and suppressed errors, with outside data (request bodies, JSON files) first.
- Propose one option at a time, cheapest first.

### Accessibility

Aim for WCAG 2.2 AA. Scan stories and main pages with an automated tool if one is installed; ask before adding one. Then check by hand:

- Everything works by keyboard, with visible focus that moves into and back out of dialogs and menus.
- Names, roles, errors and status messages are announced.
- Contrast passes in light, dark and forced colors, and layouts hold at 200% and 400% zoom.
- Targets are at least 24 by 24 px, and dragging (`@dnd-kit`) has an alternative.

### End-to-end journeys

Run the real client and server against a temporary copy of `server/data/`: sign in, open a page from the menu, add, edit and delete a travel place, add, edit and delete a test, edit and move images between folders, and identify an image with Gemini.

- After each save, check the JSON file as well as the screen, then reload and compare.
- Propose automated tests for the journeys that are not covered.

When a new recurring check or skill is added, add a row to the table above.
