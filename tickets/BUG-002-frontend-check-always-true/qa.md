# BUG-002-QA: Verify the frontend palindrome check

| Field | Value |
|-------|-------|
| Parent | [BUG-002](ticket.md) |
| Depends on | [BUG-002-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Results

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC3 | Fresh load: "Enter a word or phrase to begin.", Save `disabled` | snapshot |
| 2 | AC2 | Typed `hello`: "Not a palindrome yet.", Save `disabled` | [`evidence/after-hello-not-palindrome.png`](evidence/after-hello-not-palindrome.png), snapshot |
| 3 | AC1 | Typed `Never odd or even`: "Looks like a palindrome.", Save enabled | [`evidence/after-phrase-palindrome.png`](evidence/after-phrase-palindrome.png), snapshot |
| 4 | AC3 | Typed `!!!`: "Add at least one letter or digit.", Save `disabled` | snapshot |
| 5 | AC4 | Frontend and backend each pass all 27 shared cases | `npm run verify` |
| 6 | — | Console: Lit dev-mode warning only | chrome-devtools |

## Verdict

**Pass** at `2873fbd`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `2873fbd` | Initial | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
