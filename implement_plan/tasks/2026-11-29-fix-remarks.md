# Spec: remark round 6 (#30, #34–#39) (29 Nov 2026, evening run)

Implementer: codex-writer (one run). Reviewer/applier: Claude. **Read `docs/CONVENTIONS.md` first** and follow it:
examples directly after the result they illustrate; essential examples listed; hidden definitions = unlisted
definitions linked from the term (`\hyperref[TAG]{term}`); explicit displayed formulas; no reasoning ("since",
"because", "by Lemma", parenthetical justifications) inside statements or definitions; all site text in English;
readers are bachelor students.

Remark threads: `implement_plan/tasks/2026-11-29-remarks.md` (address the latest editor message of each thread).

**Baseline** (= live database): `backup-before-fix-remarks-2026-11-29-r6.sql` in the repo root. Load it into an
in-memory SQLite with foreign keys off, as `scripts/check-fix-remarks-G-2026-11-29.mjs` does.

**Script rules**: exactly as in `scripts/fix-remarks-G-2026-11-29.sql` and its check script — `write_guard` guard on
the expected `revision`/`section_id`/`position`/`listed`/state/visibility of every touched row (and no newer
`revisions`), guard that the new tags do not exist in `tags` or `aliases`; `revisions` rows with the `store.ts`
snapshot keys for every edited row (pre-edit snapshot) and for new rows; bump `revision`; NULL the html caches;
rebuild `refs` with the site renderer (`src/book.ts` / `src/latex.ts`), set `needs_rebuild`; `updated_by 'codex'`.
Timestamp `'2026-11-29 22:30:00'`, operation id `fix-remarks-2026-11-29-r6`. New tags start with the fresh letter
**`D`** (no tag in `tags` starts with D today — re-check), four characters like `D222`, never using `0`, `O`, `1`,
`I`, `L`.

**Files**: `scripts/fix-remarks-2026-11-29.sql`, `scripts/check-fix-remarks-2026-11-29.mjs` (applies the SQL to the
baseline, checks guards, revisions, refs, renders every new/edited TeX block with the site renderer without errors,
checks every `\ref`/`\hyperref` target exists, checks that the report TeX equals the DB TeX), and the report
`implement_plan/tasks/2026-11-29-fix-remarks.md.report.md` with the **full new TeX** of every edited/new row and
one `ai_reply` paragraph per remark (answering the editor directly). Any number in the text must be verified by a
script (put the computation in the check script) and the output quoted in the report.

**Strictly**: never touch the remote DB (no `--remote`, no `wrangler d1 execute` on remote), never deploy, never
commit, never touch remark tables.

## Remarks

- **#30 TA24** ("A connection with central simple algebras occurs for ternary lattices"). The editor finds the
  last paragraph of TA24 unexplained. Rewrite that paragraph so a bachelor student sees what the connection *is*:
  for a ternary rational quadratic space $V$ with diagonal form $q\cong\langle a,b,c\rangle$ (orthogonal basis
  $e_1,e_2,e_3$), the even Clifford algebra is the quaternion algebra
  $$C_0(V)\cong\left(\frac{-ab,\,-bc}{\mathbb Q}\right),\qquad i=e_1e_2,\ j=e_2e_3,\ i^2=-ab,\ j^2=-bc,\ ij=-ji,$$
  (check signs and the convention $v^2=q(v)$ in your Clifford definition, and say which quadratic form is used
  — the notes' even lattices use $Q(x)=\langle x,x\rangle/2$). State as plain facts (with the Voight reference):
  $V$ is isotropic iff $C_0(V)\cong M_2(\mathbb Q)$; more generally for each place $v$ of $\mathbb Q$, $C_0(V)$
  is ramified at $v$ iff $V\otimes\mathbb Q_v$ is anisotropic; positive definite $V$ gives a definite algebra; for
  a ternary lattice $L$ the even Clifford algebra $C_0(L)$ is a quaternion order in $C_0(V)$, and Voight Ch. 22
  turns this into a correspondence between ternary lattices up to similarity and quaternion orders (state this
  carefully, only as strong as the reference supports). Then give a concrete example (inside the remark is fine, or
  an unlisted example placed directly after TA24 and linked from it if positions allow — choose and say why):
  $x^2+y^2+z^2$ on $\Z^3$ gives $i^2=j^2=-1$, $k=ij=e_1e_3$, Hamilton's quaternions $(-1,-1)_{\mathbb Q}$, ramified
  exactly at $2$ and $\infty$, matching that the sum of three squares is anisotropic over $\mathbb Q_2$ and
  $\mathbb R$ and isotropic over every $\mathbb Q_p$, $p$ odd; $C_0(\Z^3)=\Z+\Z i+\Z j+\Z k$ (Lipschitz order).
  Verify the quaternion relations and the local (an)isotropy claims by script where feasible (e.g. brute-force
  $x^2+y^2+z^2\equiv0$ modulo $8$ / $p$ with a primitive solution and Hensel). Remove reasoning from definitions
  but a remark may explain.
- **#34 TA24** ("even Clifford algebra"): add a hidden (unlisted, linked) definition `D…` of the Clifford algebra
  $C(V)=T(V)/\langle v\otimes v-q(v)\rangle$ of a quadratic space over a field (and of a lattice over $\Z$), and its
  even part $C_0(V)$ spanned by products of an even number of vectors; display a basis for $\dim V=3$
  ($1,e_1e_2,e_1e_3,e_2e_3$, so $\dim C_0(V)=4$). If "quaternion algebra" / "quaternion order" are not defined on
  the site, add a short hidden definition for them too (quaternion algebra $(a,b)_F$ with basis $1,i,j,k$,
  $i^2=a$, $j^2=b$, $k=ij=-ji$; ramified at $v$ iff not $\cong M_2(F_v)$; definite = ramified at $\infty$; an order is
  a subring that is a lattice of full rank). Link them from TA24.
- **#35 UA22** ("In this setting these are the algebraic modular forms of trivial weight for the definite
  orthogonal group of the genus"): the editor does not understand this sentence and asks for a concrete example.
  Remove the sentence from the definition UA22. Add an **unlisted example directly after UA22** (linked from UA22,
  e.g. "see \hyperref[D…]{an example}") that explains with the genus of discriminant $-23$ of KF28 ($h=2$): what an
  algebraic modular form of trivial weight and level $K=\prod_pO(L_p)$ is in Gross's sense (display: functions
  $f\colon O(V_{\mathbb A_f})\to\C$ with $f(\gamma gk)=f(g)$ for $\gamma\in O(V)$, $k\in K$; $O(V)(\R)$ compact
  because $V$ is positive definite), that such functions are exactly functions on the double coset set of TA24,
  which is the set of the $h$ classes, so here $M(\mathcal G)=\C^2$ with elements $(f(L_1),f(L_2))$; give the
  constant function $1$ and the indicator functions as explicit elements, and (if it fits briefly) the inner
  product of KF24 on them using $|O(L_1)|=4$, $|O(L_2)|=2$. Cite \cite{Gross1999}. Check how positions/ordering work
  (`position`, then `id`?) so that the example really renders right after UA22, shifting later positions only if
  needed (guard them).
- **#36 V224** ("acting reductively on"): add a hidden definition `D…`: a group $G$ acting linearly on a
  finite-dimensional vector space $W$ acts reductively (completely reducibly) if every $G$-stable subspace has a
  $G$-stable complement, equivalently $W$ is a direct sum of irreducible $G$-subrepresentations. Link it from V224.
- **#37 V224** ("full centralizer"): add a hidden definition `D…` of the centralizer with an explicit display
  $Z_{\operatorname{Sp}(W)}(H)=\left\{g\in\operatorname{Sp}(W)\;\middle|\;gh=hg\text{ for every }h\in H\right\}$ and say that
  "full centralizer" means $G$ *equals* this group (not merely is contained in it). Link it from V224; V224 may
  display the two conditions $G=Z_{\operatorname{Sp}(W)}(H)$, $H=Z_{\operatorname{Sp}(W)}(G)$.
- **#38 V225**: split V225 into separate examples (two or three), each placed right after the result it
  illustrates:
  1. **Orthogonal–symplectic pair**, placed directly after V224 (its definition), linked from V224 (and from UA25).
     Verify *in detail via the definition* that $(\mathrm O(V),\mathrm{SL}_2(\R))$ is a dual reductive pair in
     $\operatorname{Sp}(W)$, $W=V\otimes_\R\R^2$, $V$ nonzero nondegenerate real quadratic space with bilinear form
     $B$: (a) the displayed alternating form $\langle v\otimes x,v'\otimes x'\rangle=B(v,v')\det(x,x')$ is
     nondegenerate; (b) both groups act on their factor and preserve it; (c) the actions commute; (d) centralizer of
     $\mathrm O(V)$: the $\R$-linear maps of $W\cong V\oplus V$ commuting with $\mathrm O(V)$ are $1\otimes A$,
     $A\in M_2(\R)$, because $V$ is an absolutely irreducible $\mathrm O(V)$-module with
     $\operatorname{End}_{\mathrm O(V)}(V)=\R$ (justify, e.g. reflections; keep the justification in the example or
     a linked unlisted lemma), and $1\otimes A$ preserves the form iff $\det A=1$; (e) symmetrically, maps commuting
     with $\mathrm{SL}_2(\R)$ are $T\otimes1$ and preserve the form iff $T\in\mathrm O(V)$; (f) reductive: $W$ is
     $V\oplus V$ for $\mathrm O(V)$ and $(\R^2)^{\oplus\dim V}$ for $\mathrm{SL}_2(\R)$, sums of irreducibles. Keep
     the remark that for positive definite $V$ this pair is behind KE25/KF25. Steps with `\emph{(a)}`… are fine.
     Consider making it listed (it is essential for understanding the definition) — but since V224 is unlisted,
     decide consistently and say why.
  2. **Unitary pair** $(\mathrm U(V),\mathrm U(W))$ (current second paragraph), its own unlisted example after the
     orthogonal one; give the same check in brief (form, commuting actions, centralizers via
     $\operatorname{End}_{\mathrm U(V)}(V)=E$), or cite \cite[Section 2]{Kudla1984} for the centralizer step.
  3. **Unitary seesaw** (current third and fourth paragraphs), its own unlisted example placed directly after UA25
     and linked from UA25 (replace UA25's link "the orthogonal and unitary examples" accordingly).
  Keep V225 as one of these (edit in place, preferably the orthogonal one or the seesaw — pick the one that keeps
  links meaningful), new tags for the others.
- **#39 KF26**: delete the sentence "See \ref{KF28} for the coefficient formula in rank two." Keep the rest.

## Review checklist (Claude will check)

Full TeX in the report; check script passes (`node scripts/check-fix-remarks-2026-11-29.mjs`); no reasoning inside
definitions; quaternion relations and signs correct; centralizer argument correct for every $\dim V\ge1$ and every
signature; positions render the examples right after their results.
