# Second book "Small problems": a private deployment of the same code

## Goal

Run a second, independent book called "Small problems" from this repository. It shares the code with the GRH
book (`grh-notes`) but has its own D1 database, its own worker and its own password. Only its editor can read it.
The GRH site must behave exactly as before.

The GitHub repository `ramified/math_sketchbook` is **public**. Nothing written for the new book (SQL scripts,
backups, check scripts, content) may be committed.

## Out of scope (do not do these)

- Do not run any remote command: no `wrangler d1 create`, no `--remote`, no `wrangler deploy`, no `wrangler secret put`.
  The main session will create the database and deploy later.
- Do not touch the remote `grh-notes` database or its content.
- Do not change any GRH-specific conventions text other than moving it (part 5).

## Changes

### 1. `PRIVATE_READ` switch (`src/types.ts`, `src/index.ts`)

- Add `PRIVATE_READ?: string` to `Env`, with the comment "\"true\": every page needs login (Small problems)".
- When `env.PRIVATE_READ === "true"`, every request needs a valid session, **except**:
  - `GET /login`, `POST /login`, `POST /logout`;
  - static files served by the `ASSETS` binding (CSS, JS, KaTeX). These never reach the worker, so nothing extra is needed.
- This covers the reader pages (`/`, chapter, section and result pages), `/api/knowl/:tag` and `/api/macros`.
- Unauthenticated `GET` of a non-API page: redirect `303` to `/login?next=<path+search>`, like `requireEditor`.
  Unauthenticated API request: JSON `401` `{ error: "Not logged in." }`.
- Implement this as one middleware registered before the reader routes. Reuse `authenticate`. Do not duplicate the
  CSRF or `canEdit` logic of `requireEditor`; that middleware stays as it is for `/edit*` and `/api/edit/*`.
- When `PRIVATE_READ` is unset or anything other than `"true"`, behaviour is unchanged.
- Also send `X-Robots-Tag: noindex` on every response when `PRIVATE_READ === "true"`.
- After login with no `next`, `safeNext` currently goes to `/edit`. Keep that.

### 2. Session cookie name per deployment (`src/auth.ts`)

Both sites live on `*.workers.dev` subdomains, so their cookies are already separate per host. Still, make the cookie
name and the HMAC payload prefix not hard-code "grh":

- Keep `grh_session` and `grh-notes session v1|` as the defaults, so existing GRH sessions stay valid.
- Add an optional `SESSION_NAME?: string` var in `Env`. When set (e.g. `small_problems`), use
  `${SESSION_NAME}_session` as the cookie name and `${SESSION_NAME} session v1|` as the payload prefix.
- `sessionCookieHeader`, `clearSessionCookieHeader` and `readCookie` callers must take the name from `env`.

### 3. `wrangler.toml`: environment `problems`

Add, keeping the top-level (GRH) configuration unchanged:

```toml
[env.problems]
name = "small-problems"

[[env.problems.d1_databases]]
binding = "DB"
database_name = "small-problems"
database_id = "REPLACE-WITH-ID-FROM-wrangler-d1-create"
migrations_dir = "migrations"

[env.problems.vars]
ENVIRONMENT = "production"
EDITOR_NAME = "admin"
PRIVATE_READ = "true"
SESSION_NAME = "small_problems"
```

Check whether `[assets]` is inherited by named environments in the installed wrangler version. If not, repeat it under
`[env.problems.assets]`. Say in the report which one applies.

### 4. npm scripts and tool scripts take the database name

- `package.json`: add `dev:problems`, `db:migrate:local:problems`, `db:seed:local:problems`, `setup:problems`,
  `db:migrate:remote:problems`, `deploy:problems` (`wrangler deploy --env problems`). They mirror the existing
  scripts with `--env problems` and the database `small-problems`. The local seed for problems uses a new
  `seed/seed-problems.sql` (below) plus the existing `seed/dev-user.sql`.
- `seed/seed-problems.sql`: like `seed/seed.sql` but with `book_title` = `Small problems`, a short `macros`
  value containing only general macros (keep `\le`, `\ge` slanted forms and similar general ones; drop anything
  about $L$-functions, characters or Chebyshev functions), and one placeholder chapter "Problem 1 (placeholder)"
  with no results. It must load cleanly after the migrations.
- `scripts/export-remarks.mjs` and `scripts/backup-d1.mjs`: add an option `--db <name>`, default `grh-notes`.
  Every hard-coded `grh-notes` in their wrangler calls uses this value. Also add `--env <name>`, passed to
  wrangler as `--env`, so the `problems` binding resolves. Update their usage text.
- Grep `scripts/*.mjs` for other hard-coded `grh-notes` and list them in the report, but only change the two files above.

### 5. Split the conventions

- `docs/CONVENTIONS.md` keeps every rule that is not about this book's specific objects. Its title becomes
  "Writing conventions (all books)". Add one line at the top: book-specific notation lives in `docs/conventions/<book>.md`.
- Move to `docs/conventions/grh.md`, verbatim, the rules that only make sense for GRH: the logarithmic derivative
  rules for $L'/L$ and $\zeta'/\zeta$, "Reserve $\psi$ for characters…", the $\mathcal G_\psi$ / $\mathcal H_\psi$
  pairing, and the example references to GRH tags where they are the whole point of a rule. Keep general rules that
  merely cite a GRH tag as a model in the general file.
- Create `docs/conventions/small-problems.md` with a title and these starting rules:
  - Each chapter treats one problem, in this order: Motivation (the problem and where it comes from), setting and
    notation, main results with proofs, examples right after the results they illustrate, references and comments
    (how the proof here differs from the literature), open points.
  - Tools used by several chapters go in appendix chapters.
  - Work over $\mathbb C$ unless a chapter says otherwise.
- Nothing is removed: every line of the old file appears in exactly one of the new files.

### 6. Keep the new book's work files out of git

- Add to `.gitignore`: `private/`.
- Document it in `docs/GUIDE.md` (not in a README inside the ignored directory)
  (new short section "Small problems (private book)"): work files, SQL scripts, backups and check scripts for that
  book go under `private/small-problems/`, which is never committed because the repository is public. Include the
  one-time setup commands the editor will run (`npx wrangler d1 create small-problems`, paste the id into
  `wrangler.toml`, `npm run db:migrate:remote:problems`, `npx wrangler secret put EDITOR_PASSWORD --env problems`,
  `npm run deploy:problems`) and the backup command with `--db small-problems --env problems --out private/small-problems/backups`.
- Do not add any GitHub Actions workflow for the new book.

### 7. Tests (`test/`)

Add `test/private-read.test.ts` (same style as `test/auth.test.ts`). It must cover:

- `PRIVATE_READ = "true"`, no cookie: `GET /` → `303` to `/login?next=%2F`; `GET /api/knowl/<any>` → `401` JSON;
  `GET /api/macros` → `401`; `GET /login` → not a redirect to itself (200 or 500 when no password is configured).
- `PRIVATE_READ = "true"`, valid session cookie (made with `createSession`): `GET /api/macros` → `200`.
- `PRIVATE_READ` unset: `GET /api/macros` without cookie → `200` (GRH behaviour unchanged).
- `SESSION_NAME` set: the cookie from `sessionCookieHeader` uses the new name, a cookie under the old name is rejected,
  and with `SESSION_NAME` unset the name is still `grh_session`.

Use a stub `DB` where needed. If routing tests need the Hono app, export it without changing runtime behaviour.

## Constraints

- Follow `docs/CONVENTIONS.md` for any book text (only the seed placeholder here).
- Keep the diff focused; no refactors beyond what is listed.
- Do not commit. The main session reviews and commits.
- Write the detailed report to `implement_plan/tasks/2026-12-01-small-problems-book.details.md` (not to the
  `.md.report.md` file, which the wrapper overwrites). Include: files changed, the `[assets]` inheritance finding,
  the list of other hard-coded `grh-notes` occurrences, and the full test output.

## Acceptance

```
npm run typecheck
npm test
npx wrangler deploy --dry-run --outdir .wrangler/dry-top
npx wrangler deploy --dry-run --env problems --outdir .wrangler/dry-problems
git status --short   # nothing under private/, no *.sql outside seed/ added
```

All must pass. `git diff --stat` should touch only: `src/types.ts`, `src/index.ts`, `src/auth.ts`, `wrangler.toml`,
`package.json`, `seed/seed-problems.sql`, `scripts/export-remarks.mjs`, `scripts/backup-d1.mjs`,
`docs/CONVENTIONS.md`, `docs/conventions/grh.md`, `docs/conventions/small-problems.md`, `docs/GUIDE.md`,
`.gitignore`, `test/private-read.test.ts` (and an existing test file only if an export changed).
