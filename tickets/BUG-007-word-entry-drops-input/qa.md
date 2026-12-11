# BUG-007-QA: Verify word entry

| Field | Value |
|-------|-------|
| Parent | [BUG-007](ticket.md) |
| Depends on | [BUG-007-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Results

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1–2 | AC1, AC2 | chrome-devtools real keystrokes `a😀añé`, then one Backspace: boxes `a`, `😀`, `a`, `ñ` and value `a😀añ` (the emoji and `ñ` were typed, and one Backspace removed `é`; the five-box state before Backspace was not captured separately). `a👍🏽` then Backspace left `a` only (code points: `61`) | chrome-devtools |
| 3 | AC4 | Accessibility tree: `textbox "Word or phrase"` with no value when empty (previously announced "Start typing"); verdict in `status` `live="polite"` | snapshot |
| 4 | AC5 | Same input `Race car!` before and after: identical layout once the centering regression was fixed (30 px above and below the boxes) | [`evidence/before-design.png`](evidence/before-design.png), [`evidence/after-design.png`](evidence/after-design.png) |
| 5 | AC3 | Touch phone (412×915, mobile, touch): tap focuses `INPUT:text`; text entry works. Was `DIV` before | E2E `word entry on a touch phone` (chrome-devtools emulation unavailable on this Chrome build) |
| 6 | AC6 | Escape clears; inserted text appends at the end | E2E |
| 7 | — | Full E2E 27/27; console guard active in every spec | E2E |

## Verdict

**Pass** at `1d01ab8`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `1d01ab8` | Initial | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
