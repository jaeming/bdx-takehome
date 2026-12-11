# TASK-005-DEV: Build the Playwright harness

| Field | Value |
|-------|-------|
| Parent | [TASK-005](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. `@playwright/test` as a root dev dependency; `playwright.config.ts` with two `webServer` entries (backend on 3101 with `DATABASE_URL` → `palindrome_test`; Vite on 3100 with `VITE_API_URL=http://localhost:3101`), Chromium project, `trace: 'retain-on-failure'`.
2. `e2e/fixtures.ts`: a fixture that resets the test database before each test (reusing TASK-004's helper) and fails the test on any console error.
3. `e2e/smoke.spec.ts` per AC3, using role-based locators.
4. Scripts `test:e2e`, `test:e2e:ui`; `.gitignore` for `test-results/`, `playwright-report/`; README section.

## Red run (tests before fix)

AC4: a deliberately wrong assertion, run, captured, then reverted.

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Typecheck / build | `npm run build` | |
| Lint | `npm run lint` | |
| Unit + integration | `npm run test` | |
| E2E | `npm run test:e2e` | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
