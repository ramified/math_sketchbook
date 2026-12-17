# Tables in the TeX renderer (17 Dec 2026)

Goal: `src/latex.ts` renders LaTeX `table` and `tabular` environments, so that a manuscript imported faithfully
can keep its tables. Today `tabular` is an unknown environment.

## What to support

- `\begin{tabular}{<colspec>} ... \end{tabular}` → an HTML `<table class="tex-table">`. Rows are separated by `\\`
  (an optional spacing argument such as `\\[2pt]` is accepted and ignored), cells by `&`. Every cell is rendered as
  ordinary TeX text (inline math, `\ref`, `\cite`, `\emph`, `\sm`-style user macros all work as elsewhere).
- Column specification: `l`, `c`, `r` (text alignment), `p{<width>}` (left aligned, wrapping; the width is ignored
  or turned into a relative CSS width), `@{}` (ignored), `>{...}` and `<{...}` prefixes (ignored, including
  `\raggedright\arraybackslash`), `|` (ignored). Unknown letters fall back to `l` without breaking the render.
- booktabs rules `\toprule`, `\midrule`, `\bottomrule` and `\hline`: a horizontal rule above/below the row (CSS
  classes; the header row is the rows before the first `\midrule`, rendered with `<th>`).
- `\begin{table}[placement] ... \end{table}`: a block `<figure class="tex-table-float">` containing the tabular and
  the caption. `\caption{...}` renders as `<figcaption>Table N. <caption text></figcaption>`, placed where it stands
  (above or below the tabular). `N` counts the `table` environments in the same TeX field, unless an optional macro
  `\tablenumber{N}` inside the table environment sets the printed number (the importer uses it to keep the manuscript's numbers). Ignore
  `\centering`, `\renewcommand{\arraystretch}{...}` and placement options inside `table`. A `\label{...}` inside a
  table is ignored by the renderer (references to tables are resolved by importers).
- Inside math, `tabular` is not involved (`array` stays KaTeX's).
- CSS in the site stylesheet (find where `.center` or other TeX classes are styled): compact cells, rules as thin
  borders, horizontal scroll on narrow screens (`overflow-x:auto` wrapper), caption in small text.

## Constraints

- No change to the rendering of any existing TeX: run the existing tests; add tests in `test/` for a booktabs table
  with a `p{}` column, a `\ref` and math in cells, `\\[2pt]`, a caption above and one below, `\tablenumber`.
- `renderTex` must report no warnings for these inputs, and the unknown-environment warning must still fire for
  other unknown environments.
- Equation labels and numbering (`LABELLED_ENV`, equation_labels extraction) must not count anything inside a table.

## Acceptance

`npm run typecheck` and `npm test` (if `npm test` fails with spawn EPERM, use
`node --test --test-isolation=none "test/*.test.ts"`). Never deploy, never commit, never touch a remote database.
