# Notes for AI agents working in this repository

Read this before you look for "the book". **The books are not in this repository.**

## What this repository is

One web app (a Cloudflare Worker plus a D1 database) that serves math notebooks ("books"). The same code runs as
three independent deployments:

| Book | Worker / URL | D1 database | Wrangler env | Visibility |
|---|---|---|---|---|
| GRH notes | `grh-notes` · <https://grh-notes.ramified.workers.dev> | `grh-notes` | (top level, no `--env`) | public to read |
| Small problems | `small-problems` · `small-problems.ramified.workers.dev` | `small-problems` | `--env problems` | private: every page needs the editor login (`PRIVATE_READ = "true"`) |
| Generalized Steinberg varieties | `steinberg-notes` · `steinberg-notes.ramified.workers.dev` | `steinberg-notes` | `--env steinberg` | public to read; several editors, each with a nickname and own password (`EDITORS` secret) |

Small problems: one chapter per small problem the editor wants to understand. Its setup was specified in
`implement_plan/tasks/2026-12-01-small-problems-book.md`. If `wrangler.toml` still shows
`REPLACE-WITH-ID-FROM-wrangler-d1-create` under `[env.problems]`, the database has not been created yet, so the book
has no content yet. In that case say so; it is not a lost book.

Generalized Steinberg varieties: a faithful import of a research manuscript by two named authors, who agreed to its
publication; the editors are the site owner and a friend. After the import the web version is authoritative, not the
.tex file. Keep the authors' wording: do not restyle it by `docs/CONVENTIONS.md` unless an editor asks. Titles carry
the manuscript's numbers ("Lemma 2.1 in the manuscript"). The import script, its checks and the review notes live in
`private/steinberg/` (git-ignored); the same `REPLACE-WITH-ID-…` rule applies under `[env.steinberg]`.

## Where the content is

- **The real content of both books exists only in the remote D1 databases.** `seed/seed.sql` and
  `seed/seed-problems.sql` are tiny placeholders, and the local `.wrangler` database is a sample. Do not conclude that
  a chapter "does not exist" from the repo or the local DB.
- Committed `scripts/*.sql` and `backup-*.sql` files are past edit scripts and snapshots of the **GRH** book only, so
  they may be out of date. The live state is the remote DB.
- Small problems files (SQL edit scripts, backups, check scripts) live under `private/small-problems/`. That
  directory is git-ignored because **the GitHub repository is public**. On another machine it can be missing or
  empty, which is normal. Read the remote DB instead.

## How to read a book (works even though Small problems is private)

AI access goes through Wrangler and the Cloudflare account already logged in on this machine (`npx wrangler login`).
It never goes through the website login. So you do not need, and must not ask for, the site password to read or
edit content. Commands (add `--env problems` and use `small-problems` for the private book):

```
npx wrangler d1 execute grh-notes --remote --json --command "SELECT id, tag, kind, parent_id, position, appendix, title FROM sections ORDER BY parent_id, position"
npx wrangler d1 execute grh-notes --remote --json --command "SELECT r.tag, r.type, r.title, s.tag AS section FROM results r JOIN sections s ON s.id = r.section_id WHERE r.state = 'active' ORDER BY s.position, r.position"
npx wrangler d1 execute grh-notes --remote --json --command "SELECT statement_tex FROM results WHERE tag = '8JS3'"
npx wrangler d1 execute grh-notes --remote --json --command "SELECT body_tex FROM proofs WHERE result_id = (SELECT id FROM results WHERE tag = '8JS3')"
```

Use `npx wrangler d1 execute small-problems --remote --env problems --json --command "…"` for Small problems.
For a full local copy use `node scripts/backup-d1.mjs --remote --out <dir>` (GRH), or add
`--db small-problems --env problems` and write under `private/small-problems/` (never to a committed path).

The schema is in `migrations/`. Main tables:
- `parts`: optional books within a deployment, with their own titles, introductions, and chapter numbering.
- `sections`: chapters and sections. `kind`, `parent_id`, `position`, `appendix`, `intro_tex`.
- `results`: definitions, lemmas, theorems, examples, motivation and so on. `tag`, `type`, `statement_tex`, `listed`,
  `state`, `understanding`.
- `proofs`: `body_tex`, `status`, `generated_by`.
- `refs`: the citation graph, rebuilt from `\ref` and `\hyperref`.
- `revisions`: append-only snapshots; rows saved together share an `operation_id`.
- `settings`: `book_title`, `macros`, and so on.
- `ai_remarks` and `ai_remark_messages`: the editor's correction requests. Export them with `scripts/export-remarks.mjs`.

Open remarks can hold whole task prompts from the editor, for example remark #1 in Small problems on chapter `2AB2`,
"write Chapter 1". List them with
`node scripts/export-remarks.mjs --remote --db small-problems --env problems`, or read one directly with
`npx wrangler d1 execute small-problems --remote --env problems --json --command "SELECT note FROM ai_remarks WHERE id = 1"`.

## How to edit a book

- **Always** export a backup first (`scripts/backup-d1.mjs`). Write the change as an SQL script, check the TeX with
  `renderTex` from `src/latex.ts`, then apply it with `npx wrangler d1 execute <db> --remote [--env problems] --file <sql>`.
- In the script: add `write_guard` rows for the revisions you read, add baseline and new `revisions` rows, bump
  `revision`, set the `*_html_cache` columns to `NULL`, rebuild the `refs` rows, and add `tags`/`aliases` for new results.
- The editor also edits by hand and from another computer. Before editing, check `revisions` for changes newer than
  what you read. Never overwrite the editor's manual edits.
- Small problems scripts go in `private/small-problems/`, not in `scripts/`; Steinberg scripts in `private/steinberg/`.
- An editor may have the item open: check `edit_locks` (an unexpired row for the target, `result:<id>` and so on)
  and do not write to that item until it is free. A script save does not take a lock itself.
- Apply migrations `0010_edit_locks` and `0011_equation_labels` to **every** remote database before deploying that
  database's worker with the new code.

## Writing style

Follow `docs/CONVENTIONS.md` (all books), plus `docs/conventions/grh.md` or `docs/conventions/small-problems.md`.
In short: no reasoning inside definitions or statements; one claim, one proof; short proofs focused on the key step;
typed variables; examples placed right after the result they illustrate.

## Working rules in this repo

- Implementation tasks are specified in `implement_plan/tasks/<date>-<name>.md` and implemented by a coding agent.
  The main session reviews and commits.
- Never commit anything from `private/` or any Small problems content: the repo is public.
- Files in `public/` are served to everyone by both workers without login. The editor accepts this for figures
  (decided 2026-12-01), so Small problems figures may go in `public/static/figures/`; just never put prose or
  proofs there.
- Do not run `wrangler deploy`, create databases or set secrets unless the editor asked for it in this session.
