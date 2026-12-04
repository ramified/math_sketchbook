Implemented `\ref` and `\hyperref` in inline and display math text groups. Links use current numbering, MathML shows the tags, and the annotation preserves the original TeX.

**Files changed** — `src/latex.ts`, `src/book.ts`, `test/latex.test.ts`, `docs/GUIDE.md`, and the [implementation report](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-12-04-ref-inside-math-text.details.md).

**Tests** — `npm test` passed all 81 tests. `npm run typecheck` passed.

**Open issue** — Previously stored math citations enter the reference graph on resave or through the existing graph rebuild.

A read-only `git status` ran in the initial batch before I read the spec’s no-git constraint.