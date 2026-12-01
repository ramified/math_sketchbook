# Editor dashboard: hide understanding selects by default, align them

## Goal
On the editor dashboard (`/edit`, rendered by `dashboardPage` in `src/views/editor.ts`):
1. The `select.mark-understanding` controls (per-result selects and the per-chapter / per-section "Mark all…" selects) are **hidden by default**. A single toggle button shows/hides them all.
2. When shown, they are **aligned** in a clean right-hand column instead of trailing ragged after text of varying length.

The per-chapter counts line ("understood N · partly N · not yet N") and the `.understanding-status` span stay visible always.

## Files to change
- `src/views/editor.ts` (`dashboardPage`, `markAll`)
- `public/static/style.css` (add a small "editor dashboard" block; currently there is no CSS for `.understanding-controls`, `.mark-understanding`, `.edit-toc`)
- `public/static/editor.js` (the toggle; `wireUnderstanding` near line 712, called at line ~799)
- `src/views/layout.ts`: bump `ASSET_VERSION` from "17" to "18".

## Design
- Markup: put a button directly above `<nav class="toc edit-toc">`:
  `<button type="button" class="understanding-toggle" aria-controls="edit-toc" aria-pressed="false">Change understanding</button>`
  and give the nav `id="edit-toc"`.
- JS: clicking the button toggles class `show-understanding` on the nav, flips `aria-pressed`, and changes the label to "Done" while shown, back to "Change understanding" when hidden. No persistence needed (default hidden on every load).
- CSS: `.edit-toc:not(.show-understanding) .mark-understanding { display: none; }`.
- Alignment:
  - Each result row `<li>` inside `.edit-toc .toc-results`: `display: flex; align-items: baseline; gap: 0.5rem;` with the select `margin-left: auto; flex: none;`. Wrap the existing link/code/em pieces of the row in one `<span class="result-row-main">` (flex: 1 1 auto; min-width: 0) so the select is pushed to the right edge.
  - Section line: the `<li class="toc-section">` contains nested lists, so wrap its header (number, title, edit link, read link, markAll select) in `<div class="toc-section-head">` with the same flex layout, select at the right.
  - Chapter `.understanding-controls`: flex row, counts on the left, the select pushed right, status after it.
  - Give all `.mark-understanding` selects the same width (e.g. `width: 11rem`) and a smaller font (`font-size: 0.85rem`) so they form one column. The "Mark all…" option text can be shortened to `Mark all…` (keep the aria-label wording as is).
- Keep all existing class names and data attributes (`data-result`, `data-saved`, `data-container`, `data-kind`, `.toc-chapter`, `.toc-section`, `.understanding-status`, `[data-count]`) — `wireUnderstanding` relies on `closest(".toc-section")` and `closest(".toc-chapter")`, which must still work.

## Constraints
- Reader pages (`src/views/reader.ts`) and their CSS must not change appearance; scope new CSS under `.edit-toc` / `.understanding-toggle`.
- No new dependencies. Don't touch the database or migrations. Don't deploy, don't commit.

## Acceptance
- `npm run typecheck` passes.
- `npm test` passes (52 tests currently). If any test asserts on the old dashboard markup, update it minimally.
- Report: list of changed files and a short description.
