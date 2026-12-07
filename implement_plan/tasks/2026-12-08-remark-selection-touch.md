# "Remark for AI" from a text selection on iPad / touch devices

## Problem

`wireRemarkSelection` in `public/static/editor.js` (around line 358) reads the selected preview text only in a
`mouseup` handler on the preview (and in `click` for displayed formulas). On iPad:

- a selection is made by double-tap or long-press; the browser fires one synthetic `mousedown`/`mouseup` for the
  tap, so the button appears and the quote is the single word selected at that moment;
- dragging the selection handles afterwards fires **no** mouse events, only `selectionchange` on `document`, so the
  stored `anchor.quote` stays the first word. The editor cannot quote a longer passage.

## What to do

1. In `wireRemarkSelection`, also update the offer from the current selection on `document` `selectionchange`
   (debounce with `requestAnimationFrame` or ~150 ms), when the selection is non-collapsed and its range lies inside
   `preview`. Reuse one helper with the `mouseup` handler (formula annotation logic included) so both paths give the
   same quote.
   - In the `selectionchange` path do **not** focus the textarea or call `setSelectionRange` on it (on touch devices
     that destroys the preview selection and pops up the keyboard); just compute `start/end` with
     `findRemarkQuote`. Keep the existing textarea mirroring on `mouseup` for mouse users.
   - Ignore `selectionchange` while the remark composer form is open (`form` set), and ignore selections inside the
     textarea (the textarea has its own handlers).
   - Position the button (`placeOffer`) from the range's bounding rect (bottom of `range.getBoundingClientRect()`)
     when there is no pointer event.
   - A collapsed selection inside the preview should not hide the offer immediately if the user is just tapping the
     "Remark for AI" button (the button is outside the preview, so a selection inside the preview stays; check that
     tapping the button still opens the composer with the latest quote).
2. Keep the `mousedown` reset, but make sure it does not fight with handle dragging (handle drags emit no
   mousedown; a plain tap elsewhere in the preview should still clear the offer).
3. Bump `ASSET_VERSION` in `src/views/layout.ts` (28 → 29).
4. If practical, add a unit test; otherwise describe a manual test. No test is required for DOM-only code if the
   repo has no DOM test harness.

## Constraints

- Touch only `public/static/editor.js` and `src/views/layout.ts` (and a test file if you add one).
- Never touch the remote DB, never deploy, never commit, never run wrangler.

## Acceptance

- `npm run typecheck` and `npm test` (if spawn EPERM: `node --test --test-isolation=none "test/*.test.ts"`) pass.
- `node --check public/static/editor.js` passes.
- Write a short report of the changed logic to `implement_plan/tasks/2026-12-08-remark-selection-touch.details.md`.
