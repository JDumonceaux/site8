---
applyTo: "**"
---

# Project General Coding Standards

## Project Stack Guardrails

- Do **not** suggest or introduce **Zod**, **Axios**, or **Font Awesome** unless explicitly requested by the user.
- Prefer existing repository patterns and dependencies for validation (Valibot), HTTP requests (`apiClient` + React Query), UI primitives (Radix UI + styled-components), and icons (`@common/icons`).
- If examples are needed, demonstrate solutions using current in-repo utilities/components instead of new libraries.

## React 19 Standards

- Target **React 19.2** (the installed version) for client-side patterns and recommendations.
- Prefer modern React architecture: functional components, hook composition, and focused feature boundaries.
- Use React 19 APIs where they improve UX/clarity (`useActionState`, `useOptimistic`, `startTransition`/`useTransition`, `useDeferredValue`, `use()`).
- Experimental React features are allowed when supported by current tooling and when they provide clear value.

## Naming Conventions

- Use **PascalCase** for component names, classes, and type aliases
- Use **camelCase** for variables, functions, methods, and properties
- Follow each package's **ESLint `check-file`** config and the existing files around you; do not apply a blanket kebab-case rule to files.
  - **Client**: PascalCase for `.tsx` files (`TravelPage.tsx`, `ErrorBoundary.tsx`); camelCase for every `.ts` file, including hooks, styles and types (`useTravel.ts`, `requestBuilder.ts`, `testsPage.styles.ts`, `types/auth.ts`). ESLint (`check-file`) enforces this.
  - **Server**: PascalCase for files that hold a class or service (`TravelService.ts`, `FileService.ts`); camelCase for function files (`getItems.ts`, `routerUtils.ts`). Router files end in `Router.ts` (`travelRouter.ts`).
  - **Shared**: PascalCase in `src/types/` (`Places.ts`); camelCase in `src/utils/` (`arrayUtils.ts`) and for `index.ts` files.
  - Preserve middle suffixes such as `.test`, `.spec`, `.stories`, `.styles`, and `.d`; ESLint uses `ignoreMiddleExtensions: true`.
  - Folders use kebab-case in `client/` and `shared/` (e.g., `file-upload`, `error-boundary`) and camelCase under `server/src/` (e.g., `codeQuality`).
- Use **kebab-case** for URL paths (e.g., `/api/image/add-item`).
- Use **ALL_CAPS** for constants and environment variables (`SERVER_CONFIG`, `GEMINI_API_KEY`)
- Use descriptive names that convey intent (avoid abbreviations except common ones like `id`, `url`, `api`)

## Modern JavaScript/TypeScript Features

- **Built-ins**: Use only what each package's `tsconfig.json` `lib` covers. All three packages use `ES2025` (the server runs on Node 24). Do not use TC39 proposals or features the runtime lacks (for example `Map.prototype.getOrInsert()` or `Temporal`)
  - `Object.groupBy()` / `Map.groupBy()` - Recommended for array grouping operations (ES2024, all packages)
  - Array methods (`.toSorted()`, `.toReversed()`, `.toSpliced()`, `.findLast()`, `.findLastIndex()`) - ESLint warns on mutating `.sort()`, `.reverse()` and `.splice()`
  - ES2025, all packages: `Promise.try()`, Set methods (`.union()`, `.intersection()`, `.difference()`), Iterator helpers (`.map()`, `.filter()`, `.take()`, `.drop()`), `RegExp.escape()`
- Use **const** by default, **let** when reassignment is needed, avoid **var**
- Use **async/await** for asynchronous operations instead of raw promises
- Prefer **arrow functions** for callbacks and for declarations (`func-style: expression`, `prefer-arrow-functions`)
- Use **template literals** for string interpolation instead of concatenation
- Use **destructuring** for objects and arrays to improve readability
- Use **spread operator** (`...`) for array/object copying and merging; prefer `[...iterable]` over `Array.from(iterable)`
- Use **optional chaining** (`?.`) to safely access nested properties
- Use **nullish coalescing** (`??`) instead of logical OR (`||`) for default values
- Use **array methods** (`.map()`, `.filter()`, `.reduce()`) instead of loops when appropriate; never use `for...in`

## Code Style and Structure

- **Max file length**: 500 lines, not counting blank lines and comments (ESLint `max-lines`, a warning); no limit on function length
- **Max cyclomatic complexity**: 15 in every package (ESLint `complexity`); cognitive complexity 15 in the server only (`sonarjs/cognitive-complexity`, off in client and not set in shared); nesting depth 4 (`max-depth`)
- **Single Responsibility Principle**: Each function should do one thing well
- **Prefer pure functions**: Functions without side effects when possible
- **Avoid magic numbers**: Use named constants for numeric literals (see `server/src/utils/constants.ts` and `client/src/lib/utils/constants.ts`)
- **Avoid nested ternaries**: Use if/else or extract to functions for clarity
- **Minimize nesting**: Prefer early returns over deep nesting

## Error Handling

- Handle every async failure: use **try/catch** where you can recover or tell the user. Server routes wrap every handler in `asyncHandler` so unexpected errors reach the error handler in `server.ts`; always `await` or return promises.
- Implement **error boundaries** in React components for graceful degradation (`ErrorBoundary` from `@common/error-boundary/ErrorBoundary`)
- Always **log errors with context**: `logError` (`@lib/utils/errorHandler`) in the client, `Logger` (`server/src/utils/logger.ts`) in the server
- Return meaningful error messages to users (avoid exposing technical details; the server hides messages outside development)
- Use custom error classes for different error types when appropriate (e.g., `ApiError` in `client/src/lib/api/types.ts`)
- Validate input data early (fail fast principle)

## Type Safety (TypeScript)

- Every package uses **strict mode**, `noImplicitReturns`, `noImplicitOverride` and `erasableSyntaxOnly`; the server also turns on `noUncheckedIndexedAccess`. Keep them on
- Avoid using **any** type (use **unknown** with type guards if needed)
- Provide explicit **return types** for all functions
- Use **type aliases** rather than interfaces, including for object shapes (enforced by `consistent-type-definitions`)
- Use string literal unions or `as const` objects instead of enums (`erasableSyntaxOnly` rejects enums in every package)
- Use **generics** for reusable, type-safe code
- Use **readonly** for immutable data structures
- Use **const assertions** (`as const`) for literal types, with `satisfies` to check the shape
- Leverage **discriminated unions** for state management and variants
- Validate JSON and request data with Valibot (`v.safeParse` / `v.parse`) rather than `JSON.parse(data) as Type`

## Comments and Documentation

- Write **self-documenting code** (clear names reduce need for comments)
- Use **JSDoc comments** for public APIs and complex functions
- Explain **why**, not **what** (the code shows what, comments explain reasoning)
- Keep comments **up to date** with code changes
- Use `TODO:`, `FIXME:`, `NOTE:` prefixes for specific comment types
- Document **edge cases** and **business logic** assumptions

## Import/Export Organization

- **Import order** is handled by the linter (Biome's `organizeImports`); run `npm run lint:fix` rather than ordering imports by hand. ESLint's `perfectionist` rules sort the rest (JSX props, object keys, unions); see the `c-sort` skill
- In the client, use the path aliases (`@app/*`, `@common/*`, `@feature/*`, `@hooks/*`, `@lib/*`, `@store/*`, `@types`); the server uses relative imports with `.js` extensions
- Import shared types and schemas from `@site8/shared`
- Use **named exports** for most cases (better for tree-shaking)
- Use **default exports** only for a file's main export, such as a page, component, or hook
- Use **barrel files** (`index.ts`) to simplify imports from directories

## Performance Best Practices

- **Lazy load** routes and large components with React.lazy()
- **Let the React Compiler memoize**: do not add `useMemo`, `useCallback` or `memo` by default. Use them only in a function the compiler skips, or for a measured problem, and say why in a comment
- Avoid **premature optimization** (measure before optimizing)
- Use **code splitting** to reduce initial bundle size (`client/vite.config.mts` splits vendor chunks)
- Optimize images (WebP format, lazy loading, responsive sizes)

## Security Best Practices

- **Never commit secrets** (API keys, passwords, tokens) to version control
- Use **environment variables** for sensitive configuration, validated with Valibot (`server/src/utils/env.ts`, `client/src/lib/env.ts`)
- **Sanitize user input** before using it in HTML, file paths, or commands
- Use **HTTPS** for all API calls
- Keep the security headers in `server/src/server.ts`
- Keep **dependencies updated** (run `npm audit` regularly)
