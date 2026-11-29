# Spec: editor page margins (29 Nov 2026)

Implementer: codex-writer. The editor complains the edit pages have no side margins. Currently editor pages use
a wide/full-width `main` (see `public/static/style.css` `main`, `main.wide`, `public/static/editor.css`,
`src/views/editor.ts`, `src/views/layout.ts`).

Wanted:
- The two-column TeX source + preview areas (`.tex-pair`) may stay wide (they need the room).
- Everything else on editor pages (breadcrumbs, headings, prev/next nav, metadata form fields, proof fieldset
  headers, remarks panel and remark threads, dashboard, settings, history, `/edit/remarks`, and the whole-section
  page `/edit/section/:tag/read`) gets comfortable margins: centered with a max width similar to the public
  reader (`main { max-width: 46rem }`, maybe a bit wider for forms, e.g. 52rem), with side padding on small
  screens.
- The whole-section read page should look like the public reader page (same reading width); when a block is
  switched into edit mode, that block's `.tex-pair` may expand to the wide width (break out of the column,
  centered), then return to reading width after Save/Cancel.
- Implement with CSS (e.g. narrow column by default and a `.wide-row`/breakout style for `.tex-pair`), minimal
  markup changes. Check it at 1440px, 1024px and 375px widths mentally and with any tool you have.
- Bump `ASSET_VERSION`. `npm run typecheck` and tests must pass. UI text English. No commit, no deploy, no remote
  DB. Do not touch the remark-fix SQL scripts other runs are writing.

Report: `implement_plan/tasks/2026-11-29-editor-margins.md.report.md`.
