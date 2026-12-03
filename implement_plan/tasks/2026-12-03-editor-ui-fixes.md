# Editor UI: source box height, proof frame width, remark links, pins

## Goal

Four fixes on the editor pages. Public reader pages must not change. Do not touch any database content.
Keep the code small; reuse what exists (knowl.js, pinboard.js, `renderTex`, `ctx.book.byTag`).

## Files that may change

`public/static/editor.css`, `public/static/editor.js`, `public/static/pinboard.js`, `public/static/style.css` (only pin rules),
`src/views/editor.ts`, `src/views/layout.ts`, `src/index.ts`, `src/store.ts`, `src/types.ts`, `src/html.ts`, existing files in
`test/` (or one new test file), `docs/GUIDE.md` (a few lines). `ASSET_VERSION` + 1. `RENDER_VERSION` unchanged.

## 1. Source box (`.tex-source > textarea`, everywhere `texPair` is used)

- Grows with its content, on load and while typing. Minimum: today's 10rem. Maximum: 80vh, then it scrolls inside.
- Use CSS `field-sizing: content`; where unsupported (`!CSS.supports("field-sizing", "content")`), a small JS fallback.
- A manual drag of the resize handle wins: after it, no automatic resizing of that box, and the user can go above 80vh.
- Typing must not make the page jump. Programmatic value changes (inline reading form, restored revision, added proof) size correctly.
- Width > 800px: `.tex-source` is sticky (`align-self: start`, small top offset), so it stays visible beside a long preview.
  It must not be covered by the sticky save bar: keep 80vh max and check the bar's height. Not sticky in one column.

## 2. Proof frame

- Width > 800px: the whole `#edit-form` (metadata, Statement, Proofs with their fieldsets, Add proof, save bar) is as wide
  as the two-column row is today. The proof fieldset is one unbroken frame around its metadata, two columns and buttons.
  Remove the "cover the outline" rule and the negative margins where they are no longer needed.
- The section-edit form gets the same. `.setting-form` stays narrow. The whole-section page
  (`/edit/section/<tag>/read`) keeps its reading width, and its inline edit row stays wide as today.
- Breadcrumb, prev/next and remarks panel on the result/section edit page: aligned with the left edge of the form;
  remarks panel text stays readable (max-width about 52rem).
- No horizontal page scroll at 1920, 1280, 801, 800 and 375 px.

## 3. Remark links and math

On the result-edit page, the whole-section page and the overview `/edit/remarks`, including remarks loaded by JS:

- Remark header: the target tag is a link. On a page that shows the target, it scrolls there: the result heading, the
  statement, the proof (by `proof_id`), or the intro. Otherwise it goes to the target's edit page. On the result-edit page
  a `general` remark may keep its plain field label; statement and proof remarks link to that box on the page.
  Use the label from the book too when known, as the overview does ("Lemma 1.3.1 — 8JT5").
- Message bodies (both authors): a bare tag or `\ref{TAG}`/`\hyperref[TAG]{words}` becomes a link to `/tag/TAG` in a new tab
  (`rel="noopener"`), with the result's label and title as tooltip, **only if the tag or alias exists in this book**.
  Bare tags: whole-word, case-sensitive, the exact 4-character tag format of `src/tags.ts`. Not inside math or inside a longer word.
  Aliases only through `\ref`/`\hyperref`.
- Message bodies: `$...$`, `\(...\)`, `\[...\]` and `$$...$$` are rendered with KaTeX using the book macros. On a KaTeX error,
  or an unmatched `$`, show the source text unchanged. Line breaks of the message are kept. Everything else stays plain
  text: message text must be HTML-escaped (no Markdown, no raw HTML, only links as above).
- Render on the server: one helper, used by the overview and by the JSON remark API (e.g. a `body_html` per message).
  The raw `body` stays available for "Correct original note" and for exports. `.remark-quote` stays raw source.
- Remark quotes, anchors and the export script must keep working exactly as before.

## 4. Pins on editor pages

- Load `pinboard.js` on: the result-edit page, the section-edit page and the whole-section page. Not on settings, history,
  the editor home or `/edit/remarks` (a layout option, default as today).
- Same storage and board as the public pages. Keys of results, formulas and figures must equal the keys on the public pages,
  so that a pin made on one side shows as pinned on the other. For formulas the key uses the result tag when there is one, else
  `location.pathname`; on editor pages derive it from the tag, with intros keyed as on the public page of that section
  (check what URLs that page has). Card links must go to public URLs (`/tag/TAG`…), not to `/edit/...`.
- Whole-section page: pin result, formula and figure, as on public pages. Result edit page: formulas and figures inside
  `.preview`, plus one button beside the page's tag in the breadcrumb that pins/unpins the result. Its card must look like
  a result pinned on the public page (saved content; fetch the public page, `/tag/TAG`, and build the snapshot from it).
- Previews are re-rendered often: add the buttons after each re-render (MutationObserver, debounced, no endless loop), no duplicates.
- Pin buttons, hosts and snapshots must not contain or disturb editor parts: exclude `.reading-controls`, forms, textareas,
  Edit buttons and remark parts from cards and from "Copy for AI" text.
- Must not break: selecting text in preview or reading view to make a remark (computed text, offsets and highlight positions
  unchanged by pin nodes), click on a displayed formula in the reading view, Ctrl+S, the unsaved-changes guard, tikzcd drawing.
- The board must not cover the save bar's buttons or the source box so that they cannot be used; it can be closed as on public pages.

## Constraints

- The GitHub repository is public: no content of the private book in code, tests or docs. Tests use invented text.
- Do not run git, wrangler or a browser, do not deploy. No new dependencies.
- Style like the surrounding code; English UI text.

## Acceptance

- `npm test` and `npm run typecheck` pass.
- New tests: message rendering (escaping of `<script>`, known and unknown tag, tag inside math, `\ref` alias, bad math,
  unmatched `$`, line breaks); layout loads the pinboard only on the listed editor pages and on all reader pages.
- Write a short report in `implement_plan/tasks/2026-12-03-editor-ui-fixes.details.md` (what changed, open doubts).
  The main session checks the pages in a browser.
