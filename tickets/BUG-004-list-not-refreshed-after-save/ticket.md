# BUG-004: A saved palindrome does not appear in the list, and the total does not change

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | High |
| Sub-tasks | [BUG-004-DEV](dev.md) · [BUG-004-QA](qa.md) |
| Related | Masked in the UI by BUG-001 (no save ever succeeds). Audit finding #5. |

## Report (Support)

**Summary:** After a successful save, the UI says `Saved "civic".` but the list and "N saved total" stay as they were.

**Environment:** commit `bcced13`, Chrome via chrome-devtools MCP. Because BUG-001 blocks every save, the request body was corrected in that tab only by wrapping `fetch`, to isolate this defect without changing code.

**Steps to reproduce:**
1. (With BUG-001 fixed, or the in-tab `fetch` wrapper.) Type `civic`, click Save.

**Expected:** README: "Saving a palindrome should show it in the saved-palindromes list immediately."

**Actual:**

```
UI:  message "Saved \"civic\"."   total "9 saved total"   list ["😀a😀","été","!a!","!!!","aba"]
API: total 10                     page 1 ["civic","😀a😀","été","!a!","!!!"]
```

**Evidence:** [`evidence/saved-civic-list-stale.png`](evidence/saved-civic-list-stale.png).

## Acceptance criteria (Product)

- **AC1:** Given a successful save from any page, then the list shows page 1, the new palindrome appears first, and the total and page count reflect it.
- **AC2:** Given a failed save (400 or 409), then the list and page do not change.
- **AC3:** The list reload after a save cannot leave the UI showing stale data if the reload itself fails (error is shown, see BUG-009).

**Out of scope:** optimistic updates.

**Decisions:**
- `[PROPOSED]` After saving, jump to page 1 rather than staying on the current page. *Recommendation:* yes. The list is newest-first, so page 1 is the only page guaranteed to show the item the user just saved; staying on page 3 would satisfy "refresh" but not "show it". → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `apps/frontend/src/palindrome-app.ts` `savePalindrome` sets the message and clears the word but never reloads; the original source flagged this at `:121` (comment removed by TASK-003).

**Blast radius:** list, total, page indicator, pagination buttons.

**Data implications:** none.

**Related defects found:** BUG-009 (load failures render as an empty list).

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Component | Save succeeds | `listPalindromes` called again with page 1 after the create call |
| T2 | Component | On page 2, save succeeds | page resets to 1 |
| T3 | Component | Save rejects with 409 | no reload; page unchanged |
| T4 | E2E | With 6 seeded rows go to page 2, save `civic` | page 1, `civic` first, total 7 |

**Edge cases considered:** save completing while a page-change load is in flight (the later response must win; assert final state shows `civic`).

**Existing tests that mislead or hide this bug:** `palindrome-app.test.ts:88` "saves the typed palindrome value" asserts only the success message, which is exactly the part that works.

## Log

- 2026-12-11 — Drafted from intake.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `7ec5184` (text typed during a save kept; page clamped; double-submit and failed-save tests); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
