---
applyTo: "**"
---

# Instructions for Copilot

**site8** is a personal website (ReactTotal.io) — a hand-rolled monorepo with three packages: `client/` (React SPA), `server/` (Express REST API over JSON data files), and `shared/` (compiled types, Valibot schemas and utilities). Prioritize minimal, focused edits that preserve existing patterns.

## Tech Stack Guardrails

- **Do not introduce** Zod, Axios, or Font Awesome unless explicitly requested.
- **Validation**: use Valibot (schemas in `shared/src/types/`, env checks in `server/src/utils/env.ts` and `client/src/lib/env.ts`).
- **HTTP client**: use the fetch-based `apiClient` in `client/src/lib/api/` with React Query v5.
- **UI**: Radix UI primitives styled with styled-components 6; reuse the components in `client/src/common/`.
- **Icons**: use existing icon components under `client/src/common/icons/`.
- **Tests**: never use jsdom.

## File Naming

Follow each package's ESLint `check-file` config and the files around you.
Client components use PascalCase (`TravelPage.tsx`); hooks and most client `.ts` modules use camelCase (`useTravel.ts`).
Server filenames use PascalCase for classes and services (`TravelService.ts`) and
camelCase for function files (`getItems.ts`); routers end in `Router.ts`.
Shared filenames use PascalCase in `src/types/` and camelCase in `src/utils/`. Preserve `.test`, `.spec`, `.stories`, `.styles`, and `.d` suffixes.
Folders are kebab-case in `client/` and `shared/`, camelCase under `server/src/`.
Do not infer filename casing from URL casing or impose kebab-case on source files.
A passing Biome check does not verify ESLint filename conventions.

## Protected Files

**Never read, modify, or delete any `.env*` files** (`.env`, `.env.dev`, `.env.production`, `client/.env*`, etc.). These files may contain secrets. If a task requires environment variable changes, describe what variable needs to be added/changed and let the user edit the file manually.

## Architecture

| Package   | Role                       | Key entry point        |
| --------- | -------------------------- | ---------------------- |
| `client/` | Vite 8 + React 19 SPA      | `client/src/main.tsx`  |
| `server/` | Express 5 REST API         | `server/src/server.ts` |
| `shared/` | Compiled ESM types + utils | `shared/src/index.ts`  |

There are **no npm workspaces** — packages are independent, and client and server depend on `@site8/shared` through `file:../shared`. **Rebuild `shared/` before client/server consume new types** (`cd shared && npm run build`).

**Data**: there is no database. Content lives in JSON files under `server/data/` (`pages.json`, `places.json`, `tests.json`, `images.json`, ...), read and written by `BaseDataService` subclasses through `FileService`. Images are served from `client/public/images/`. AI features call Google Gemini (`@google/genai`) under `/api/gemini` and `/api/image/identify`.

## Developer Workflows

### Terminal Execution Rules

- The packages are independent, so run each command in the package it belongs to: `cd client && npm run build`, or `npm --prefix client run build` from the root.

```bash
# Root-level convenience scripts
npm run start:server     # build server + run with server/.env.dev
npm run start:client     # vite dev server for client
npm run build:shared     # also build:server, build:client
npm run lint             # Biome in client, server and shared
npm run eslint           # ESLint in client, server and shared
npm run typecheck        # tsc --noEmit in client, server and shared

# Per-package (run inside each folder)
# client/
npm run dev              # Vite dev server
npm run build            # typecheck + vite build
npm run test             # Vitest
npm run storybook        # Storybook on port 6006
npm run typecheck        # tsc --noEmit only

# server/
npm run dev              # tsx --env-file=.env.dev src/server.ts (no build step; restart to pick up changes)
npm run build            # tsc into dist/
npm run start            # build + node dist/server.js with .env.dev
npm run typecheck        # tsc --noEmit

# shared/
npm run build            # tsc — rebuild before client/server consume new types
```

**Linting: Biome runs on everything, ESLint on the files you change.**

- `npm run lint` / `npm run lint:fix` in `client/`, `server/` and `shared/` run **Biome** (`biome check .`); `npm run format` runs `biome format --write .`. For one file, use `npx biome check --write <file>`.
- **ESLint** (per-package `eslint.config.*.mjs`) covers rules Biome does not, such as filename casing, complexity, `perfectionist` sorting, React Compiler and type aliases over interfaces. Before finishing, run `npx eslint <files you changed>` inside the package and fix any errors you introduced. Do not expect `npm run eslint` to pass for a whole package, and do not fix unrelated errors unasked. Sort-only findings: use the `c-sort` skill.
- `npm run eslint:root` checks the config files at the package root. The editor's ESLint extension is turned off in this workspace.

If the Biome extension reports **"Unable to find the Biome binary"**, run `npm install` at the repository root to restore `node_modules/.bin/biome`.

Dev env file for server: `server/.env.dev` (not in source control). Only `GEMINI_API_KEY` is required; `BASE_URL`, `PORT`, `NODE_ENV` and `GEMINI_MODEL` have defaults — see `server/src/utils/env.ts`.

### Lint Loop-Breaker and Bulk-Change Policy (Always-On)

- If the same `file + rule` lint failure appears twice in one session, stop direct code edits and switch to diagnose mode.
- In diagnose mode, provide:
  1. Root-cause hypothesis
  2. Whether a rule/config conflict is likely
  3. An explicit decision question before further edits
- For broad requests like "fix all files" or "apply to all", always use staged batches (3-5 files per batch), run lint after each batch, and stop if new failures appear.
- For large lint/error pastes, work from what was pasted: summarize it, say which files and rules you will fix first, and continue. Ask for more only when the log does not identify the file or rule.
- Lint exceptions and rule conflicts: follow `.github/instructions/lint-policy.instructions.md`. Both need the user's decision.
- If the same file is targeted 3+ times in one session, run a focused root-cause pass for that file before additional style/refactor edits.

## Server Patterns

**Routing**: thin routers in `server/src/app/routes/` → feature handlers and services in `server/src/feature/<domain>/`. Routers are **auto-registered** by `server/src/lib/RouterRegistry.ts`. Add a new route by:

1. Create `server/src/app/routes/<name>Router.ts`, export `<name>Router`, and export `routeConfig = { path: "/api/<name>", mutations: true } as const` (`mutations` only if it writes).
2. Wrap each handler in `asyncHandler` from `server/src/utils/routerUtils.ts`.
3. Add handler functions under `server/src/feature/<name>/`, using the factories in `server/src/lib/http/` where they fit.

Do not edit `server.ts` to register routes.

**Data**: services extend `BaseDataService<T>` with `FilePath.getDataDir("<file>.json")` and are created only through `server/src/utils/ServiceFactory.ts`. Responses go through `server/src/lib/http/ResponseHelper.ts` (`ok`, `created`, `badRequest`, `notFound`, `internalError`, ...).

**Security**: The server does **not** use Helmet — security headers (HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy) are set manually in `server.ts`. Do not add Helmet. `mutationLimiter` rate-limits routers whose `routeConfig` sets `mutations: true`; `geminiRouter.ts` adds its own stricter limiter.

**Timeouts**: 2 s per request by default; `/api/gemini` is exempt. For one long-running handler, call `req.setTimeout(ms)` and `res.setTimeout(ms)` inside it (see `feature/image/identifyItem.ts`).

**TypeScript (server)**: `moduleResolution: NodeNext` + `verbatimModuleSyntax: true` — **all local imports must include the `.js` extension** even when the source file is `.ts`.

```ts
import { something } from "./myModule.js"; // correct
import { something } from "./myModule"; // wrong — will fail
```

Use relative imports; the server has no path aliases or subpath imports.

## Client Patterns

**Routing**: React Router 7 (`createBrowserRouter` in `client/src/app/RouterProvider.tsx`), imported from `react-router-dom`. Pages are **lazy-loaded** via `React.lazy` in `client/src/app/routes/` (`PublicRoutes.tsx`, `AuthRoutes.tsx`, `ProtectedContentRoutes.tsx`).

**Data fetching**: React Query v5 via the `createQueryHook<TData>()` factory in `client/src/hooks/createQueryHook.ts`. Use this factory for new GET endpoints — it standardizes the hook shape. Endpoints live in `ServiceUrl` in `client/src/lib/utils/constants.ts`.

**State**: Redux Toolkit with typed hooks (`useAppDispatch`, `useAppSelector`) from `client/src/store/store.ts`, for UI state only (`appSettings`, `snackbar`). Use `createSimpleSlice<T>()` from `sliceFactory.ts` for simple `data: T` slices. Global notifications: `useSnackbar` from `@common/snackbar/useSnackbar`.

**Auth**: AWS Amplify, switched on by `VITE_USE_AUTH`. Route guarding is client-side only, through `ProtectedRoute`.

**TypeScript (client)**: `moduleResolution: Bundler`, `noEmit: true`, `verbatimModuleSyntax: true` — use `import type` for type-only imports.

**Path aliases** (resolved from `client/src`):

| Alias          | Resolves to                    |
| -------------- | ------------------------------ |
| `@app/*`       | `app/*`                        |
| `@common/*`    | `common/*`                     |
| `@feature/*`   | `feature/*`                    |
| `@hooks/*`     | `hooks/*`                      |
| `@lib/*`       | `lib/*`                        |
| `@providers/*` | `app/providers/*`              |
| `@store/*`     | `store/*`                      |
| `@styles/*`    | `styles/*`                     |
| `@types`       | `types` (barrel — no wildcard) |

`@content/*` is also declared (as in magic) but points at a folder that does not exist yet.

**Error handling**: `client/src/main.tsx` wires `onCaughtError`, `onRecoverableError`, and `onUncaughtError` to `logError`. Do not replace or remove these hooks when modifying `createRoot`. `StrictMode` lives only in `main.tsx`.

**React 19**: use `useActionState`, `startTransition`/`useTransition` and `useDeferredValue` where they remove code or fix a measured delay. React Query owns server data, so do not replace it with `useActionState`, `useOptimistic` or `use(promise)`. Page-level components are lazy-loaded and Suspense-compatible. ESLint's React Compiler rule is on.

## Shared Package

- Define a Valibot schema with `v.object()` and derive the type with `v.InferOutput<typeof Schema>`, in `shared/src/types/`. Export both from `shared/src/types/index.ts` (`export type` for types).
- Add utilities to `shared/src/utils/` and export from `shared/src/utils/index.ts`.
- Barrel re-exports use `.js` extensions (`./types/index.js`) — required for ESM NodeNext resolution.
- After any change: `cd shared && npm run build`, then rebuild all consumers.

## Files to Read Before Editing

| File                                         | Why                                                      |
| -------------------------------------------- | -------------------------------------------------------- |
| `server/src/server.ts`                       | Middleware stack, security headers, timeout, rate limits |
| `server/src/lib/RouterRegistry.ts`           | How routers are discovered and mounted                   |
| `server/src/utils/ServiceFactory.ts`         | Service singletons                                       |
| `server/src/services/BaseDataService.ts`     | JSON data file read/write, cache, validation             |
| `client/src/app/RouterProvider.tsx`          | Route tree root; route groups in `app/routes/`           |
| `client/src/lib/utils/constants.ts`          | `ServiceUrl` and endpoint builders                       |
| `client/src/hooks/createQueryHook.ts`        | Query hook factory pattern                               |
| `client/src/app/providers/AppProvider.tsx`   | Error boundary and providers; QueryClient defaults are in `queryClient.ts` beside it |

## Skills

Project skills live in `.claude/skills/`: `c-build`, `c-debug`, `c-new-feature`, `c-review-all`, `c-sort`, `c-update-packages`, `c-material-ui` (Material 3 UI on Radix + styled-components), `c-json-data` (JSON data store), `c-modern-css`, `c-modern-javascript`, `c-modern-react`, `c-modern-typescript`, `tanstack-query`, `karpathy-guidelines`, and `caveman`. The `c-code-reviewer` agent is in `.claude/agents/`. Copilot skills: `.github/skills/lint-fixes` and `.github/skills/review-guidelines`.

## Testing

- **Never use `jsdom`** in tests or test configuration.
- **Client**: Vitest (`npm run test` in `client/`) with React Testing Library. Vitest globals are available without explicit imports. Storybook for UI components.
- **Server**: Vitest in Node (`npm run test` in `server/`), with tests beside the code as `*.test.ts`.
- **Shared**: no test runner is set up yet. Type-check with `npm run typecheck`.

## Cross-Package Changes

When a change touches both `client` and `server`, update shared types first:

1. Edit `shared/src/types/` or `shared/src/utils/`.
2. Run `cd shared && npm run build`.
3. Update imports in `client` and/or `server` and run their builds.

Always read the existing route/feature before adding a new one — many domain patterns (handler factories, service layers, query hooks) are already established and should be followed. Ask the user before making breaking changes to cross-package types or altering existing API route behavior.
