Implemented all four editor UI fixes: auto-resizing source boxes, full-width proof frames, linked remarks with KaTeX, and shared pins on the three content editor views.

**Files changed**

- `public/static/`: `editor.css`, `editor.js`, `pinboard.js`, `style.css`
- `src/`: `views/editor.ts`, `views/layout.ts`, `index.ts`, `types.ts`
- `test/remarks.test.ts` and the [implementation report](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-12-03-editor-ui-fixes.details.md)

**Tests:** `npm test` passed all 77 tests. `npm run typecheck` and JavaScript syntax checks passed.

**Open issues:** Browser verification remains with the main session, including the five viewport widths. The breadcrumb pin requires the saved reader page, so it shows an error for unpublished results.

I ran a read-only `git status --short` before reading the spec’s Git restriction.