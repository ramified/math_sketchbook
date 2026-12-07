Dragging touch selection handles now updates the “Remark for AI” quote without focusing the source textarea. Tapping the offer opens the composer with the latest quote. Mouse selections still mirror into the source.

### Files changed

- [editor.js](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/public/static/editor.js:359) updates the offer on `selectionchange`.
- [layout.ts](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/src/views/layout.ts:14) bumps the asset version to 29.
- [Task report](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-12-08-remark-selection-touch.details.md) records the changes and manual test steps.

### Tests

`npm run typecheck`, `npm test` (81 passed), and `node --check public/static/editor.js` all passed. A simulated selection check also passed.

**Open issue** — Native selection handles and composer tapping still need a manual check on iPad Safari.