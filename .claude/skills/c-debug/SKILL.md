---
name: c-debug
description: "Systematic workflow for diagnosing and fixing TypeScript errors, Biome and ESLint lint failures, build errors, test failures, and runtime errors in the site8 monorepo. Use when the user says 'fix errors', 'debug', 'lint is failing', 'type errors', 'build failed', 'something is broken', or pastes an error message. Covers: TypeScript compile errors, lint rule violations, missing imports, mismatched types, failed builds and tests, server startup errors, browser errors, and HTTP 4xx/500/timeout errors."
argument-hint: "Paste the error message or describe what's broken"
---

# Debug Skill

A systematic triage workflow for diagnosing errors in the **site8** monorepo. Covers TypeScript, Biome, ESLint, build failures, test failures, and runtime errors.

---

## Step 1 — Classify the Error

Determine the error type before touching any files:

Use the first row that matches:

| Symptom | Type | Go to |
| ------- | ---- | ----- |
| `Module '"@site8/shared"' has no exported member` (`TS2305`) | Shared not rebuilt or not exported | § Shared Build |
| `Cannot find module` (`TS2307`), or `TS2835` | Wrong path, missing extension or build artifact | § Import Errors |
| Any other `error TS####` | TypeScript compile error | § TypeScript Errors |
| `tsc` exits nonzero but no TS errors shown | Configuration or environment | § tsconfig Issues |
| Lint rule violation (`lint/...` is Biome; `unicorn/...` is ESLint) | Lint error | § Lint Errors |
| `npm run build` fails | Build error | § Build Errors |
| A test fails, or the test run does not start | Test failure | § Test Failures |
| The server exits or does not start | Startup error | § Server Startup |
| HTTP 4xx or 5xx, or a request timeout | Runtime error | § Runtime Errors |
| The page shows an error screen, is blank or misbehaves | Client runtime error | § Browser Errors |

---

## § TypeScript Errors

### Process

1. Read the full error with file path and line number
2. Open the file — read at least 10 lines around the error
3. Identify the root cause (wrong type, missing property, incorrect generic, etc.)
4. Fix at the source. Do not cast (`as`, `any`, `unknown`) to silence an error
5. Re-run type-check to confirm zero errors

### Common patterns in this codebase

| Error                                        | Likely Cause                                              | Fix                                                         |
| -------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| `Property 'X' does not exist on type`        | Type mismatch or wrong import                             | Check the type definition in `shared/src/types/`          |
| `Module has no exported member 'X'`          | Not exported, or shared not rebuilt                       | For `@site8/shared`, see § Shared Build; otherwise add the export |
| `Type '...' is not assignable to type '...'` | Return type mismatch                                      | Align the return type or fix the function signature         |
| `'x' is of type 'unknown'`                   | Value not narrowed                                        | Add a type guard; parse external data with a Valibot schema |
| `Parameter implicitly has 'any' type`        | Missing type annotation                                   | Add explicit type                                           |
| `Cannot find name`                           | Missing import                                            | Add the import                                              |

### Server-Specific: `.js` extensions

All server local imports require `.js` extension (`moduleResolution: NodeNext`). Without it, `tsc` reports `TS2835: Relative import paths need explicit file extensions`:

```ts
import { ok } from "../../lib/http/ResponseHelper.js"; // ✅
import { ok } from "../../lib/http/ResponseHelper"; // ❌ fails
```

---

## § Lint Errors

### Process

**Biome is the primary linter.** `npm run lint` runs `biome check .` in each package. ESLint is separate and covers rules Biome does not: run `npx eslint <files>` on the files you change, and `npm run eslint:root` for config files at the package root.

1. Read the exact rule name and work out which linter reported it. Before editing, run `npx eslint <file>` and note the errors already there, so you can tell them from new ones
2. Understand what the rule enforces
3. Fix the code to comply. For Biome, `npx biome check --write <file>` applies safe fixes
4. Never add a `biome-ignore`, `eslint-disable` or config exception without the user's approval; see `.github/instructions/lint-policy.instructions.md`
5. If the same file and rule fail twice, stop editing. Report the likely root cause and whether two rules conflict, and ask before continuing
6. Fix only the reported errors and any you introduced. The client has existing ESLint errors, so report unrelated ones instead of fixing them

Read the output as well as the exit code: Biome exits successfully when it finds only warnings, and an explicit `any` is a warning.

### Common lint rules in this codebase

| Rule                                   | Meaning                                       | Fix                                                                                                                  |
| -------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `react-refresh/only-export-components` | File exports more than components             | Move the non-component exports to their own file. The route files in `client/src/app/routes/` export JSX elements and already disable this rule at the top |
| `lint/suspicious/noExplicitAny` (Biome) | `any` usage                                  | Replace with `unknown` + type guard, or a specific type                                                              |
| `@typescript-eslint/no-unsafe-*` on a `@site8/shared` type | The type resolves to an error type, usually because `shared/dist` is stale | Rebuild shared (§ Shared Build) before changing any code |
| `check-file/folder-naming-convention`  | Folder name does not match the package rule   | Follow the package ESLint config: client folders kebab-case, server `src` folders camelCase |
| `check-file/filename-naming-convention` | File name does not match the package rule    | Follow the package ESLint config (`eslint.config.check-file.mjs`); for TS files follow the neighbours: client components PascalCase `.tsx`, hooks and utils camelCase; server classes PascalCase, routers and handlers camelCase. Preserve test/spec/story suffixes |
| `assist/source/organizeImports` (Biome) | Imports out of order                         | Run `npx biome check --write <file>`                                                                                 |
| `perfectionist/sort-*`                 | Enums, maps, objects, types or JSX props not sorted | Use the `c-sort` skill. Sorting can change behavior, for example the values of an enum |

---

## § Import Errors

### `Cannot find module '@site8/shared'`

`shared/dist` is missing or out of date. `shared/package.json` exports only the root entry (`.`, pointing at `dist/index.js`), so deep imports such as `@site8/shared/types/Places` do not resolve; import from `@site8/shared` instead. See § Shared Build.

### `TS2835` (server)

Missing `.js` extension. See § Server-Specific: `.js` extensions.

### `Cannot find module './foo.js'` (server)

The extension is fine but the path is wrong. Check the folder depth, the file name and its casing. The source file is `foo.ts`.

### `Cannot find module '@feature/...'` (client)

Check that the file exists, then that the alias is in `paths` in `client/tsconfig.json`.

---

## § Shared Build

The client and server read `shared/dist`, so a change in `shared/src` has no effect on them until shared is rebuilt. When an export or module from `@site8/shared` is not found:

1. Verify that the export exists in `shared/src/types/` or `shared/src/utils/`
2. Verify that the folder's `index.ts` exports it, and that `shared/src/index.ts` re-exports the folder
3. Rebuild: `cd shared && npm run build`
4. Re-run type-check in the consuming package

---

## § Build Errors

In every package, `npm run build` type-checks first (`tsc` in server and shared, `npm run typecheck` before `vite build` in client). If the output has `error TS####`, use Step 1 to find the section for it.

If type-check passes in `client/` and `vite build` fails:

1. Read the first error, which names the file and the import or syntax that failed
2. For an import that does not resolve, check the path, its casing and the package's entry in `client/package.json`
3. If a package is listed but not installed, ask the user to run the `c-build` skill

---

## § Test Failures

Client and server have Vitest tests (`*.test.ts(x)` beside the code); shared has none yet. See the `c-testing` skill for how each package runs them.

1. Run only the failing file, inside `client/` or `server/`: `npx vitest run <test file>`
2. Compare the expected and actual values, and read the code under test
3. Decide whether the code or the test is wrong. Check `git log` and `git diff` for a recent intended change. Do not change an assertion only to make it pass; if the intended behavior is unclear, ask

Client tests run in Vitest browser mode (Chromium via Playwright, `client/vitest.config.ts`), with jest-dom matchers from `client/src/test/setup.ts`. Run `npx playwright install chromium` if the browser is missing. Never switch a test to JSDOM to make it pass. Server tests run in Node (`server/vitest.config.mjs`), which supplies dummy env values; a test that fails on a missing env variable or reaches Gemini is importing more than it should.

---

## § Server Startup

Read the first error in the terminal:

| Error | Cause | Fix |
| ----- | ----- | --- |
| `ValiError` from `env.ts` | An environment variable is missing or invalid | Compare the message with the schema in `server/src/utils/env.ts`, then tell the user which variable to change |
| `GEMINI_API_KEY appears malformed` | `server.ts` checks the key format before starting | Ask the user to check the key in their `.env.dev` |
| `.env.dev` not found | The file is not in source control | Ask the user to create `server/.env.dev` (the tracked `.env.test` and `.env.uat` show the variable names) |
| `EADDRINUSE` | Another process uses the port (3005 by default) | Often a server that is still running. Ask the user before stopping it |
| `Directory "server" not found in path` | `FilePath` locates `server/data` from its own file path | Run from inside the repository; check `server/src/lib/filesystem/FilePath.ts` |
| `Skipping route registration for invalid router export` (warning) | A `*Router.ts` file's router export is not named after the file | Rename the export to match the file, for example `travelRouter` in `travelRouter.ts` |

Never read or edit `.env*` files; they can contain secrets.

---

## § Runtime Errors

### HTTP 4xx

Read the response body first. It usually gives the reason:

| Status | Usual cause |
| ------ | ----------- |
| 400 | The request failed validation, or the handler rejected it. Compare the request with the handler's checks, the param validators in `server/src/middleware/`, or the Valibot schema it uses |
| 403 / CORS error | The page's origin is not in `allowedOrigins` in `server/src/server.ts` |
| 404 | See § HTTP 404 from API |
| 408 | See § Request Timeout |
| 409 | The change conflicts with existing data, such as a duplicate name or ID |
| 429 | Too many requests to a router with `routeConfig.mutations: true` (`mutationLimiter`), or to `/api/gemini` (its own limiter). Look for a loop or repeated submits before changing the limit |

### HTTP 500

1. Check server logs (terminal running `npm run dev` in server/, or `server/local.log`)
2. Find the handler: the route path maps to `server/src/app/routes/<name>Router.ts`, which imports the handler from `server/src/feature/<domain>/`
3. Look for unhandled exceptions, a JSON data file that does not parse or does not match its type, and promises that are not awaited. For data file problems, use the `c-json-data` skill

### Request Timeout

Work out which side gave up:

| Symptom | Who gave up |
| ------- | ----------- |
| HTTP 408 with `Request timeout` in the server log | Server: `SERVER_CONFIG.REQUEST_TIMEOUT_MS` (**2 seconds**) in `server/src/utils/constants.ts`, applied to every route except `/api/gemini` |
| `Request timeout after 10000ms` in the client | Client: the `apiClient` default limit is 10 seconds |

Look for a slow synchronous step in the handler, such as a large `readFileSync`/`writeFileSync` or a loop over every image, which blocks the whole server. Make it faster before raising a limit.

Raise the limits only when the endpoint is expected to be slow:

- Server: add the path to the skip list in the timeout middleware in `server/src/server.ts`, as `/api/gemini` is, or give it its own `res.setTimeout`
- Client: pass a slightly longer `timeoutMs` in the request options:
  ```ts
  apiClient.post(url, body, { timeoutMs: 65_000 });
  ```

### HTTP 404 from API

Check the response body:

- `API Not Found`: no route matched. Compare the URL and HTTP method with the router file. Routers are registered automatically by `server/src/lib/RouterRegistry.ts` from `server/src/app/routes/*Router.ts`; the file must export `routeConfig = { path: '/api/<name>' }` and a router named after the file. The server log lists each `Registered route` at startup.
- Anything else: the handler ran and returned 404, usually because the item does not exist in the JSON file. Check the ID.

---

## § Browser Errors

1. Read the first error in the browser console. React logs the component stack with it
2. Check the Network tab. If an API request failed, use § Runtime Errors
3. Open the component named in the stack. Look for data used before it has loaded, missing fields, and state updates that repeat on every render
4. Fix the cause. An error boundary only hides it

If the `/api` requests all fail, check that the server is running on port 3005. The client calls it directly through `VITE_API_URL` (default `http://localhost:3005/api`, see `API_ROOT` in `client/src/lib/utils/constants.ts`). The Vite dev server also proxies `/api` to port 3005 (`client/vite.config.mts`).

---

## § tsconfig Issues

If `tsc` exits nonzero but no errors display:

1. Run `npx tsc --noEmit --pretty false` inside the package, to see its full output without the npm wrapper. In `client/`, also run it with `-p tsconfig.node.json`, which `npm run typecheck` checks second
2. Run `npx tsc --showConfig` and check that the settings and file list are what you expect
3. Run `npx tsc --version`. If it fails or the version does not match `package.json`, the install is out of date; ask the user to run the `c-build` skill

Do not change these settings to make an error go away:

- `server/tsconfig.json` and `shared/tsconfig.json` — `moduleResolution: NodeNext` is required
- `client/tsconfig.json` — `moduleResolution: Bundler` is required
- Path aliases — set in `paths` in `client/tsconfig.json`. `client/vite.config.mts` reads them (`resolve.tsconfigPaths`), so a new alias goes in `tsconfig.json` only

---

## Verification

Run the checks that match the fix, inside the package that changed:

| Changed | Run |
| ------- | --- |
| Any code | `npm run typecheck`, `npx biome check <files>` and `npx eslint <files>` |
| `shared/` | Also `npm run build`, then `npm run typecheck` in `client/` and `server/` |
| Client tests, or code they cover | Also `npx vitest run <test file>` |

For a build or runtime error, also repeat the build or request that failed and confirm that it now works. The server does not reload on its own, so restart `npm run dev` first.

ESLint may still report the errors that were there before you started. Compare with the run you made before editing.

Done means the original error no longer occurs and the fix added no new ones. If something could not be checked, say so.
