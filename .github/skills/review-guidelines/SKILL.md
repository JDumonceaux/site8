---
name: review-guidelines
description: "Checklist for reviewing code and tests in the site8 monorepo. Use when asked to review a change, a pull request, or test quality."
---

# Review Guidelines

Review against the standards in `.github/instructions/`. Report findings by severity, each with a file reference and the problem it causes. Do not edit files unless asked.

## Checklist

- **Correctness**: logic errors, regressions, unhandled failures, handlers not wrapped in `asyncHandler`
- **Architecture**: server state in React Query and UI state in Redux; endpoints in `ServiceUrl`; services reached through `ServiceFactory`; new routers export `routeConfig` (with `mutations: true` when they write)
- **Type safety**: no `any`; JSON and request data are validated with Valibot rather than cast
- **Security**: validated input, file paths kept inside `server/data/`, no hardcoded secrets, no `.env*` changes
- **Accessibility**: labels, keyboard navigation, `aria-hidden` on decorative icons
- **Performance**: unnecessary re-renders, React Compiler warnings, large bundles
- **Lint**: no new exceptions without approval (`lint-policy.instructions.md`)
- **Code smells**: duplication, long functions, complexity above the limit (15 cyclomatic in every package; 15 cognitive in the server)
- **Tests**: changed business logic is covered

## Tests

- Names describe the scenario.
- Follow Arrange-Act-Assert.
- Component tests use React Testing Library and check behavior, not implementation. Never use jsdom.
- Mock external dependencies in unit tests.
- Use builders or fixtures for complex test objects.
- Aim for 80% or higher coverage of critical business logic.
