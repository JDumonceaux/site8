---
name: c-testing
description: "Write, run and fix Vitest tests in the site8 monorepo: client tests in browser mode (real Chromium, never JSDOM) and server tests in Node. Covers where tests go, the shared helpers (QueryWrapper, emulateMedia, jest-dom setup), how to fake fetch, timers and env values, what to test on the server when services cannot be reset, and how to check the tests themselves. Use when asked to add, write or improve tests, raise coverage, test a hook, component, handler or utility, or when the user says 'c-testing', 'add tests', 'write a test', 'test this'. For a failing test, start with c-debug."
argument-hint: "Optional: file or folder to test"
---

# Testing

Both packages use Vitest. Tests sit beside the code they test, named `<file>.test.ts` or `<file>.test.tsx`. Follow the closest existing test before inventing a new pattern.

| Package | Runner | Environment | Run one file | Run all |
| --- | --- | --- | --- | --- |
| client | `client/vitest.config.ts` | Browser mode: real Chromium through Playwright | `npx vitest run <file>` in `client/` | `npm test -- --run` in `client/` |
| server | `server/vitest.config.mjs` | Node | `npx vitest run <file>` in `server/` | `npm test` in `server/` |
| shared | none yet | | | Ask before adding a runner |

## Rules

- Never use JSDOM or happy-dom, and never switch a test's environment to make it pass.
- Never read or write the real files in `server/data/`. Build the data in the test.
- Tests must never call Gemini or any other outside service.
- Test behavior a user or caller can see, not implementation details. Name each test after that behavior, for example `"reports an id two places share, so an edit cannot hit the wrong one"`.
- Do not change an assertion only to make it pass. If the intended behavior is unclear, ask.
- Restore what you change: `vi.restoreAllMocks()` and `vi.useRealTimers()` in `afterEach`.
- No lint exceptions in tests without the user's approval, as elsewhere.

## Client

The config reuses `vite.config.mts`, so path aliases (`@common`, `@feature`, `@lib`, …) work in tests. `globals: true` makes `describe`, `it`, `expect` and `vi` available, but importing them from `vitest` is also fine. `client/src/test/setup.ts` adds the jest-dom matchers (`toBeInTheDocument`, `toHaveAccessibleName`, …). If Chromium is missing, run `npx playwright install chromium`.

Because tests run in a real browser, they can check layout, focus, CSS and media queries, but only in Chromium. The browser runs at device scale factor 1, so pixel geometry is stable.

Helpers in `client/src/test/`:

- `QueryWrapper.tsx`: a fresh `QueryClient` (no retries) for each render. Pass it as `render`'s `wrapper` for any component that loads data.
- `displayModes.ts`: `emulateMedia(features, media)` emulates forced colors, color scheme, reduced motion or print through Chrome DevTools. Call `emulateMedia({})` in `afterEach` to reset. `client/src/styles/globalStyles.test.tsx` shows its use.

### Components

Render with `@testing-library/react`, find elements by role and accessible name, and act with `@testing-library/user-event` (`client/src/common/appbar/appbar.test.tsx`, `client/src/common/bottom-sheet/BottomSheet.test.tsx`). Cover the states a user can reach: loading, error, empty, loaded, disabled, and the result of each action.

### Hooks with React Query

Use `renderHook` with a `QueryClientProvider` around a new `QueryClient` per test, and fake the server by spying on `globalThis.fetch`, as `client/src/feature/travel/useTravelMutations.test.tsx` does. That keeps the real `apiClient` in the path. A promise that never settles (`Promise.withResolvers<Response>().promise`) holds a request in progress. The `tanstack-query` skill has more, including how to check invalidation.

## Server

`server/vitest.config.mjs` runs `src/**/*.test.ts` in Node. It sets dummy env values because server modules validate the environment when they load; do not add real keys.

Import local files with the `.js` extension, as in the rest of the server.

Services come from `ServiceFactory.ts`, whose container is not exported and cannot be reset. So keep logic in pure functions that take data and return a result, and test those. Existing examples:

- `server/src/feature/travel/placeEdits.test.ts`: finding, numbering and checking places
- `server/src/lib/applyFieldChanges.test.ts`
- `server/src/feature/images/imageUtils.test.ts`
- `server/src/utils/constants.test.ts`: fake timers with `vi.setSystemTime`

When a handler holds logic worth testing, move that logic into a pure function next to it rather than mocking the service. Check the endpoint itself by calling the running server (see the `c-json-data` skill) and revert any change to `server/data/` afterwards.

Server tests are excluded from `tsconfig.json`. Type-check them with `npm run typecheck:tests` in `server/`.

## Checking the tests

1. Run the new or changed tests and make sure they pass.
2. Make sure each one can fail: break the code it covers briefly, or flip the assertion, and see it fail. Then undo that.
3. Look for assertions that prove nothing, such as a test that passes when the function returns `undefined`.
4. Run `npm run typecheck`, `npx biome check <test files>` and `npx eslint <test files>` in the package (client ESLint applies the Vitest recommended rules to test files). In `server/`, also run `npm run typecheck:tests`.

Say which checks you could not run.
