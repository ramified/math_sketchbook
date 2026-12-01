# Small problems implementation report

## Files changed

- `src/types.ts`, `src/index.ts`, `src/auth.ts` add the private-reading middleware, `noindex` responses, and deployment-specific session cookies and signatures. GRH retains its existing default cookie name and signature prefix.
- `wrangler.toml`, `package.json`, `seed/seed-problems.sql` configure the `problems` Worker and D1 binding, add its npm commands, and seed a local placeholder chapter and general macros.
- `scripts/export-remarks.mjs`, `scripts/backup-d1.mjs` accept `--db` and `--env`. Small problems remark exports go to `private/small-problems/`, and their generated follow-up commands keep both flags.
- `docs/CONVENTIONS.md`, `docs/conventions/grh.md`, `docs/conventions/small-problems.md` separate the writing conventions. Every original nonblank line appears verbatim exactly once across those files. The finite-group and arithmetic chapter structure moved with the GRH rules for that material.
- `docs/GUIDE.md`, `.gitignore` document the setup and ignore `private/`.
- `test/private-read.test.ts` exercises authenticated and unauthenticated routes, login and logout, `noindex`, the public default, and session separation.
- This report records the acceptance results.

## Wrangler assets and script audit

Wrangler 4.166.0 inherits `[assets]` into named environments. Its `normalizeAndValidateAssets` function uses the inheritable configuration path. The `problems` dry run read the same 91 files from `public` as the top-level dry run, so `wrangler.toml` keeps a single `[assets]` section.

The audit of `scripts/*.mjs` found no other `grh-notes` occurrences. The two updated scripts refer to it in their documented defaults and default argument values.

## Results

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm test` | 56 passed, 0 failed |
| `npx wrangler deploy --dry-run --outdir .wrangler/dry-top` | Passed using the temporary workspace mapping |
| `npx wrangler deploy --dry-run --env problems --outdir .wrangler/dry-problems` | Passed using the temporary workspace mapping |
| `git status --short` and `git diff --check` | No implementation files under `private/` or new SQL outside `seed/`. The pre-existing untracked `scripts/fix-remarks-2026-12-01.sql` is unrelated. |
| `npm run setup:problems` | Passed all eight local migrations and both seed files |
| Local backup and remarks smoke checks | Passed using `--db small-problems --env problems` |

Both dry runs initially stopped because esbuild could not enumerate the workspace's parent directory `C:\Users\bbh8149` in the sandbox. Both commands passed after mapping the same workspace to a temporary drive root. The drive mapping was removed. The top-level command printed Wrangler's expected warning about selecting an environment explicitly.

## Open items

The `problems` database ID is still the specified placeholder. Cloudflare provisioning, setting the editor password, and deployment remain for the main session. No remote commands ran and no changes were committed.

## Full command output

### npm run typecheck

```text

> grh-notes@0.1.0 typecheck
> tsc --noEmit
```

### npm test

```text

> grh-notes@0.1.0 test
> node --test "test/*.test.ts"

✔ production without a (long enough) password fails closed (25.6384ms)
✔ dev bypass only on localhost (0.6145ms)
✔ password check (12.7536ms)
✔ valid session is accepted; missing, forged, expired or old-password sessions are rejected (4.9417ms)
✔ tags avoid 0 O 1 I L; aliases never look like tags (14.7154ms)
✔ Motivation is a result type with a display name (0.82ms)
✔ appendices are numbered independently and follow ordinary chapters (1.0977ms)
✔ macros: renewcommand of built-ins, multi-line, errors isolated (12.2718ms)
✔ macros build (5.5171ms)
✔ text mode (5.2885ms)
✔ display math and environments (7.746ms)
✔ math errors become warnings (1.2915ms)
✔ alias rewriting (3.0702ms)
✔ bibliography (0.4516ms)
✔ commands named like Object.prototype members do not crash (1.1642ms)
✔ placeholder characters in the source are stripped (0.9323ms)
✔ javascript urls are not linked (1.0476ms)
✔ hyperref links its own text; aliases in it are rewritten (9.4036ms)
✔ includegraphics: local figures only, width and alt options (4.9334ms)
✔ inline math keeps touching punctuation on its line (2.7119ms)
✔ splitMacroDefs preserves supported definitions and their original comments (1.5273ms)
✔ splitMacroDefs splits same-line definitions only at the top level (0.3034ms)
✔ macrosUsed follows transitive dependencies in source order (0.4151ms)
✔ macrosUsed ignores TeX comments and keeps commands after an escaped percent (0.2315ms)
✔ buildPrompt omits a blank question and unused macro definitions (0.3838ms)
✔ buildPrompt includes citations, used macros, and the trimmed question (0.2063ms)
✔ private reading redirects pages and returns JSON for unauthenticated API requests (33.8598ms)
✔ private login and logout work without a session and include noindex (19.3632ms)
✔ private macros require a session signed for the configured cookie name (3.694ms)
✔ macros stay public unless PRIVATE_READ is exactly true (1.4483ms)
✔ migration preserves the legacy proof note and proof saves leave its column alone (57.1749ms)
✔ thread migration backfills first notes and non-empty replies with their original timestamps (15.6871ms)
✔ appending reopens done and closed remarks and deletion removes messages with foreign keys disabled (18.6541ms)
✔ remarks use current field sources and retain lost anchors after edits or proof deletion (16.9414ms)
✔ remark updates validate fields, are partial, and allow editor close and reopen (20.8279ms)
✔ remark routes require editor auth and public readers never query or render remarks (53.8997ms)
✔ parking preserves status and thread, while sending and replying reopen parked remarks (24.948ms)
✔ overview filters parked remarks and shows their collapsed action menu (21.7797ms)
✔ export excludes parked remarks and both outcome commands leave parked threads alone (17.1519ms)
✔ overview prioritizes both AI outcomes and shows only the latest message, with follow-up actions (15.0133ms)
✔ public footer links to the matching editor for result, section and chapter tags (23.4937ms)
✔ contextual editor links keep their destinations through login (33.0817ms)
✔ login restricts next destinations to same-site paths (29.022ms)
✔ editor navigation includes unlisted results and crosses chapter boundaries (28.0266ms)
✔ whole-section view renders drafts, KaTeX and editor blocks behind authentication (26.949ms)
✔ inline saves update only the selected TeX, refresh rendering and reject stale revisions (28.8829ms)
✔ unclear renders a block with math, paragraphs, lists and public references (20.0076ms)
✔ an unfinished unclear environment keeps its note out of public output (0.9898ms)
✔ removing the draft note preserves a bracketed start to its body (2.259ms)
✔ section folds and contents hide drafts without changing result numbers (4.2459ms)
✔ chapter and section introductions fold in page views and stay open in knowls (1.8575ms)
✔ result pages and knowls show the statement while draft proofs stay folded (0.842ms)
✔ result pages keep the context link for visible results (0.7227ms)
✔ reader opens cached unclear blocks at serve time with folding off (1.2481ms)
✔ proof-part paragraphs around an unclear block remain separate (2.1903ms)
✔ the store rejects invalid result, proof and dashboard understanding levels (1.5914ms)
ℹ tests 56
ℹ suites 0
ℹ pass 56
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2111.7147
```

### Top-level Wrangler dry run (passed from the mapped workspace)

```text

 ⛅️ wrangler 4.166.0
────────────────────
node.exe : ▲ [WARNING] Multiple environments are defined in the Wrangler
configuration file, but no target environment was specified for the deploy command.
In Zeile:1 Zeichen:1
+ & "C:\Program Files\nodejs/node.exe" "C:\Program Files\nodejs/node_mo ...
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : NotSpecified: (▲ ...oy command.:String) [], RemoteException
    + FullyQualifiedErrorId : NativeCommandError


  To avoid unintentional changes to the wrong environment, it is recommended to explicitly specify the target
environment using the `-e|--env` flag or CLOUDFLARE_ENV env variable.
  If your intention is to use the top-level environment of your configuration simply pass an empty string to the flag
to target such environment. For example `--env=""`.


✨ Read 91 files from the assets directory X:\public
Total Upload: 1400.34 KiB / gzip: 249.81 KiB
Your Worker has access to the following bindings:
Binding                             Resource
env.DB (grh-notes)                  D1 Database
env.ENVIRONMENT ("production")      Environment Variable
env.EDITOR_NAME ("admin")           Environment Variable

--dry-run: exiting now.
```

### Problems Wrangler dry run (passed from the mapped workspace)

```text

 ⛅️ wrangler 4.166.0
────────────────────
✨ Read 91 files from the assets directory X:\public
Total Upload: 1400.34 KiB / gzip: 249.81 KiB
Your Worker has access to the following bindings:
Binding                                  Resource
env.DB (small-problems)                  D1 Database
env.ENVIRONMENT ("production")           Environment Variable
env.EDITOR_NAME ("admin")                Environment Variable
env.PRIVATE_READ ("true")                Environment Variable
env.SESSION_NAME ("small_problems")      Environment Variable

--dry-run: exiting now.
```

### git status --short

```text
warning: unable to access 'C:\Users\bbh8149/.config/git/ignore': Permission denied
warning: unable to access 'C:\Users\bbh8149/.config/git/ignore': Permission denied
 M .gitignore
 M docs/CONVENTIONS.md
 M docs/GUIDE.md
 M package.json
 M scripts/backup-d1.mjs
 M scripts/export-remarks.mjs
 M src/auth.ts
 M src/index.ts
 M src/types.ts
 M wrangler.toml
?? AGENTS.md
?? CLAUDE.md
?? docs/conventions/
?? implement_plan/tasks/2026-12-01-fix-remarks.details.md
?? implement_plan/tasks/2026-12-01-fix-remarks.md
?? implement_plan/tasks/2026-12-01-fix-remarks.md.report.md
?? implement_plan/tasks/2026-12-01-remarks.md
?? implement_plan/tasks/2026-12-01-small-problems-book.details.md
?? implement_plan/tasks/2026-12-01-small-problems-book.md
?? implement_plan/tasks/2026-12-01-small-problems-book.md.report.md
?? public/static/figures/lemniscate-growth.svg
?? scripts/check-fix-remarks-2026-12-01.mjs
?? scripts/fix-remarks-2026-12-01.sql
?? scripts/plot-lemniscate-growth.mjs
?? seed/seed-problems.sql
?? test/private-read.test.ts
```

### git diff --check

```text
warning: in the working copy of '.gitignore', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'scripts/backup-d1.mjs', LF will be replaced by CRLF the next time Git touches it
```

### npm run setup:problems

```text

> grh-notes@0.1.0 setup:problems
> npm run db:migrate:local:problems && npm run db:seed:local:problems


> grh-notes@0.1.0 db:migrate:local:problems
> wrangler d1 migrations apply small-problems --local --env problems


 ⛅️ wrangler 4.166.0
────────────────────
Resource location: local

Use --remote if you want to access the remote instance.

Migrations to be applied:
┌────────────────────────────┐
│ name                       │
├────────────────────────────┤
│ 0001_init.sql              │
├────────────────────────────┤
│ 0002_unlisted_results.sql  │
├────────────────────────────┤
│ 0003_motivation_type.sql   │
├────────────────────────────┤
│ 0004_appendix_chapters.sql │
├────────────────────────────┤
│ 0005_understanding.sql     │
├────────────────────────────┤
│ 0006_ai_remarks.sql        │
├────────────────────────────┤
│ 0007_remark_threads.sql    │
├────────────────────────────┤
│ 0008_parked_remarks.sql    │
└────────────────────────────┘
? About to apply 8 migration(s)
Your database may not be available to serve requests during the migration, continue?
🤖 Using fallback value in non-interactive context: yes
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 20 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ 🕒️    │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ 🕒️    │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ 🕒️    │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ 🕒️    │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ 🕒️    │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ 🕒️    │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ 🕒️    │
└────────────────────────────┴────────┘
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 2 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ ✅     │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ 🕒️    │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ 🕒️    │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ 🕒️    │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ 🕒️    │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ 🕒️    │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ 🕒️    │
└────────────────────────────┴────────┘
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 9 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ ✅     │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ ✅     │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ 🕒️    │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ 🕒️    │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ 🕒️    │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ 🕒️    │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ 🕒️    │
└────────────────────────────┴────────┘
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 2 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ ✅     │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ ✅     │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ ✅     │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ 🕒️    │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ 🕒️    │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ 🕒️    │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ 🕒️    │
└────────────────────────────┴────────┘
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 5 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ ✅     │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ ✅     │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ ✅     │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ ✅     │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ 🕒️    │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ 🕒️    │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ 🕒️    │
└────────────────────────────┴────────┘
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 4 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ ✅     │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ ✅     │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ ✅     │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ ✅     │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ ✅     │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ 🕒️    │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ 🕒️    │
└────────────────────────────┴────────┘
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 8 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ ✅     │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ ✅     │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ ✅     │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ ✅     │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ ✅     │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ ✅     │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ 🕒️    │
└────────────────────────────┴────────┘
🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 2 commands executed successfully.
┌────────────────────────────┬────────┐
│ name                       │ status │
├────────────────────────────┼────────┤
│ 0001_init.sql              │ ✅     │
├────────────────────────────┼────────┤
│ 0002_unlisted_results.sql  │ ✅     │
├────────────────────────────┼────────┤
│ 0003_motivation_type.sql   │ ✅     │
├────────────────────────────┼────────┤
│ 0004_appendix_chapters.sql │ ✅     │
├────────────────────────────┼────────┤
│ 0005_understanding.sql     │ ✅     │
├────────────────────────────┼────────┤
│ 0006_ai_remarks.sql        │ ✅     │
├────────────────────────────┼────────┤
│ 0007_remark_threads.sql    │ ✅     │
├────────────────────────────┼────────┤
│ 0008_parked_remarks.sql    │ ✅     │
└────────────────────────────┴────────┘

> grh-notes@0.1.0 db:seed:local:problems
> wrangler d1 execute small-problems --local --env problems --file seed/seed-problems.sql && wrangler d1 execute small-problems --local --env problems --file seed/dev-user.sql


 ⛅️ wrangler 4.166.0
────────────────────
Resource location: local

Use --remote if you want to access the remote instance.

🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 3 commands executed successfully.
[
  {
    "results": [],
    "success": true,
    "meta": {
      "duration": 0
    }
  },
  {
    "results": [],
    "success": true,
    "meta": {
      "duration": 0
    }
  },
  {
    "results": [],
    "success": true,
    "meta": {
      "duration": 0
    }
  }
]

 ⛅️ wrangler 4.166.0
────────────────────
Resource location: local

Use --remote if you want to access the remote instance.

🌀 Executing on local database small-problems (REPLACE-WITH-ID-FROM-wrangler-d1-create) from .wrangler\state\v3\d1:
🌀 To execute on your remote database, add a --remote flag to your wrangler command.
🚣 1 command executed successfully.
[
  {
    "results": [],
    "success": true,
    "meta": {
      "duration": 0
    }
  }
]
```

### Local backup smoke check

```text
Backed up 11 public tables to C:\Users\bbh8149\xiaoxiang_zhou\structured\github\math_sketchbook\private\small-problems\verification-backup.
```

### Local remark export smoke check

```text
Verified export of 0 open remark(s) into private/small-problems/2026-12-01-remarks.md.
Verified both generated follow-up commands retain the database and environment.
```

### Initial top-level dry run in the original workspace path

```text

 ⛅️ wrangler 4.166.0
────────────────────
node.exe : ▲ [WARNING] Multiple environments are defined in the Wrangler
configuration file, but no target environment was specified for the deploy command.
In Zeile:1 Zeichen:1
+ & "C:\Program Files\nodejs/node.exe" "C:\Program Files\nodejs/node_mo ...
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : NotSpecified: (▲ ...oy command.:String) [], RemoteException
    + FullyQualifiedErrorId : NativeCommandError


  To avoid unintentional changes to the wrong environment, it is recommended to explicitly specify the target
environment using the `-e|--env` flag or CLOUDFLARE_ENV env variable.
  If your intention is to use the top-level environment of your configuration simply pass an empty string to the flag
to target such environment. For example `--env=""`.



X [ERROR] Build failed with 2 errors:

  X [ERROR] Cannot read directory "../../../..": Access is denied.


  X [ERROR] Could not resolve
"C:\\Users\\bbh8149\\xiaoxiang_zhou\\structured\\github\\math_sketchbook\\src\\index.ts"




🪵  Logs were written to
"C:\Users\bbh8149\xiaoxiang_zhou\structured\github\math_sketchbook\.wrangler\small-problems-dry-top.debug.log"
```

### Initial problems dry run in the original workspace path

```text

 ⛅️ wrangler 4.166.0
────────────────────

node.exe : X [ERROR] Build failed with 2 errors:
In Zeile:1 Zeichen:1
+ & "C:\Program Files\nodejs/node.exe" "C:\Program Files\nodejs/node_mo ...
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : NotSpecified: (X ...h 2 errors::String) [], RemoteException
    + FullyQualifiedErrorId : NativeCommandError


  X [ERROR] Cannot read directory "../../../..": Access is denied.


  X [ERROR] Could not resolve
"C:\\Users\\bbh8149\\xiaoxiang_zhou\\structured\\github\\math_sketchbook\\src\\index.ts"




🪵  Logs were written to
"C:\Users\bbh8149\xiaoxiang_zhou\structured\github\math_sketchbook\.wrangler\small-problems-dry-problems.debug.log"
```
