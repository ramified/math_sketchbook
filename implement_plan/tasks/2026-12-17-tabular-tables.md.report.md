Completed `table` and `tabular` support with aligned cells, booktabs rules, numbered captions, and horizontal scrolling. The `p{}` columns wrap with CSS. Equations inside tables are excluded from equation numbering.

I built on the existing table changes in `src/latex.ts`, `public/static/style.css`, `public/static/knowl.js`, `test/latex.test.ts`, and `test/knowl.test.ts`. This turn I updated `src/latex.ts` and `test/latex.test.ts` to make `\leavevmode` and `\qedhere` silent in text and strip `\qedhere` before display math reaches KaTeX. I added the [implementation details](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-12-17-tabular-tables.details.md).

`npm run typecheck` passed. `npm test` passed all 117 tests. No open issues.