# Claude

## Project

site8 is a monorepo with:

- client: React + Vite SPA
- server: Express API backed by JSON files in `server/data/`
- shared: shared types, Valibot schemas and utilities (`@site8/shared`)

## Key Rules

See `.github/instructions/` for full coding standards. Critical reminders:

- Use Valibot for validation; do not add Zod, Axios, or Font Awesome.
- Server TypeScript: all local imports require `.js` extension.
- Rebuild `shared/` before type-checking client or server after changing it.
- Never read or edit `.env*` files.
- Never create new git branches; commit to the current branch.

## Skill

- karpathy-guidelines
  - Use when writing, reviewing, or refactoring code.
  - Focus on surgical changes, explicit assumptions, and verifiable outcomes.

## Routing Policy

- Planning tasks: use the current session model; no specific planning model is required.
  - Scope: discovery, outlining, decomposition, sequencing, and risk checks.
  - Outputs: concise plan, assumptions, constraints, and acceptance criteria.

- Coding tasks: use the current session model; no specific coding model is required.
  - Scope: implementation, refactors, debugging, test updates, and code review comments.
  - Outputs: production-ready code changes aligned with repository conventions.

- Handoff from planning to coding:
  - Convert the approved plan into concrete file-level changes.
  - Keep edits minimal and verify with lint/type-check for touched files.

## Related Config

- See .claude/config.md for extended project configuration.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
