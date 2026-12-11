# Tickets

Every defect and every piece of improvement work is filed here before any code changes. Each ticket is a folder with a parent ticket, a Dev sub-task, a QA sub-task, and an `evidence/` folder where it has captured evidence. The process that governs them is in [`.claude/skills/give-it-the-works/SKILL.md`](../.claude/skills/give-it-the-works/SKILL.md).

**Statuses:** `Draft → Ratified → In Dev → In QA → Pending review → Done` (plus `Blocked`). Blind reviews and red-team passes run once per milestone over the cumulative diff, so a ticket that has passed QA waits in `Pending review` until its milestone review is adjudicated. Any code change after a QA pass reopens QA.

## How these were found

Intake on 2026-12-11 at commit `bcced13`: the local stack was brought up from the README, the app was exercised in Chrome via the chrome-devtools MCP and through the API with `curl`, and database state was inspected with `psql`. In parallel, an independent audit agent reviewed the code with no access to the lead's findings. Every finding it reported was re-verified by the lead before being filed; one ("API crashes on DB disconnect") was upgraded from suspected to confirmed, and one (long-input 500) was refined (it depends on incompressible input). Notable baseline: all 7 existing tests passed while the app could not save a single palindrome.

Milestone reviews: [foundation](REVIEW-foundation.md), [bug fixes](REVIEW-bugfixes.md). Final regression sweep: every ticket re-verified at `07c3c28` with `npm run verify:all` and [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217).

## Index, in execution order

Foundation work goes first, so every bug fix lands with lint, an isolated test database, integration tests, browser E2E, and CI already in place.

| # | ID | Title | Type | Severity | Status | Dev | QA |
|---|----|-------|------|----------|--------|-----|----|
| 1 | [TASK-001](TASK-001-local-dev-clean-checkout/ticket.md) | Local dev runs reliably from a clean checkout | Task | High | Done | [Dev](TASK-001-local-dev-clean-checkout/dev.md) | [QA](TASK-001-local-dev-clean-checkout/qa.md) |
| 2 | [TASK-002](TASK-002-patch-vulnerable-dependencies/ticket.md) | Patch 13 known-vulnerable dependencies | Task | High | Done | [Dev](TASK-002-patch-vulnerable-dependencies/dev.md) | [QA](TASK-002-patch-vulnerable-dependencies/qa.md) |
| 3 | [TASK-003](TASK-003-lint-format-comment-ban/ticket.md) | Lint, format, and enforce the comment ban mechanically | Task | Medium | Done | [Dev](TASK-003-lint-format-comment-ban/dev.md) | [QA](TASK-003-lint-format-comment-ban/qa.md) |
| 4 | [TASK-004](TASK-004-test-database-integration-tests/ticket.md) | Isolated test database and API integration tests against real Postgres | Task | High | Done | [Dev](TASK-004-test-database-integration-tests/dev.md) | [QA](TASK-004-test-database-integration-tests/qa.md) |
| 5 | [TASK-005](TASK-005-browser-e2e-suite/ticket.md) | Automated browser E2E suite anyone can re-run | Task | High | Done | [Dev](TASK-005-browser-e2e-suite/dev.md) | [QA](TASK-005-browser-e2e-suite/qa.md) |
| 6 | [TASK-007](TASK-007-localhost-only-exposure/ticket.md) | Local stack is reachable from any website and the LAN | Task | Medium | Done | [Dev](TASK-007-localhost-only-exposure/dev.md) | [QA](TASK-007-localhost-only-exposure/qa.md) |
| 7 | [TASK-006](TASK-006-ci-pipeline/ticket.md) | CI runs every verification rung on every push | Task | Medium | Done | [Dev](TASK-006-ci-pipeline/dev.md) | [QA](TASK-006-ci-pipeline/qa.md) |
| 8 | [BUG-001](BUG-001-save-sends-wrong-field/ticket.md) | Saving from the UI always fails (`wrong` instead of `word`) | Bug | Critical | Done | [Dev](BUG-001-save-sends-wrong-field/dev.md) | [QA](BUG-001-save-sends-wrong-field/qa.md) |
| 9 | [BUG-003](BUG-003-normalization-ignores-spec/ticket.md) | Backend normalization ignores the spec: valid phrases rejected, junk accepted, duplicates slip through | Bug | High | Done | [Dev](BUG-003-normalization-ignores-spec/dev.md) | [QA](BUG-003-normalization-ignores-spec/qa.md) |
| 10 | [BUG-002](BUG-002-frontend-check-always-true/ticket.md) | Frontend calls every input a palindrome and enables Save for anything | Bug | Critical | Done | [Dev](BUG-002-frontend-check-always-true/dev.md) | [QA](BUG-002-frontend-check-always-true/qa.md) |
| 11 | [BUG-004](BUG-004-list-not-refreshed-after-save/ticket.md) | A saved palindrome does not appear in the list | Bug | High | Done | [Dev](BUG-004-list-not-refreshed-after-save/dev.md) | [QA](BUG-004-list-not-refreshed-after-save/qa.md) |
| 12 | [BUG-005](BUG-005-api-boundary-unenforced/ticket.md) | API does not enforce its contract: hostile input causes 500s and misleading errors | Bug | Medium | Done | [Dev](BUG-005-api-boundary-unenforced/dev.md) | [QA](BUG-005-api-boundary-unenforced/qa.md) |
| 13 | [BUG-006](BUG-006-api-crashes-on-db-disconnect/ticket.md) | API process crashes when Postgres restarts, and stays down | Bug | Medium | Done | [Dev](BUG-006-api-crashes-on-db-disconnect/dev.md) | [QA](BUG-006-api-crashes-on-db-disconnect/qa.md) |
| 14 | [BUG-009](BUG-009-frontend-error-states/ticket.md) | Load failures shown as an empty list; non-JSON errors show parser noise | Bug | Low | Done | [Dev](BUG-009-frontend-error-states/dev.md) | [QA](BUG-009-frontend-error-states/qa.md) |
| 15 | [BUG-010](BUG-010-long-word-overflows-page/ticket.md) | A long unbroken saved word stretches the page horizontally | Bug | Low | Done | [Dev](BUG-010-long-word-overflows-page/dev.md) | [QA](BUG-010-long-word-overflows-page/qa.md) |
| 16 | [BUG-008](BUG-008-list-order-no-tiebreaker/ticket.md) | List order has no tiebreaker | Bug | Low | Done | [Dev](BUG-008-list-order-no-tiebreaker/dev.md) | [QA](BUG-008-list-order-no-tiebreaker/qa.md) |
| 17 | [BUG-007](BUG-007-word-entry-drops-input/ticket.md) | Word entry drops or corrupts characters; unusable with IME, mobile, screen readers | Bug | Medium | Done | [Dev](BUG-007-word-entry-drops-input/dev.md) | [QA](BUG-007-word-entry-drops-input/qa.md) |

**Order rationale:** TASK-007 precedes CI so CI is built against the final CORS and binding config. BUG-003 precedes BUG-002 because it establishes the shared normalization rule and test vectors the frontend implements. BUG-006 precedes BUG-009 so the frontend's error states can be verified against a real 503. BUG-007 is last: it is the largest frontend change and nothing depends on it.
