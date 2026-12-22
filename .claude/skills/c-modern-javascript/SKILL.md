---
name: c-modern-javascript
description: "Reference and adoption workflow for new JavaScript language features (ES2026, ES2027 and later) in the site8 monorepo: Map.getOrInsert, Iterator.concat, Math.sumPrecise, Uint8Array base64/hex, Error.isError, Array.fromAsync, JSON.parse source access, Temporal, and using/await using. Says what can be used now, what to write until then, and what unblocks the rest. Use when asked about new or upcoming JavaScript features, ES2026, ES2027, Temporal, the using keyword, TC39 proposals, whether a JavaScript feature works here, or to modernize JavaScript with them. For TypeScript utility types and ES2022-ES2025 built-ins (Set methods, Iterator helpers, Object.groupBy, toSorted), use c-modern-typescript."
argument-hint: "Feature name or path to audit (optional)"
---

# Modern JavaScript

## The rule

A feature is usable only when **both** are true:

1. **Types**: the `ES2025` lib in each `tsconfig.json` declares it.
2. **Runtime**: Node 24 has it for `server`, the supported browsers have it for `client`, and both have it for `shared`.

As of 2026-12-20, no ES2026 or ES2027 API passes both. If asked for one, say so and offer the "Until then" code below. Do not set `lib` to `ESNext`, add `/// <reference lib>`, cast to `any`, or add a polyfill to get around this.

## Status

Checked 2026-12-20 with Node 24.21 and TypeScript 6.0.3. Browser and Node versions are the first with support, from MDN browser-compat-data. Current browsers then: Chrome 159, Firefox 162, Safari 27.3.

| Feature | Spec | Node 24 | Node | Chrome | Firefox | Safari | TS 6.0 `ESNext` types |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `Array.fromAsync` | ES2026 | Yes | 22 | 121 | 115 | 16.4 | Yes |
| `Error.isError` | ES2026 | Yes | 24.3 | 134 | 138 | Preview only | Yes |
| `JSON.parse` source access, `JSON.rawJSON` | ES2026 | Yes | 21 | 114 | 135 | 18.4 | No |
| `Map.getOrInsert`, `getOrInsertComputed` | ES2026 | No | 26 | 145 | 144 | 26.2 | Yes |
| `Iterator.concat` | ES2026 | No | 26 | 146 | 147 | 26.4 | No |
| `Uint8Array` base64/hex | ES2026 | No | 25 | 140 | 133 | 18.2 | Yes |
| `Math.sumPrecise` | ES2026 | No | None | 147 | 137 | 26.2 | No |
| `using`, `await using` | ES2027 | Yes | 24 | 134 | 141 | 27.3 | Yes |
| `Temporal` | ES2027 | No | 26 | 144 | 139 | 27.3 | Yes |
| `Iterator.zip` (joint iteration) | ES2027 | No | None | 153 | 148 | 27.3 | No |

`ES2025` does not type any row. ES2027 years are TC39's expected publication year.

Also finished for ES2027: iterator `chunks`/`windows`, `includes`, and `join`. Not finished, so do not propose: decorators (2.7), `import defer` (3), await dictionary (3).

**What unblocks these:** TypeScript 7.1 for the stable `ES2026` lib (see `c-update-packages`), and Node 26 on the server for the "No" rows it covers. Neither unblocks `Math.sumPrecise` on the server.

**If the table is more than a few months old,** or Node or TypeScript has changed, recheck before answering:

- Runtime: `node -p "typeof Map.prototype.getOrInsert"`
- Types: run `tsc` on a scratch file outside the repo, using the lib in question
- Spec: [TC39 finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md). Blog posts disagree on this; several wrongly put Temporal in ES2026.

## Features

### Map.getOrInsert

Replaces "has, then set, then get".

```ts
// Until then
let rows = rowsByOwner.get(ownerId);
if (rows === undefined) {
	rows = [];
	rowsByOwner.set(ownerId, rows);
}
rows.push(row);

// ES2026
rowsByOwner.getOrInsert(ownerId, []).push(row);
```

- The default is built on every call. Use `getOrInsertComputed(key, () => …)` when it is costly or has side effects.
- A key stored with the value `undefined` counts as present.
- If the loop only groups items, use `Map.groupBy`, which works today.

### Iterator.concat

Joins iterables lazily, without an intermediate array.

```ts
// Until then
const all = [...living.values(), ...deceased.values()];

// ES2026
const all = Iterator.concat(living.values(), deceased.values());
```

The result is single-use. Keep the array if it is read twice, indexed, or needs `.length`.

### Array.fromAsync

Collects an async iterable into an array.

```ts
// Until then
const rows: Row[] = [];
for await (const row of stream) {
	rows.push(row);
}

// ES2026
const rows = await Array.fromAsync(stream);
```

It awaits items one at a time. It does not replace `Promise.all(items.map(fn))`, which runs them concurrently.

### Error.isError

Recognizes errors from another realm (iframe, `vm`), where `instanceof Error` is false.

Leave existing `error instanceof Error` checks alone. This app's errors come from its own realm, so changing them adds nothing.

### JSON source access

The reviver gets the original text, so large integers keep their digits.

```ts
JSON.parse(text, (key, value, context) =>
	key === "id" ? BigInt(context.source) : value,
);
JSON.stringify({ id: JSON.rawJSON("12345678901234567890") });
```

`context.source` exists for primitive values only. Until it is typed, send large integers as strings.

### Uint8Array base64 and hex

`bytes.toBase64()`, `Uint8Array.fromBase64(text)`, `bytes.toHex()`, `Uint8Array.fromHex(text)`. Until then, use `Buffer.from(text, "base64")` and `buffer.toString("base64")` on the server.

### Math.sumPrecise

`Math.sumPrecise([0.1, 0.2, 0.3])` adds floats without accumulating rounding error. It takes an iterable, not separate arguments. For integer counts, `reduce` is already exact, so leave it.

### using and await using

Runs `[Symbol.dispose]()` or `[Symbol.asyncDispose]()` when the block exits, including on a throw. Replaces `try`/`finally` that only releases a resource.

```ts
// Until then
const handle = await open(path);
try {
	await handle.writeFile(text);
} finally {
	await handle.close();
}

// ES2027
await using handle = await open(path);
await handle.writeFile(text);
```

- Only for values that implement the symbol. Check the type first.
- Not for `finally` blocks that reset React state, such as `setIsSaving(false)`.
- Never bind long-lived objects with `using`, such as the service singletons from `server/src/utils/ServiceFactory.ts`. They outlive the request.
- Vite compiles it to a helper for the `es2025` target, so browser support is not the blocker. The missing `Disposable` types are.

### Temporal

Immutable dates and times: `PlainDate` for a calendar date, `ZonedDateTime` for a moment in a place, `Instant` for a timestamp.

```ts
const born = Temporal.PlainDate.from("1890-03-04");
const age = born.until("1962-11-20", { largestUnit: "year" }).years;
```

- Months are 1 to 12, unlike `Date`.
- Until then, use `Date` and `Intl.DateTimeFormat`. The client lists `date-fns` but nothing in `client/src` imports it; ask before adding a use.
- **Stored dates are strings in mixed formats.** `create_date` and `edit_date` in `server/data/*.json` are mostly ISO timestamps (`Instant`), but some are `MM/DD/YYYY` (for example `"03/06/2024"`). Parse them in one place, keep the stored format when writing back, and check every format before switching a field to Temporal.

## Usable now and easy to miss

These pass both checks. `c-modern-typescript` has the rest of the ES2022-ES2025 list.

| Feature | Instead of |
| --- | --- |
| `new Error("Import failed", { cause: error })` | Rethrowing with only `error.message`, which loses the original stack |
| `Object.hasOwn(obj, key)` | `Object.prototype.hasOwnProperty.call(obj, key)` |
| `arr.findLast(fn)` | `[...arr].reverse().find(fn)` |
| `/(?i:usa), \d+/u` | Hand-written `[Uu][Ss][Aa]` when only part of a pattern ignores case |

## Workflow

**A question about one feature:** answer from the table and its section. Make no edits.

**Auditing or modernizing:** plan first, and edit nothing until the user approves.

1. Confirm which features pass both checks now.
2. Search `client/src`, `server/src`, and `shared/src`, or the path given, excluding tests:

   | Search for | Candidate |
   | --- | --- |
   | `.has(` followed by `.set(` on the same map | `getOrInsert`, or `Map.groupBy` now |
   | `for await` that only pushes | `Array.fromAsync` |
   | `finally` that closes or releases something | `using` |
   | `new Date(` doing calendar arithmetic | `Temporal` |
   | `throw new Error(` inside `catch` | `cause` |

3. Read each match, and drop any where behavior would change.
4. Present a numbered list: file and line, current code, proposed code, and benefit. List blocked candidates separately with what unblocks them. If nothing is worth changing, say so.
5. Implement only the approved items.

## Verify

Run from the repository root. Build `shared` first, because the other packages read its types from `shared/dist`.

```bash
npm --prefix shared run build
npm --prefix client run typecheck
npm --prefix server run typecheck
npm run lint
```

Then run the tests for the touched files. Passing type checks don't prove the runtime has an API, so confirm new server APIs in Node 24 and new client APIs against the table.
