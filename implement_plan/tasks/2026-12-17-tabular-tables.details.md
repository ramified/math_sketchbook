# Tabular tables implementation

- `src/latex.ts` renders `table` and `tabular` with aligned cells, booktabs rules, headers, and captions in source order. Captions use field-local numbering and accept `\tablenumber` overrides. Equation labels inside tables are excluded from numbering and extraction.
- `public/static/style.css` styles compact, horizontally scrollable tables. The `p{}` columns wrap using CSS and ignore the TeX width. `public/static/knowl.js` keeps expanded references inside header cells.
- `\leavevmode` and `\qedhere` are silent in text. The renderer removes `\qedhere` from display math before passing it to KaTeX.

`npm run typecheck` passed. `npm test` passed all 117 tests, including the table, equation-label, and command regressions in `test/latex.test.ts` and header-cell coverage in `test/knowl.test.ts`.

No open issues.
