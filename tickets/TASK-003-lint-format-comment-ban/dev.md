# TASK-003-DEV: Add lint, format, and the no-comments rule

| Field | Value |
|-------|-------|
| Parent | [TASK-003](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Root `eslint.config.js` (flat config): typescript-eslint `recommendedTypeChecked` with per-workspace `tsconfig` projects, `eslint-plugin-lit` recommended for the frontend, `eslint-config-prettier`.
2. Local plugin `eslint-rules/no-comments.js`: iterate `sourceCode.getAllComments()`, allow `Line` comments starting with `/ <reference`, report the rest. `RuleTester` spec alongside it.
3. Prettier config, `.prettierignore`; scripts `lint`, `format`, `format:check` at the root.
4. Commit 1: tooling and rule. Commit 2: `prettier --write` reformat only. Commit 3: remove the two defect comments.
5. README: Conventions section and commands.

## Red run (tests before fix)

Rule tests and T1 fixture run before the rule exists, then after.

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Lint | `npm run lint` | |
| Format | `npm run format:check` | |
| Rule tests | | |
| Typecheck / build | `npm run build` | |
| Unit tests | `npm run test` | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
