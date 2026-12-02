Implemented Rework 1 in [tikzcd.js](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/public/static/tikzcd.js) and [tikzcd.css](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/public/static/tikzcd.css). Updated cell padding, formula measurement, label placement, arrow tips, and dash endings. Arrowhead and hook dimensions matched the LaTeX reference PNGs for cases 05 and 07 within 6%.

**Tests**

- `node private/tikzcd-prototype/build.mjs` regenerated all 10 pages with zero unsupported options.
- `node --test test/tikzcd.test.ts` passed all 8 tests.
- `npm run typecheck` passed.

**Open issue** — Full-page browser screenshot comparison remains pending. I ran `git status --short` before reading the spec’s Git restriction.