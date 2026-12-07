# Remark selection on touch devices

- The editor coalesces document `selectionchange` events once per animation frame and refreshes the quote when the range is wholly inside a preview. Both selection paths use the same KaTeX annotation and source offset lookup.
- Touch selections leave the source textarea alone. Mouse selections still mirror into the source. Reading blocks position the offer at the range’s bottom edge when there is no pointer coordinate.
- A collapsed selection leaves the offer available for a tap. Tapping the offer captures a pending handle change before the selection can collapse. Pressing elsewhere in the preview clears the offer, and an open composer keeps its original quote.
- Bumped `ASSET_VERSION` to 29.

## Verification

- `npm run typecheck` passed.
- `npm test` passed all 81 tests.
- `node --check public/static/editor.js` passed.
- A Node smoke check with simulated selection events covered frame coalescing, range-based placement, tapping with an update pending, formula quotes, mouse mirroring, textarea selection, and the composer guard.

## Manual iPad check

On iPad Safari, open an editor reading block and long-press a word. Drag a selection handle to cover a longer phrase, then tap **+ Remark for AI**. The composer should show the full phrase. Cancel, repeat in a live preview, and check that the source textarea stays unfocused until the composer opens. Start another selection and tap elsewhere in the preview to verify that the offer clears. The iPad check is pending.
