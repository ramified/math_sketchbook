# "Another user is editing this" notice

Builds on `2026-12-15-steinberg-book.md` (editor nicknames), which must be finished first.

## Goal

When one editor has an item open for editing, another editor who opens the same item sees who is editing it and cannot
save until it is free. The existing optimistic check on `revision` stays as the last line of defence.

## Limits

As in `2026-12-15-steinberg-book.md`: no deploy, no `--remote`, no commit, no real names, no new dependencies, do not
touch `private/`, `AGENTS.md` or existing scripts. Keep the uncommitted changes that are already in the tree.

## Server

- Migration `0010_edit_locks.sql`: table `edit_locks` with `target` (primary key: `result:<id>`, `section:<id>`,
  `part:<id>` or `setting:<key>`), `owner` (author name), `token` (random, one per open editor), `expires_at` (integer,
  ms). A proof belongs to the lock of its result.
- `POST /api/edit/lock` `{target, token, release?}`: takes, renews or releases a lock, in one atomic statement, so two
  requests at the same moment cannot both win. A lock lasts 90 seconds. Returns `{ok: true, revision}`, or
  `{ok: false, owner, revision}` when a different person holds an unexpired lock. `revision` covers everything the form
  edits (for a result also its proofs), so the client can tell whether its page is stale. Only the holder's token can
  release. Unknown target: 404.
- A lock held by the same name under another token (second tab or computer) never blocks: the new token takes it over.
  So the books with a single editor behave as before.
- Every save of a result, section, part, setting or reading-view block is refused with 409 and the notice text when a
  different person holds an unexpired lock on its target. Check this inside the same batch as the save. Moving an
  item renumbers siblings; that needs no lock on the siblings. Saving does not require holding a lock, so scripts and
  older open pages keep working.
- Remarks, "understanding" marks, previews and reading are never locked.
- Exclude `edit_locks` rows from the public backup (`PRIVATE_TABLES` in `scripts/backup-d1.mjs`).

## Browser (`public/static/editor.js`, views, CSS)

- The result, section, part and settings forms take the lock when they open. The in-place editor of the reading view
  takes it when a block is opened for editing and releases it when that block is closed or saved. Renew every 30
  seconds. Stop renewing after 10 minutes without input in that editor, and take the lock again at the next input.
  Release on leaving the page (`fetch` with `keepalive`).
- If someone else holds it, show a visible banner (`role="status"`) and disable saving:
  `小明 正在编辑这一条，请稍后。 (小明 is editing this item. Please wait.)` Typing stays possible. Try again every 15 seconds.
- When it becomes free: if the revision is unchanged, remove the banner and enable saving. If it changed, keep saving
  disabled and say `这一条刚被修改过，请重新加载后再编辑。 (This item has just been changed. Reload it before editing.)` with a
  reload button. If the form has unsaved text, show it in a read-only box that can be copied, before any reload.
- A 409 on save shows the message and never discards the typed text.
- A failed lock request (offline) neither blocks typing nor saving; the server still checks.

## Tests

Two names: second one blocked, gets the owner's name, save refused; expiry; renewal; release only by the holder; same
name takes over; a proof edit against a lock on its result; two simultaneous requests give one winner; stale revision
reported; all five save routes check the lock; no lock at all still saves; request without login refused.

## Acceptance

```
npm run typecheck
npm test
npx wrangler deploy --dry-run --env steinberg
```
