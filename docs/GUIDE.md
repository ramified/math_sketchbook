# grh-notes: full guide

Back to the [README](../README.md).

## 1. Run it locally

You need [Node.js](https://nodejs.org) (LTS or newer). In a terminal in this folder:

```powershell
npm install
```

```powershell
npm run setup
```

```powershell
npm run dev
```

Then open <http://localhost:8787>. The editor is at <http://localhost:8787/edit>. Locally you are logged in
automatically as `editor@localhost`, and that only works on `localhost`.

- `npm run setup` creates the local database and loads the placeholder book. Run it only once. To start over,
  delete the `.wrangler` folder and run it again.
- `npm test` runs the automated tests.

## 2. Deploy to Cloudflare (one-time setup, about 20 minutes)

1. Create a free account at <https://dash.cloudflare.com>, then log in from the terminal:
   ```powershell
   npx wrangler login
   ```
2. Create the database:
   ```powershell
   npx wrangler d1 create grh-notes
   ```
   Copy the printed `database_id` into `wrangler.toml`, replacing `00000000-0000-0000-0000-000000000000`.
3. Create the tables and load the starting content:
   ```powershell
   npm run db:migrate:remote
   ```
   ```powershell
   npm run db:seed:remote
   ```
4. Publish the site:
   ```powershell
   npm run deploy
   ```
   It prints your address, something like `https://grh-notes.<your-subdomain>.workers.dev`. The public pages work
   now. `/edit` says "not configured" until you finish step 5.
5. **Editor password.** Pick a long random password (at least 16 characters; a password manager can generate
   one) and store it as a Cloudflare secret. The command asks you to type it:
   ```powershell
   npx wrangler secret put EDITOR_PASSWORD
   ```
   The new password takes effect immediately, no deploy needed. Visit `/edit`, enter the password, and you stay
   logged in on that browser for 30 days. To log out everywhere, set a new password with the same command.

From then on, **content changes need no deploying**: you edit in the browser and the change is live. Run
`npm run deploy` again only when the *code* changes.

**Backups.** D1 keeps 30 days of point-in-time history ("Time Travel"; see `npx wrangler d1 time-travel --help`).
For a copy on your own computer, run:

```powershell
npm run db:backup
```

**Cost.** Free-tier Workers get about 10 ms of CPU time per request. Reading pages is cheap because the HTML is
cached in the database. Saving one result re-renders only that result. If the book grows very large and
"re-render everything" (Settings page) starts failing, the $5/month Workers Paid plan raises the limit to
30 s.

### Small problems (private book)

Keep work files, SQL scripts, backups, and check scripts for Small problems under `private/small-problems/`.
Git ignores that directory because the repository is public.

Run `npm run setup:problems` once to load the local placeholder, then use `npm run dev:problems` to preview it.
For the one-time remote setup, create the database and paste its ID into `database_id` under
`[[env.problems.d1_databases]]` in `wrangler.toml`.

```powershell
npx wrangler d1 create small-problems
```

Apply the migrations, set the editor password, and deploy.

```powershell
npm run db:migrate:remote:problems
npx wrangler secret put EDITOR_PASSWORD --env problems
npm run deploy:problems
```

Back up the book to the ignored directory.

```powershell
node scripts/backup-d1.mjs --remote --db small-problems --env problems --out private/small-problems/backups
```

### Generalized Steinberg varieties (public book, several editors)

Run `npm run setup:steinberg` once to load the local placeholder, then use `npm run dev:steinberg`.
For remote setup, run `npx wrangler d1 create steinberg-notes` and copy the returned ID into `database_id`
under `[[env.steinberg.d1_databases]]` in `wrangler.toml`. Apply the migrations and deploy the Worker.

```powershell
npm run db:migrate:remote:steinberg
npm run deploy:steinberg
npx wrangler secret put EDITORS --env steinberg
```

Enter the JSON object mapping nicknames to passwords at the secret prompt. Keep the passwords in a password
manager and enter the object directly at the prompt each time. Use a distinct password of at least 16 characters
per editor. To change one password, run the secret command again and enter the complete object with that one
value changed. That editor will need to log in again. Reading needs no login; adding `PRIVATE_READ = "true"` to
`[env.steinberg.vars]` and redeploying would change that.

## 3. Writing content

### Books

Use **+ New book** in the editor to group chapters into books. Choose a book when creating or editing a
chapter. A chapter moved to a different book goes to the end unless you choose a position. Chapters with
**No book** appear under **Other chapters** when the site has books.

Each book and the unassigned group have their own chapter and appendix numbering. Tags and permanent links
are shared across the site. A plain `\ref{TAG}` to another book adds its short title in brackets, or its full
title if the short title is blank. Custom `\hyperref` link text stays as written.

### Add a new result

1. Go to `/edit`.
2. Under the section you want, pick a type (lemma, theorem, …) and click **+ New result here**. A permanent tag
   such as `7KQX` is created at once. Tags never use 0, O, 1, I or L.
3. Fill in the title (optional; LaTeX allowed), the statement, and one or more proofs. Each proof has a status,
   who wrote it (human / claude / gpt), and reviewer fields. Review notes are visible only in the editor.
4. Optionally add **readable aliases** such as `dirichlet-orthogonality`. You can then write
   `\ref{dirichlet-orthogonality}` anywhere; on save it is replaced by `\ref{7KQX}`, and `/tag/dirichlet-orthogonality`
   redirects to the result.
5. Untick **Listed in its section and numbered** for small background definitions (such as "Dirichlet character")
   that readers should reach only by clicking the word. An unlisted result has no number and is not shown on its
   section page or in the contents, but it keeps its own page and expands in place wherever it is linked.
   Link to it with `\hyperref[alias]{the words}`.
6. Use **Position** to move a result within its section, or **Section** to move it elsewhere. Numbers such as
   "Lemma 1.2.3" are recomputed automatically; tags and URLs never change.
7. Press **Save & publish** (or Ctrl+S). Warnings, such as unknown references or LaTeX errors, appear under
   the preview and after saving.

**History.** Each result has a *history* link. "Load into editor" fills the form with an old version, and nothing
changes until you save.

Chapters and sections are created on the `/edit` page. The book title, the shared macros and the bibliography
are edited at `/edit/settings`.

### Understanding levels and rough drafts

Use **Understanding** on a result or proof to record **Not yet understood**, **Partly understood** or **Understood**.
New results and proofs start at **Not yet understood**. The editor dashboard can mark results individually or
mark all results in a section or chapter at once.

Wrap a rough passage in `\begin{unclear}[optional note] ... \end{unclear}`. The note appears in the editor preview.

**Draft folding** (`fold_drafts`) is off by default. Turn it on in **Book settings** to start every listed
result on its section page collapsed to its heading. Chapter and section introductions start collapsed under
**Introduction** and are shown open in expanded references. **Expand all** and **Collapse all** act on the
introduction and any visible results. Results marked **Not yet understood** keep their numbers and stay hidden
in sections and the contents until the reader turns on **Show drafts**. Their own pages and expanded references
still show the statement with a draft banner. Following a link to a result within a section opens its result fold. Every `unclear`
block and every proof marked **Not yet understood** starts collapsed while draft folding is enabled.

### LaTeX that works

- **Math:** `$…$`, `\(…\)`, `\[…\]`, `$$…$$`, plus `equation`, `align`, `gather`, `multline`, `alignat`, `CD` (with or
  without `*`). Anything KaTeX supports is fine: <https://katex.org/docs/supported>.
- **Text:** paragraphs (blank line), `\emph`, `\textbf`, `\textit`, `\texttt`, `\textsc`, `itemize` / `enumerate` /
  `description` with `\item` or `\item[(a)]`, `quote`, `center`, `\\`, `~`, ` `` '' `, `--`, `---`, `\S`, `\ldots`,
  `\url`, `\href`, `\footnote`, accents such as `\'e`. Unicode such as `é` or `ő` works too.
- **Statement parts.** Start each labeled item with a short bold heading ending in a period, as in
  `\item[(i)] \textbf{Self-intersections and the special fibre.}`. The statement picker shows the headings in
  **Overview** and lets readers open one part or **All**. Selecting a part also selects the matching proof part.
- **References:** `\ref{TAG}` or `\ref{alias}` for a result, section or chapter. Several at once with `\ref{A,B}`.
  `\hyperref[TAG or alias]{words}` links your own words instead of printing "Lemma 1.2.3"; math is allowed in the
  words. A plain `\ref` to an unlisted result shows its title.
- **Citations:** `\cite{key}` and `\cite[Thm.~3]{key}`, using `\bibitem{key}` entries on the Settings page.
- **Figures:** `\includegraphics[width=0.8, alt=Short description]{/static/figures/name.svg}` shows a centred image.
  Only files under `public/static/figures/` are allowed (svg, png, jpg, webp), and adding one needs `npm run deploy`.
  `width` is a fraction of the column (or a percentage). Example: `scripts/plot-smoothed-prime-sum.mjs` draws the
  graph used in Example 1.2.3.
- **Macros:** the shared macro file (Settings) accepts `\newcommand`, `\renewcommand`, `\def` and
  `\DeclareMathOperator`. It applies to all math on the site.
- **Commutative diagrams:** use `\begin{tikzcd}…\end{tikzcd}` on its own or inside `\[…\]`, `$$…$$`,
  `displaymath`, `equation` or `equation*`. Separate cells with `&` and rows with `\\`. Use `\arrow[…]`
  or `\ar[…]` with directions such as `r` or `dr`, or quiver coordinates such as `from=1-1, to=2-2`.
  Nodes and quoted arrow labels use the book's math macros. Labels support `'`, `swap`, `description`,
  `pos`, `near start`, `near end`, `anchor=center` and named colours. Arrows support `hook`, `hook'`,
  `tail`, `maps to` / `mapsto`, `two heads`, `no head`, `equals` / `equal`, `Rightarrow`, `dashed`,
  `dotted`, `draw=none`, `crossing over`, `swap`, named colours, shifts, bends and quiver's
  `curve={height=…}`. Set spacing with `sep`, `row sep`, `column sep` or extra row gaps such as `\\[2pt]`.
  Connecting arrows support `rounded corners` (4pt by default) and `to path={…}` with `--`, `|-`, `-|`, start/target anchors, shifts and `\tikztonodes` for labels.
  Other TikZ options, missing arrow endpoints and additional math in the same display show the source and an editor
  warning. `tikzpicture` and `xy` are shown as source. Simple `CD` diagrams also work.
- **Equation references.** Put `\label{eq:key}` on a displayed equation or an alignment row. Use `\eqref{eq:key}`
  to link to its chapter-based number. An explicit `\tag{X}` supplies the displayed text and leaves the automatic
  sequence unchanged. Use each label once across the deployment. Numbering starts in chapter introductions.
- **References in math.** Use `\ref`, `\hyperref`, or `\eqref` inside `\text{...}`, `\textrm`, `\textit`, `\textbf`, or `\mbox`.
  Unsupported commands appear in red with an editor warning.

### Plans for later (the data model is already prepared)

- **AI-generated content.** Proofs already record `status`, `generated_by`, `generator_detail` and reviewer fields.
  Results and proofs have a `visibility` column (`published` / `draft`) so future AI drafts can stay hidden until
  approved. A `generation_runs` table and a `reviews` table (reviews tied to an exact proof revision) are reserved.
- **Reviewer role.** The `users.role` column already accepts `reviewer`. Reviewers can currently open the editor
  pages but cannot change anything.
- **Splitting a proof into sub-lemmas.** Create the new lemma (it gets a new tag), move part of the proof into it,
  and write `\ref{NEWTAG}` in the old proof. No existing tag or URL changes. The columns
  `results.derived_from_proof_id` / `derived_from_proof_revision` record where a lemma came from.
- **Retiring results.** Results are never deleted. `results.state = 'retired'` keeps the tag's page alive (with an
  optional link to its replacement).

## 4. Project layout

```
src/index.ts        routes (public pages, knowl API, editor pages, editor API)
src/latex.ts        LaTeX → HTML (unified-latex parser + KaTeX), alias rewriting, macros
src/book.ts         book structure, numbering, cached HTML, \ref placeholders → "Lemma 1.2.3"
src/store.ts        saving: validation, atomic batches, history, reference graph
src/auth.ts         editor password login (signed session cookie)
src/views/          HTML templates (reader and editor)
public/static/      CSS, knowl.js (click-to-expand), editor.js (preview & save)
migrations/         database schema (see comments in 0001_init.sql)
seed/seed.sql       placeholder book
test/               automated tests (npm test)
```

Changed the LaTeX renderer? Bump `RENDER_VERSION` in `src/book.ts`; all cached HTML is then re-rendered
automatically on the next page view.
