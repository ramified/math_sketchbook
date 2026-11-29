# Spec: "Parked" remarks (notes for the editor's own later reading) (29 Nov 2026)

Implementer: codex-writer. Reviewer: Claude. The editor wants to mark hard passages for his own later reading
without the AI spending any tokens on them. All UI text English.

## Data — `migrations/0008_parked_remarks.sql`
Add a flag column instead of a new status (avoids rebuilding `ai_remarks`, which has triggers and a CHECK):
`ALTER TABLE ai_remarks ADD COLUMN parked INTEGER NOT NULL DEFAULT 0 CHECK (parked IN (0, 1));`
Do not edit earlier migrations.

## Behaviour
- **Park for later** (in the row's "More ▾" menu, next to "Correct original note" and "Delete"): sets `parked = 1`.
  Status is left as it is. Shown when the remark is not parked.
- **Send to AI** (in "More ▾" when parked): sets `parked = 0` and `status = 'open'`.
- **Reply** on a parked remark appends the message as today and also unparks it (`parked = 0`, status `open`): replying
  means "AI, please look at this".
- A parked remark shows a badge **"Parked — for later"** instead of the status badge, a muted (grey) row style,
  and only the actions Reply and More (Send to AI / Correct original note / Delete). No "Satisfied, close" button.
  Editor can still Close a parked remark via More? No — keep it simple: Delete or Send to AI.
- Highlights: parked remarks are highlighted in the preview/reading view with a light grey-blue outline (distinct
  from the yellow of active remarks), title tooltip as today.
- `/edit/remarks` overview: default filter excludes parked; add a status filter option "Parked" that lists only
  parked remarks (and "All" includes them).
- **"More ▾" must be a real collapsible menu**: currently its buttons are always visible (see the editor's
  screenshot). Use `<details class="remark-more"><summary>More</summary>…</details>` or equivalent; closed by
  default, closes after an action. Same on remark rows in edit pages, the whole-section page and `/edit/remarks`.
- API: `POST /api/edit/remarks/:id` accepts `parked: true|false` (editor only). Parking/unparking must not create
  a thread message. GET includes `parked`.

## Export script `scripts/export-remarks.mjs`
- Never export parked remarks (`WHERE status = 'open' AND parked = 0`).
- `--mark-done` / `--mark-wontfix` refuse a parked remark.

## Tests
Extend `test/remarks.test.ts`: park/unpark, reply unparks and reopens, export query excludes parked, mark-done
refuses parked, reader output never contains remark text. `npm run typecheck`; tests (use
`node --test --test-isolation=none "test/*.test.ts"` if spawn is blocked). Bump `ASSET_VERSION`.

Apply 0008 locally only (`npm run db:migrate:local`, or as before if spawn is blocked). Never touch the remote
database, never deploy, never commit. Report: `implement_plan/tasks/2026-11-29-parked-remarks.md.report.md`.
