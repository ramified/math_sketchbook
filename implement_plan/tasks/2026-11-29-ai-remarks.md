# Task: AI remarks (editor-only annotations for the AI to fix)

Date: 2026-11-29. Implementer: codex-writer. Reviewer: Claude.

## Goal
The editor can mark a piece of TeX (a formula line, a paragraph, a short phrase) on the edit pages and attach a
remark saying what is wrong. Remarks are for the AI only; they are NEVER shown on public pages. The AI later
reads open remarks, fixes the text, and marks each remark `done` with a short reply. Only the editor closes a
remark (`done` -> closed by the editor, or reopened).

## Decisions already made by the user
- The old per-proof "Review notes" field is merged into this system: migrate existing non-empty
  `proofs.review_notes` into `ai_remarks` (as whole-proof remarks, no quote), and remove the Review notes textarea
  from the editor UI. Keep the DB column (do not drop it); saves must no longer overwrite it.
- The AI only sets status `done` (+ `ai_reply`). It never sets `closed`. Only the editor closes or reopens.

## 1. Schema — `migrations/0006_ai_remarks.sql`
```
CREATE TABLE ai_remarks (
  id          INTEGER PRIMARY KEY,
  target_tag  TEXT NOT NULL,                -- result or section tag
  field       TEXT NOT NULL CHECK (field IN ('statement','proof','intro','general')),
  proof_id    INTEGER REFERENCES proofs (id), -- set when field = 'proof'
  quote       TEXT NOT NULL DEFAULT '',     -- exact selected TeX source; '' = whole-object remark
  start_off   INTEGER,                      -- offsets into the source at creation time (hint only)
  end_off     INTEGER,
  note        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','done','wontfix','closed')),
  ai_reply    TEXT,
  created_at, updated_at, created_by, updated_by
);
```
Plus index on (target_tag, status). Then `INSERT INTO ai_remarks ... SELECT` from proofs with non-empty
review_notes (target_tag = owning result's tag, field='proof', proof_id, quote='', note=review_notes).

Status meaning: open = to do; done = AI says fixed, awaiting editor; wontfix = AI or editor says no change
(with reason in ai_reply); closed = editor accepted. Editor can move any status back to open.

## 2. Server (`src/store.ts`, `src/index.ts`, `src/types.ts`)
All routes behind the existing editor auth (same as other /api/edit routes).
- `GET  /api/edit/remarks?status=open&tag=XXXX` -> JSON list. Each item also includes the current source of
  its field and `anchor_ok` (true if `quote` is '' or still found in the current source).
- `POST /api/edit/remarks` create; `POST /api/edit/remarks/:id` update (note, status, ai_reply, quote/offsets);
  `POST /api/edit/remarks/:id/delete` delete. Validate lengths like other fields.
- Public routes (`/`, `/tag/...`, `/api/knowl/...`, reader.ts) must not read this table.
- Remove review_notes from the proof save path (keep the column untouched).

## 3. Editor UI (`src/views/editor.ts`, `public/static/editor.js`, `public/static/editor.css`)
- Panel at the bottom of each result/section edit page: "给 AI 的意见（不公开）/ Remarks for AI (private)".
  Lists this page's remarks (quote shown in monospace, note, status badge, ai_reply), with edit / delete /
  status buttons (Close, Reopen). A textbox to add a general remark (field='general', no quote).
  Remarks with `anchor_ok = false` show "位置已失效 / anchor lost" but stay.
- Selecting in a TeX textarea: when the selection is non-empty, show a small floating button "＋AI 批注" near the
  textarea. Clicking it opens an inline form (note textarea + Save). Saves quote = selected text, offsets,
  field/proof_id from which textarea it is.
- Selecting in the preview: on mouseup with a non-empty selection inside `.preview`, or on click of a KaTeX
  display formula, compute a source quote: for KaTeX use the `annotation[encoding="application/x-tex"]` text and
  find it in the textarea; for plain text search the selected text in the textarea source. If found, select that
  range in the textarea and show the same "＋AI 批注" button; if not found, offer a remark with that text as quote
  anyway (anchor will show as lost) or a general remark.
- Highlighting: paragraphs/formulas whose source contains an open/done remark's quote get a pale-yellow outline in
  the preview (best effort: match by text/annotation); hovering shows the note via `title`. Do not modify the
  textarea's content.
- Remove the Review notes textarea from the proof fieldset.

## 4. Overview page `/edit/remarks`
List all remarks, default filter open+done, filters by status and chapter. Each row links to its edit page.
Add a link to it in the editor nav.

## 5. Export script `scripts/export-remarks.mjs`
Reads open remarks via `wrangler d1 execute grh-notes --local|--remote --json --command ...` (flag `--remote`,
default local) and writes `implement_plan/tasks/<YYYY-MM-DD>-remarks.md`: one section per remark with id, tag,
field, the quote, the note, and instructions that the AI must, after fixing, run
`node scripts/export-remarks.mjs --mark-done <id> --reply "<text>"` (also implement this flag: sets status='done'
and ai_reply; it must refuse to set 'closed').

## 6. Tests and checks
- Add `test/remarks.test.ts` for store functions/validation, migration of review_notes, and that the reader view
  output does not contain remark text.
- `npm run typecheck` and `npm test` must pass.
- Do not commit. Do not touch the remote database.
