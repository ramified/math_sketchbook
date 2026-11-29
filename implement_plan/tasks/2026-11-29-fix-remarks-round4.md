# Spec: remark round 4 (#20–#28) (29 Nov 2026)

Implementer: codex-writer, two **parallel runs** (Part E and Part F). Reviewer/applier: Claude.
**Read `docs/CONVENTIONS.md` first and follow it** — in particular: examples go **directly after the result they
illustrate**; essential examples are **listed**; hidden definitions = unlisted definitions linked from the term;
no reasoning inside definitions/statements; explicit displayed formulas rather than prose descriptions. All site
text English. Readers are bachelor students.

Remark threads: `implement_plan/tasks/2026-11-29-remarks.md`. Do **not** touch remark #11 / KC27 / MA26.

Baseline (reproduces the live state): load `backup-before-fix-remarks-CD-2026-11-29.sql`, then apply
`scripts/fix-remarks-C-2026-11-29.sql` and `scripts/fix-remarks-D-2026-11-29.sql`. Guard on revisions in that state.

Same script rules as `scripts/fix-remarks-C-2026-11-29.sql` (guards, revisions with store.ts snapshot keys, NULL
caches, refs rebuilt with the site renderer, `needs_rebuild`, updated_by `'codex'`). Part E: timestamp
`'2026-11-29 20:00:00'`, op id `fix-remarks-E-2026-11-29`, new tags start with `T`; Part F: `'2026-11-29 20:30:00'`,
`fix-remarks-F-2026-11-29`, new tags start with `U`. Tags never contain 0, O, 1, I, L; check the baseline `tags`.
Files: `scripts/fix-remarks-{E,F}-2026-11-29.sql`, `scripts/check-fix-remarks-{E,F}-2026-11-29.mjs`, reports
`implement_plan/tasks/2026-11-29-fix-remarks-{E,F}.md.report.md` with full new TeX and one `ai_reply` per remark
(answer the editor's questions directly). Both scripts must apply on the baseline in either order (disjoint rows;
positions computed relative to existing rows, no collisions). No remote DB, no deploy, no commit, no remark
tables. Mathematics must be correct and complete where a "complete argument" is asked for. Figures: one SVG per
figure in `public/static/figures/`, from a `scripts/plot-*.mjs`, embedded like KA24's figure, readable in light and
dark theme, within the ~680 px column.

## Part E — pictures and genus examples (#20, #21, #22, #24)
- **#20 KE28** (theta series of $\Z[\zeta_3]$, $\theta_\Lambda=1+6t+6t^3+6t^4+12t^7+6t^9+O(t^{10})$): make a new
  figure from `scripts/plot-hexagonal-lattice-zeta3.mjs` (new script/new SVG, keep the KA24 one unchanged):
  origin **in the centre**, lattice points around it, **dotted circles of radius $\sqrt m$ for $m=1,3,4,7$ (and 9
  if it fits)**, so the reader sees 6, 6, 6, 12, 6 points on them = the coefficients. Embed in KE28 next to the
  expansion with a title, and one sentence tying circles to coefficients (squared norm $m$ ↔ coefficient of $t^m$).
- **#24 KF28** (genus of discriminant $-23$): draw the two lattices of the genus as point sets **in the same
  coordinate system** (same scale and axes, side by side or overlaid in two colours with a legend), in the style of
  the hexagonal figure (basis vectors, fundamental parallelogram with equal area). Check from KF28 which two
  lattices they are (e.g. Gram matrices $\begin{pmatrix}2&1\\1&12\end{pmatrix}$ and $\begin{pmatrix}4&1\\1&6\end{pmatrix}$, i.e. forms
  $x^2+xy+6y^2$ and $2x^2+xy+3y^2$ — use KF28's actual normalization) and draw exactly those.
- **#21 KF22** on "same genus": add listed examples directly after KF22: (a) two non-isometric even lattices in
  the same genus (the discriminant $-23$ pair of KF28 is fine — reference it rather than duplicate, or another
  small example), with the reason they are in the same genus; (b) two even lattices of the **same rank and
  determinant** in **different genera**, with an invariant that distinguishes them (e.g. Gram matrices
  $\begin{pmatrix}2&0\\0&10\end{pmatrix}$ and $\begin{pmatrix}4&2\\2&6\end{pmatrix}$, forms $x^2+5y^2$ and $2x^2+2xy+3y^2$: the values
  of $q$ prime to 5 are $\equiv\pm1$ resp. $\pm2 \pmod 5$, so they are not isometric over $\Z_5$). Then a short
  listed Remark on classification, answering the editor ("related with class group and CSA?"): genus symbols /
  local invariants (Conway–Sloane), the class number of a genus = number of isometry classes, its adelic
  description $O(V)\backslash O(V_{\mathbb A_f})/\prod_p O(L_p)$, and for binary lattices Gauss's genus theory:
  forms of discriminant $D$ ↔ ideal classes, genera ↔ cosets of $\mathrm{Cl}(D)^2$, number of genera
  $2^{t-1}$. Mention the link to quaternion (central simple) algebras only where accurate (e.g. local Hasse
  invariants of the quadratic space / definite quaternion algebras for ternary and quaternary lattices); cite.
- **#22 KF23** on "finitely many isometry classes": give a listed example, directly after KF23, of a genus with
  **exactly 2 isometry classes**, with a **complete argument**: e.g. the discriminant $-23$ genus. Complete =
  (1) both lattices are in the same genus (local isometry at every $p$, incl. $p=2$ and $p=23$, or via a
  genus-theory criterion proved/cited precisely), (2) every even binary positive definite lattice of that
  determinant is isometric to one of the reduced forms (reduction: $|b|\le a\le c$, list all reduced forms with
  $b^2-4ac=-23$: $(1,1,6),(2,\pm1,3)$), (3) $(2,1,3)$ and $(2,-1,3)$ are isometric as lattices (improper
  equivalence $y\mapsto -y$) but not properly equivalent, and $(1,1,6)$ is not isometric to $(2,1,3)$ (minimum
  1 vs 2). Make sure "isometry class" in KF23 means isometry (allowing improper), and say so.

## Part F — definitions and formulas (#23, #25, #26, #27, #28)
- **#23 KF24** on "$M(\mathcal G)$": give it a separate (unlisted, linked) definition. Find what KF24 actually
  means by it (check the baseline text: likely the space of functions on the genus / formal combinations of the
  classes $L_1,\dots,L_h$, or a space of modular forms spanned by $\theta_{L_i}$). Answer the editor's guess
  ("periodic holomorphic functions which are periodic on some representatives $L_i$?") precisely in the reply.
- **#25 KF26**: replace the prose "its coefficient at $q^m$ is the product of the local representation densities …
  in Siegel's normalization" by an explicit displayed formula: the Siegel–Weil / Siegel mass formula
  $$\frac{\sum_i \theta_{L_i}/|O(L_i)|}{\sum_i 1/|O(L_i)|} = E(\tau),\qquad a_E(m)=\prod_{p\le\infty}\alpha_p(m)$$
  with the real density $\alpha_\infty(m)$ written out explicitly (for rank $n$, $q(x)=\langle x,x\rangle/2$,
  $\alpha_\infty(m)=\dfrac{(2\pi)^{n/2} m^{n/2-1}}{\Gamma(n/2)\sqrt{\det G}}$ in the normalization matching the
  site's $\langle\,,\rangle$ and $q=e^{2\pi i\tau}$ — **check the constant**) and $\alpha_p(m)=\lim_k p^{k(1-n)}\#\{x\in L/p^kL: q(x)\equiv m \bmod p^k\}$
  (define as a hidden definition "local representation density"). Verify the formula numerically on a small case
  (e.g. $E_8$, $n=8$: genus one class, $a(1)=240$; or $\Z^4$-type / the $-23$ genus with $n=2$ if the formula
  applies — for $n=2$ the Siegel–Weil formula needs care, state the range of validity, e.g. $n\ge 3$ or $n>4$ for
  absolute convergence of the Eisenstein series) and report the check.
- **#26, #28 KF29**: hidden definitions for "Kudla's seesaw identities" and "Automorphic forms". For automorphic
  forms: a gentle definition (functions on $G(\mathbb Q)\backslash G(\mathbb A)$ with growth/finiteness
  conditions), saying explicitly that modular forms are the case $G=\mathrm{SL}_2$ and that theta series are
  automorphic forms (answer the editor: yes). For the seesaw: state the identity schematically but precisely
  (two dual pairs $(G,H')$, $(G',H)$ with $G\subset G'$, $H\subset H'$, and
  $\langle\theta(f)|_{G}, g\rangle_G=\langle f,\theta(g)|_H\rangle_H$), with a reference.
- **#27 KF29** (general): "I don't really understand this remark, maybe they are just hard." Rewrite KF29 so a
  bachelor student can follow what it says at the level of ideas: what each sentence claims, why it matters for
  the notes, with the new hidden definitions linked; cut jargon that is not defined. Keep any citations.
