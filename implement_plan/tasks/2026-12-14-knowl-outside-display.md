# Open references outside displayed formulas

Public code fix (the repository is public: no book content in code, tests or this file).

## Problem

`public/static/knowl.js` inserts the opened reference (`.knowl-box`) after the nearest block-like ancestor of the
clicked link. When the link sits inside a formula (`\text{by \ref{TAG}}` in the right column of an `alignat*`, or in a
`tikzcd` label), that ancestor is an inner KaTeX box, so the statement opens inside the formula and breaks its layout.

## Goal

A reference opened from inside a formula appears directly below the whole formula, outside it, at normal text width.

- Displayed formula (`.math-display` / `.katex-display` / the tikzcd wrapper; check the real markup produced by
  `src/latex.ts` and `public/static/tikzcd.js`): the box goes directly after the outermost display element.
- Inline formula (`.katex` in a paragraph, list item or table cell): start the existing search from the outermost
  formula element, so the box lands below the paragraph (or at the end of the list item), as for a link in plain text.
- Links outside formulas behave exactly as before. Nested boxes, the cycle check, Escape, ×, second click and
  refocusing keep working. Two different references opened from one display both appear below it.
- A display inside a `li` must work: below the display, not at the end of the item.

## Files

`public/static/knowl.js` (smallest change that does it, probably in `blockOf`), `test/` (one test if the placement
logic can be tested without a browser dependency; add no dependency).
If asset versions are manual, bump what makes browsers reload the script (see `ASSET_VERSION` in `src/`).

## Constraints

No wrangler remote command, no deploy, no git. Do not touch `private/` or the database.

## Acceptance

`npm run typecheck`, `node --test --test-isolation=none "test/*.test.ts"`, `node --check public/static/knowl.js`.
The main session checks it in the browser.
