# `\ref` and `\hyperref` inside `\text{...}` in math

## Goal

The editor wants reasons in a right-hand column of an aligned display, with links:

```
\begin{alignat*}{2}
2K\cdot\Gamma &= K\cdot f_*\Gamma' &&\qquad\text{by \ref{A234}(iii)}\\
&= f^*K\cdot\Gamma' &&\qquad\text{by the \hyperref[B234]{projection formula}}
\end{alignat*}
```

Today `Renderer.math` in `src/latex.ts` warns "\ref inside math is not supported" and KaTeX fails. Make it work.

## Behaviour

- Inside math (inline and display, all environments the renderer already passes to KaTeX), `\ref{T}`, `\ref{T1,T2}` (and the
  other names in `REF_MACROS`) and `\hyperref[T]{words}` are supported **when they sit inside a text-mode group**:
  `\text{...}`, `\textrm`, `\textit`, `\textbf`, `\mbox`, possibly nested braces and nested `$...$` inside the text.
  Outside text mode keep a clear warning (new wording: "\ref inside math works only inside \text{...}.") and the old output.
- Output: the link must be exactly what a `\ref`/`\hyperref` outside math produces after `fillRefs` in `src/book.ts`, i.e.
  the placeholder `REF_OPEN + tag (+ REF_SEP + html) + REF_CLOSE` in the cached HTML, so labels follow the current numbering
  and broken tags show as broken, as today. `\hyperref` words are rendered as text (math inside them as KaTeX).
- The visible KaTeX part (`.katex-html`) contains the link at the place of the macro, in the text font and size of the
  surrounding text. Alignment and spacing of `aligned`/`alignat`/`align*` columns must stay correct.
- The MathML part and the `annotation encoding="application/x-tex"` must not contain placeholders or HTML: the annotation keeps
  the original source (the pinboard "Copy for AI" reads it), the MathML text shows the tag.
- `refs` (the reference graph) gets these tags, like refs outside math. Invalid targets warn as today.
- Save-time alias replacement (`\ref{alias}` → `\ref{TAG}`) must also work inside math; check where it happens.
- The editor live preview must show the same as the saved page.
- Suggested approach (free to choose another): replace each macro by a unique marker text that KaTeX renders literally
  (e.g. a private-use character sequence with an index), render, then substitute markers in the HTML part by placeholders,
  and in MathML/annotation by the tag/source. Make sure markers never collide with user text and survive KaTeX escaping.

## Files

`src/latex.ts`, maybe `src/book.ts`, tests in `test/` (latex tests), `docs/GUIDE.md` (one line), `RENDER_VERSION` in
`src/book.ts` + 1 (cached HTML changes). Nothing else.

## Constraints

- The repository is public: tests use invented text and tags.
- Do not run git, wrangler, a browser; do not deploy. No new dependencies.

## Acceptance

- `npm test` and `npm run typecheck` pass.
- New tests: the example above (two links, alignment environment renders without warnings, placeholders only in the
  `.katex-html` part, annotation equals source); `\ref{A,B}` in text; `\hyperref` with math in its words; unknown tag goes
  through `fillRefs` as broken; `\ref` in math outside `\text` still warns; `refs` contains the tags; inline `$\text{see \ref{T}}$`.
- Short report in `implement_plan/tasks/2026-12-04-ref-inside-math-text.details.md`.
