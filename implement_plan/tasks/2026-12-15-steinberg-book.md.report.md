Implemented the private Steinberg book configuration, per-editor logins and attribution, numbered equations with `\eqref`, and the requested text-mode LaTeX commands. Equation numbers are computed when pages are served. A regression test confirmed that moving a section renumbers its equations without changing the cached statement HTML.

**Files changed**

- `src/` — `auth.ts`, `book.ts`, `index.ts`, `latex.ts`, `store.ts`, `types.ts`, and `views/{editor,layout,reader}.ts`
- `public/static/` — `editor.js`, `proofparts.js`, `style.css`
- Deployment and docs — `wrangler.toml`, `package.json`, `.claude/launch.json`, `seed/seed-steinberg.sql`, `docs/GUIDE.md`
- Tests — `auth.test.ts`, `latex.test.ts`, `private-read.test.ts`, `remarks.test.ts`

**Tests**

- `npm run typecheck` passed.
- `npm test` passed all 98 tests.
- `npx wrangler deploy --dry-run --env steinberg` and `npx wrangler deploy --dry-run` were blocked by Windows sandbox filesystem permissions. The approval service rejected the retry requests before execution.

**Implementation decisions and open issues.** Labelled `flalign`, `eqnarray`, and `multline` use KaTeX’s supported `align` or `gather` layouts. The first occurrence of a duplicate label owns the link, and later automatically numbered rows still advance the chapter counter. The Steinberg database ID remains a placeholder.