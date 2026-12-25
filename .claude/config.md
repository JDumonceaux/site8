# Claude Project Configuration

## Project Overview

**site8** is a personal website monorepo with three packages:

```text
site8/
├── client/   # React 19 + Vite SPA
├── server/   # Express 5 REST API
├── shared/   # Shared ESM types, Valibot schemas and utilities
└── .github/  # Copilot instructions, hooks and skills
```

The server stores its data as JSON files in `server/data/` (page bodies in `server/data/pages/*.txt`). Shared code is consumed through the local `@site8/shared` package.

## Project Rules

- **DO NOT USE JSDOM** in this project. Tests and frontend validation should use Vitest + browser-safe patterns, not JSDOM-based DOM emulation. Client tests run in Vitest browser mode (Chromium via Playwright, `client/vitest.config.ts`).

## Current Stack

### Client — React 19 SPA with Vite

- **React 19.2** with the React Compiler (`babel-plugin-react-compiler`)
- **Vite 8** — Dev server and builds
- **React Router 7** — Lazy-loaded pages; public, auth and protected route files
- **Redux Toolkit** — UI state only (`appSettings`, `snackbar` slices)
- **TanStack Query v5** — Server state & caching for API data
- **styled-components 6** — CSS-in-JS with `$` transient props
- **Radix UI** — Accessible primitives (dialog, tooltip, switch, label, …)
- **AWS Amplify** — Authentication
- **Valibot** — Schema validation for forms and API responses
- **Vitest 5** + Testing Library; **Storybook 11** stories

**Philosophy**: Functional arrow-function components, hook composition, data fetched through query hooks.

### Server — Express 5 REST API

- **Node 24+** (`engines`)
- **Express 5** — Routing and middleware
- **TypeScript 6** — Strict mode, ES2025 target
- **JSON file store** — `BaseDataService` subclasses over `server/data/*.json`
- **Valibot** — Env, request body and parameter validation
- **Gemini** (`@google/genai`) — AI routes under `/api/gemini`

**Philosophy**: Thin routers → feature handlers/services, `asyncHandler` wrapping, validated input.

### Shared — ESM Type Library

- Root export `@site8/shared`: types, Valibot schemas and utilities (`shared/src/types/`, `shared/src/utils/`)
- Built with `tsc` to `dist/` (ESM + declarations); Valibot is its only runtime dependency

## Lint & Format

- **Biome 2.6.11** is the formatter and primary linter (`biome.json` in each package; tabs, double quotes, CRLF, organizeImports). `npm run lint` = `biome check .`.
- **ESLint** runs alongside for rules Biome lacks (perfectionist sorting, unicorn, sonarjs-style checks, React Compiler, TanStack Query…): `npm run eslint`, `npm run eslint:root`.
- Lint exceptions (`eslint-disable`, `biome-ignore`, `@ts-*`) and lint config changes need user approval — see `.github/instructions/lint-policy.instructions.md`; `.github/hooks/lint-guard.cjs` enforces it.

## TypeScript 6 Configuration

### Client

- `moduleResolution: "Bundler"`, `noEmit: true`
- `lib: ["DOM", "DOM.Iterable", "ES2025"]`
- `strict`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noImplicitReturns`, `noImplicitOverride`, `noUnusedLocals`, `noUnusedParameters`
- Path aliases in `tsconfig.json`; Vite reads them (`resolve.tsconfigPaths`)
- `tsconfig.node.json` covers `vite.config.mts` / `vitest.config.ts`; `npm run typecheck` checks both

### Server

- `module` / `moduleResolution: "NodeNext"` — all local imports require `.js` extensions
- `lib` / `target: "ES2025"`
- `strict`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUncheckedIndexedAccess`, `noImplicitReturns`

### Shared

- `module` / `moduleResolution: "NodeNext"`, `target: "ES2025"`, emits declarations
- `strict`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noImplicitOverride`, `noUnusedLocals`, `noUnusedParameters`

### Resolution Notes (Critical)

| Package            | Setting                        | Requirement           | Impact                                         |
| ------------------ | ------------------------------ | --------------------- | ---------------------------------------------- |
| **Client**         | `moduleResolution: "Bundler"`  | Required for Vite     | Tree-shaking, fast HMR                         |
| **Server**         | `moduleResolution: "NodeNext"` | Enables `.js` imports | ES modules without breaking imports            |
| **Shared**         | `moduleResolution: "NodeNext"` | Standard ESM build    | Consumable by both client and server           |
| **All**            | `verbatimModuleSyntax: true`   | Strict module syntax  | `import type` for type-only imports            |

```typescript
// server
import { getItems } from "../../feature/menu/getItems.js"; // ✅ works
import { getItems } from "../../feature/menu/getItems"; // ❌ module not found
```

ES2026+ features (`Map.prototype.getOrInsert`, `Temporal`, `using`) are not in any package's `lib`; see the `c-modern-javascript` skill.

## Import Conventions

```typescript
// ✅ Shared code: from the package root
import { type PageMenu, cleanUpData } from "@site8/shared";

// ✅ Client app-local: path aliases
import { apiClient } from "@lib/api";
import { createQueryHook } from "@hooks/createQueryHook";

// ✅ Server: relative imports with .js (no aliases or subpath imports)
import { asyncHandler } from "../../utils/routerUtils.js";
```

Client aliases: `@app/*`, `@common/*`, `@content/*` (folder not created yet), `@feature/*`, `@hooks/*`, `@lib/*`, `@providers/*` (→ `src/app/providers`), `@store/*`, `@styles/*`, `@types`.

## Validation Rules

**Never** trust `JSON.parse(...) as TypeName`. Parse and validate:

```typescript
// ❌ WRONG
const data = JSON.parse(json) as Page;

// ✅ CORRECT
import { PageSchema } from "@site8/shared";
import * as v from "valibot";

const result = v.safeParse(PageSchema, JSON.parse(json));
```

Pattern: define the schema in `shared/src/types/`, export it and derive the type (`v.InferOutput<typeof Schema>`), export both from `shared/src/types/index.ts`.

Note: `v.object` strips unlisted keys. Before passing a schema as a service's `validationSchema`, check it against the real data file — several current shared schemas do not match their files (see `c-json-data`).

## Data Patterns

- **Services**: Extend `BaseDataService<T>` (`server/src/services/BaseDataService.ts`) with `filePath: FilePath.getDataDir("<file>.json")`; get singletons from `server/src/utils/ServiceFactory.ts`.
- **File access**: `FileService` (`server/src/lib/filesystem/FileService.ts`) guards paths to `server/data`; `FilePath` builds them.
- **Writes overwrite the whole file with no lock** — avoid concurrent writers to one file; read-modify-write in one service call.
- **IDs**: `getNextId()` is max + 1; check `listDuplicates()` — some files already contain duplicate IDs.
- **Pages**: metadata in `pages.json`, bodies in `pages/<id>.txt` via `PageFileService`.

Full reference: the `c-json-data` skill.

## Server Architecture

- **Route registration**: `server/src/lib/RouterRegistry.ts` auto-loads `server/src/app/routes/*Router.js`. Each router file exports `routeConfig = { path, mutations? }` and a router named after the file (`menuRouter` in `menuRouter.ts`). `createSimpleRouter` covers single-GET routers.
- **Handlers**: in `server/src/feature/<domain>/`, wrapped with `asyncHandler` (`server/src/utils/routerUtils.ts`); shared HTTP helpers and handler factories in `server/src/lib/http/`.
- **Rate limiting**: `mutationLimiter` is applied to a router when `routeConfig.mutations` is `true`.
- **Timeouts**: `SERVER_CONFIG.REQUEST_TIMEOUT_MS` per request; `/api/gemini` is exempt.
- **Security**: No Helmet — headers (HSTS, nosniff, frame-deny, referrer, permissions) set in `server/src/server.ts`; CORS allowlist there too.
- **Env**: validated with Valibot in `server/src/utils/env.ts`; logging via `Logger` (`server/src/utils/logger.ts`).

## Client Architecture

- **StrictMode**: only in `client/src/main.tsx`
- **Suspense**: in `client/src/app/App.tsx` for lazy routes; providers in `client/src/app/providers/`
- **Routes**: `client/src/app/routes/{publicRoutes,authRoutes,protectedContentRoutes}.tsx`, `ProtectedRoute` for auth
- **Icons**: shared `IconProps` from `client/src/common/icons/types.ts`
- **Data fetching**: `createQueryHook` (`client/src/hooks/createQueryHook.ts`), or `useQuery` directly when the endpoint takes parameters, `apiClient` (`client/src/lib/api/`), endpoints in `ServiceUrl` (`client/src/lib/utils/constants.ts`); QueryClient defaults in `client/src/app/providers/queryClient.ts`
- **Redux**: `createSimpleSlice<T>()` (`client/src/store/sliceFactory.ts`) for simple slices; notifications via `useSnackbar` from `@common/snackbar/useSnackbar`
- **Type exports**: `export type *` in barrels; runtime schemas exported explicitly

## Development Workflow

- **Dev env file**: `server/.env.dev` (not in source control)
- **No npm workspaces**: packages are independent with `file:../shared`
- **Installs**: plain `npm i` in shared, server and client. `overrides` in each `package.json` let `eslint-plugin-import` (and `eslint-plugin-jsx-a11y` in client) accept ESLint 10, which their peer ranges do not list yet; the `c-build` skill runs the full sequence

```bash
# Root
npm run start:server     # build server + run with server/.env.dev
npm run start:client     # Vite dev server
npm run build:shared     # tsc in shared/
npm run lint             # Biome in client, server, shared
npm run eslint           # ESLint in client, server, shared
npm run typecheck        # tsc in client, server, shared

# client/
npm run dev | build | test | storybook | typecheck | lint | eslint | eslint:root
# server/
npm run dev              # tsx src/server.ts
npm run build | typecheck | lint | eslint
# shared/
npm run build | typecheck | lint | eslint
```

- **After editing shared/**: rebuild shared, then type-check client and server
- **Before finishing**: `npm run typecheck` and `npx biome check <touched files>` in each touched package

## Key Paths

- `client/src/main.tsx` — entry; `client/src/app/App.tsx` — root component
- `client/src/app/RouterProvider.tsx` — route tree
- `client/src/lib/api/` — `apiClient`
- `client/src/hooks/createQueryHook.ts` — query hook factory
- `client/src/common/` — shared Material 3 UI components (see `c-material-ui`)
- `client/src/styles/main.css` — CSS custom properties (tokens)
- `server/src/server.ts` — middleware stack, CORS, headers, rate limiter
- `server/src/lib/RouterRegistry.ts` — route auto-registration
- `server/src/app/routes/` — routers; `server/src/feature/` — handlers and services
- `server/src/services/BaseDataService.ts` — JSON data service base
- `server/data/` — JSON data files
- `shared/src/types/index.ts`, `shared/src/utils/index.ts` — shared barrels

## Guardrails & Protected Files

### Never Introduce

- **Axios** (use `apiClient`)
- **Zod** (use Valibot)
- **Font Awesome** (use the icon components in `client/src/common/icons/`)
- **JSDOM**

### Protected Files

**Never read, modify, or delete any `.env*` files.** If a task needs an environment variable change, describe it and let the user edit the file.

### Cross-Package Changes

- Touch as few packages as possible
- Rebuild `shared/` before validating `client/` or `server/`
- Import shared code from `@site8/shared`

## Quick Reference

1. **Check existing code** — reuse components, hooks, services before creating new ones
2. **Validate early** — Valibot for JSON and input, not type casts
3. **Rebuild shared first** after shared changes
4. **Read instructions** — `.github/instructions/` holds the coding standards

## Claude Skills

| Skill                 | Use for                                                    |
| --------------------- | ---------------------------------------------------------- |
| `c-build`             | Install/build all packages in order                        |
| `c-debug`             | Type, lint, build, test and runtime errors                 |
| `c-new-feature`       | New pages, endpoints or multi-file features                |
| `c-json-data`         | `server/data` files and data services                      |
| `c-material-ui`       | Building, restyling or reviewing UI (Material 3)           |
| `tanstack-query`      | Query hooks, keys, mutations, invalidation                 |
| `c-modern-react`      | React 19 API adoption                                      |
| `c-modern-typescript` | Utility types and ES2022–ES2025 built-ins                  |
| `c-modern-javascript` | ES2026+ features and what is usable                        |
| `c-modern-css`        | New CSS features                                           |
| `c-sort`              | perfectionist sort fixes only                              |
| `c-review-all`        | Recurring whole-repo reviews                               |
| `c-update-packages`   | Dependency bumps                                           |
| `karpathy-guidelines` | Surgical, verifiable changes                               |
| `caveman`             | Terse mode, on request only                                |

Agent: `c-code-reviewer` — read-only code/PR review.

## Model Routing Policy

- **Planning tasks**: use the current session model; no specific planning model is required
  - Scope: discovery, decomposition, sequencing, and risk checks
  - Output: concise plan with assumptions, constraints, and acceptance criteria

- **Coding tasks**: use the current session model; no specific coding model is required
  - Scope: implementation, refactors, debugging, and code-review edits
  - Output: production-ready changes aligned with repository conventions

- **Handoff rule**
  - Planning output should be translated into concrete file-level edits
  - Validate touched files with lint/type-check before finishing

---

_Last Updated: December 22, 2026_
