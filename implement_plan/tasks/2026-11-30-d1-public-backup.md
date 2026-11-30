# Daily public backup of the D1 book to GitHub

## Goal

The book lives only in the remote Cloudflare D1 database `grh-notes`. Back it up once a day to the
branch `d1-backup` of this (public) repository, leaving out every table that is private.

Private tables, never exported with data: `users` (editor emails), `ai_remarks`, `ai_remark_messages`.

## Files

1. `scripts/backup-d1.mjs` (new): Node ESM script, no new dependencies.
   - Usage: `node scripts/backup-d1.mjs (--local | --remote) --out <dir> [--persist-to <path>]`.
     `--persist-to` is passed through to wrangler for local runs (for tests).
   - Run wrangler through `npx wrangler` (use `shell: true` / `npx.cmd` handling so it works on
     Windows and Linux).
   - Step 1: list tables with
     `wrangler d1 execute grh-notes <mode> --json --command "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name"`.
     Drop the private tables listed above (keep that list as one constant `PRIVATE_TABLES` at the
     top of the file). New tables added later are therefore backed up automatically.
   - Step 2: `<out>/schema.sql`: `wrangler d1 export grh-notes <mode> --no-data --output ...`
     over **all** tables (schemas contain no private data, and restore needs the empty private
     tables).
   - Step 3: `<out>/data.sql`: `wrangler d1 export grh-notes <mode> --no-schema --output ...`
     with one `--table <name>` per public table.
   - Step 4: write `<out>/tables.txt`: the public table names, one per line, each followed by a
     tab and its row count (one `SELECT COUNT(*)` query per table, or one UNION query).
   - Step 5 (safety check, must exit non-zero and delete `data.sql` on failure):
     `data.sql` must not contain `INSERT INTO "users"`, `INSERT INTO "ai_remarks"`,
     `INSERT INTO "ai_remark_messages"` (also check the unquoted forms), and must not match the
     email pattern `/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*/` outside TeX. To keep it
     simple: fail on any match of `/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/` and on any
     match of `@localhost`. Print which check failed, never the matched text.
   - Exit codes: 0 on success, non-zero on any wrangler failure or failed check.

2. `.github/workflows/backup-d1.yml` (new):
   - Triggers: `schedule: cron "17 3 * * *"` (daily, 03:17 UTC) and `workflow_dispatch`.
   - `permissions: contents: write`. `concurrency: d1-backup`.
   - Steps: checkout main; setup-node 22 with npm cache; `npm ci`;
     `node scripts/backup-d1.mjs --remote --out backup-out` with env
     `CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}` and
     `CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}`.
   - Then publish to branch `d1-backup`: if the branch exists on origin, check it out into a
     separate directory (`git worktree add` or a second `actions/checkout` with `ref: d1-backup`
     and `path`); otherwise create it as an orphan branch. Copy `schema.sql`, `data.sql`,
     `tables.txt` into its root, plus a short `README.md` (written by the workflow or copied from
     `docs/BACKUP.md`) pointing to the restore guide on main. Commit as
     `github-actions[bot] <41898799+github-actions[bot]@users.noreply.github.com>` with message
     `D1 backup <UTC date>` only if something changed; push with the default `GITHUB_TOKEN`.
   - The workflow must never push to `main`.

3. `docs/BACKUP.md` (new, short, plain English):
   - What is backed up, what is left out and why, where (branch `d1-backup`), how often.
   - One-time setup the owner does by hand: create a Cloudflare API token with D1 permission on
     the account; add repo secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; run the
     workflow once from the Actions tab.
   - Restore into a new database: `wrangler d1 create <name>`, put its id in `wrangler.toml`,
     `wrangler d1 execute <name> --remote --file schema.sql`, then `--file data.sql`, then insert
     the admin row: `INSERT INTO users (email, role) VALUES ('<your email>', 'admin');`.
     `d1_migrations` is in the backup, so migrations are not re-applied.
   - Note that D1 Time Travel (point-in-time restore inside Cloudflare) also exists, but does not
     help if the account itself is lost.

4. `package.json`: change the `db:backup` script to `node scripts/backup-d1.mjs --remote --out backup-out`,
   and add `backup-out/` to `.gitignore`.

## Constraints

- No network in your sandbox: you cannot run anything with `--remote`. Test with `--local` only.
- Do not touch `src/`, `migrations/`, the remote database, or any existing `scripts/*.sql`.
- Do not commit.
- Put the detailed report (commands run, their output summary) in
  `implement_plan/tasks/2026-11-30-d1-public-backup.details.md`, not in the `.report.md` file.

## Acceptance tests (run all, report results)

Use a throwaway local state directory so the normal `.wrangler` state is untouched:

```
npx wrangler d1 migrations apply grh-notes --local --persist-to .wrangler-test/a
npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/a --file seed/seed.sql
npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/a --file seed/dev-user.sql
node scripts/backup-d1.mjs --local --persist-to .wrangler-test/a --out .wrangler-test/out
```

1. Exit code 0; `schema.sql`, `data.sql`, `tables.txt` exist; `tables.txt` lists no private table.
2. `schema.sql` contains `CREATE TABLE users`; `data.sql` contains no `users`/`ai_remark` inserts
   and no `editor@localhost`.
3. Restore round trip into a fresh state dir `.wrangler-test/b`: execute `schema.sql` then
   `data.sql`; row counts of every public table match `tables.txt`; `users` exists and is empty.
4. Safety check works: append `INSERT INTO "users" VALUES('x@example.com','admin');` to a copy
   of the data, run the check (export it as a function or add a `--check-only <file>` flag) and
   confirm it exits non-zero without printing the email.
5. `npm test` and `npm run typecheck` still pass.
6. Remove `.wrangler-test/` afterwards (or add it to `.gitignore`).
