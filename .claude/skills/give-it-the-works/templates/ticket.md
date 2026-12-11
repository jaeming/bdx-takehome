# BUG-000: Short imperative title

| Field | Value |
|-------|-------|
| Type | Bug / Task |
| Status | Draft |
| Severity | Critical / High / Medium / Low |
| Sub-tasks | [BUG-000-DEV](dev.md) · [BUG-000-QA](qa.md) |
| Related | — |

## Report (Support)

**Summary:** One sentence a user would recognize.

**Environment:** commit SHA, browser, how the stack was started.

**Steps to reproduce:**
1. …

**Expected:** what the spec says should happen, with the spec line quoted.

**Actual:** what happened.

**Evidence:** request/response, console output, DB rows, screenshot links in `evidence/`.

## Acceptance criteria (Product)

- **AC1:** Given …, when …, then …
- **AC2:** …

**Out of scope:** …

**Decisions:**
- `[PROPOSED]` … *Recommendation:* … → *Ratified:* (pending)

## Definition of done

- [ ] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [ ] New tests failed before the fix for the stated reason, and pass after
- [ ] Verification ladder green; comment audit clean
- [ ] Blind reviews and red team adjudicated
- [ ] README updated if behavior, setup, commands, or conventions changed
- [ ] Ticket index updated

## Audit (Architect)

**Root cause:** `path/file.ts:line` — why it breaks.

**Blast radius:** other code paths, data, and tests affected.

**Data implications:** existing rows, migrations, backfill — or none.

**Related defects found:** new ticket ids, not folded in here.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | unit / API / DB / E2E | … | … |

**Edge cases considered:** …

**Existing tests that mislead or hide this bug:** test name, why, and what changes.

## Log

- YYYY-MM-DD — Drafted.
