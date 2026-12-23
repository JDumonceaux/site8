---
applyTo: "**/*.ts,**/*.tsx"
---

# TypeScript and React Standards

These add to `general-coding.instructions.md`, which covers naming, types, imports, and the React version.

## TypeScript

- Use TypeScript for all new code.
- Use `import type` for type-only imports (`verbatimModuleSyntax: true` in client and server; shared does not set it, but follow the same rule).
- No enums, namespaces or constructor parameter properties. No tsconfig sets `erasableSyntaxOnly`, so the compiler does not enforce this; keep to it by convention.
- **Server and shared** (`moduleResolution: NodeNext`): local imports **must** include the `.js` extension, even for `.ts` source files.
- **Client** (`moduleResolution: Bundler`): extensions are optional; Vite resolves them.
- Prefer immutable data (`const`, `readonly`) and functional style where it reads well.
- Do not introduce deprecated APIs, functions, or types. Check the installed library's declarations and use its supported replacement. For React form submissions, use `SubmitEvent<HTMLFormElement>` rather than deprecated `FormEvent`.

## React

- Type props with a `type` alias and annotate the return type (`: JSX.Element`). Do not use `React.FC`; add `readonly children: ReactNode` to the props when a component takes children.
- Write components as arrow-function expressions (`func-style: expression`).
- Follow the rules of hooks (no conditional hooks). The React Compiler rules in `eslint-plugin-react-hooks` 7 (`react-hooks/purity`, `immutability`, `refs` and others) report code the compiler cannot optimize; fix it rather than suppress it.
- Keep components small and focused, with explicit state ownership and composable custom hooks.
- Place `Suspense` at feature level, and keep `StrictMode` only in `client/src/main.tsx`.
