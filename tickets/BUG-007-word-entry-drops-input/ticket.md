# BUG-007: The word entry control drops or corrupts characters and is unusable with IME, mobile keyboards, and screen readers

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Medium |
| Sub-tasks | [BUG-007-DEV](dev.md) · [BUG-007-QA](qa.md) |
| Related | Audit findings #8 (frontend half), #9, #10. |

## Report (Support)

**Summary:** The control is a focusable `div` that builds the word from `keydown` events. That approach drops characters, splits others in half, and excludes whole classes of users.

**Environment:** commit `bcced13`, Chrome via chrome-devtools MCP.

**Steps to reproduce and actual results:**

| Action | Actual | Expected |
|---|---|---|
| Type `a😀a` | boxes `a`, `a`: the emoji is silently dropped | three boxes |
| Paste `a😀a` | four boxes: `a`, `\ud83d`, `\ude00`, `a` (two broken glyphs) | three boxes |
| Paste `😀`, press Backspace | half a surrogate pair left, later saved as `�` | emoji removed whole |
| macOS Option+e then e (`é`), or Option+n then n (`ñ`) | dropped: handler returns on `altKey` | `é`, `ñ` |
| Windows AltGr characters (AltGr = Ctrl+Alt) | dropped | typed |
| IME input (Chinese, Japanese, Korean) | `key` is `"Process"`, dropped | composed text |
| Android virtual keyboard | `key` is `"Unidentified"`, dropped; a non-editable `div` may not raise the keyboard at all | typing works |
| Screen reader on empty input | accessibility tree: `textbox "Word or phrase" value="Start typing"` | empty value with a placeholder |
| Screen reader after typing | per-character `aria-label`s on plain `span`s are not exposed; the verdict ("Looks like a palindrome.") is not announced | value and verdict announced |

**Expected:** README: "The word entry control should display each typed character in its own box and add more boxes as the user types." A "character" is what the user perceives as one, including emoji and accented letters.

**Evidence:** [`evidence/emoji-paste-split-surrogates.png`](evidence/emoji-paste-split-surrogates.png); in-page script results:

```
typed "a😀a" → boxes ["a","a"]
pasted "a😀a" → boxes ["a","\ud83d","\ude00","a"]
```

## Acceptance criteria (Product)

- **AC1:** Every character a user can type or paste on desktop (including Option/AltGr characters and emoji) or compose through an IME appears, one box per user-perceived character (grapheme cluster).
- **AC2:** Backspace and selection-delete remove whole characters; no lone surrogate can ever be produced.
- **AC3:** The control works with a mobile virtual keyboard (a real editable element receives focus).
- **AC4:** Screen readers get a labeled text field whose value is the typed text (empty when empty), and the palindrome verdict and save results are announced through a polite live region.
- **AC5:** Visual design is unchanged: same boxes, same focus ring, same placeholder.
- **AC6:** Escape still clears; paste still appends.

**Out of scope:** cursor positioning within the boxes beyond what the native field provides.

**Decisions:**
- `[PROPOSED]` **Rebuild the control on a real `<input>`** that is visually hidden but focusable and labeled, with the boxes rendered from its value split by `Intl.Segmenter`. Keystroke handling is deleted rather than patched. *Recommendation:* yes. Patching `keydown` cannot fix IME or mobile at all, and every patch adds another special case; a native input gets all of them right by construction. It is the largest frontend change in this batch, so it is sequenced after the critical and high bugs and can be cut without blocking them. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [x] Accessibility tree checked via snapshot before and after
- [x] Screenshots before and after show identical visual design
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `apps/frontend/src/palindrome-app.ts:77` returns on `altKey`/`ctrlKey`/`metaKey`; `:93` accepts only `event.key.length === 1`; `:83` `slice(0, -1)` and `:222` `split("")` operate on UTF-16 code units; `:203-229` a `div` with `role="textbox"` and the placeholder rendered as content.

**Blast radius:** `renderCharacterInput`, `handleKeydown`, `handlePaste`, styles for focus, component tests that dispatch synthetic `keydown`s (they will dispatch `input` events instead).

**Data implications:** prevents lone surrogates reaching the API (BUG-005 rejects them server-side regardless).

**Related defects found:** none beyond those merged here.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Component | Value `a😀a` | three boxes |
| T2 | Component | Value `👍🏽` (emoji + skin tone) and `é` | one box each |
| T3 | E2E | `page.keyboard.type("a😀a")` | three boxes |
| T4 | E2E | `page.keyboard.insertText("日本")` (IME-like) | two boxes |
| T5 | E2E | Type `😀`, press Backspace | zero boxes |
| T6 | E2E | Escape clears; paste appends | as before |
| T7 | E2E | Accessibility snapshot empty / after typing | value empty / typed text; verdict in a live region |
| T8 | Agent | Screenshot comparison before/after | same design |

**Edge cases considered:** paste of multi-line text (newlines are not boxes; README: whitespace ignored for the check, but the display shows what was typed: decide in Dev with Product hat and record); very long paste (wraps as today).

**Existing tests that mislead or hide this bug:** component tests type only ASCII through synthetic `keydown`s, the one path that works.

## Log

- 2026-12-11 — Drafted from intake; blind audit added IME, Option/AltGr, and screen-reader cases.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `11abf12` (caret pinned to the end, invisible characters marked, live region asserted); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
