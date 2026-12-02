# tikzcd renderer: prototype

## Goal

A prototype that draws `tikzcd` environments with KaTeX and SVG, so the editor can compare it with real LaTeX output
before deciding. It is NOT wired into the site. You have about 9 minutes of wall time: be economical.

## Files to create (edit nothing else)

1. `src/tikzcd.ts`
   - `parseTikzcd(src)` returns `{ rows, arrows, options, unsupported: string[] }`.
   - `renderTikzcd(src, renderMath: (tex: string) => string): { html: string; unsupported: string[] }`.
   - Must run under plain `node` type stripping (no enums, namespaces or parameter properties). No new dependencies.
2. `public/static/tikzcd.js`: plain browser script. Finds every `.tikzcd`, measures, draws. Exposes
   `window.drawTikzcd(root)`; redraws on resize and after `document.fonts.ready`.
3. `public/static/tikzcd.css`: styles for it (separate file for now). Draw with `currentColor` so dark mode works.
4. `private/tikzcd-prototype/build.mjs`: reads `cases.mjs` (given; do not edit), renders with KaTeX
   (`displayMode: false`, `throwOnError: true`), writes `private/tikzcd-prototype/out/<id>.html`, one standalone
   page per case. White page, black text, 24px padding, diagram at top left, base font size 18px. Link KaTeX css as
   `../../../public/katex/katex.min.css` and our css/js likewise (pages are opened with `file://`).
5. `test/tikzcd.test.ts`: `node --test` parser tests, a few per feature.

## Architecture

- Server: CSS grid of cells, node math centred in its cell (zero-width empty cells are kept), plus every label as an
  absolutely positioned KaTeX span, plus the arrow list as escaped JSON in a data attribute.
- Browser: measure node boxes, put an SVG over the grid, draw shafts, heads and labels.
- Follow tikz-cd geometry. At font size f (1em = 10pt in tikz-cd):
  row sep 1.8em, column sep 2.4em (tiny .45/.6, small .9/1.2, scriptsize .67/.9, large 2.7/3.6, huge 3.6/4.8, or an
  explicit length), cell inner sep about .3em horizontally and vertically, node labels in text style, arrow labels in
  script style, rule thickness .04em, rounded caps. Nodes in a row are aligned on the math axis, as in tikz-cd
  (the axis line of all nodes in a row is at the same height), not by box centre.
- Arrows run on the line joining the two node anchors (on the math axis) and are clipped at the node rectangle
  plus inner sep. So arrows in one row are exactly horizontal.
- Head shape: the Computer Modern `\rightarrow` head (two curved barbs, about .14em half-height; make it a filled or
  stroked path that looks like the TeX one), not a solid triangle. Tail and head always have solid strokes, even
  when the shaft is dashed.
- The label is at `pos` (default .5) beside the shaft, on the left of the direction of travel by default, on the right
  with `'` or `swap`. Gap: the label box, with inner sep about .3ex, just touches the shaft (tikz `auto` anchors). For a slanted
  arrow use the closest corner, as tikz does, so the label stays near the shaft.

## Syntax to support

- `\begin{tikzcd}[opts]`, rows by `\\`, cells by `&`, braces protected; `[2pt]`-style extra row gap after `\\`.
- `\arrow[...]` and `\ar[...]`: with `from=r-c, to=r-c` (quiver) or inside a cell with directions made from `r l u d`.
- Labels `"tex"`, `"tex"'`, with options after the label either braced `{description, pos=0.3}` or bare (`"x" description`).
  Label options: `description`, `swap`, `pos=`, `near start`, `near end`, `anchor=center`, colour.
  A `description` label sits on the shaft with a gap in the shaft (mask, so any background works).
- Arrow options: `hook`, `hook'`, `two heads`, `tail`, `maps to` / `mapsto`, `equals` / `equal` / `Rightarrow`, `dashed`,
  `dotted`, `no head`, `draw=none`, `crossing over` (gap in the arrows drawn before it), `shift left=N`,
  `shift right=N` (N default 1, unit .56ex as in tikz-cd), `curve={height=Npt}` (quiver: sign as in quiver, negative bends to the left of travel), `bend left=N`,
  `bend right=N`, named colours, `swap`.
- Anything else goes into `unsupported` with the exact text. Never drop it silently.

Quiver's definition, for reference: `curve={height=h}` uses control points at 1/5-type offsets via
`let \p1=...; to path: (A) .. controls ($(A)!0.25!(B)+perp*h$)`-style bezier. Match `quiver.sty` in
`C:/Program Files/MiKTeX/tex/latex/quiver/quiver.sty` if readable, otherwise a cubic with both
controls offset by `height` at .25 and .75.

## Acceptance

- `node private/tikzcd-prototype/build.mjs` writes 10 pages and reports no unsupported option.
- `node --test test/tikzcd.test.ts` passes; `npm run typecheck` passes.
- Do not run git, wrangler, or any browser. The main session takes the screenshots.

## 返工 1 (2026-12-02)

The prototype is good. Fix these differences from real tikz-cd (compare `private/tikzcd-prototype/ref/<id>.png`,
drawn by LaTeX at 36 px per em, with `private/tikzcd-prototype/shots/<id>.png`, yours at the same scale).
The sizes in the first spec were wrong; the values below come from tikzlibrarycd.code.tex lines 529-538.
Edit only the files created before. Do not run git or a browser. Keep it economical, about 9 minutes.

1. Cell padding: inner xsep 1ex, inner ysep 0.85ex, with 1ex = .4306em of the node font. Use it for the grid
   cell padding and for arrow clipping alike (separate x and y).
2. Label inner sep: 0.5ex of the label's own font (script size, about .7em), both sides, also for `description`.
   Check that `crossing over` clearance stays 1.5ex.
3. Vertical position of labels: alpha, beta, gamma (06), p_2 (04), psi (10) sit too low beside vertical arrows.
   With `line-height: 0` the span rectangle is not the formula's box. Measure the real TeX box, for example the
   union of the `.katex-html .strut` rectangles (their height + depth is the box of each base; width from
   the `.base` rectangles). Use the same measurement for node boxes. tikz's box is the tight TeX box of
   the formula, so a short `\alpha` must be centred on the arrow's midpoint. KaTeX struts may be exactly that; verify.
4. Arrowheads, hooks, tails and two-heads are too small. Match the `cm to`, `cm double to`, `cm right hook` definitions and
   `tikzcd to` in tikzlibrarycd.code.tex (read it, and pgflibraryarrows.meta.code.tex under
   C:/Program Files/MiKTeX/tex/generic/pgf/libraries/ if readable). Measure head and hook size in ref pictures
   07 and 05 (Node can decode PNG with zlib) and match within 10%.
5. Dotted: tikz `dotted` is on = line width, off = 2pt (.2em at 10pt) (check whether tikz-cd overrides it). Dashed: on 7 line widths,
   off 4 line widths.
6. Dash or dot patterns must stop at the head the way tikz does.

Acceptance: the same three commands as before pass, and `build.mjs` regenerates all pages.
