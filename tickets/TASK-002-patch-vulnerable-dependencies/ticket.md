# TASK-002: Patch 13 known-vulnerable dependencies

| Field | Value |
|-------|-------|
| Type | Task (Security / DevEx) |
| Status | Done |
| Severity | High |
| Sub-tasks | [TASK-002-DEV](dev.md) · [TASK-002-QA](qa.md) |
| Related | Audit finding #21. Must land before BUG-005, which relies on Fastify schema validation. |

## Report (Support)

**Summary:** `npm install` reports 13 vulnerabilities (1 critical, 10 high, 2 moderate). All have non-breaking fixes available; the lockfile pins versions from June 2026.

**Environment:** commit `bcced13`, `npm audit` on 2026-12-11.

**Steps to reproduce:** `npm install && npm audit`.

**Actual (runtime-relevant):**
- `fastify` < 5.12.5: schema validation bypass via root primitive coercion, request validation bypass via skipped boolean schema, header validation bypass, request body replacement, DoS on HTTP/2 trailers, `X-Forwarded-*` spoofing.
- `fast-uri` < 3.1.9 (via Fastify): host confusion, SSRF via IPv6 normalization, scheme injection.
- `find-my-way` ≤ 9.6.0 (Fastify router): HTTP/2 DoS.

**Actual (development tooling):** `vite` ≤ 8.1.5 (files outside `server.fs.allow` served; cross-origin script execution via middleware); `happy-dom` ≤ 20.14.6 (SSRF, import alias); `vitest`/`@vitest/mocker` < 4.1.12 (path traversal, code injection); `shell-quote` critical via `concurrently`; `postcss`, `source-map-js`, `nanoid`, `ws`.

Separately, `uuid` is a production dependency of the backend but is imported only by `test/palindromes.test.ts:1`.

**Expected:** a project we own installs with zero known vulnerabilities, and production dependencies contain only what production code imports.

## Acceptance criteria (Product)

- **AC1:** Given a clean install, when `npm audit` runs, then it reports 0 vulnerabilities.
- **AC2:** Given the backend `package.json`, then `dependencies` contains only packages imported by `src/`; `uuid` moves to `devDependencies` (or is removed if TASK-004 makes it unused).
- **AC3:** Build, typecheck, and every existing test still pass, and the app still runs and serves the page.

**Out of scope:** major-version upgrades not required to clear an advisory.

**Decisions:** none.

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-foundation](../REVIEW-foundation.md))
- [x] README updated if commands changed
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** stale lockfile; no automated audit step anywhere in the workflow.

**Blast radius:** every package in the workspace; the upgrade touches `package-lock.json` broadly.

**Data implications:** none.

**Related defects found:** no audit gate exists; TASK-006 adds `npm audit` to CI so this cannot silently recur.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Shell | `npm audit` | 0 vulnerabilities |
| T2 | Shell | `npm ls --omit=dev -w @palindrome/backend` | no `uuid` |
| T3 | Build | `npm run build && npm run test` | green |
| T4 | E2E (agent) | Load the page, save via API, list renders | unchanged behavior |

**Edge cases considered:** a patched minor version changing behavior (Fastify JSON parsing, Vite dev server `fs.allow`); covered by T3 and T4.

**Existing tests that mislead or hide this bug:** none.

## Log

- 2026-12-11 — Drafted from Phase 0 intake.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — The Vite 8.1 → 8.4 bump introduced a dev-server command lock that broke TASK-005 AC1; caught by E2E during TASK-007 and fixed under TASK-005. This ticket's QA did not run E2E because the suite did not exist yet.
- 2026-12-11 — Foundation milestone review adjudicated; fixes verified at `86663b9`. Done.
- 2026-12-11 — Final regression sweep passed at `07c3c28`.
