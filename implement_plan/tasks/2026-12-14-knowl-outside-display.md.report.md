Knowls now open directly below the full KaTeX display or TikZ diagram, including displays inside list items. Inline math references follow the surrounding text’s placement rules.

**Files changed**

- `public/static/knowl.js` — formula-aware placement
- `src/views/layout.ts` — asset version bumped to 35
- `test/knowl.test.ts` — dependency-free placement regression test

**Tests**

- `node --test --test-isolation=none "test/*.test.ts"` — 85 passed
- `node --check public/static/knowl.js` — passed
- `npm run typecheck` — passed initially. The final run failed at `src/auth.ts:179` because a concurrent edit omitted the required `ignoreBOM` option.

**Open issues** — The auth type error and the browser check assigned to the main session.

I ran a read-only `git status` before reading the spec’s no-Git instruction.