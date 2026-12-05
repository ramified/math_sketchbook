# Connect the tikzcd renderer to the site

The renderer exists and its drawing is approved: `src/tikzcd.ts`, `public/static/tikzcd.js`, `public/static/tikzcd.css`,
`test/tikzcd.test.ts` (history: `2026-12-02-tikzcd-prototype.md`). Do not change how diagrams look.
Run time is limited to about 9 minutes. No git, wrangler, browser or network. Do not touch `private/` (except
running its build script), migrations, or any book content.

## Changes

1. `src/latex.ts`
   - A `tikzcd` environment renders through `renderTikzcd`, both as a bare environment and as the content of
     `\[…\]`, `$$…$$`, `displaymath`, `equation`/`equation*`. Text after the environment such as a full stop or
     comma is kept, displayed right after the diagram. Comments before it (quiver adds
     `% https://q.uiver.app/…`) and inside it are ignored; an escaped `\%` is kept.
     If other math stands beside it in the same display (for example `D = \begin{tikzcd}…`), show the source
     with a warning, as for unsupported options.
   - Output: `<div class="math-display">…</div>` around it, centred. Keep `.math-display` so remarks and highlights work.
   - Node and label math uses the same KaTeX options and the user's macros. A math error in one node gives the usual
     red error span and warning for that node only. `\ref` inside gives the usual warning.
   - Any unsupported option or a parse failure (missing node, arrow to a cell that does not exist): warning naming
     the exact text, and the source in `<pre class="tex-diagram">`, as today. Never a wrong picture.
   - `tikzpicture` and `xy` stay as they are.
   - All user text in the output is escaped. Colours must match a fixed list or a strict pattern: nothing from the
     source may reach a style or attribute unchecked.
2. Accessibility and no JavaScript: include the escaped source in `<details class="tikzcd-source">` with summary
   "Diagram source", hidden once the diagram is drawn. Without JavaScript the nodes and this source are visible.
   Labels are then hidden (as now). Give `.tikzcd` `role="img"` and an `aria-label` of "Commutative diagram: <source>".
3. `src/views/layout.ts`: load tikzcd.css and tikzcd.js (defer) on reader and editor pages; bump `ASSET_VERSION`.
4. `public/static/tikzcd.js`: redraw automatically for content inserted later (knowl boxes, pinboard cards, editor
   preview, `innerHTML` replacement) and for content that becomes visible later (`details`, hidden tabs, part picker).
   Use one MutationObserver plus one ResizeObserver; no endless loops (drawing must not trigger itself), no
   edits to knowl.js/pinboard.js/editor.js unless unavoidable. A pinned card copies `innerHTML` that was already drawn:
   redrawing a drawn copy must work and must not double anything. Mask ids must stay unique per page.
   Redraw on `beforeprint`. Wide diagrams scroll inside `.math-display` on phones; negative overflow must not be clipped
   (note `.math-display` has overflow hidden vertically).
5. `src/book.ts`: bump `RENDER_VERSION`.
6. `docs/GUIDE.md` lines 163-170: say tikzcd now works, the supported syntax, and what is not supported.
7. Tests in `test/latex.test.ts` for: bare and `\[…\]` forms, trailing punctuation, quiver comment line, macros in nodes,
   unsupported option falls back with a warning, HTML in a node or label is escaped, a hostile colour is rejected.

## Acceptance

`npm test`, `npm run typecheck`, `node private/tikzcd-prototype/build.mjs` all pass.
