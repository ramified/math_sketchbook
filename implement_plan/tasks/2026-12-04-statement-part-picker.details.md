# Statement part picker implementation

- `public/static/proofparts.js` enhances the first qualifying list in each statement. It accepts both direct bold headings and bold headings that start a paragraph, including when both forms appear in the same list. For a paragraph heading, the rest of the paragraph and the following blocks open or collapse together. The picker supports keyboard operation and synchronizes with the proof. The existing observer handles knowls and replacement of rendered text in the whole-section editor, where statements default to All.
- `public/static/style.css` preserves the inline continuation, block displays, and paragraph spacing when parts expand. A collapsed heading paragraph sits inline with its label. Print uses the expanded layout and hides the statement picker and ellipses.
- `public/static/pinboard.js` skips the overview ellipses and uses its existing picker filter and hidden-attribute cleanup to copy the full statement.
- `src/views/layout.ts` bumps the asset version to 27. `docs/GUIDE.md` describes the bold-heading convention.

## Verification

- `npm test` passed all 81 tests.
- `npm run typecheck` passed.
- `node --check public/static/proofparts.js` and `node --check public/static/pinboard.js` passed.
- `git diff --check` passed.
- `npm run dev` served the updated assets and local database through a temporary drive mapping after the original path hit Windows filesystem permissions.
- Headless Chrome passed on the local `/tag/8JS6` and `/tag/8JS3` result pages, the reader section `/tag/7HM3`, a knowl opened there, and `/edit/section/7HM3/read` before and after rendered-content replacement.
- Chrome also passed on TeX-rendered fixtures with the `8JS6` paragraph-and-display structure and with mixed direct and paragraph headings. The expanded item geometry matched the original rendering, and each collapsed item took one line. The checks covered keyboard activation, proof jumps and synchronization, full pinboard copies, print, and rendering with JavaScript disabled.
