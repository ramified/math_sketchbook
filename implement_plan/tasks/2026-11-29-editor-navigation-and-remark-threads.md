# Spec: editor prev/next, whole-section editing page, remark threads (29 Nov 2026)

Implementer: codex-writer. Reviewer: Claude. The user approved this plan (Chinese version in the conversation).
Read `src/views/editor.ts`, `src/views/reader.ts`, `src/store.ts`, `src/index.ts`, `public/static/editor.js`,
`migrations/0006_ai_remarks.sql`, `scripts/export-remarks.mjs`, `test/remarks.test.ts` first and follow their
conventions.

**Constraints:** never run anything against the remote database (no `--remote`, no remote npm scripts, no
`wrangler deploy`). Local only. Do not commit. Do not edit existing migrations. `npm run typecheck` and
`npm test` must pass (if Windows blocks test workers, use `node --test --test-isolation=none "test/*.test.ts"`
and say so). Bump `ASSET_VERSION` in `src/views/layout.ts`. All new UI is editor-only (behind `requireEditor`);
public pages must not read remark tables.

Do the three parts in this order.

## Part 3 (do first): remarks become threads

### Schema — `migrations/0007_remark_threads.sql`
```
CREATE TABLE ai_remark_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  remark_id  INTEGER NOT NULL REFERENCES ai_remarks (id) ON DELETE CASCADE,
  author     TEXT NOT NULL CHECK (author IN ('editor', 'ai')),
  body       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_by TEXT
);
CREATE INDEX ai_remark_messages_remark ON ai_remark_messages (remark_id, id);
```
Backfill: for every remark, one `editor` message with `body = note` (created_at = remark created_at), and if
`ai_reply` is non-empty one `ai` message with `body = ai_reply` (created_at = remark updated_at). Keep the
`note`/`ai_reply` columns (no drop); from now on `note` = the first message (kept in sync if the editor corrects
it), `ai_reply` = latest AI message (kept in sync for compatibility). Deleting a remark deletes its messages
(make sure deletes work even if D1 foreign keys are off: delete messages explicitly).

### Behaviour
- Statuses unchanged in the DB (`open`, `done`, `wontfix`, `closed`). Display labels in the UI:
  open → `待 AI 处理`, done → `AI 已改，待你确认`, wontfix → `AI 认为不必改`, closed → `已关闭`.
- API: `POST /api/edit/remarks/:id/messages` `{body}` appends an `editor` message **and sets status to `open`**
  (from any status, including closed). Return the updated remark with its messages.
- `GET /api/edit/remarks` items include `messages: [{id, author, body, created_at}]` in order.
- Each remark row in the panel shows the quote, then the whole thread as a conversation (editor messages and AI
  messages visually distinct, with times), then actions:
  - status `done` or `wontfix`: primary buttons **"满意，关闭"** (→ closed) and **"继续说明"** (opens a textarea;
    saving appends a message and reopens).
  - status `open`: "继续说明" (append without status change other than staying open), "关闭".
  - status `closed`: "继续说明" (reopens).
  - A small "更多 ▾" menu holds "更正第一条" (edit the original note, i.e. message 1 + `note`) and "删除"
    (with `confirm()`), for mistakes only.
- `/edit/remarks` overview: default ordering puts `done`/`wontfix` (待你确认) first, then `open`; show the last
  message of each thread; same "满意，关闭" / "继续说明" actions inline.

### Export script `scripts/export-remarks.mjs`
- Export includes the full thread for each open remark (each message labelled 编辑 / AI with time), so the AI
  sees the follow-ups. Add a line telling the AI to address the **latest** editor message in context of the thread.
- `--mark-done <id> --reply "<text>"` / `--mark-wontfix`: insert an `ai` message with the reply, update
  `ai_reply`, set status. Still refuses to close. Still only from `open` (or same status).

### Tests
Extend `test/remarks.test.ts`: backfill, append-message reopens a done/closed remark, delete removes messages,
reader output never contains message text.

## Part 1: prev/next on edit pages
- Result edit page: nav at top and bottom: `← 上一条：<Type number title>` / `下一条：<…> →`, following book order
  (same order as the reader, including unlisted results; crossing into the next/previous section's first/last
  result). Use the existing computed book structure in `src/book.ts` / `ctx.book` — do not store numbers.
- Section edit page: `← 上一节` / `下一节 →` like `reader.ts` prevnext.
- Keyboard: `Alt+ArrowLeft` / `Alt+ArrowRight` navigate (ignore when focus is in a textarea/input so normal
  editing keys still work? No: Alt+arrows are not used for text editing, so allow everywhere, but go through the
  existing unsaved-changes check — the existing `beforeunload` / `dirty` logic must prompt before leaving).

## Part 2: whole-section read-and-edit page `/edit/section/:tag/read`
- Linked from: the editor dashboard (each section row), each section edit page, each result edit page
  ("整节阅读 / Read whole section").
- Renders the section like the public reader page (reuse reader rendering: intro, every result with number,
  title, statement, proofs), but with drafts/folded content always expanded, and with the section's own
  prev/next (pointing to the other sections' `/read` pages) and a small table of contents at the top.
- Each block (section intro; each result statement; each proof) has an "编辑" button. Clicking it replaces the
  block in place with the same TeX textarea + live preview (`texPair`) and Save / Cancel buttons. Save uses the
  existing save APIs with their optimistic-revision check (send the revision the page was loaded with; on
  conflict show the error and keep the text). After saving, re-render that block from the server and update the
  stored revision. Only fields of that block are changed (for a result: statement only; for a proof: body only —
  do not wipe title/type/aliases/other proofs; if the existing save API requires the whole result, load the full
  current result JSON and send it back with only the edited field changed, or add a narrow endpoint).
- Remarks on this page: selecting text or clicking a display formula inside any block offers "＋AI 批注" for that
  block (field statement/proof/intro, right target tag and proof_id), reusing the composer from editor.js (refactor
  it so it is not tied to one textarea: match the selection against that block's TeX source, which the page embeds
  as JSON). Existing open/done remarks are highlighted in the rendered blocks as on edit pages. A compact list of
  this section's remarks (threads, same actions) at the bottom, or per block — your choice, keep it simple.
- Page must work with JavaScript-rendered KaTeX the same way the reader does (reuse whatever reader includes).

## Report
`implement_plan/tasks/2026-11-29-editor-navigation-and-remark-threads.md.report.md`: files changed, per part
what you did, deviations, test output. Also apply migration 0007 locally (`npm run db:migrate:local`) and state
whether it succeeded.
