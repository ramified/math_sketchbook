The statement picker now handles paragraph-wrapped headings, including lists that mix them with direct headings. Collapsed items fit on one line, and expanded items preserve the original layout.

- **Files changed** — `proofparts.js`, `style.css`, `layout.ts`, and the [implementation details](/C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-12-04-statement-part-picker.details.md).
- **Tests** — All 81 tests passed. Typecheck, both syntax checks, and `git diff --check` passed. Chrome verified both heading fixtures, the local result and section pages, a knowl, and the whole-section editor. Wrangler required a temporary drive mapping.
- **Open issues** — None found.