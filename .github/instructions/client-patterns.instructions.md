---
applyTo: "client/src/**/*.{ts,tsx}"
---

# Client-Side Implementation Patterns

## Data Fetching — React Query

Use the `createQueryHook<TData>()` factory (`@hooks/createQueryHook`) for GET endpoints. Never call `apiClient` directly inside a component. Feature hooks usually wrap the factory hook and return a narrowed shape:

```ts
// client/src/feature/travel/useTravel.ts (shortened)
import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { Places } from "@types";

const useTravelQuery = createQueryHook<Places>({
  endpoint: ServiceUrl.ENDPOINT_TRAVEL,
  queryKey: ["travel"],
});

const useTravel = (): UseTravelResult => {
  const query = useTravelQuery();
  return { data: query.data, error: query.error, isError: query.isError, isLoading: query.isLoading };
};

export default useTravel;
```

When the endpoint depends on runtime values, call `useQuery` directly, as `client/src/feature/generic/useGenericPage.ts` does. Put every value in the key, use the `signal` React Query passes, and wait for missing values with `enabled`:

```ts
const useGenericPage = (id: string): UseQueryResult<Page, unknown> =>
  useQuery({
    enabled: Boolean(id),
    queryFn: async ({ signal }) =>
      apiClient.get<Page>(`${ServiceUrl.ENDPOINT_GENERIC}/${encodeURIComponent(id)}`, { signal }),
    queryKey: ["generic-page", id],
    ...USEQUERY_DEFAULT_OPTIONS,
  });
```

The factory applies `USEQUERY_DEFAULT_OPTIONS` from `@lib/utils/constants`; the `QueryClient` defaults (retry, stale time, mutation error logging) live in `client/src/app/providers/queryClient.ts`. Pass `queryOptions` to override per hook.

For mutations (POST/PUT/PATCH/DELETE), use `useMutation` from `@tanstack/react-query` with `apiClient`, and invalidate the affected query keys in `onSuccess`:

```ts
// client/src/feature/images/useDeleteImage.ts (shortened)
const queryClient = useQueryClient();

const { isPending, mutate: deleteImage } = useMutation({
  mutationFn: async (params: DeleteImageParams): Promise<DeleteImageResponse> =>
    apiClient.delete<DeleteImageResponse>(
      `${ServiceUrl.ENDPOINT_IMAGE_DELETE}?src=${encodeURIComponent(params.src)}`,
    ),
  onSuccess: (response) => {
    void queryClient.invalidateQueries({ queryKey: ["images"] });
    onSuccess?.(response);
  },
});
```

See the `tanstack-query` skill for query keys, invalidation, optimistic updates, and testing hooks.

## API Endpoints

All endpoint strings live in `@lib/utils/constants`: static ones in the `ServiceUrl` const, and ones with parameters as `ENDPOINT_*` builder functions. Never hardcode URL strings.

```ts
import { ENDPOINT_TEST, ServiceUrl } from "@lib/utils/constants";

ServiceUrl.ENDPOINT_TRAVEL; // static string
ENDPOINT_TEST(id); // dynamic — builds URL with param
```

The API root comes from `VITE_API_URL` (default `http://localhost:3005/api`). When adding a new endpoint, add it to `client/src/lib/utils/constants.ts` before using it.

## Direct API Client Usage

For mutations or imperative requests, use the `apiClient` singleton from `@lib/api` (fetch-based, with retry and interceptors):

```ts
import { apiClient } from "@lib/api";
import { ENDPOINT_TEST, ServiceUrl } from "@lib/utils/constants";

// POST: the body is the second argument
await apiClient.post(ServiceUrl.ENDPOINT_TESTS, { groupId, item });

// PUT / PATCH
await apiClient.put(ENDPOINT_TEST(id), { groupId, item });

// DELETE
await apiClient.delete(ENDPOINT_TEST(id));
```

Failed responses throw `ApiError` (`@lib/api`), which carries `status`, `url`, and `body`.

For long-running mutations (AI calls), override the default 10 s client timeout via the options argument, and turn off retries:

```ts
// client/src/feature/images/useIdentifyImage.ts — the server allows 60 s
apiClient.post<IdentifyImageResponse>(
  ServiceUrl.ENDPOINT_IMAGE_IDENTIFY,
  { src: params.src },
  { retries: 0, timeoutMs: 60_000 },
);
```

## Redux State

React Query owns server state; Redux holds only UI state. The store has two slices: `appSettings` (`store/appSlice.ts`) and `snackbar` (`store/snackbarSlice.ts`). Add a slice only for client state shared across pages.

Use the typed hooks — never raw `useDispatch` / `useSelector` in new code:

```ts
import { useAppDispatch, useAppSelector } from "@store/store";

const dispatch = useAppDispatch();
const settings = useAppSelector((state) => state.appSettings.data);
```

Create new slices with `createSimpleSlice<T>()` from `@store/sliceFactory`. Register the reducer in `store.ts`.

```ts
// store/myFeatureSlice.ts
import type { MyFeatureData } from "@types";

import { createSimpleSlice } from "./sliceFactory";

const myFeatureSlice = createSimpleSlice<MyFeatureData | null>({
  initialData: null,
  name: "myFeature",
});

export const { save: saveMyFeature } = myFeatureSlice.actions;
export default myFeatureSlice.reducer;
```

## Global Notifications (Snackbar)

```ts
import useSnackbar from "@common/snackbar/useSnackbar";

const { closeSnackbar, setErrorMessage, setMessage } = useSnackbar();

setMessage("Saved successfully");
setErrorMessage("Something went wrong");
```

Import from `@common/snackbar/useSnackbar`; `AppProvider` renders the `Snackbar` it drives, and every feature uses it.

## Error Boundaries

- `client/src/main.tsx` wires `onCaughtError`, `onRecoverableError`, and `onUncaughtError` to `logError`. Do not replace or remove these hooks when modifying `createRoot`.
- `AppProvider` wraps the app in a top-level `react-error-boundary` boundary. Wrap a feature that can fail on its own in `ErrorBoundary` (default export of `@common/error-boundary/ErrorBoundary`; it logs through `logError` and defaults to `FeatureErrorFallback`), with `Suspense` inside it, as `BaseLayout.tsx` does.
- The router's `errorElement` is `feature/site/ErrorPage.tsx`; unknown paths render `NotFoundPage.tsx`.

## Form Validation (Valibot)

Use Valibot, reusing schemas from `@site8/shared` or `@lib/validation/schemas` where they fit. Define reusable schemas outside components. For per-field form errors, use `useValibotValidation(schema)` from `@hooks/useValibotValidation` (see the travel and tests edit dialogs):

```ts
import * as v from "valibot";

import useValibotValidation from "@hooks/useValibotValidation";

const schema = v.object({
  name: v.pipe(v.string(), v.minLength(1, "Name is required")),
  url: v.optional(v.pipe(v.string(), v.url("Please enter a valid URL"))),
});

const { errors, validate, validateField } = useValibotValidation(schema);
```

For one-off checks, use `v.safeParse(schema, data)` and handle `result.issues`.

## Styling and UI

- Style with **styled-components 6**. Use transient props (`$selected`, `$width`) for style-only props so they do not reach the DOM.
- Build interactive primitives on the installed **Radix UI** packages (dialog, dropdown menu, tooltip, switch, toggle, label, form, accordion, avatar, visually hidden). Reuse the wrappers in `client/src/common/` (`button`, `dialog`, `input`, `switch`, `snackbar`, ...) before writing new ones. Style with the Material 3 `--md-sys-*` tokens and use lucide icons from `@common/icons`. See the `c-material-ui` skill.
- Group CSS properties in this order:
  1. **Positioning** — `position`, `top`, `right`, `bottom`, `left`, `z-index`
  2. **Box model** — `display`, `flex-*`, `grid-*`, `width`, `height`, `margin`, `padding`, `border`
  3. **Typography** — `font-*`, `line-height`, `text-*`, `color`
  4. **Visual** — `background`, `opacity`, `box-shadow`, `transform`, `transition`, `animation`
  5. **Misc** — `cursor`, `pointer-events`, `overflow`

## Icons

Import from the `@common/icons` barrel. Do not import from individual icon files, and do not add Font Awesome.

```tsx
import { CloseIcon, EditIcon, FilterIcon } from "@common/icons";

// All accept IconProps: isAriaHidden?: boolean, isFocusable?: boolean
<EditIcon isAriaHidden />
<FilterIcon isFocusable />
```

New icon components take the shared `IconProps` type from `client/src/common/icons/types.ts` and are exported from `client/src/common/icons/index.ts`.

## Authentication

AWS Amplify (`aws-amplify`, `@aws-amplify/ui-react`), switched on by `VITE_USE_AUTH` (validated in `client/src/lib/env.ts`). Auth is client-side only: protected routes sit under `ProtectedRoute` (`@providers/ProtectedRoute`), which redirects to `/signin` when auth is on and the user is not signed in. The server has no auth middleware.

## TypeScript (Client-Specific)

- `moduleResolution: Bundler` — imports do **not** need `.js` extensions (Vite handles resolution).
- `verbatimModuleSyntax: true` — use `import type` for all type-only imports.
- `noImplicitReturns` is on. `noUncheckedIndexedAccess` is **off** in the client (only the server turns it on), so array and record lookups are typed as always present: guard them anyway.
- `noEmit: true` — TypeScript is type-check only (`npm run typecheck`); Vite does the bundling.
- Vitest globals (`describe`, `it`, `expect`, etc.) are available without explicit imports.
- Import router APIs from `react-router-dom`, as all of `client/src` does. `react-router` is not a direct dependency, and no lint rule enforces this.

## Adding a New Page / Feature

1. Create `client/src/feature/<name>/` with the page component (e.g., `<Name>Page.tsx`), its hooks, and a `types.ts` if needed.
2. Add a `React.lazy` import and a `<Route>` to the right file in `client/src/app/routes/`: `publicRoutes.tsx`, `authRoutes.tsx`, or `protectedContentRoutes.tsx` (inside the `UnifiedLayout` / `ProtectedRoute` group).
3. Add the API endpoint constant to `ServiceUrl` in `client/src/lib/utils/constants.ts`.
4. Create the query hook using `createQueryHook`, beside the feature. Use `client/src/hooks/` only when several features share it.
