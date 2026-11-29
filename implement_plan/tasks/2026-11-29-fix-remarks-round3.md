# Spec: remark round 3 + example placement (29 Nov 2026)

Implementer: codex-writer, two **parallel runs** (Part C and Part D). Reviewer/applier: Claude.
**Read `docs/CONVENTIONS.md` first** — note the two rules added today: examples go **directly after the result
they illustrate**, and essential examples are **listed** (labelled), not hidden behind a link.

Remark threads: `implement_plan/tasks/2026-11-29-remarks.md`. Baseline: `backup-before-fix-remarks-6-17-2026-11-29.sql`
does NOT yet contain the round-2 fixes — export a fresh baseline is not allowed for you (no remote access), so
build the baseline as: load `backup-before-fix-remarks-6-17-2026-11-29.sql`, then apply
`scripts/fix-remarks-A-2026-11-29.sql` and `scripts/fix-remarks-B-2026-11-29.sql` (this reproduces the live
state; remark-message rows may differ, ignore them). Guard on the revisions in that state.

Same rules as `scripts/fix-remarks-A-2026-11-29.sql` (guards, revisions with store.ts snapshot keys, NULL
caches, refs rebuilt with the site renderer, `needs_rebuild`, updated_by `'codex'`). Part C timestamps
`'2026-11-29 18:00:00'`, op id `fix-remarks-C-2026-11-29`, new tags start with `P`; Part D `'2026-11-29 18:30:00'`,
`fix-remarks-D-2026-11-29`, new tags start with `Q`. Tags never contain 0, O, 1, I, L. Files:
`scripts/fix-remarks-{C,D}-2026-11-29.sql`, `scripts/check-fix-remarks-{C,D}-2026-11-29.mjs`, reports
`implement_plan/tasks/2026-11-29-fix-remarks-{C,D}.md.report.md` with full new TeX and an `ai_reply` per remark.
Both scripts must apply on the baseline in either order. No remote DB, no deploy, no commit. Do not touch remark
tables. Do not touch remark #11 / KC27 / MA26 (the editor will fix it himself).

Numbering: moving or listing results changes reader numbers. That is expected; just make sure no `\ref` text
hard-codes a number (refs are by tag) and report which numbers changed.

## Part C — slopes examples and example placement (remarks #8, #9, #10 + audit)
- **#8 KB29**: the editor says the example MA23 is important and should stand out instead of being reached only
  via the link on "unique saturated sublattice". Make MA23 a **listed** example placed **directly after KB29**
  (keep a short pointer in KB29 if natural, but the example must stand on its own as a labelled result).
- **#9 KB27**: make the examples of MA24 **listed** and placed **directly after KB27**; split into separate
  labelled examples if that reads better (e.g. one computing the filtration of $\Z e_1\oplus\Z(3e_2)$, one showing
  each converse fails). The editor also asks: *are all the character lattices of simple Lie algebras semistable?*
  Answer: yes for every lattice $L$ in $\mathfrak h^*_\R$ stable under the Weyl group (root lattice, weight
  lattice, anything between) with the Weyl-invariant inner product (e.g. Killing form or its normalized multiple):
  the maximal destabilizing sublattice of KB29 is unique, hence invariant under every automorphism of $L$, hence
  its real span is a $W$-invariant subspace; $W$ acts irreducibly on $\mathfrak h^*_\R$ for a simple Lie algebra,
  so the span is $0$ or everything, so $L$ is semistable. More generally any lattice whose isometry group acts
  irreducibly is semistable. Add this as a listed example/proposition with proof right after the semistability
  material it needs (after KB29, since it uses uniqueness), with $A_2$ = KA24's $\Z[\zeta_3]$ as a concrete
  instance (its rotation by $\zeta_3$ acts irreducibly on $\R^2$ — consistent with KB2E). Check the definitions
  KB2x use (slope normalization, semistable = no sublattice of bigger slope) and match them.
- **#10 KB2C / MA25 figure**: redraw the number-line figure so the sublattices are drawn as stacked horizontal
  levels ordered by size: $L$ at the top, $\Z e_1$ in the middle, $\{0\}$ at the bottom ("bigger lattice is
  higher"), each level a segment over the $t$-interval where $L_{\ge t}$ equals it, with the jump points
  $t=-\ln3$ and $t=0$ marked on a common $t$-axis. Update `scripts/plot-hn-threshold-z-plus-3z.mjs` and
  regenerate the SVG. Place MA25 directly after KB2C (listed if it is essential — your call, justify).
- **Audit (all chapters)**: list every result of type `example` in the book with the result(s) it illustrates
  (by links/refs pointing to it or from it, and by content). Move each example to directly after the result it
  illustrates when it currently sits elsewhere (e.g. at the end of a section). Do not move examples that are
  part of a section's main computation in a deliberate order, and do not move across sections unless clearly
  wrong — report those cases instead. Report a table: tag, title, illustrates, old position, new position.

## Part D — Schwartz space and metaplectic group (remarks #18, #19)
- **#18 NA24**: remove "including $Df=f$ at order zero" (confusing). Keep the definition correct (the condition
  for every partial derivative $D$ including the identity is implicit in "every partial derivative of every order
  $\ge0$" — phrase it cleanly, e.g. "for every integer $N\ge0$ and every partial derivative $D$ (of any order,
  including $f$ itself)" is NOT wanted; simply "$\sup_x(1+|x|)^N|\partial^\alpha f(x)|<\infty$ for all $N\ge0$ and
  all multi-indices $\alpha$" is standard and clear).
- **#19 NA25**: give $\operatorname{Mp}_2(\R)$ a hidden (unlisted) definition, linked from its symbol. Then
  state the Weil representation concretely: generators of $\operatorname{Mp}_2(\R)$ (lifts of
  $w=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$, $n(b)=\begin{pmatrix}1&b\\0&1\end{pmatrix}$, and the diagonal
  $m(a)$, or a standard generating set) and the exact formulas for their action on $f\in\mathcal S(V)$, $\dim V=n$
  (e.g. $\omega(n(b))f(x)=e^{\pi i b|x|^2}f(x)$, $\omega(m(a))f(x)=|a|^{n/2}f(ax)$ up to the sign/character on
  the cover, $\omega(\tilde w)f=\gamma\,\widehat f$ with the explicit eighth root of unity $\gamma=e^{-\pi i n/4}$
  for the chosen lift), replacing "up to scalars". Then explain concretely why the two lifts of a matrix act by
  operators differing by $(-1)^n$ (e.g. the nontrivial element of the kernel of $\operatorname{Mp}_2\to\mathrm{SL}_2$
  is $\tilde w^4$ or the lift of $-1$, and compute its action: $\widehat{\widehat f}(x)=f(-x)$ and the scalar
  $\gamma^4=(-1)^n$, so the central element acts by $(-1)^n$ times...). **Get the normalizations right and
  consistent with KE22's Fourier transform $\widehat f(\xi)=\int f(x)e^{-2\pi i\langle x,\xi\rangle}dx$** and with
  KE2A / KE24 / KE27 (theta transformation $\theta(-1/\tau)=(\tau/i)^{n/2}\ldots$). If a fully explicit cocycle is
  too long, define $\operatorname{Mp}_2(\R)$ as the group generated by the operators themselves (the standard
  "group of unitary operators generated by…, a double cover of $\mathrm{SL}_2(\R)$" definition) — choose the
  cleanest correct route and say which in the report. Update KE2A only if it now contradicts NA25.
