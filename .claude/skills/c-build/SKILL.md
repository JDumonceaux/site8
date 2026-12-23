---
name: c-build
description: "Install and synchronize dependencies across the site8 monorepo in order - install Shared, build Shared, then install Server, Client and the repository root. Does NOT start servers. Use when the user says 'c-build'."
---

# Build Site8 Dependencies

Run these steps one at a time, in order, waiting for each to succeed before starting the next. The Shared build needs the Shared install; the remaining installs are independent, but run them in sequence so a failure is easy to place.

## Workflow

Before step 1, run `git status --short -- "*package-lock.json"` at the repository root and note any lockfiles that are already modified.

Use absolute paths for the working directories.

| Step | Directory       | Command                    |
| ---- | --------------- | -------------------------- |
| 1    | `shared`        | `npm i`                    |
| 2    | `shared`        | `npm run build`            |
| 3    | `server`        | `npm i`                    |
| 4    | `client`        | `npm i`                    |
| 5    | repository root | `npm i`                    |

- **Why no `--legacy-peer-deps`:** `eslint-plugin-import` (all three packages) and `eslint-plugin-jsx-a11y` (client) list ESLint only up to 9 as a peer. Each `package.json` has an override, `"eslint-plugin-import": { "eslint": "$eslint" }`, that accepts the installed ESLint 10 instead, so a plain `npm i` works and Dependabot can install too. Remove an override once that plugin accepts ESLint 10 (check with `npm view eslint-plugin-import peerDependencies`).
- **Why the root install:** the root `package.json` holds the Biome version that the editor extension uses. It has no peer conflict, so it does not need the flag.

## Blocked install scripts

npm can block a package's install script with only a warning, so the install still exits successfully. If an install prints such a warning, run `npm install-scripts ls` in that directory and report the packages listed. Do not approve them without the user's agreement.

## Failure handling

Stop at the first failed command and do not retry it automatically. Report which step failed, the relevant error output, and which steps were not run.

Do not run unrelated builds, audits, tests, or source edits as part of this workflow.

## Report

If all five steps succeeded, say so. In either case, also list:

- lockfiles that are modified now, separating those that were already modified before step 1 (`git status --short -- "*package-lock.json"` again)
- any packages with blocked install scripts
