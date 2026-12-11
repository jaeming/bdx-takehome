# TASK-005-DEV: Build the Playwright harness

| Field | Value |
|-------|-------|
| Parent | [TASK-005](ticket.md) |
| Status | Done |
| Base commit | `7ddc2ea` |
| Fix commit(s) | `f50c1f0`, `7702072` (regression fix) |

## Plan

1. `@playwright/test` 1.66 at the root; Chromium headless shell installed to the user cache.
2. `playwright.config.ts`: two `webServer`s (backend on 3101 against its own database; Vite on 3100 pointed at 3101), `reuseExistingServer: false`, traces and screenshots kept on failure.
3. `e2e/fixtures.ts`: worker-scoped database pool; before each test, truncate and re-seed through the backend's own `initializeDatabase`; fail the test on any console error not declared in `expectedConsoleErrors`.
4. Smoke spec with role-based locators.
5. Scripts, `.gitignore`, README.

## Design notes

- **Separate database `palindrome_e2e_test`**, not the backend suite's `palindrome_test`: the two suites truncate their tables, so sharing would let one wipe the other mid-run. The name ends in `_test`, so the same guard applies.
- **Database creation before the backend starts.** Playwright starts `webServer`s before any test-side setup, and the backend applies its schema on startup, so the backend command first runs `e2e/prepare-database.ts` (reusing the backend's `ensureTestDatabase`).
- **No duplicated seed logic.** The fixture imports `initializeDatabase` and `resetDatabase` from the backend, so seeds and schema cannot drift from what the API does.
- **Ports 3100/3101** so the suite runs with `npm run dev` up.
- **`CORS_ORIGIN` is already passed** to the E2E backend; it is ignored until TASK-007 makes CORS configurable.

## Red run (tests before fix)

AC4, harness proven able to fail. Smoke assertion changed to `"3 saved total"`:

```
✘ e2e/smoke.spec.ts › loads the app with the seeded palindromes, newest first
  Error: expect(locator).toContainText(expected) failed
  test-results/…/test-failed-1.png
  test-results/…/trace.zip   (npx playwright show-trace …)
```

Console guard proven able to fail (temporary spec calling `console.error("boom from the page")`):

```
✘ e2e/guard-proof.spec.ts › console guard catches errors
  Error: unexpected console errors   +   "boom from the page",
```

Both temporary changes reverted; `git diff` empty before commit.

## Changes

| File | Change |
|------|--------|
| `playwright.config.ts`, `tsconfig.json` (root, for `e2e/` and the config) | new |
| `e2e/environment.ts`, `e2e/prepare-database.ts`, `e2e/fixtures.ts`, `e2e/smoke.spec.ts` | new |
| `package.json` | `test:e2e`, `test:e2e:ui`; root `typecheck` also checks `e2e/` |
| `eslint.config.js` | `e2e/`: node globals; `no-empty-pattern` allows object patterns as parameters (Playwright fixtures require destructuring) |
| `.gitignore` | Playwright output |
| `README.md` | End-to-end tests section; command table; convention note |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Typecheck | `npm run typecheck` | green, including `e2e/` |
| Lint | `npm run lint` | 0 problems |
| Format | `npm run format:check` | clean |
| E2E | `npm run test:e2e` | 1 passed (≈3 s), twice in a row |
| E2E red proofs | above | both fail as intended |
| Isolation | dev row count before/after; dev API during run | 18 / 18; `/health` 200 throughout |

## Review adjudication

Adjudicated in [REVIEW-foundation](../REVIEW-foundation.md); this ticket's accepted findings are the rows marked TASK-005.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
- 2026-12-11 — Reopened: Vite 8.4 command lock broke AC1 when run beside `npm run dev`. Fixed with a separate E2E Vite cache directory (`7702072`); `apps/frontend/vite.config.ts` and its tsconfig entry added.
