---
applyTo: "server/src/**/*.ts"
---

# Server-Side Implementation Patterns

## Adding a Route

Routers are registered automatically. `server/src/lib/RouterRegistry.ts` loads every `server/src/app/routes/*Router.js` file (sorted by name) that exports a `routeConfig`, and mounts the export whose name matches the file name. Do not edit `server.ts` to add a route.

1. Create `server/src/app/routes/<name>Router.ts`, export `routeConfig`, and export the router as `<name>Router`:

```ts
import express from "express";

import { addItem } from "../../feature/things/addItem.js";
import { deleteItem } from "../../feature/things/deleteItem.js";
import { getItems } from "../../feature/things/getItems.js";
import { updateItem } from "../../feature/things/updateItem.js";
import { asyncHandler } from "../../utils/routerUtils.js";

export const routeConfig = { mutations: true, path: "/api/things" } as const;

export const thingsRouter = express.Router();

thingsRouter.get("/", asyncHandler(getItems));
thingsRouter.post("/", asyncHandler(addItem));
thingsRouter.put<{ id: string }>("/:id", asyncHandler(updateItem));
thingsRouter.delete<{ id: string }>("/:id", asyncHandler(deleteItem));
```

2. Set `mutations: true` when the router has any POST, PUT, PATCH or DELETE route; the registry then mounts `mutationLimiter` in front of the whole router. Leave it out for read-only routers.
3. For a router with a single `GET /`, use `createSimpleRouter({ getItemsHandler, routerName })` from `./createSimpleRouter.js` (see `menuRouter.ts`).
4. Add the endpoint string to `ServiceUrl` in `client/src/lib/utils/constants.ts`.

## Import Extension Requirement

`moduleResolution: NodeNext` + `verbatimModuleSyntax: true` means **all local imports must use `.js`** even for `.ts` source files:

```ts
import { ok } from "../../lib/http/ResponseHelper.js"; // ✓ correct
import { ok } from "../../lib/http/ResponseHelper"; // ✗ fails
```

Match the file name's case exactly (`ResponseHelper.js`, `ServiceFactory.js`, `FileService.js`). Use relative imports; the server has no path aliases or subpath imports. Import shared types and schemas from `@site8/shared`.

## Handler Pattern

Wrap every handler in `asyncHandler` (`server/src/utils/routerUtils.ts`) when registering it, so a rejected promise reaches the error handler in `server.ts`. Always `await` (or return) promises inside a handler; a promise that is not awaited is not caught.

For collection and simple GET endpoints, prefer the handler factories in `server/src/lib/http/` over hand-written handlers:

```ts
// server/src/feature/tests/getSections.ts
import type { TestsSection } from "@site8/shared";

import { createCollectionHandler } from "../../lib/http/createCollectionHandler.js";
import { getTestsSectionsService } from "../../utils/ServiceFactory.js";

export const getSections = createCollectionHandler<TestsSection>({
  defaultTitle: "Tests",
  getService: getTestsSectionsService,
  handlerName: "Tests:getSections",
});
```

`createGetHandler` and `createGetHandlerWithParams` are exported from `lib/http/genericHandlers.ts`. There are no generic write handlers: write POST, PUT and DELETE handlers by hand, as `feature/travel/addItem.ts` and `feature/test/addItem.ts` do.

Hand-written handlers are `async`, validate early, and catch their own failures with `internalError`:

```ts
import type { Request, Response } from "express";

import { badRequest, internalError, notFound, ok } from "../../lib/http/ResponseHelper.js";
import { getThingService } from "../../utils/ServiceFactory.js";

export const getItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const itemId = Number.parseInt(req.params.id as string, 10);
    if (Number.isNaN(itemId)) {
      badRequest(res, "Invalid item ID");
      return;
    }

    const item = await getThingService().getItem(itemId);
    if (!item) {
      notFound(res, `Item ${itemId} not found`);
      return;
    }

    ok(res, item, "Thing:getItem");
  } catch (error) {
    internalError(res, "Thing:getItem", error);
  }
};
```

## Response Helpers

Use helpers from `server/src/lib/http/ResponseHelper.ts` — never call `res.json()` or `res.status().json()` directly in a handler:

```ts
ok(res, data, "handlerName"); // 200
ok(res, data, "handlerName", count); // 200 with count logged
created(res, "/api/things", newId, newRecord); // 201 with Location header
badRequest(res, "Invalid input", "handlerName"); // 400
notFound(res, "Thing not found"); // 404
conflict(res, "Thing already exists"); // 409
internalError(res, "handlerName", error); // 500, logs the error
```

## Data Access (JSON Files)

Data lives in JSON files under `server/data/` (`places.json`, `tests.json`, `images.json`, `pages.json`, ...). There is no database. See the `c-json-data` skill.

- A domain service extends `BaseDataService<T>` (`server/src/services/BaseDataService.ts`) and passes the file path, plus optional cache settings:

```ts
import type { Places } from "@site8/shared";

import FilePath from "../../lib/filesystem/FilePath.js";
import { BaseDataService } from "../../services/BaseDataService.js";

export class TravelService extends BaseDataService<Places> {
  public constructor() {
    super({ filePath: FilePath.getDataDir("places.json") });
  }
}
```

- Read with `getItems()` (or the protected `readFile()` inside the service); write the whole file with the protected `writeFile(data)`, with the read, the new id (max + 1) and the write inside one `withWriteLock` call.
- `FileService.readFile(path, schema)` validates with Valibot when given a schema and refuses paths outside `server/data/`. Pass a schema from `@site8/shared` rather than casting parsed JSON.
- Register every service in `server/src/utils/ServiceFactory.ts`: add a `get<Name>Service()` method to `ServiceContainer` (lazy singleton via `getOrCreate`) and export a matching `get<Name>Service` function. Handlers get services only through these functions.
- Use `toSorted()` and other non-mutating methods on data read from a file, so cached data is never changed in place.

## Middleware Validators

Apply param validators before handlers to return 400 early:

```ts
import { requireName } from "../../middleware/requireName.js";

genericRouter.get("/:name", [requireName], asyncHandler(getItemByName));
```

Create a custom validator with `createValidator` when the existing one does not fit:

```ts
import { createValidator } from "./createValidator.js";

export const requireCode = createValidator({
  paramName: "code",
  validate: (value) =>
    /^[A-Z]{3}$/u.test(value)
      ? { isValid: true }
      : { errorMessage: "code must be three capital letters", isValid: false },
});
```

For request bodies, check the body with `v.safeParse(schema, req.body)` and a Valibot schema from `@site8/shared`, and answer a failure with `badRequest(res, v.summarize(result.issues))`, as `feature/travel/addItem.ts` does.

## Timeouts and Rate Limiting

- `server.ts` applies a 2 s timeout to every request (`SERVER_CONFIG.REQUEST_TIMEOUT_MS`), except paths under `/api/gemini`, which it skips.
- For one long-running handler, extend the timeout inside the handler, as `server/src/feature/image/identifyItem.ts` does for its 60 s Gemini call:

```ts
const IDENTIFY_TIMEOUT_MS = 60_000;
req.setTimeout(IDENTIFY_TIMEOUT_MS);
res.setTimeout(IDENTIFY_TIMEOUT_MS);
```

- Set the matching client call's `timeoutMs` (and `retries: 0`) in `apiClient` options.
- `mutationLimiter` (30 requests per 15 minutes per IP) covers routers whose `routeConfig` sets `mutations: true`. Expensive endpoints add their own limiter inside the router, as `geminiRouter.ts` does (5 per minute).

## Security

- The server does **not** use Helmet. `server.ts` sets the security headers by hand (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and turns off `x-powered-by` and ETags. Do not add Helmet; change the headers there.
- CORS allows only the origins listed in `server.ts` (`BASE_URL` in production, localhost ports in development).
- The server listens on `127.0.0.1` unless `HOST` is set, because no route checks sign-in.
- Environment variables are validated with Valibot in `server/src/utils/env.ts`; startup fails if `GEMINI_API_KEY` looks malformed. Never read or edit `.env*` files.
- The error handler (`server/src/middleware/errorHandler.ts`) keeps the 4xx status and message of errors the request caused, and hides other error messages outside development; unknown routes return `{ error: "API Not Found" }` with 404.

## Logging

Use `Logger` from `server/src/utils/logger.ts` (Winston), not `console`. Prefix messages with the service or handler name (`TravelService: getAllItems called`).

## TypeScript (Server-Specific)

- `noUncheckedIndexedAccess: true` — array/object index access returns `T | undefined`; guard before use.
- `noImplicitReturns: true` — all code paths in a function must return.
- `verbatimModuleSyntax: true` — use `import type` for type-only imports.
- `lib`/`target: ES2025` on Node 24 (`engines`) — ES2025 built-ins (`Promise.try`, Set methods, Iterator helpers) are available here.
- The `dist/` output directory is what Node executes — rebuild after TypeScript changes, unless you run the source directly with `npm run dev` (`tsx` with `.env.dev`).
