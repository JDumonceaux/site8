---
name: c-modern-react
description: "Audit and adopt modern React 19 APIs (through 19.3) in the site8 client: Activity, ViewTransition, addTransitionType, useEffectEvent, use(), context as provider, Fragment refs, useOptimistic, useActionState, useDeferredValue, startTransition/useTransition. Scans for candidates, ranks them by value and risk, presents a numbered plan for approval, then implements only the approved changes. Use when asked to add or use any of these APIs, or for 'modernize React', 'React 19 features', 'update to React 19 APIs', 'add Activity component', 'add ViewTransition', 'use useOptimistic'."
argument-hint: "React API name or path to audit (optional; default is a full audit)"
---

# Modern React

Finds places in `client/src/` where a React 19 API improves the code, presents a plan, and applies what the user approves. Do not edit files before approval.

- **API named**: audit that API only.
- **No API named**: audit every API under "Audit", in order, and report only candidates worth doing.
- **Path named**: limit the audit to that path.

"No good candidates" is a valid result. Do not propose a change only to use a newer API.

## Status

Checked 2026-12-23 against site8's install: React 19.3.1, `@types/react` 19.3.4, React Router 7.18.8. Every API below is stable and imports from `react`.

| API | Since | Use for | In the client today |
| --- | --- | --- | --- |
| `useEffectEvent` | 19.2 | Reading the latest props or state in an Effect without re-running it | `app/usePreloadResources.ts`, `common/date-picker/DatePicker.tsx`, `common/menus/useOutsidePress.ts`, `feature/auth/SignoutPage.tsx`, the travel and tests form-state hooks |
| `use(Context)`, `<Context value>` | 19.0 | Replacing `useContext` and `<Context.Provider>` | `common/layout/Layout.tsx` (`AppBarActionsContext`, read with `use` and provided with `<Context value>`) |
| `<Activity>` | 19.2 | Keeping the state and DOM of hidden UI | `feature/tests/TestsPage.tsx` |
| `<ViewTransition>` | 19.3 | Animating UI that enters, exits, moves, or changes | `common/layout/Layout.tsx`, around the routed page |
| `addTransitionType` | 19.3 | Choosing an animation by cause, such as next or previous | Not used |
| `useTransition`, `startTransition` | 18 | Keeping the UI responsive during a slow re-render | `feature/generic/SubjectMenu.tsx`, `feature/travel/TravelMenu.tsx`, `feature/travel/useMenuExpansion.ts` |
| `useDeferredValue` | 18 | Letting a slow child lag behind an input | `feature/generic/GenericPage.tsx` |
| `useOptimistic` | 19.0 | Showing a result before an Action finishes | Not used |
| `useActionState` | 19.0 | Form pending and error state from an Action | The `feature/auth/*Page.tsx` forms |
| Fragment refs | 19.3 | Focus, events, or observers on a group without a wrapper element | Not used |
| `use(promise)` | 19.0 | Reading a cached promise under `Suspense` | Not used (`use` reads only `AppBarActionsContext`) |

Usage goes stale, so grep before relying on the last column. If the React version has changed, or an API is unfamiliar, read `https://react.dev/reference/react/<ApiName>` first.

## Project constraints

- **React Query owns server data.** It already tracks pending and error state and caches results. Do not replace it with `use(promise)`, `useActionState`, or `useOptimistic`.
- **Filtering happens on the server.** Never add client-side filtering, and do not use `useDeferredValue` to justify it.
- **React Router starts the transitions.** It wraps navigation in `startTransition` by default, so do not wrap `navigate()` calls.
- **React Compiler does not run.** `babel-plugin-react-compiler` 1.0 is installed and `eslint-plugin-react-hooks` 7 checks the compiler rules (`react-hooks/purity`, `immutability`, `refs`, `set-state-in-render`, `preserve-manual-memoization` and others, through `client/eslint.config.react.mjs`), but `react()` in `client/vite.config.mts` has no `compiler` option and neither `oxc-transform-react` nor `@rolldown/plugin-babel` is installed, so nothing is compiled. The `compiler` check in `c-review-all` tracks this. Do not remove `useMemo`, `useCallback`, or `memo` as redundant.
- **No SSR.** Ignore hydration, Server Component, and `cacheSignal` advice.
- **Validation** inside an Action uses Valibot.

## Phase 1: Audit

Grep for the patterns, then read each match in full before calling it a candidate.

### `useEffectEvent`

Look for `useEffect` and `useLayoutEffect` calls where:

- a ref exists only to hold the latest value or callback (`ref.current = callback`)
- a listener, timer, or observer is torn down and re-added because a callback or an unrelated value changed

Rules:

- Call the function only from inside Effects or other Effect Events. Never pass it to a child or another Hook.
- Leave it out of the dependency array.
- Do not use it to hide a dependency the Effect should react to.

### `use(Context)` and `<Context value>`

Look for `useContext(` and `.Provider`. This is a direct swap. Library components such as `TooltipRadix.Provider` are not React contexts; leave them alone.

### `<Activity>`

Look for:

- `isOpen ? (…) : null`, `isOpen && <…`, and `if (!isOpen) return null`
- two views that swap, such as `activeTab === "x" ? <A /> : <B />`
- panels hidden with `display: none`

A candidate needs all of these:

1. The hidden component owns state or costly DOM that users lose today. State held in a parent already survives.
2. Users toggle it often enough to notice.
3. Keeping it rendered is acceptable. Hidden children still re-render, at lower priority.

How it behaves:

- Hidden children get `display: none`, and their Effects are cleaned up. Effects run again when shown.
- `useEffect` and `useLayoutEffect` both clean up on hide. Use `useLayoutEffect` when the cleanup is tied to the UI disappearing: pausing `<video>` or `<audio>`, stopping an `<iframe>`, or undoing a scroll lock. Timers and subscriptions are fine in `useEffect`.
- A hidden child that renders only text, with no DOM element, renders nothing.

Not candidates:

| Pattern | Reason |
| --- | --- |
| Radix dialogs (`@common/dialog/Dialog`, built on `@radix-ui/react-dialog`) | Radix unmounts its content on close, so `Activity` around it preserves nothing inside. Keep the state above the dialog instead. |
| Menus, popovers, snackbars | Should reset when dismissed |
| Routed pages | React Router controls mounting |

`Activity` around an animated panel also hides it at once, which skips its closing animation. `@common/side-sheet/SideSheet` animates its own open and close, so wrapping it in `Activity` would cut its closing animation short.

### `<ViewTransition>` and `addTransitionType`

`common/layout/Layout.tsx` already wraps the routed page in `<ViewTransition>`. For new uses, look at smaller cases:

- list items that are added, removed, or reordered
- an element that continues onto the next view (a shared `name`)
- CSS enter and leave animations that need JavaScript to delay unmounting

Rules:

- It activates only for updates in a Transition, `Suspense`, or `useDeferredValue`. A plain `setState` does not animate.
- For enter and exit, it must come before any DOM node in the component. `<div><ViewTransition>` does not work.
- A `name` must be unique among everything mounted. Include the item's ID.
- Never call `document.startViewTransition()`; React does.
- Call `addTransitionType` inside the transition, then map the type in `enter`, `exit`, or `update`.
- The reduced-motion block in `client/src/styles/reset.css` shortens CSS animations and transitions but does not target `::view-transition-*`. Add view-transition rules there, or in the animation's own media query.

### `useTransition`, `startTransition`, and `useDeferredValue`

Look for state updates that re-render something slow: large tables, trees, or tab content. Measure with the React Profiler first; without a measured delay, rank it Low.

- `useDeferredValue` helps only if the slow child is wrapped in `memo`.
- Neither one reduces network requests. Debounce search inputs instead (there is no shared debounce hook yet).
- Do not wrap the state update that controls a text input in a transition.

### `useOptimistic`

Look for mutations where the user waits to see a small, predictable change. Prefer React Query here: render `mutation.variables` while pending, or use `onMutate` with rollback when several components show the data.

Propose `useOptimistic` only for an Action that does not go through React Query. Its setter must be called inside an Action or `startTransition`; otherwise React warns and the value only flashes.

### `useActionState`

Look for `onSubmit=` with manual pending or error `useState`. Propose it only where it removes code. Forms submitting through `useMutation` usually gain nothing.

### Fragment refs

Look for wrapper elements that exist only to hold a ref for focus, events, or an observer. Skip wrappers that also carry layout or styling.

### `use(promise)`

Rarely a fit, because React Query fetches the data. The promise must be cached: one created during render suspends again on every render. Handle rejection with an error boundary, not `try`/`catch`.

## Phase 2: Present the plan

Rank each candidate:

| Tier | Criteria |
| --- | --- |
| High | Clear benefit, direct swap, no side-effect concerns |
| Medium | Clear benefit, needs a small refactor |
| Low | Marginal, or needs measuring first |

Number the candidates across all tiers, highest first:

```
## 1. ComponentName (High)
File: client/src/path/Component.tsx:42
Current:  <short code>
Proposed: <short code>
Benefit:  what the user or the code gains
Risk:     what to watch
```

Then list the places that looked like candidates but are not, with the reason. Ask which numbers to apply, and wait for the answer.

## Phase 3: Implement

Apply only the approved items, one at a time. Read the whole file first and keep the change surgical.

When adding `<Activity>`:

1. Remove the guard that unmounts the component.
2. Wrap it: `<Activity mode={isOpen ? "visible" : "hidden"}>`. For two views that swap, wrap each one.
3. Check every Effect inside it for correct cleanup and re-run.
4. Drop `| null` from the return type if nothing returns `null` now.

## Phase 4: Verify

From `client/`, with the touched files:

```powershell
npm run typecheck
npx biome check <files>
npx eslint <files>
npx vitest run <related test files>
```

- Hidden `Activity` content stays in the DOM. Tests that expect `not.toBeInTheDocument()` may need `not.toBeVisible()`; confirm that the new behavior is intended before changing them.
- Do not add lint exceptions. See `.github/instructions/lint-policy.instructions.md`.
- Report failures that predate the change separately.

## Phase 5: Summarize

Report the files changed, what improved, anything skipped and why, and what to check by hand in the browser. Animations and focus need a manual check. Update the Status table if usage changed.
