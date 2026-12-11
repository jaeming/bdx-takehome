# BUG-007-DEV: Rebuild word entry on a native input

| Field | Value |
|-------|-------|
| Parent | [BUG-007](ticket.md) |
| Status | Done |
| Base commit | `ec8c1ea` |
| Fix commit(s) | `99ba98a`, `1d01ab8` (centering regression caught by visual comparison; touch E2E) |

## Plan

1. "Before" screenshot of the control for the visual comparison.
2. Red tests: E2E in real Chromium (typed emoji, IME-style insertion, accents, Backspace on an emoji, Escape, inserted text appends, field value for assistive technology, touch phone); component tests (one box per grapheme, Escape, labelled field, live region).
3. Replace the keystroke-driven `div` with a real `<input>` stretched transparently over the box area; render boxes from `Intl.Segmenter` graphemes; delete the keydown/paste character logic.

## Red run (tests before fix)

```
✘ typed emoji get one box each instead of being dropped
✘ text composed by an input method (IME) appears
✘ accented letters appear, one box per character
✘ Backspace removes a whole emoji
✓ Escape clears the word                       (guard)
✘ inserted (pasted) text is appended at the end
✘ assistive technology sees the typed text as the field's value
✘ touch phone: tapping the field focuses a real text input   Expected "INPUT:text"  Received "DIV:undefined"
component: 20 failed (no input.word-input to type into)
```

## Design notes

- **A transparent input over the boxes, not a visually hidden 1 px one.** Taps and clicks anywhere on the field land on the real input (which is what raises a phone keyboard), and test tools treat it as visible. The boxes are `aria-hidden`; the input carries the label and the value.
- **Graphemes, not code units.** `Intl.Segmenter` makes `👍🏽`, `🇯🇵`, and `e` + combining accent one box each; Backspace is the browser's own, which deletes whole graphemes.
- **No `maxlength`.** It counts UTF-16 units, which would cut emoji and disagree with the server's 500-character rule; the API reports the limit (BUG-005).
- **Multi-line paste.** A native text input strips line breaks, which matches the rule (whitespace is ignored). Decided here rather than reimplemented.
- **Live regions.** The verdict and the save message are `role="status"`; errors stay `role="alert"`.

## Incidents during Dev

- Two existing E2E specs (BUG-005, BUG-010) faked paste with a synthetic `ClipboardEvent`. Browsers ignore untrusted clipboard events on native inputs, so both failed after the rebuild; they now use Playwright's `insertText`, the faithful stand-in for paste and IME.
- The before/after screenshots showed the boxes pinned to the top of the field instead of centered (the old `div` was itself the flex container). Fixed in `1d01ab8`; measured 30 px above and below.
- The chrome-devtools `emulate` tool failed with a protocol error on this Chrome build, so touch behavior is proven by a Playwright E2E with a mobile, touch viewport instead, red against the old control.

## Changes

| File | Change |
|------|--------|
| `apps/frontend/src/palindrome-app.ts` | native input with `live()` value binding; Escape clears; grapheme boxes; `role="status"` live regions; `:focus-within` ring; layout |
| `apps/frontend/src/palindrome-app.test.ts` | helpers set the input's value and dispatch `input`; grapheme, Escape, and accessibility tests; the Backspace component test is replaced (happy-dom does not implement native editing; Backspace is proven in real Chromium by E2E) |
| `e2e/word-entry.spec.ts` | new: 8 tests including a touch phone |
| `e2e/boundary.spec.ts`, `e2e/long-words.spec.ts` | paste via `insertText` |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green: 156 backend, 86 frontend |
| E2E | `npm run test:e2e` | 27/27 |
| Browser | chrome-devtools | see QA |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-007. Fixed in `11abf12` (caret pinned to the end, invisible characters marked, live region asserted).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
