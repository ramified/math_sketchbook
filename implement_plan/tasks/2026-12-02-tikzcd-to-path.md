# tikzcd renderer: rounded connecting arrows (`to path`)

## Goal

Draw the bent connecting arrow of a long exact sequence (snake style) on the site. Be economical, about 8 minutes.

## Files to change (nothing else)

- `src/tikzcd.ts`: parse the two new arrow options below.
- `public/static/tikzcd.js`: draw them.
- `test/tikzcd.test.ts`: parser tests.
- `docs/GUIDE.md`: one line in the part on tikzcd.
- `src/book.ts` `RENDER_VERSION` + 1 (cached HTML holds the arrow data). Leave `ASSET_VERSION` at "21" → set it to "22".

## Syntax

1. `rounded corners` (default 4pt, the TikZ default) and `rounded corners=Npt`. 10pt = 1em of the node font.
2. `to path={...}` for this family only. Whitespace is free; anything else goes to `unsupported` with the exact text:
   - segments `--`, `|-`, `-|`, each followed by a point. The path starts at the start node, as in TikZ.
   - points `(\tikztostart)`, `(\tikztotarget)`, `(\tikztostart.<anchor>)`, `(\tikztotarget.<anchor>)`, each optionally with
     `[xshift=<len>,yshift=<len>]` just after the `(`. Anchors: east, west, north, south, center. Lengths in pt, em or ex
     (1ex = .4306em), possibly negative. Positive y is up, as in TikZ.
   - `\tikztonodes` at most once, after a point, optionally preceded by `[near end]`, `[near start]` or `[pos=N]`.

Two examples that must work (the second is the editor's own export style):

```
\begin{tikzcd}[row sep=2.8em]
0 & A & B & C \\
{} & A' & B' & 0
\arrow[from=1-1, to=1-2]
\arrow["\cong", from=1-2, to=1-3]
\arrow["0", from=1-3, to=1-4]
\arrow[rounded corners, "{\delta}"{description, pos=0.75}, to path={ -- ([xshift=2ex]\tikztostart.east) |- ([xshift=-2ex,yshift=1.4em]\tikztotarget.west) \tikztonodes -| ([xshift=-2ex]\tikztotarget.west) -- (\tikztotarget)}, from=1-4, to=2-2]
\arrow[from=2-2, to=2-3]
\arrow[from=2-3, to=2-4]
\end{tikzcd}
```

and the same with `yshift=-1.1em`, no `pos`, and the label before `to path`.

## Drawing

- Anchors east and west lie on the node's math axis height (where arrows already attach) at the padded node edge.
  north and south are the padded top and bottom, in the middle. A bare `(\tikztostart)` or `(\tikztotarget)` is clipped
  at the node border on the line towards the neighbouring point, as existing arrows are.
- `|-` goes vertically first, then horizontally; `-|` the other way. Skip zero-length pieces.
- Round every corner with the radius, smaller when a leg is too short. The last leg keeps enough straight length for the head.
- Head, tail, dash, colour and `crossing over` work as on other arrows. Head direction = last leg.
- Label: on the segment before `\tikztonodes`. As in TikZ, on `|-` and `-|` the position .5 is the corner, so .75 is the
  middle of the second leg. Default pos .5. Side rule, `description` gap and label measurement as for existing arrows.
- The diagram's box must include the whole path, so that nothing is clipped or overlapped.
- Other arrows must come out exactly as before.

## Acceptance

- `npm test` and `npm run typecheck` pass.
- Do not run git, wrangler or a browser. The main session takes the screenshots.
