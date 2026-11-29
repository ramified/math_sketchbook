# Parked remarks implementation report

## Changes

- Migration 0008 adds a checked `parked` flag with a default of `0`. Parking preserves the existing status and thread. **Send to AI** clears the flag and reopens the remark. **Reply** appends a message and reopens the remark in the same transaction.
- The result editor, section editor, whole-section reading view, and remarks overview share a More menu that starts closed and collapses when an action is selected. Parked rows are muted, show **Parked — for later**, and offer Reply and More. Parked anchors use a grey-blue outline and keep their note tooltips. Passages with both kinds of anchor show both outline colors.
- The overview’s **Parked** filter shows parked remarks. **All statuses** includes them, and the default and individual workflow status filters exclude them. The editor API exposes `parked` as `0` or `1` and accepts boolean updates. The overview fetches the original note through a private single-remark endpoint when the editor chooses to correct it.
- The export selects only open, unparked remarks. Both outcome commands reject parked remarks in the update itself. Public pages and knowls keep remark text private. The asset version is 17.

## Files changed

- `migrations/0008_parked_remarks.sql`
- `src/types.ts`, `src/store.ts`, `src/index.ts`
- `src/views/editor.ts`, `src/views/layout.ts`
- `public/static/editor.js`, `public/static/editor.css`
- `scripts/export-remarks.mjs`, `test/remarks.test.ts`

## Local migration and verification

`npm run db:migrate:local` hit Windows `spawn EPERM`. Migration 0008 was applied to the repository’s local Miniflare D1 database in one SQLite transaction and recorded as migration 8. The existing remark and its three messages were preserved, the remark defaulted to `parked = 0`, and `PRAGMA foreign_key_check` returned zero violations.

- `npm test` hit the same process-spawn restriction. All 52 tests passed with `node --test --test-isolation=none "test/*.test.ts"`.
- `npm run typecheck`, JavaScript syntax checks, and `git diff --check` passed.
- Local HTTP and editor-script smoke checks passed for the parked overview, the editor views, the versioned assets, menu closure, highlight transitions, tooltips, and reader privacy.
- Live browser verification remains open because the browser service timed out before opening the test page.

All database operations were local. No deployment or Git commit occurred.
