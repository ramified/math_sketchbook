# Store equation labels, so reading a page does not parse the book (2026-12-15)

## Problem

The steinberg-notes worker (free plan, about 10 ms CPU per request) answers every page with error 1102
"Worker exceeded CPU time limit". Cause: `loadBook` in `src/book.ts` (line ~149) calls `extractEquationLabels(tex)`
for every published statement, proof and section intro whose TeX contains `\label{`, on every request.
`extractEquationLabels` parses the TeX with unified-latex. Measured locally on the steinberg book: 16 texts,
22k characters, about 60 ms warm per request. One text is about 4 ms, which is fine.

## Goal

Store each text's equation labels in the database next to the TeX they came from, and have `loadBook` use the stored
labels whenever the stored TeX equals the current TeX. Parse only texts whose stored copy is missing or differs, and
write the result back so the next request is cheap. The equation numbers and anchors stay exactly as now.

## Changes

1. New migration `migrations/0011_equation_labels.sql`. Add two nullable columns to `results`, `proofs`, `sections`:
   - `equation_labels` TEXT: JSON array of `{ "label": string, "tag"?: string }`, exactly what
     `extractEquationLabels` returns (omit `tag` when undefined).
   - `equation_labels_tex`: the TeX these labels were extracted from (a copy of `statement_tex` / `body_tex` /
     `intro_tex`).
   No backfill in SQL. Keep the comment style of earlier migrations.
2. `loadBook`: in the three `\label{` queries, also select
   `CASE WHEN equation_labels_tex = <tex column> THEN equation_labels END AS labels`. Use the JSON when it is
   non-null. Otherwise call `extractEquationLabels` and remember `(table, id, tex, labels)` as stale.
   - After building the book, if any were stale, write them back in one `db.batch` of
     `UPDATE <table> SET equation_labels = ?, equation_labels_tex = ? WHERE id = ? AND <tex column> = ?`.
     A failed write must not fail the request: catch it, and keep the request working.
   - `loadBook` keeps its signature. Use `ctx.waitUntil` only if it is already available there without changing
     callers; otherwise await the batch.
   - Be careful that the numbering order and duplicate handling are unchanged. Only the source of the labels
     changes.
3. Wherever a save renders a statement, proof or section intro and stores its `*_html_cache` (store.ts save
   paths, the rebuild endpoint, the lazy renders in `book.ts`), also store `equation_labels` and
   `equation_labels_tex` from the same `renderTex` output (`out.equationLabels`), guarded by the same
   `WHERE … tex = ?` as the cache write. Do this only where it is a small change to an existing statement. Do not
   restructure the save code; step 2 already guarantees correctness.
4. Do not clear these columns when `RENDER_VERSION` changes (`loadCtx`): labels depend on the TeX, not on the
   renderer, and clearing them would make the first request after a deploy parse the whole book again.
   Add a one-line comment saying so.
5. `scripts/backup-d1.mjs`: these columns are ordinary data; check the backup/restore still round-trips
   (no special handling expected).
6. `AGENTS.md`, section "How to edit a book": change the line about migration 0010 so it says migrations `0010` and
   `0011` must be applied to every remote database before that database's worker is deployed with the new code.

## Constraints

- Do not touch `private/`. Do not run `wrangler deploy`, remote D1 commands or anything against a remote database.
- Keep the existing tests passing; do not weaken them.

## Tests (add to `test/`, reuse `test/fixtures/sqlite-d1.ts`)

- Stored labels are used: insert a result whose `statement_tex` contains `\label{real}` but whose stored
  `equation_labels` is `[{"label":"stored"}]` with `equation_labels_tex` equal to the TeX. `loadBook` must know
  `stored` and not `real`. (This proves no parse happened.)
- Stale labels are re-parsed and written back: same row with `equation_labels_tex` different from the TeX. `loadBook`
  knows `real`, and afterwards the row's `equation_labels` / `equation_labels_tex` hold the parsed labels and the
  current TeX.
- Saving a result through the normal save path stores the labels columns.
- Equation numbers in an existing equation-numbering test are unchanged.

## Acceptance commands

```
npx tsc --noEmit
npm test
```

Report: files changed, test count, and anything you could not do.
