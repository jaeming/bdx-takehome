# Foundation milestone review (TASK-001 – TASK-007)

| Field | Value |
|-------|-------|
| Range reviewed | `1f4fd03..2c4d60a` (code only; tickets and process files excluded) |
| Reviewers | Three blind reviewers (correctness; rugged/security; test honesty) and one red team in an isolated worktree |
| Blindness | Each agent read only the tickets' Acceptance criteria sections, never the Audit sections, Dev/QA files, or the lead's reasoning |
| Adjudicated by | Lead, 2026-12-11 |
| Fixes verified at | `86663b9`: `npm run verify` green, E2E 7/7 beside a running dev stack, [CI run 48877386621](https://github.com/jaeming/bdx-takehome/actions/runs/48877386621) green |

41 findings were reported; many overlapped (an empty `HOST` failing open was found by three of the four agents). They reduce to 26 distinct issues. Every accepted finding was reproduced or traced by the lead before being fixed, each fix was driven by a test written to fail first, and each fix's test was mutation-checked where the fix was a guard.

## Verdicts

| # | Finding | Found by | Verdict | Ticket | Fix |
|---|---------|----------|---------|--------|-----|
| 1 | A blank `HOST` binds the API on every interface (LAN-reachable) | security, correctness, red team | Accepted, reproduced | TASK-007 | `cd28927`: renamed to `API_HOST` (tcsh exports `HOST` as the machine name); a blank value fails at startup |
| 2 | `*` or `null` in `CORS_ORIGIN` silently allows every origin; malformed origins silently match nothing | security, correctness, red team | Accepted, reproduced | TASK-007 | `cd28927`: every entry must equal `new URL(entry).origin`; `*`, `null`, paths, trailing slashes, uppercase rejected at startup |
| 3 | No `Host` header check: DNS rebinding reaches the loopback API | security, red team | Accepted, reproduced | TASK-007 | `cd28927`: `ALLOWED_HOSTS` (default loopback names); other hosts get 403 |
| 4 | Nothing tests the actual bind address | test honesty | Accepted | TASK-007 | `cd28927`: `startServer` extracted; test asserts every bound address is loopback; mutation to `0.0.0.0` caught |
| 5 | CORS tests assert only the origin header; a preflight that blocks POST would pass | test honesty | Accepted, reproduced | TASK-007 | `cd28927`: allowed preflight asserts POST and `content-type` |
| 6 | A nested `eslint.config.js` switches lint off for its folder | red team | Accepted, reproduced | TASK-003 | `1fe13aa`: `eslint --config eslint.config.js`; pinned by a test |
| 7 | `/// <reference` exemption admits any text anywhere | correctness, red team | Accepted, reproduced | TASK-003 | `1fe13aa`: only a well-formed directive, on its own line, before any code |
| 8 | Comments inside Lit `html`/`css`/`svg` templates and `index.html` pass lint and ship to the browser | red team | Accepted, reproduced | TASK-003 | `1fe13aa`: rule reports template comments; `check-html-comments.js` for `.html` |
| 9 | `<!-- prettier-ignore -->` in a template opts out of formatting | red team | Accepted | TASK-003 | `1fe13aa`: covered by #8 |
| 10 | `.jsx` files skipped silently by a directory lint | red team | Accepted, reproduced after the first fix still let it through | TASK-003 | `1fe13aa`: `.jsx` matched and linted; `--max-warnings 0`; coverage test per extension |
| 11 | No test proves `noInlineConfig` is on in the real config | test honesty | Accepted, reproduced | TASK-003 | `1fe13aa`: `config.test.js` lints with the real config; mutation caught |
| 12 | ESLint lints agent worktrees under `.claude/` | correctness | Accepted | TASK-003 | `1fe13aa`: ignored in ESLint; `.claude/worktrees/` gitignored |
| 13 | Guard parses URLs differently from `pg` (`socket:…/x_test?db=palindrome`) | security, red team | Accepted, reproduced | TASK-004 | `d2de148`: guard uses `pg-connection-string` (same deduplicated copy `pg` uses) |
| 14 | Guard is opt-in: `createPool()` in a test reads an exported `DATABASE_URL` unguarded | red team | Accepted, reproduced | TASK-004 | `d2de148`: Vitest overrides `DATABASE_URL` with the guarded test URL; test proves an unguarded pool lands on `*_test` |
| 15 | UUIDv7 test cannot tell whether Postgres generated the id | test honesty | Accepted, reproduced | TASK-004 | `d2de148`: asserts the column default is `uuidv7()`; mutation to `gen_random_uuid()` caught |
| 16 | Concurrent runs truncate each other's data | correctness | Accepted, reproduced | TASK-004 | `d2de148`: advisory lock; two simultaneous runs both pass, the second waits with a message |
| 17 | Setup always needs admin access, even when the test DB exists | correctness | Accepted | TASK-004 | `d2de148`: connect to the target first; admin only on `3D000` |
| 18 | Console guard misses other pages, popups, `console.assert`, trailing errors | test honesty, red team | Accepted, reproduced | TASK-005 | `514b8cd`: context-level guard with settle; `harness.spec.ts` keeps each case as a test required to fail |
| 19 | API-only specs skip the database reset | test honesty, red team | Accepted, reproduced | TASK-005 | `514b8cd`: reset is an automatic fixture |
| 20 | E2E fixture truncates without its own guard | security, test honesty | Accepted | TASK-005 | `514b8cd`: guard in the fixture |
| 21 | Specs importing `@playwright/test` directly skip reset and guard | red team | Accepted | TASK-005 | `514b8cd`: ESLint `no-restricted-imports` in specs |
| 22 | Vite dev server answers missing assets with 200, so E2E cannot see 404s | red team | Accepted; design change | TASK-005 | `514b8cd`: E2E runs the production build under `vite preview` |
| 23 | `pg` used by E2E but undeclared | correctness | Accepted | TASK-005 | `514b8cd` |
| 24 | Healthcheck probes the Unix socket, can pass before TCP is up | correctness | Accepted | TASK-001 | `c7b90de` (compose), `86663b9` (CI service) |
| 25 | `engines.node >=22.12` admits Node 25 | red team | Accepted, reproduced | TASK-001 | `c7b90de`: `^22.12.0`; Node 25 refused |
| 26 | Install-script policy is a deny list; unlisted scripts still run | security | Accepted, reproduced | TASK-002 | `80b994a`: `strict-allow-scripts`; an unreviewed script fails the install |
| 27 | CI actions pinned to tags; checkout persists the token | security | Accepted | TASK-006 | `86663b9`: SHA pins, `persist-credentials: false` |
| 28 | CI audit ignores low-severity advisories | red team | Accepted | TASK-006 | `86663b9`: `--audit-level=low` |

## Not acted on, with reasons

| Finding | Found by | Verdict |
|---------|----------|---------|
| Frontend save test passes while saving is broken; nothing tests the frontend check returning `false` | test honesty | Already filed as BUG-001 and BUG-002, fixed red-first there |
| Smoke spec's "Page 1 of 1" is true before data loads | test honesty | Rejected as a defect: the spec asserts the list items first, which waits for data; the page-count assertion adds the rendered total |
| No test of the page-size cap or invalid pagination | test honesty | Moved to BUG-005, which changes that behavior |
| `npm_config_engine_strict=false` bypasses engine checks | red team | Rejected: an explicit, visible override, not a silent bypass |
| `src/dist/*.ts` ignored by lint but compiled | red team | Rejected: `dist` is gitignored; reaching it requires `git add -f` |

## Acceptance criteria amended

Three reviewers independently flagged that some built behavior differed from the ticket text. In each case the build was the better choice, so the criteria are amended to describe it, with the reason, in the ticket itself: TASK-001 (Node major), TASK-004 (truncate without seeding), TASK-005 (dedicated database and production build), TASK-007 (`API_HOST`, loopback names, both local origins, host allowlist).

## Process lessons from this review

- A green suite plus clean manual checks still left 26 real issues. The blind reviewers found what the lead's own verification was anchored past; the red team found the worst one (nested config bypass).
- One fix was itself incomplete (`.jsx`): re-running the red team's exact probes after fixing caught it.
- A run of the lead's own commands committed a lint failure because a shell chain did not stop on error. `npm run verify` now gates every commit.
