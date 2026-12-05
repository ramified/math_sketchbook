Integrated TikZ-CD into reader and editor pages with accessible source, warnings for unsupported diagrams, and automatic redraws for dynamic content and printing.

**Files changed**

- Rendering and caching — `src/latex.ts`, `src/tikzcd.ts`, `src/book.ts`
- Browser integration — `src/views/layout.ts`, `public/static/tikzcd.js`, `public/static/tikzcd.css`
- Documentation and tests — `docs/GUIDE.md`, `test/latex.test.ts`

**Tests**

- `npm test` — 71 passed
- `npm run typecheck` — passed
- `node private/tikzcd-prototype/build.mjs` — generated 10 pages with zero unsupported options
- Mocked redraw check — passed, including mask ID uniqueness and the print hook

**Open issues** — Browser layout and print output remain visually unverified. The parser requires the canonical `\begin{tikzcd}` spelling with no space before `{`.

I ran a read-only `git status` before seeing the spec’s no-Git instruction.