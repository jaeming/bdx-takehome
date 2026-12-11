# TASK-005: Automated browser E2E suite anyone can re-run

| Field | Value |
|-------|-------|
| Type | Task (Test / DevEx) |
| Status | Done |
| Severity | High |
| Sub-tasks | [TASK-005-DEV](dev.md) · [TASK-005-QA](qa.md) |
| Related | Framework ratified 2026-12-11: Playwright. Depends on TASK-004 (test database). |

## Report (Support)

**Summary:** There is no automated end-to-end test. The frontend tests run in happy-dom with the entire API module mocked (`palindrome-app.test.ts:10`), so no automated check has ever exercised the browser, the network, and the database together. That is exactly where BUG-001 lives.

**Environment:** commit `bcced13`.

**Expected:** one command runs real-browser tests against the real stack and an isolated database, and can run while the dev servers are up.

## Acceptance criteria (Product)

- **AC1:** `npm run test:e2e` starts its own backend (port 3101, `palindrome_test`) and frontend (port 3100, pointed at 3101) via Playwright `webServer`, runs Chromium headless, and shuts everything down. It does not collide with `npm run dev` on 3000/3001.
- **AC2:** Each spec starts from a reset database (truncate + seed), so specs pass in any order and on repeat runs.
- **AC3:** A smoke spec proves the harness on today's code: page loads, seeded `Kayak` and `Racecar` render, "2 saved total", no console errors.
- **AC4:** The harness has been proven able to fail: a deliberately wrong assertion fails with a readable report and a trace.
- **AC5:** Failed runs keep a trace and screenshot in `test-results/` (gitignored); README documents `test:e2e`, `test:e2e:ui`, and how to open a trace.

- **AC1 (amended 2026-12-11, foundation review):** E2E uses its own database `palindrome_e2e_test` (not the backend suite's `palindrome_test`, so the two cannot truncate each other) and serves the production build with `vite preview` rather than the dev server, which hides 404s. The console guard covers every page in the context, `console.assert`, and errors just after the last step; the reset applies to API-only tests too.

**Out of scope:** specs for bug behavior; each BUG ticket adds its own, red-first.

**Decisions:** none pending.

## Definition of done

- [x] All acceptance criteria verified at a recorded SHA
- [x] Harness proven red (AC4) and green (AC3)
- [x] Runs alongside `npm run dev` without conflict
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-foundation](../REVIEW-foundation.md))
- [x] README updated
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** never set up.

**Blast radius:** new `e2e/` workspace or root folder, Playwright config, `.gitignore`, README. The backend must accept `PORT`, `DATABASE_URL`, and (after TASK-007) `CORS_ORIGIN` from the environment; the frontend already reads `VITE_API_URL`.

**Data implications:** writes only to `palindrome_test`.

**Related defects found:** TASK-007's CORS allowlist must include the E2E origin `http://localhost:3100`.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | E2E | Smoke spec | green |
| T2 | E2E | Run twice in a row | green both times |
| T3 | E2E | Run with `npm run dev` already running | no port conflict; dev DB untouched |
| T4 | E2E | Deliberately broken assertion | red, trace saved |

**Edge cases considered:** Playwright browser binary not installed (document `npx playwright install chromium`); port already in use (fail fast with a clear message rather than reuse an unknown server, `reuseExistingServer: false` in CI).

**Existing tests that mislead or hide this bug:** `palindrome-app.test.ts:10` mocks the API module; component tests stay, but E2E becomes the authority for user flows.

## Log

- 2026-12-11 — Drafted.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Foundation milestone review adjudicated; fixes verified at `86663b9`. Done.
- 2026-12-11 — Final regression sweep passed at `07c3c28`.
