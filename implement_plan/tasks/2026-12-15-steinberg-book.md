# A third book with several editors, and numbered equations

## Goal

1. A third deployment of the same worker, wrangler env `steinberg`, name `steinberg-notes`.
2. Optional per-person editor logins (nickname + own password), so the history says who wrote what.
3. `\label` on displayed equations and `\eqref`, numbered `(chapter.k)`.
4. A few small text-mode LaTeX gaps.

The two existing books must behave exactly as before. The repository is public: no names of people, no emails and no
manuscript text in any file, test or fixture. Use made-up names (`alice`, `小明`) and made-up formulas.

## Limits

- Do not run `wrangler deploy`, `wrangler d1 create`, `wrangler secret`, or any `--remote` command. Do not commit.
- Do not touch `private/`, existing `scripts/*.sql`, `docs/CONVENTIONS.md`, `AGENTS.md` or `implement_plan/`.
- No new dependencies. No database migration is needed for any part; stop and report if you think one is.

## A. Editor logins (`src/auth.ts`, `src/types.ts`, `src/index.ts`, `src/views/editor.ts`)

- New optional secret `EDITORS`: a JSON object `{"nickname": "password", ...}`. When it is unset, everything (login
  form, cookie format, signed payload, author `EDITOR_NAME`) stays byte-for-byte as it is now, and existing sessions
  stay valid.
- When `EDITORS` is set it replaces `EDITOR_PASSWORD` completely; `EDITOR_PASSWORD` must then not log anyone in.
- Validation, fail closed: if the JSON is invalid, is not a nonempty object of strings, has a password shorter than
  `MIN_PASSWORD_LENGTH`, or has an invalid name, login is "not configured" for everybody, with a message that says
  what kind of problem it is but never shows a password. Names are NFC-normalized and trimmed, 1 to 40 characters,
  with no control or private-use characters, unique ignoring case; `ai`, `admin` and `editor` are reserved in any
  case. Two editors may not have the same password.
- The login form has a "Nickname" field (`autocomplete="username"`) before the password only when `EDITORS` is set.
  The name is matched after NFC, trim and case folding; the stored author is the spelling used in `EDITORS`.
- A wrong name and a wrong password give the same message ("Wrong nickname or password."), the same status and the
  same delay. Keep the constant-time digest comparison, and do the comparison also for an unknown name.
- Session cookie with `EDITORS`: `<expiry>.<base64url(utf8 name)>.<signature>`. The HMAC is keyed by that editor's own
  password, and the signed payload contains the session name, a version different from the current `v1`, the expiry
  and the name. Changing or removing one editor logs out only that editor. Old-format cookies are rejected in this
  mode, new-format cookies in the old mode.
- `authenticate` returns the nickname in `user.email` (the existing author field), role `admin`. The dev bypass is
  unchanged.
- Remark threads: show who wrote an editor message. `ai_remark_messages.created_by` already exists: select it, add it
  to `RemarkMessage`, and show it instead of "Editor" unless it is empty or `admin`. Both the server template and
  `public/static/editor.js` render messages; update both. Escape the name.
- The editor pages show "Logged in as <name>" if they do not already.

## B. Numbered equations (`src/latex.ts`, `src/book.ts`, `src/store.ts`, `src/index.ts`, `public/static/style.css`)

Cached HTML must never contain an equation number, for the same reason as `\ref` (see the header of `latex.ts`).

- **Labels.** `\label{L}` inside display math (`\[...\]`, `equation`, `align`, `gather`, `alignat`, ... and their
  starred forms, one label per row) marks that row as numbered. `L` matches `REF_TARGET_RE`.
- **Rendering.** Take `\label` out of the TeX given to KaTeX and give the row a `\tag` with a marker; after rendering,
  replace the marker by a new private-use placeholder that holds the label. Extend the existing slot/marker mechanism
  of `math()`. Handle both the HTML and the MathML half, and keep the author's source in the annotation. In an
  environment with at least one `\label`, only labelled rows get a number: use the starred form for KaTeX (its
  unstarred environments number rows with a CSS counter). An environment without labels renders as today.
  If a row has its own `\tag{X}` with the label, show X, and `\eqref` shows X.
- **Anchor.** The number sits in an element with `id="eq-<label>"`.
- **Numbers.** `(c.k)`, where c is the chapter number (a letter for appendices) and k counts labelled rows in the
  chapter in reading order: chapter intro; then for each section its intro and its results by position (statement,
  then proofs by position). Rows with an explicit `\tag` do not advance k. Unlisted results count at their position.
  Results that are hidden in this context (draft, retired) are skipped, as for result numbers. Labels in a part's
  intro are not numbered: warn.
- **Where numbers come from.** In `loadBook`, select id and source only for rows whose source contains `\label{`
  (`instr(...) > 0`), and extract the labels with one exported function of `latex.ts` that the renderer agrees with
  (ignores comments, verbatim and text-mode `\label`). Put `equations: Map<label, {number, ownerTag, ...}>` in `Book`.
  No table, no stored numbers: scripts that edit the database by SQL must keep working. If there are no labels, the
  extra cost is this one query batch only.
- **`\eqref{L}`**, in text and inside `\text{...}` in math: a placeholder, filled when serving by
  `<a class="eqref" href="/tag/<ownerTag>#eq-<L>">(2.3)</a>`. `\eqref{a,b}` is not needed. No `data-tag` (it must not
  open a knowl). An unknown label gives the existing `ref-broken` style. Labels are shared by the whole deployment; if a
  label occurs twice the first in reading order wins.
  Check that the link really lands on the equation: if the equation is in a proof or statement part that is folded,
  in a `<details>`, or on a page that `/tag/` redirects to, open what is needed to show it, with a small script
  in the existing public JS.
- Equation references do not enter the `refs` table.
- `labelRefs` (titles) must handle the new placeholders too.
- **Warnings** on save and in the preview: a label that already belongs to another item, or occurs twice in the same
  text; an `\eqref` with no target. They do not block saving. In the preview, a label without a number yet shows the
  label text.
- Strip the new private-use characters from the source, as for the present ones.
- Bump `RENDER_VERSION`.

## C. Text-mode gaps (`src/latex.ts`)

- Accents without braces: `R\"ohrle`, `Poincar\'e`, `K\"unneth`, `L\H{o}rincz`, also `\"{o}`, `\'{\i}`. They must not affect math.
- `\texorpdfstring{A}{B}` renders A. `\qed` renders nothing.

## D. The deployment (`wrangler.toml`, `package.json`, `seed/seed-steinberg.sql`, `.claude/launch.json`, `docs/GUIDE.md`)

- `[env.steinberg]` like `[env.problems]`: name `steinberg-notes`, database `steinberg-notes` with id
  `REPLACE-WITH-ID-FROM-wrangler-d1-create`, `SESSION_NAME = "steinberg"`, `PRIVATE_READ = "true"`. Comment: the book
  stays private until its authors agree to publish; removing `PRIVATE_READ` makes it public.
- The npm scripts of `problems`, repeated for `steinberg`. A placeholder seed like `seed-problems.sql`, title
  "Generalized Steinberg varieties". Launch entry `steinberg-notes`, port 8790.
- A short section in `GUIDE.md`: creating the database, setting `EDITORS` (entered at the prompt, never on the command
  line or in a file), changing one person's password, making the book public.

## Tests (extend the files in `test/`)

- Auth: both modes; unchanged old mode; bad configurations; forged or swapped name; changing one password keeps the other
  session; Unicode nickname; same response for unknown name and wrong password; author recorded on a save.
- Equations: numbers in reading order over intro, statement, proof and several chapters; appendix letter; explicit
  `\tag`; align with two labelled rows and one plain row; moving a section renumbers without clearing caches;
  `\eqref` in text, in `\text` and unknown; escaping; no label means unchanged HTML for `equation` and `align`.
- Text gaps: each example above, and that `$\H$` with a user macro `\H` still works.

## Acceptance

```
npm run typecheck
npm test
npx wrangler deploy --dry-run --env steinberg
npx wrangler deploy --dry-run
```

Report: files changed, decisions taken where this file was silent, and the results of these commands.
