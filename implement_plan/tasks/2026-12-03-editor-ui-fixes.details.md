# Editor UI fixes

- `public/static/editor.css`, `public/static/editor.js` and `src/views/editor.ts` give result and section forms the wide layout above 800 px. Source boxes fit their TeX, stay sticky in two columns and keep their chosen height after a manual resize. The save bar’s measured height reduces the available space for automatic sizing.
- `src/views/editor.ts`, `src/index.ts` and `src/types.ts` render remark messages for both the overview and the API. Remark headers link to the field on the current page or to the original remark on its edit page. Raw messages, quotes and offsets are still available.
- `public/static/pinboard.js`, `public/static/style.css` and `src/views/layout.ts` enable shared pins on the three content editor views. Intro formulas use the section or chapter’s `/tag/TAG` path. The result-edit breadcrumb fetches the saved reader page, and the editor keeps the save bar above the board when the board docks at the bottom. Asset version is 23. Render version is 8.
- `test/remarks.test.ts` covers escaped remark text, tag and alias resolution, math delimiters and fallbacks, field anchors and pinboard loading.

## Checks

- `npm test` passed all 77 tests.
- `npm run typecheck` passed.
- `node --check` passed for `editor.js` and `pinboard.js`.

## Browser handoff

The main session still needs to check the layout at 1920, 1280, 801, 800 and 375 px, along with resize and scroll behavior, remark selection, and pinboard interactions. The breadcrumb pin requires a working saved reader page. It shows an error when that page is unavailable, including for an unpublished result.

A read-only `git status --short` ran before the task spec’s Git restriction was read.
