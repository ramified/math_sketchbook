# AI remarks implementation report

| Spec section | Files changed | Implementation |
| --- | --- | --- |
| 1. Schema | `migrations/0006_ai_remarks.sql` | Added `ai_remarks` and its target/status index. Migrated non-empty `proofs.review_notes` verbatim into open, whole-proof remarks. |
| 2. Server | `src/store.ts`, `src/index.ts`, `src/types.ts` | Added authenticated CRUD, validation, current-source and anchor checks, and private cache headers. Proof saves leave the legacy column intact. Public handlers never query remarks. |
| 3. Editor | `src/views/editor.ts`, `public/static/editor.js`, `public/static/editor.css` | Added the private panel, general remarks, TeX and preview selection, KaTeX matching, lost-anchor labels, preview outlines, and remark editing, deletion, and status controls. Removed the Review notes textarea. |
| 4. Overview | `src/index.ts`, `src/views/editor.ts`, `src/views/layout.ts` | Added the editor nav link and overview with chapter and status filters, defaulting to open and done. Each row links to its remark on the edit page. |
| 5. Export | `scripts/export-remarks.mjs` | Added dated Markdown export, local by default, with instructions to mark each item done or wontfix with a reply. The AI commands preserve editor-closed remarks. |
| 6. Tests | `test/remarks.test.ts` | Added SQLite-backed coverage for migration, validation, lifecycle, authentication, filters, and reader privacy. |

This report is an additional file. Existing migrations remain intact. The work is uncommitted, and remote D1 was untouched.

## Decisions and limits

- Deleting a proof detaches its remarks and preserves any quotes for review. Remark IDs are never reused, so a stale export cannot update a newer remark with the same ID.
- An anchored remark on a new proof requires a saved proof ID. The editor prompts the user to save the proof first. The AI workflow supports `done` and `wontfix`. Close and reopen are editor actions.

## Verification summary

- `npm run typecheck` passed. `npm test` passed all 40 tests with `NODE_OPTIONS=--test-isolation=none` because the sandbox blocks child processes with `spawn EPERM`.
- JavaScript syntax checks, `git diff --check`, and the local HTTP and SQLite-backed CLI smoke checks passed.
- `npm run db:migrate:local` was blocked by `spawn EPERM`. The migration passed in-memory SQLite tests. Browser gesture testing was blocked by unavailable browser access.
