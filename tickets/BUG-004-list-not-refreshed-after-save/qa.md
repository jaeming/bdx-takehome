# BUG-004-QA: Verify the list updates after saving

| Field | Value |
|-------|-------|
| Parent | [BUG-004](ticket.md) |
| Depends on | [BUG-004-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Results

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC1 | Dev data: "Page 1 of 4", "17 saved total". Next → "Page 2 of 4". Typed `noon`, Save → `Saved "noon".`, "Page 1 of 4", "18 saved total", first item `noon` | [`evidence/after-save-from-page-2.png`](evidence/after-save-from-page-2.png) |
| 2 | AC1 | Network: `POST /palindromes` 201 then exactly one `GET …?page=1&pageSize=5` | chrome-devtools network |
| 3 | AC2 | Next → page 2; saved `noon` again → alert "Palindrome has already been saved.", still "Page 2 of 4"; no list request after the 409 | chrome-devtools network |
| 4 | — | Console: only the expected 409 resource error | chrome-devtools |

## Verdict

**Pass** at `d62804c`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `d62804c` | Initial | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
