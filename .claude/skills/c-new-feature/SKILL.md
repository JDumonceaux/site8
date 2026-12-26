---
name: c-new-feature
description: "Plan and build a substantial feature in the site8 monorepo, or wire in feature files that already exist. Use for a new page, API endpoint, or feature that spans several files or packages, and when the user says 'new feature', 'new page', 'new endpoint', 'I copied code from', 'register this feature', 'wire up', 'integrate this code', or 'files already exist'. Do not use for small edits to existing code, bug fixes, or styling tweaks."
argument-hint: "Describe the feature, or name the existing files to register"
---

# New Feature Skill

Covers the client (React 19 + React Query), server (Express 5 + JSON data files in `server/data`), and shared (ESM types) packages.

Pick a mode first:

| Mode         | When                                                    | Phases                 |
| ------------ | ------------------------------------------------------- | ---------------------- |
| **Build**    | The feature has to be designed and written              | 1 → 2 → 3 → 4 → 5      |
| **Register** | The handlers, components, hooks and types already exist | Register audit → 4 → 5 |

---

## Register Mode: Audit

Read the existing files, then wire up only what is missing. Check:

- **Shared**: type file in `shared/src/types/`, exported from `shared/src/types/index.ts` (which `shared/src/index.ts` re-exports)
- **Server**: handlers in `server/src/feature/<name>/`; router in `server/src/app/routes/<name>Router.ts` that exports `routeConfig` and a router named after the file (registration is automatic); any service has a getter in `server/src/utils/ServiceFactory.ts`; any new data file exists in `server/data/`
- **Client**: endpoint in `ServiceUrl` (or an `ENDPOINT_*` builder) in `client/src/lib/utils/constants.ts`; query hook; page in `client/src/feature/<name>/`; lazy import and `<Route>` in the right file under `client/src/app/routes/` (`PublicRoutes.tsx`, `AuthRoutes.tsx` or `ProtectedContentRoutes.tsx`)
- **Tests**: client hooks and logic have tests beside them; write any that are missing in Phase 4f

Show the user the gap list. If source files (not just wiring) are missing, say so and ask for them rather than inventing them. Then go to Phase 4.

---

## Phase 1: Research

Read the instruction files for the affected scope:

| Scope            | File                                                    |
| ---------------- | ------------------------------------------------------- |
| `client/src/**`  | `.github/instructions/client-patterns.instructions.md`  |
| `server/src/**`  | `.github/instructions/server-patterns.instructions.md`  |
| TypeScript/React | `.github/instructions/typescript-react.instructions.md` |
| All files        | `.github/instructions/general-coding.instructions.md`   |

Then read the closest existing feature end to end (`travel` and `tests` cover reads and writes on both sides), plus:

| File                                        | Why                                             |
| ------------------------------------------- | ----------------------------------------------- |
| `server/src/server.ts`                      | Middleware, CORS, timeouts, rate limits         |
| `server/src/lib/RouterRegistry.ts`          | How `*Router.ts` files are found and mounted    |
| `server/src/utils/ServiceFactory.ts`        | Service getters                                 |
| `server/src/services/BaseDataService.ts`    | Base class for services backed by a JSON file   |
| `client/src/app/RouterProvider.tsx`         | Route tree; the route lists in `app/routes/`    |
| `client/src/lib/utils/constants.ts`         | `ServiceUrl`, endpoint builders, query defaults |
| `client/src/hooks/createQueryHook.ts`       | Query hook factory                              |

For reading or writing data files, use the `c-json-data` skill. For UI, use `c-material-ui`; for data fetching, `tanstack-query`.

---

## Phase 2: Ask

Ask only what the request and the code do not answer and that would change the implementation: placement in the UI, whether the page needs sign-in, persistence, confirmation before destructive actions, validation behavior, or very large result sets. If nothing is blocking, state your assumptions in the plan and continue.

---

## Phase 3: Plan

Before editing, give the user a short plan:

1. What changes and why, with any assumptions
2. Files to create or modify, each with a one-line reason
3. How the user sees success and failure
4. Which tests you will add, and how else the result will be verified

Wait for approval if the feature writes to or deletes from a data file, adds a new data file, or adds a dependency. Otherwise continue once the plan is shown.

---

## Phase 4: Implement

Work in dependency order: shared → server → client.

### 4a. Types

| Used by           | Location                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Client and server | `shared/src/types/`, exported from `shared/src/types/index.ts`, then run `cd shared && npm run build` |
| Server only       | Beside the feature in `server/src/feature/<domain>/`                                                  |
| Client only       | Beside the feature, or `client/src/types/` if several features use it                                 |

### 4b. Server

- Handlers go in `server/src/feature/<domain>/` with the signature `async (req: Request, res: Response): Promise<void>`. Wrap each one in `asyncHandler` from `server/src/utils/routerUtils.ts` when adding it to the router, so rejected promises reach the error handler.
- Local imports need the `.js` extension (`moduleResolution: NodeNext`).
- Filter and sort on the server, never in the client.
- Send responses with the helpers in `server/src/lib/http/ResponseHelper.ts` (`ok`, `created`, `badRequest`, `notFound`, `conflict`, `internalError`). Do not call `res.json()` or `res.status()` directly.
- Validate input before using it: parse `:id` params with `Number.parseInt` and return `badRequest` on `NaN` (see `server/src/feature/test/getItem.ts`), use the validators in `server/src/middleware/` where they fit, and check request bodies with a Valibot schema and `safeParse`, returning `badRequest` when it fails.
- Catch errors in the handler and send `internalError(res, '<Domain>:<handler>', error)`. Check for an expected missing item or conflict before that, and answer with `notFound` or `conflict`.
- Data lives in JSON files in `server/data/`. A service extends `BaseDataService<T>` with `filePath: FilePath.getDataDir('<file>.json')` and uses `readFile()` / `writeFile()`; see `server/src/feature/travel/TravelService.ts` and the `c-json-data` skill.
- Never call `new Service()` in a handler or router. Add a getter to the `ServiceContainer` class in `ServiceFactory.ts`, and export a matching function:

```ts
public getThingsService(): ThingsService {
  return this.getOrCreate('ThingsService', () => new ThingsService());
}

// below the class
export const getThingsService = (): ThingsService =>
  container.getThingsService();
```

Router, in `server/src/app/routes/thingsRouter.ts`. `RouterRegistry` imports every `*Router.ts` file at startup and mounts the export named after the file at `routeConfig.path`; set `mutations: true` when the router has POST, PUT, PATCH or DELETE routes, so `mutationLimiter` applies:

```ts
import express from 'express';

import { addThing } from '../../feature/things/addThing.js';
import { getThings } from '../../feature/things/getThings.js';
import { asyncHandler } from '../../utils/routerUtils.js';

export const routeConfig = { mutations: true, path: '/api/things' } as const;

export const thingsRouter = express.Router();

thingsRouter.get('/', asyncHandler(getThings));
thingsRouter.post('/', asyncHandler(addThing));
```

A read-only router with one `GET /` can use `createSimpleRouter` instead, as `menuRouter.ts` does.

Requests time out after 2 seconds (`SERVER_CONFIG.REQUEST_TIMEOUT_MS`) except under `/api/gemini`. For another slow endpoint, call `req.setTimeout(ms)` and `res.setTimeout(ms)` inside its handler, as `server/src/feature/image/identifyItem.ts` does, and say so in the plan.

### 4c. Client data

Add the endpoint to `client/src/lib/utils/constants.ts`: in `ServiceUrl` if it is fixed, or as an `ENDPOINT_*` builder function if it takes parameters (like `ENDPOINT_TEST`). Then create the hook beside its feature; use `client/src/hooks/` only when several features share it.

**Reading data:**

```ts
import { createQueryHook } from '@hooks/createQueryHook';
import { ServiceUrl } from '@lib/utils/constants';
import type { Things } from '@site8/shared';

const useThingsQuery = createQueryHook<Things>({
  endpoint: ServiceUrl.ENDPOINT_THINGS,
  queryKey: ['things'],
});

export default useThingsQuery;
```

If the endpoint depends on an ID or a filter, call `useQuery` directly as `client/src/feature/images/useImages.ts` and `client/src/feature/generic/useGenericPage.ts` do, and include every parameter in `queryKey`.

**Saving data:** use `useMutation` with `apiClient`, following `client/src/feature/travel/useTravelMutations.ts`. The hook must:

- Send the request with `apiClient`, never from the component
- In `onSuccess`, invalidate every query that shows the changed data, then report success
- In `onError`, report the failure
- Return `isPending`, so the form can prevent a second submit

**Slow endpoints:** if the server handler raises the 2-second limit, pass a matching `timeoutMs` and `retries: 0` in the `apiClient` options. Leave both out everywhere else.

### 4d. Client UI

- Use components from `client/src/common/` instead of raw `<input>`, `<button>` or `<textarea>`: `Input` (default export of `@common/input/Input`, with `Input.Text`, `Input.Email` and so on), `Button` from `@common/button/Button`, `Dialog` from `@common/dialog/Dialog`. Read the component for its props first. See the `c-material-ui` skill.
- Register the page in the matching route list in `client/src/app/routes/`: `ProtectedContentRoutes.tsx` for pages behind sign-in, `PublicRoutes.tsx` otherwise:

```tsx
const ThingsPage = lazy(async () => import('../../feature/things/ThingsPage'));

// Inside the route list:
<Route element={<ThingsPage />} path="things" />
```

- Menus come from the server (`/api/menus`, built from `server/data/pages.json` by `MenuService`). If users should reach the page from the menu, ask how it should appear there.
- Do not add libraries without asking.

### 4e. Feedback and external calls

Every user action shows success or failure. Never swallow an error silently. Use `setMessage` and `setErrorMessage` from `useSnackbar`, the default export of `@common/snackbar/useSnackbar`. Report each result once: in the mutation hook or in the component, not both. On the server, log failures with `Logger.error(...)`.

For external APIs such as Gemini:

- Use POST. Put the routes on a router with `mutations: true`, or give it its own limiter as `geminiRouter.ts` does.
- Do not retry automatically after repeated failures.
- Give the user a way to stop long operations, and stop the external call when the client disconnects. The server has no existing example of this, so describe the approach in the plan.

### 4f. Tests

Add tests beside the code, following the closest existing ones and the `c-testing` skill:

| Code | Test |
| ---- | ---- |
| Client hook or logic | Loaded data, the error state, and the result of each action. Vitest browser mode (`client/vitest.config.ts`) |
| Client page | The main states (loading, error, loaded) with Testing Library |
| Server logic | Put the logic in a pure function and test it with Vitest in Node (`server/vitest.config.mjs`), as `feature/travel/placeEdits.test.ts` does. Verify the endpoint itself by calling it, then revert any change to `server/data/` |
| Shared utility | Shared has no test runner yet. Ask before adding one |

---

## Phase 5: Verify

Run the checks for every package you changed, from the repository root:

```bash
(cd shared && npm run build && npm run typecheck && npm run lint)
(cd server && npm run typecheck && npm run lint)
(cd client && npm run typecheck && npm run lint)
```

If `shared/` changed, build it first and type-check both `client/` and `server/`.

`npm run lint` is Biome only. Also run `npx eslint <changed files>` inside each package; it catches file naming and other rules that Biome does not cover.

Run the new tests and those that cover the changed code: `npx vitest run <path>` in `client/` or `server/`.

Fix errors you introduced and report unrelated existing failures separately. Do not add lint exceptions without the user's approval.
