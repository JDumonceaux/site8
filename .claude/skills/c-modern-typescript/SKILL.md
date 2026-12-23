---
name: c-modern-typescript
description: "Plan and apply TypeScript utility type and modern JavaScript runtime (ES2022-ES2025) modernizations across the codebase. Use when asked to modernize TypeScript, replace manual mapped types with utility types (Partial, Pick, Omit, Record, ReturnType, Awaited, NoInfer, etc.), or adopt Iterator helpers, Set methods, Object.groupBy, toSorted, RegExp.escape(), Promise.try(), or import attributes. For ES2026 and later features (Temporal, using, Map.getOrInsert), use c-modern-javascript. Always presents a plan for approval before editing any files."
argument-hint: "Optional file path or feature to scope the review (default: full codebase)"
---

# Modern TypeScript & JavaScript Modernization

Scans the codebase for manual type patterns that can be replaced with TypeScript's built-in utility types, and for runtime patterns that built-ins up to ES2025 can replace. Presents a prioritized plan, then applies changes only after user approval.

---

## When to Use

- User asks to "modernize TypeScript", "find utility type opportunities", or "review types"
- User pastes a list of TypeScript utility types and asks for a review
- User asks about `Partial`, `Readonly`, `Pick`, `Omit`, `Record`, `ReturnType`, etc.
- Code review surfaces manual mapped types or repeated `| undefined` patterns
- User mentions ES2025, Iterator helpers, Set methods, `RegExp.escape`, `Promise.try`, or import attributes
- User asks to "update existing code" to use modern JavaScript/TypeScript features

---

## Phase 1 — Scan

Search the `client/src`, `server/src`, and `shared/src` directories for patterns that utility types can replace. Use parallel searches for efficiency.

### Pattern Catalogue

Use the table below to drive searches. Look for the "Old Pattern" column using `Grep`.

| Utility Type        | Old Pattern to Find                                                           | Replaces With                                                      |
| ------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `Partial<T>`        | `{ [K in keyof T]?: T[K] }`                                                   | `Partial<T>`                                                       |
| `Required<T>`       | `{ [K in keyof T]-?: T[K] }`                                                  | `Required<T>`                                                      |
| `Readonly<T>`       | `{ readonly [K in keyof T]: T[K] }`                                           | `Readonly<T>`                                                      |
| `Record<K, V>`      | `{ [key: string]: V }`, `{ [K in Keys]: V }`                                  | `Record<K, V>`                                                     |
| `Pick<T, K>`        | Manual re-declaration of a subset of an interface                             | `Pick<T, K>`                                                       |
| `Omit<T, K>`        | Manual re-declaration of all-but-some fields                                  | `Omit<T, K>`                                                       |
| `Exclude<T, U>`     | Conditional type `T extends U ? never : T`                                    | `Exclude<T, U>`                                                    |
| `Extract<T, U>`     | Conditional type `T extends U ? T : never`                                    | `Extract<T, U>`                                                    |
| `NonNullable<T>`    | `T extends null \| undefined ? never : T`, or `Exclude<T, null \| undefined>` | `NonNullable<T>`                                                   |
| `ReturnType<F>`     | Manually repeating a function's return type                                   | `ReturnType<typeof fn>`                                            |
| `Parameters<F>`     | Manually repeating a function's parameter tuple                               | `Parameters<typeof fn>`                                            |
| `Awaited<T>`        | `T extends Promise<infer R> ? R : T`                                          | `Awaited<T>`                                                       |
| `NoInfer<T>`        | Type cast workarounds to suppress unwanted inference                          | `NoInfer<T>`                                                       |
| `Uppercase<S>` etc. | Manual string literal union construction                                      | `Uppercase<S>`, `Lowercase<S>`, `Capitalize<S>`, `Uncapitalize<S>` |

**Also look for:**

- Duplicate interface declarations that differ only by optionality → `Partial<Base>` or `Required<Base>`
- Response/Request pairs where one is a subset of the other → `Pick<T, K>` or `Omit<T, K>`
- `type Keys = 'a' | 'b'; type Obj = { [K in Keys]: SomeType }` → `Record<Keys, SomeType>`
- Functions whose return type annotation manually restates what `ReturnType<typeof fn>` would infer

---

### ES2025 Runtime Pattern Catalogue

Scan for these JavaScript/TypeScript runtime patterns. Use `Grep` with the "Old Pattern" column.

All three packages set `target` and `lib` to `ES2025`, so everything in this catalogue is typed. Do not add `/// <reference lib>` directives.

#### Iterator Helpers

| ES2025 API            | Old Pattern to Find                                              | Replaces With                                           |
| --------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| `.toArray()`          | `Array.from(iter).filter(...)`, `[...iter].map(...)`             | `iter.filter(...).toArray()`                            |
| `.take(n)`            | Manual counter loop, `arr.slice(0, n)` on a freshly-mapped array | `.take(n)` on an Iterator chain                         |
| `.drop(n)`            | `arr.slice(n)` on a freshly-mapped array, manual skip counter    | `.drop(n)` on an Iterator chain                         |
| Full chain            | `Array.from(map.values()).filter(x => ...).map(x => ...)`        | `map.values().filter(x => ...).map(x => ...).toArray()` |
| Drop `Iterator.from`  | `Iterator.from(map.values())`                                    | `map.values()`                                          |

- `map.values()`, `map.entries()`, `set.values()`, and generators already have the helpers. Use `Iterator.from()` only for an iterable or hand-written iterator that lacks them.
- Iterators are lazy and single-use. Keep an array when the result is read more than once, indexed, or needs `.length`, or when the source may change before the chain is consumed.
- Leave plain `Array.from(iter)`, `Array.from(iter, mapFn)`, and `Array.from({ length: n }, ...)` alone.

**Search patterns:**

- `Array\.from\(` — inspect each site for iterator sources
- `\.slice\(0,` — check if preceded by an array created only to truncate
- `for.*of.*entries\(\)` or `for.*of.*values\(\)` — could be an Iterator chain
- `Iterator\.from\(` — check if the argument is already an Iterator

---

#### Set Methods (ES2025)

| ES2025 API                 | Old Pattern to Find                                                            | Replaces With              |
| -------------------------- | ------------------------------------------------------------------------------ | -------------------------- |
| `a.union(b)`               | `new Set([...a, ...b])`                                                        | `a.union(b)`               |
| `a.intersection(b)`        | `new Set([...a].filter(x => b.has(x)))`                                        | `a.intersection(b)`        |
| `a.difference(b)`          | `new Set([...a].filter(x => !b.has(x)))`                                       | `a.difference(b)`          |
| `a.symmetricDifference(b)` | `new Set([...a].filter(x => !b.has(x)).concat([...b].filter(x => !a.has(x))))` | `a.symmetricDifference(b)` |
| `a.isSubsetOf(b)`          | `[...a].every(x => b.has(x))`                                                  | `a.isSubsetOf(b)`          |
| `a.isSupersetOf(b)`        | `[...b].every(x => a.has(x))`                                                  | `a.isSupersetOf(b)`        |
| `a.isDisjointFrom(b)`      | `![...a].some(x => b.has(x))`                                                  | `a.isDisjointFrom(b)`      |

**Search patterns:**

- `new Set\(\[\.\.\.(\w+)\]` — spread into Set constructor (union candidate)
- `\.filter\(x => (\w+)\.has\(x\)\)` — intersection/difference candidate
- `\.every\(x => (\w+)\.has\(x\)\)` — subset/superset candidate

---

#### RegExp.escape()

| ES2025 API           | Old Pattern to Find                                                          | Replaces With                           |
| -------------------- | ---------------------------------------------------------------------------- | --------------------------------------- |
| `RegExp.escape(str)` | Manual escape: `str.replace(/[$()*+.?[\\\]^{\|}]/g, ...)`                    | `RegExp.escape(str)`                    |
| `RegExp.escape(str)` | Utility helper function named `escapeRegex`, `escapeRegExp`, `sanitizeRegex` | Delete helper, use `RegExp.escape(str)` |

**Search patterns:**

- `escapeRegex|escapeRegExp|sanitizeRegex` — local escape helpers
- `\.replace\(.*\\\\` — regexp escaping via replace

---

#### Promise.try()

| ES2025 API        | Old Pattern to Find                                                     | Replaces With                      |
| ----------------- | ----------------------------------------------------------------------- | ---------------------------------- |
| `Promise.try(fn)` | `new Promise(resolve => resolve(fn()))`                                 | `Promise.try(fn)`                  |
| `Promise.try(fn)` | `Promise.resolve().then(() => fn())`                                    | `Promise.try(fn)`                  |

- `Promise.try` runs `fn` immediately; `Promise.resolve().then(fn)` runs it in a later microtask. Check that nothing relies on the delay.
- Do not wrap `async` functions or async IIFEs in `Promise.try`. An async function already turns a thrown error into a rejection.

**Search patterns:**

- `new Promise\(resolve => resolve\(` — synchronous resolve wrapper
- `Promise\.resolve\(\)\.then\(` — then-chained synchronous start

---

#### Import Attributes (`with { type: 'json' }`)

| ES2025 API                                                   | Old Pattern to Find                                       | Replaces With                                    |
| ------------------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------ |
| `import data from './data.json' with { type: 'json' }`       | `import data from './data.json'` (no assertion/attribute) | Add `with { type: 'json' }`                      |
| `import data from './data.json' with { type: 'json' }`       | Old `assert { type: 'json' }` syntax (TC39 Phase 1 era)   | Replace `assert` → `with`                        |
| Dynamic: `import('./data.json', { with: { type: 'json' } })` | `import('./data.json')` for JSON files                    | Add second argument `{ with: { type: 'json' } }` |

**Search patterns:**

- `from ["'].*\.json["']` — static JSON imports missing the attribute
- `assert \{ type:` — old assertion syntax to migrate to `with`
- `import\(.*\.json` — dynamic JSON imports

> **Note:** `with { type: 'json' }` is the ES2025 Import Attributes syntax (replaced the old `assert` keyword). Vite 5+ and Node 22+ support it. TypeScript 7 rejects the old `assert` keyword. Add the attribute to JSON imports only; leave CSS and asset imports to Vite.

---

### Earlier Built-ins (ES2022-ES2024)

| API                         | Old Pattern to Find                                          | Replaces With                      |
| --------------------------- | ------------------------------------------------------------ | ---------------------------------- |
| `Object.groupBy`            | `reduce` or a loop that builds arrays by string key          | `Object.groupBy(items, fn)`        |
| `Map.groupBy`               | Loop that builds a `Map` of arrays                           | `Map.groupBy(items, fn)`           |
| `.toSorted()`               | `[...arr].sort(fn)`, `arr.slice().sort(fn)`                  | `arr.toSorted(fn)`                 |
| `.toReversed()`             | `[...arr].reverse()`                                         | `arr.toReversed()`                 |
| `.with(i, value)`           | Copy an array, then assign one index                         | `arr.with(i, value)`               |
| `.at(-1)`                   | `arr[arr.length - 1]`                                        | `arr.at(-1)`                       |
| `Promise.withResolvers()`   | `let resolve; new Promise(r => { resolve = r })`             | `Promise.withResolvers<T>()`       |
| `satisfies` (TypeScript)    | Annotation or `as` cast on a constant that loses its literals | `{ ... } as const satisfies Type`  |

- `Object.groupBy` returns a null-prototype object whose values may be `undefined`.

---

### ES2026 and Later

Do not propose these here. The `c-modern-javascript` skill tracks which ones can be used and what to write until then. Do not set `lib` to `ESNext` to get their types, because it lets code call APIs the runtime lacks.

---

## Phase 2 — Present Plan

Group findings by file. For each finding, show:

```
FILE: client/src/feature/foo/types.ts  Line 14
  BEFORE: { [K in keyof User]?: User[K] }
  AFTER:  Partial<User>
  REASON: Manual homomorphic mapped type — Partial<T> is the canonical form
  CATEGORY: Utility Type
```

```
FILE: client/src/feature/foo/utils.ts  Line 42
  BEFORE: new Set([...setA].filter(x => setB.has(x)))
  AFTER:  setA.intersection(setB)
  REASON: ES2025 Set.prototype.intersection — clearer intent, no intermediate array
  CATEGORY: ES2025 Runtime
```

Organize into three priority tiers:

| Tier       | Criteria                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------- |
| **High**   | Direct mechanical replacement, zero behaviour change, improves readability                        |
| **Medium** | Requires a small refactor (e.g. extracting a base type first) |
| **Low**    | Possible but subjective (e.g. `ReturnType<>` where the explicit type adds documentation value)    |

Present the full plan as a numbered list. State the total count per tier. **Do not edit any files until the user approves.**

After presenting the plan, call `AskUserQuestion` with the question "Which changes would you like to apply?" and these options:

- Apply High and Medium (Recommended)
- Apply High-tier only
- Let me pick
- Cancel — plan only

If the user picks **"Let me pick"**, ask them to reply with the plan numbers to apply or skip.

---

## Phase 3 — Apply

Apply only the approved changes using `Edit`.

Rules:

- Apply High-tier changes automatically when approved
- For Medium-tier, apply and note any prerequisite extractions made
- Never apply Low-tier unless user explicitly included them
- After edits, run these from the repository root. Build `shared` first, because `client` and `server` read its types from `shared/dist`:

```bash
npm --prefix shared run build
npm --prefix client run typecheck
npm --prefix server run typecheck
npm run lint
npm --prefix client test -- --run
npm --prefix server test            # shared has no tests yet
```

Stop on the first failure and report it before continuing.

---

## Phase 4 — Summary

Report:

1. Files changed (list with line counts)
2. Utility types introduced (tally per type)
3. Lines of type code removed (net reduction)
4. Any findings skipped and why

---

## Scope Modifiers

If an argument is passed (e.g. `c-modern-typescript client/src/feature/travel`), restrict the scan to that path. Otherwise scan all three packages.

If the user says **"plan only"** or **"plan mode"**, stop after Phase 2 and wait for explicit approval before Phase 3.

---

## Project-Specific Notes (site8)

- `shared/src/types/` and `client/src/types/` — Valibot schemas co-locate with types (for example `Places.ts`, `Tests.ts`, `PageSchema.ts`); `v.InferOutput<typeof Schema>` already derives types correctly. Look for duplicated manual type declarations that duplicate what the schema already infers.
- **No enums** — the code uses string literal unions and `as const` objects (a convention; no tsconfig sets `erasableSyntaxOnly`), so `Record<K, V>` is straightforward.
- **`verbatimModuleSyntax: true`** (client and server) — All type imports must use `import type`. When adding new utility type imports, check they come from existing imports; `Partial`, `Record` etc. are global — no import needed.
- Avoid `any`; use `unknown` + type guards. If a utility type opportunity requires adding `any`, skip it.

### Runtime Support

- The server runs on Node 24. For client code, confirm the supported browsers have the API before replacing a working fallback.
- `general-coding.instructions.md` recommends `Promise.try()`, Set methods, and Iterator helpers, but that does not make a change High tier. Rate it High only if behaviour is unchanged; laziness, single use, and timing can make it Medium.
- JSON imports: the project uses Vite 8 and Node 24, both of which support `with { type: 'json' }`. Always add the attribute for JSON imports.
