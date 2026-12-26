---
name: tanstack-query
description: How the site8 client fetches, caches and changes server data with TanStack Query (React Query) v5. Use when adding or changing a query hook, mutation, query key, cache invalidation, optimistic update or prefetch in client/, when data on screen is stale or refetches unexpectedly, or when testing a hook that uses React Query.
---

# TanStack Query in the site8 client

This covers the project's conventions, not the whole library. For API details, read the types and comments in `client/node_modules/@tanstack/query-core/src/` (`types.ts`, `queryClient.ts`). They match the installed version (5.108).

## Rules

- For a GET with a fixed endpoint, use `createQueryHook` from `@hooks/createQueryHook`.
- Send every request through `apiClient` from `@lib/api`. Never use `fetch` or Axios.
- Never call `apiClient` directly in a component. Put it in a hook.
- Filter on the server. Do not filter rows in `select` or in components.
- Keep server data in React Query. Do not copy it into Redux or `useState`, except as the draft of an edit form. Redux (`client/src/store/`) holds app state such as the snackbar.
- Put a hook beside its feature. Use `client/src/hooks/` only when several features share it.
- Endpoints live in `ServiceUrl` (fixed) or `ENDPOINT_*` builder functions (with parameters) in `client/src/lib/utils/constants.ts`.

## Queries

Fixed endpoint. The factory returns a hook; most features wrap it in a second hook that picks the fields the component needs (see `client/src/feature/travel/useTravel.ts`):

```ts
import { createQueryHook } from '@hooks/createQueryHook';
import { ServiceUrl } from '@lib/utils/constants';
import type { Places } from '@site8/shared';

const useTravelQuery = createQueryHook<Places>({
  endpoint: ServiceUrl.ENDPOINT_TRAVEL,
  queryKey: ['travel'],
});
```

Pass per-query settings through `queryOptions`. The factory spreads `USEQUERY_DEFAULT_OPTIONS` before them.

Endpoint that depends on runtime values: call `useQuery` in the hook, spread `USEQUERY_DEFAULT_OPTIONS`, and pass the `signal` that TanStack gives `queryFn` to `apiClient`, so a superseded request is cancelled. See `client/src/feature/images/useImages.ts` and `client/src/feature/generic/useGenericPage.ts` (which also uses `enabled` to wait for an ID):

```ts
const query = useQuery({
  ...USEQUERY_DEFAULT_OPTIONS,
  enabled: Boolean(id),
  queryFn: async ({ signal }) =>
    apiClient.get<Page>(`${ServiceUrl.ENDPOINT_GENERIC}/${encodeURIComponent(id)}`, { signal }),
  queryKey: ['generic-page', id],
});
```

The factory hooks also pass that `signal`, so their requests are cancelled on unmount.

### Loading states

- `isLoading`: the first fetch is running. Use this for spinners; the existing hooks expose it.
- `isPending`: there is no data yet. It stays `true` while a query is disabled, so a spinner based on it may never stop.
- `isFetching`: any fetch is running, including a background refresh.
- `data` is `undefined` until the first success. Handle that before reading its fields.

To keep the old rows on screen while a new page or filter loads, set `placeholderData: keepPreviousData` and check `isPlaceholderData`. Nothing uses it yet. Do not use `initialData` for this, because it is cached as real data.

## Query keys

- Keys are arrays of strings, from general to specific: `['tests']`, `['tests', 'groups']`, `['images', 'matched']`. Invalidating `['tests']` also covers every key that starts with it, but `['travel']` does not match `['travel-menu']`.
- Include every value that changes the response. `useImages` puts the whole endpoint URL, query string included, in the key; `useGenericPage` puts the ID.
- Convert numbers with `String(id)`. `['test', 5]` and `['test', '5']` are different cache entries, and `QueryHookConfig.queryKey` is typed `readonly string[]`.
- Keys are written inline today. When a new key is used in more than one file, export a constant or a function for it rather than repeating the literal.

## Defaults

Two places set them. Override them only for a reason specific to one query.

| Setting | `QueryClient` from `createQueryClient` in `client/src/app/providers/queryClient.ts` | `USEQUERY_DEFAULT_OPTIONS` in `client/src/lib/utils/constants.ts` |
| --- | --- | --- |
| `staleTime` | 5 minutes | 5 minutes |
| `gcTime` | 10 minutes | 5 minutes |
| Refetch on window focus | On | Off |
| Refetch on reconnect | Off | Off |
| Refetch on mount | Library default (on, when stale) | On, when stale |
| Query retries | None when the error has a numeric `status` (any `ApiError`, 4xx or 5xx); up to 3 for other failures such as timeouts and network errors, with exponential backoff | `retryDelay` 1 second |
| Mutation retries | None (`retry: 0`), so a save is never sent twice by React Query. The default `onError` logs with `logError`, but a hook that sets its own `onError` replaces it | n/a |

Every existing hook spreads `USEQUERY_DEFAULT_OPTIONS`, so in practice queries do not refetch on focus. They refetch on mount only when stale, which includes data invalidated while off screen. A screen that is not invalidated after a write keeps showing old data for 5 minutes.

`apiClient` (`client/src/lib/api/client.ts`) retries on its own: once, after 300 ms, for status 408, 429, 502, 503, 504 and network `TypeError`s, but only for GET, PUT and DELETE. POST and PATCH are not resent unless the call passes `retries` (`getRetryCount` in `client/src/lib/api/retryPolicy.ts`), because sending them twice can create two records. Its default timeout is 10 seconds (`timeoutMs` per call), and it logs every failed request with `logError`, whatever the hook does.

Do not add `retry` to a mutation or `retries` to a POST unless the server ignores a repeated request; a write that reached the server before failing would be applied twice. Return `isPending` from the hook so the caller can disable its Save button while a write is in progress, as `useTravelMutations` does with `isSaving`.

## Mutations

Wrap mutations in a hook beside the feature. The existing hooks (`client/src/feature/travel/useTravelMutations.ts`, `client/src/feature/tests/useTestMutations.ts`, `client/src/feature/images/use*Image*.ts`) take success and error callbacks from the caller and return `mutate` under a named action:

```ts
import { apiClient } from '@lib/api';
import { ServiceUrl } from '@lib/utils/constants';
import type { Place } from '@site8/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

type UseDeletePlaceReturn = {
  readonly deletePlace: (itemId: number) => void;
  readonly isDeleting: boolean;
};

const useDeletePlace = (
  onSuccess?: () => void,
  onError?: (error: Error) => void,
): UseDeletePlaceReturn => {
  const queryClient = useQueryClient();
  const { isPending, mutate } = useMutation({
    mutationFn: async (itemId: number) =>
      apiClient.delete(`${ServiceUrl.ENDPOINT_TRAVEL}/${String(itemId)}`),
    onError: (error: Error) => {
      onError?.(error);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['travel'] });
      void queryClient.invalidateQueries({ queryKey: ['travel-menu'] });
      onSuccess?.();
    },
  });

  return { deletePlace: mutate, isDeleting: isPending };
};
```

- Return `isPending` (under any name) so the form can block a second submit, as `useTravelMutations` does with `isSaving`.
- Tell the user the result with `setMessage` / `setErrorMessage` from `@common/snackbar/useSnackbar`, either in the hook or in the caller's callbacks, not both.
- `apiClient` already logs every failed request. Use `onError` to tell the user, not to log again.
- If you use `mutateAsync`, it rejects on failure even when `onError` is set, so the caller must handle the rejection.

### Invalidation

After a write, invalidate every query whose data could have changed. There are no shared invalidation helpers; each hook calls `queryClient.invalidateQueries({ queryKey })` for its keys. Search for `queryKey` to find every query on the same data, including ones in other features.

Invalidating a prefix covers the longer keys, so `['images']` already refreshes `['images', 'all']` and `['images', 'matched']`; the extra calls in the image hooks are redundant.

The existing hooks prefix invalidation with `void`. Await it instead (or `Promise.all` several) when the mutation should stay busy until the screen is up to date.

### Updating the cache directly

By default, invalidate. Nothing in the client writes to the cache yet. When the response already holds the new row, you can write it with `setQueryData` in `onSuccess` and invalidate in `onSettled`. Return new arrays and objects, and handle `undefined` when nothing is cached.

Update before the server responds only when the delay is noticeable and the change is easy to undo: in `onMutate`, cancel running fetches with `cancelQueries`, save the old value with `getQueryData`, write the new one, and return `{ previous }`; in `onError`, restore it; in `onSettled`, invalidate.

List `onMutate` before `onError` and `onSettled`. TypeScript needs that order to infer the `onMutate` result, and the ESLint rule `@tanstack/query/mutation-property-order` (in the recommended set enabled by `client/eslint.config.react-query.mjs`) enforces it. `perfectionist/sort-objects` skips `useMutation` options for this reason.

The value returned from `onMutate` reaches the other callbacks as `onMutateResult`. The `context` argument after it is something else: it holds the `QueryClient`, `mutationKey` and `meta`.

## Prefetching

These methods still work in v5 but will be removed in the next major version. Nothing in the client uses them; do not add new uses:

| Deprecated | Use instead |
| --- | --- |
| `fetchQuery(options)` | `query(options)` |
| `prefetchQuery(options)` | `query(options)`, with errors caught |
| `ensureQueryData(options)` | `query({ ...options, staleTime: "static" })` |
| `fetchInfiniteQuery`, `prefetchInfiniteQuery`, `ensureInfiniteQueryData` | `infiniteQuery`, in the same way |

`QueryTimeComputed.STALE_TIME_PREFETCH` (1 minute) in `client/src/lib/utils/constants.ts` exists for prefetch staleness.

## Tests

Client tests run in Vitest browser mode (`client/vitest.config.ts`); the `c-testing` skill covers the general rules. `useTravelMutations.test.tsx` and `useTestMutations.test.tsx` are the models for hook tests. Give each test its own `QueryClient` so that cached data cannot leak between tests; for a component, pass `QueryWrapper` from `client/src/test/QueryWrapper.tsx` as `render`'s wrapper.

To control the reply, spy on `globalThis.fetch`, as the existing tests do. That runs the real `apiClient`, including its retry and timeout rules. Spy on `apiClient` instead only when the test is about the hook's own logic:

```tsx
import useTravel from '@feature/travel/useTravel';
import { apiClient } from '@lib/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('reports a failed load', async () => {
  vi.spyOn(apiClient, 'get').mockRejectedValue(new Error('Offline'));
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { readonly children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  const { result } = renderHook(() => useTravel(), { wrapper });

  await waitFor(() => expect(result.current.isError).toBe(true));
  queryClient.clear();
});
```

A plain `new QueryClient()` uses the library's defaults, not the project's. It retries failed queries three times, so set `retry: false` when testing errors.

For a mutation, check that the right queries were invalidated (spy on `queryClient.invalidateQueries`) as well as that the request was sent.

## Before finishing

In `client/`, run `npm run typecheck`, `npm run lint` and `npx eslint <changed files>` (ESLint includes the React Query rules), then the tests for the hooks you changed with `npx vitest run <path>`.
