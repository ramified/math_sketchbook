# Spec: remark round 5 (#29–#33) (29 Nov 2026)

Implementer: codex-writer (one run, Part G). Reviewer/applier: Claude. **Read `docs/CONVENTIONS.md` first.**
Remark threads: `implement_plan/tasks/2026-11-29-remarks.md`. Do not touch #11 / KC27 / MA26.

Baseline (reproduces live): load `backup-before-fix-remarks-EF-2026-11-29.sql`, then apply
`scripts/fix-remarks-E-2026-11-29.sql` and `scripts/fix-remarks-F-2026-11-29.sql`. Same script rules as
`scripts/fix-remarks-F-2026-11-29.sql`. Timestamp `'2026-11-29 22:00:00'`, op id `fix-remarks-G-2026-11-29`, new tags
start with `V` (no 0, O, 1, I, L; check `tags`). Files: `scripts/fix-remarks-G-2026-11-29.sql`,
`scripts/check-fix-remarks-G-2026-11-29.mjs`, report `implement_plan/tasks/2026-11-29-fix-remarks-G.md.report.md`
with full new TeX and one `ai_reply` per remark. No remote DB, no deploy, no commit, no remark tables. English.

- **#29 NA25**: the generators are introduced in the order $w, n(b), m(a)$; keep that order everywhere in NA25
  (the lift list and the operator display: $\widetilde w$, then $\widetilde n(b)$, then $\widetilde m(a)$), and
  in QA23 if it lists them.
- **#30 TA24** on "ternary lattices": add a hidden (unlisted, linked) definition (lattice of rank 3; say what
  "ternary/quaternary quadratic space/lattice" means; keep it short).
- **#31 UA22**: drop "with pointwise addition and scalar multiplication"; say instead that $M(\mathcal G)$ is the
  complex vector space of functions on the finite set $\mathcal G$, so $M(\mathcal G)\cong\C^{|\mathcal G|}$ (basis:
  indicator functions of the classes). Keep "Write $f(L_i)$ for $f([L_i])$".
- **#32 KF26**: add a **listed example directly after KF26** computing every term of Siegel's formula for the
  discriminant $-23$ genus of KF28 (classes $L_1$ = form $x^2+xy+6y^2$, $L_2$ = $2x^2+xy+3y^2$, check KF28's
  normalization; $|O(L_1)|=4$, $|O(L_2)|=2$ counting improper isometries — verify). Detailed computation for one
  $m$ (the editor suggests $m=6$; pick $m=6$ unless another $m$ shows more, and say why): representation numbers
  $r_{L_1}(m)$, $r_{L_2}(m)$, the weighted average $a_E(m)$, the real density $\alpha_\infty(m)$, each local
  density $\alpha_p(m)$ (all $p$; show the computation for $p=2,3,23$ and say why $\alpha_p(m)=1-\chi(p)/p$ or
  similar for the other $p$, with $\chi=\left(\frac{-23}{\cdot}\right)$), the product including $c_2=1/2$ and the
  convergence/ordering of the Euler product (use $L(1,\chi)$ and the class number formula $L(1,\chi)=2\pi h/(w\sqrt{23})$
  with $h=3$, $w=2$ to evaluate it in closed form). Then a table for $m=1,\dots,8$: $r_{L_1}(m)$, $r_{L_2}(m)$,
  $a_E(m)$, and the Siegel product, showing they agree. **Verify all numbers by a script** (direct counting and
  densities mod $p^k$) and include the check output in the report.
- **#33 UA25** on "dual reductive pair": add a hidden definition (a pair of subgroups $G,H$ of a symplectic group
  $\mathrm{Sp}(W)$, each the full centralizer of the other, acting reductively) and an **example** that tells the
  reader what to think of: $(\mathrm O(V),\mathrm{SL}_2)$ inside $\mathrm{Sp}(V\otimes\R^2)$ for a quadratic space
  $V$ (this is the pair behind the theta series of the notes), and for the seesaw the unitary pairs
  $(\mathrm U(V),\mathrm U(W))$ as used in KF29/C4W2 — check what UA25 and KF29 actually use and make the example
  match them so that "$(G,H')$" in UA25 becomes concrete.
