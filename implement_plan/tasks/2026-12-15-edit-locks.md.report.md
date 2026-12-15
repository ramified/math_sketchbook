Implemented edit locks across the full editor, settings, and inline reading view. Proofs share their result’s lock. If a form becomes stale, it keeps unsaved text available to copy before reloading.

**Files changed**

- Server and backup — `migrations/0010_edit_locks.sql`, `src/index.ts`, `src/store.ts`, `scripts/backup-d1.mjs`
- Editor — `src/views/editor.ts`, `public/static/editor.js`, `public/static/editor.css`
- Tests — `test/edit-locks.test.ts`, `test/remarks.test.ts`, `test/fixtures/sqlite-d1.ts`

**Tests**

- `npm run typecheck` passed.
- `npm test` passed all 106 tests.
- Local D1 migration and lock acquisition, conflict, and save checks passed.

**Open issue**

`npx wrangler deploy --dry-run --env steinberg` was blocked by Windows sandbox permissions. The approval service rejected the retry before execution.