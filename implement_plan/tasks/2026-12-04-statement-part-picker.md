# Statement part picker: show long itemized statements as headings first

## Goal

Long statements with parts `\item[(i)] … \item[(vi)]` are hard to read. Proofs already have a part picker
(`public/static/proofparts.js`: "All · (i) · (ii) …", and clicking a statement label `(ii)` shows proof part (ii)).
Give statements the same treatment: by default show each part only as its label plus a short bold heading, and let the
reader open one part or all of them. Keep the statement and proof pickers in step.

The writing convention that feeds this (added to `docs/CONVENTIONS.md` on 2026-12-04) is:

```
\item[(i)] \textbf{Self-intersections and the special fibre.} The self-intersections are …
```

`\textbf` renders as `<strong>`; a labeled item renders as
`<li class="labeled"><span class="item-label">(i)</span> …content…</li>` (`src/latex.ts`, `list()`).

## Which statements qualify (opt-in, nothing else changes)

A statement qualifies when its `.statement` element contains a top-level list (a `ul`/`ol` not nested inside another
`li`) in which:
- there are at least 2 `li.labeled` items with distinct labels, and
- **every** `li.labeled` item's first non-whitespace node after the `.item-label` span is a `<strong>` element (the
  heading).

Statements that do not qualify (no headings, a single item, unlabeled lists, nested lists only) render exactly as
today. Only the first qualifying top-level list of a statement is enhanced. Do not change `src/latex.ts` rendering or
`RENDER_VERSION`; this is client-side only.

## Behaviour

- **Structure.** For each item of a qualifying list, wrap every node after the heading `<strong>` in an element
  `.item-body`. When expanded, the item must look exactly as it does today (text continues on the same line after the
  heading; displays stay block-level). When collapsed, `.item-body` has the `hidden` attribute and a muted
  `<span class="item-more" aria-hidden="true">…</span>` follows the heading.
- **Picker.** Insert a `.part-picker` (same look as the proof one; reuse its CSS) directly before the list, with
  buttons `Overview · All · (i) · (ii) · …`, `aria-pressed` on the active one, `role="group"`,
  `aria-label="Show part of the statement"`.
  - Overview: every item collapsed (label + heading + "…").
  - All: every item expanded.
  - `(x)`: item (x) expanded, every other item collapsed (still showing its label and heading).
- **Default state.** Overview, except inside the editor's whole-section reading page (`.whole-section`, route
  `/edit/section/:tag/read`), where the default is All because the editor edits statements there. Knowls, result
  pages, and reader section pages default to Overview.
- **Clicking a heading** (`<strong>` of a qualifying item; give it `role="button"`, `tabindex="0"`,
  `aria-expanded`, and Enter/Space support) selects that part; clicking the heading of the part that is already the
  single selected part goes back to Overview. Do not scroll.
- **Clicking an item label** keeps today's behaviour (open the proof `details` if folded, show that proof part,
  scroll the proof into view) and additionally selects that part in the statement. Labels of a qualifying statement
  whose proof has no matching part still select the statement part (and stay clickable even if there is no proof).
- **Sync with the proof picker** of the same result (the `.proof-body` elements of the same `article.result` /
  `.draft-result`, as `proofparts.js` already finds them):
  - statement `(x)` → proof shows part `(x)` if it has one, else unchanged;
  - statement All → proof All; statement Overview → proof unchanged;
  - proof `(x)` → statement `(x)` if it has that part; proof All → statement All.
  - No event loops; one helper sets both sides.
- **Works in knowls and after DOM changes**: reuse the existing `MutationObserver` scan; mark enhanced statements
  with a data attribute so they are enhanced once. Statement and proof may be enhanced in either order.
- **Print**: `@media print` shows every `.item-body`, hides `.item-more` and the statement picker.
- **No JavaScript**: the statement renders in full (all hiding is done by the script).
- **Pinboard** (`public/static/pinboard.js`) must still copy the full statement: it already removes `hidden` on its
  clone; add the statement picker and `.item-more` to whatever it skips (`SKIP`) so they are not copied.

## Files

- `public/static/proofparts.js` — the feature (keep it one IIFE; update the header comment).
- `public/static/style.css` — `.item-body`, `.item-more`, heading hover/focus cursor, print rules. Scope new rules so
  nothing changes for statements that do not qualify.
- `public/static/pinboard.js` — `SKIP` list only, if needed.
- `src/views/layout.ts` — bump `ASSET_VERSION`.
- `docs/GUIDE.md` — one short bullet near the proof-parts / lists documentation describing the bold-heading
  convention and the statement picker.

## Constraints

- Follow `docs/CONVENTIONS.md` for any wording in docs.
- Do not touch the remote databases, do not deploy, do not run git commands that change state (no commit, no
  stash, no checkout). Do not edit anything under `private/`.
- No new dependencies.
- Keep existing proof-picker behaviour for statements that do not qualify identical to today.

## Acceptance

- `npm test` and `npm run typecheck` pass.
- `node --check public/static/proofparts.js` and `node --check public/static/pinboard.js` pass.
- The main session checks the behaviour in the local preview (`npm run dev`) on a result with headings, a result
  without headings, a knowl, and the editor's whole-section page.

## Report

Write implementation details to `implement_plan/tasks/2026-12-04-statement-part-picker.details.md` (the wrapper
overwrites `….md.report.md`).

## 返工 (rework, 2026-12-04)

The direct-`<strong>` rule misses the normal case. Real statements with a display render each item as
`SPAN.item-label | " " | P > STRONG … | "\n" | DIV.math-display` (checked on local `/tag/8JS6`, whose items are
`\item[(i)] \textbf{The prime sums.} \begin{align*}…`). Almost every long statement looks like this, so it must
qualify.

- Extend the heading rule: after the `.item-label` span, the first non-whitespace node is either a `<strong>` (current
  case) **or** a `<p>` whose first non-whitespace child is a `<strong>`. That `<strong>` is the heading.
- In the `<p>` case the body is: the nodes after the `<strong>` inside that `<p>`, plus every following sibling of the
  `<p>` inside the `li`. Wrap the in-paragraph part in an inline wrapper and the following siblings in a block
  wrapper (or any equivalent) and hide/show them together. Put `.item-more` inside the `<p>`, right after the
  heading.
- Expanded must look exactly as today (heading and its sentence on one line, displays block-level, no extra
  vertical space). Collapsed must show one line per item: label, heading, "…" (no empty paragraph margins or blank
  display space left behind).
- Keep every other part of the spec. Test with a fixture shaped like the 8JS6 HTML above, and with a mix of
  `<p>`-wrapped and direct headings in one list. Update the details file.
