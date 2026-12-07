# Spec: GRH remarks #54–#82 and the Selmer-bound status (7 Dec 2026, round 2)

Two **parallel** gpt-coder runs, Part A and Part B, on disjoint rows. Reviewer and applier: Claude. **Never touch the
remote DB, never deploy, never commit.**

Remark threads: `implement_plan/tasks/2026-12-07-remarks.md` (29 remarks, #54–#82). Read the thread of each of your
remarks. Most target the new Chapter 6 (S222), written this morning by `scripts/gen-fix-remarks-2026-12-07.mjs`.

Baseline for both parts: `backup-before-fix-remarks-2026-12-07b.sql` (fresh, repo root; load it into node:sqlite with
`PRAGMA foreign_keys=OFF` while loading).

Same script rules as `scripts/fix-remarks-2026-12-07.sql`:
- guards on the revisions you read and on new tags;
- `revisions` rows with the `src/store.ts` snapshot keys;
- NULL html caches;
- `refs` rebuilt with the site renderer;
- `needs_rebuild`;
- updated_by `'codex'`.

Every TeX block must pass `renderTex` without warnings. Each part's SQL must apply cleanly to the baseline **and**
after the other part's SQL, in either order. Test both orders in the check script if the other file exists;
otherwise test your own.

Read `docs/CONVENTIONS.md`, especially "Lessons from the editor's remarks", and `docs/conventions/grh.md`. Check every
new or changed block against each lesson. These remarks are almost all instances of these rules:
- every term a bachelor student may not know gets an **unlisted (hidden) definition linked from the term**;
- **formulas, not prose** (set-builder notation in displays, domain and codomain of every map);
- named theorems get **their own result with the statement in formulas and a precise citation**;
- **toy examples** for new notions;
- **general definition first, then specialize**;
- results **ordered by logical dependence**.

New hidden definitions and statements go directly before the first result that uses them, in the same section.
Shift the positions of the later results.

Citations: \cite only bibliography keys that exist in the baseline (`settings.bibliography`) plus, in Part A only, the
new entries Part A adds. Part B must not touch `settings`. Copy bibliography data only from reliable sources
(`docs/references/main.pdf` reference list, the publisher); never invent page numbers. If unsure of a theorem number,
cite the chapter.

## Part A — section S224 "Tate–Shafarevich groups of Tate twists" (21 remarks)

Tags: new tags start with `EA`, never 0/O/1/I/L. The new definition of $S_{\ell,r}(E)$ (#55) **must** get tag
`EA22`; Part B links to it. Operation id `fix-remarks-A-2026-12-07b`, timestamps `'2026-12-07 21:00:00'`. Files:
- `scripts/fix-remarks-A-2026-12-07b.sql`;
- `scripts/check-fix-remarks-A-2026-12-07b.mjs`;
- optionally a generator `scripts/gen-fix-remarks-A-2026-12-07b.mjs`;
- report `implement_plan/tasks/2026-12-07-fix-remarks-round2-A.details.md` (full new TeX, one `ai_reply` per remark).

- **#54 S2B4**: add a `tikzcd` diagram of the tower $\Q\subset E\subset E_{S_\ell}\subset\overline E$. Label the inclusions
  with the groups: $G_E=\operatorname{Gal}(\overline E/E)$, $H=\operatorname{Gal}(\overline E/E_{S_\ell})$,
  $G_{E,S_\ell}=G_E/H$. Show the inertia groups $I_v\subset H$ for $v\notin S_\ell$ if it reads well. Name every group
  and field.
- **#55 S2B6**: add a listed `definition` with tag **EA22**, "The groups $S_{\ell,r}(E)$", in this section before
  S2B6. It displays the kernel definition (copy from 8JU8, in this chapter's notation). S2B6 becomes the comparison
  with $X_\ell(E,r)$ of Adriazola.
- **#56 S2B6 "this"**: replace the pronoun by the object it stands for.
- **#57 S2B7 "primary"**: add a hidden definition of an $\ell$-primary group (the elements of order a power of
  $\ell$; the $\ell$-primary part $A_\ell$; $A=\bigoplus_\ell A_\ell$ for finite abelian $A$), linked from the word.
- **#58 S2B7**: state the general definition first: the length of a module over a ring $R$ is the length of a
  composition series, with simple successive quotients. Then specialize: over $\Z_\ell$ the only simple module is
  $\Z/\ell\Z$. The reply says that this is the general notion.
- **#59 S2BB**: the editor is right, it is the eigenspace decomposition for an involution. State that general fact:
  $M=M^{+}\oplus M^{-}$ for an action of $c$ with $c^2=1$ on a module where $2$ is invertible, with projectors
  $(1\pm c)/2$. Make it a hidden lemma or a short statement placed before, then present S2BB as the special case.
  Keep the twist-dependent sign convention and say why it is used (the plus part is the $c=(-1)^r$ part).
- **#67 S2B3**: define the Tate twist $\Q_\ell/\Z_\ell(n)$ for **every** $n\in\Z$ first, which is the natural
  general definition. Then set $M_r=\Q_\ell/\Z_\ell(-r)$, with one sentence saying why negative twists occur: the
  groups of 8JU8, of Adriazola and of Lean's `shaLen` use $\Q_\ell/\Z_\ell(-e)$, which is dual to
  $\Z_\ell(1+r)$-cohomology, see S2BH.
- **#68, #69 S2B8**: rewrite the logic with formulas. The editor did not see why "uniformly bounded" implies
  finitely many nonzero summands. Display the inequality: each nonzero summand has $\ln|S|\ge\ln2$, so
  $$\#\{(\ell,r):S_{\ell,r}(E)\ne0,\ \ell\in P\}\cdot\ln2\le\ln|A_P|\le\sqrt b,$$
  and the bound is uniform in $P$. Hence the full direct sum over all $\ell$ is finite and its log is the sup over
  $P$. Put this reasoning in a proof or a clearly separated remark, not in a definition statement.
- **#70 S2BA proof "restriction"**: hidden statement of the inflation–restriction exact sequence
  $0\to H^1(G/N,M^N)\to H^1(G,M)\to H^1(N,M)^{G/N}$, with a citation (e.g. Serre, *Local Fields*, or
  Neukirch–Schmidt–Wingberg; Part A may add these to the bibliography).
- **#71 S2BA**: define $M_r^{G_E}$, the invariants $\{u\in M_r: gu=u\ \forall g\in G_E\}$, in a display.
- **#72 S2BA**: generalize, as the editor suggests. For a finite Galois extension $E/F$ of number fields, a prime
  $\ell$ and $r\ge1$ with $M_r^{G_E}=0$, restriction gives an injection
  $S_{\ell,r}(F)\hookrightarrow S_{\ell,r}(E)^{\operatorname{Gal}(E/F)}$. Give the explicit criterion for
  $M_r^{G_E}=0$: $\chi_\ell^{-r}\bmod\ell$ is nontrivial on $G_E$, i.e. $[E(\mu_\ell):E]\nmid r$. Then specialize to
  $F=\Q$, $E\subset\Q(\mu_N)$, $\ell\nmid N$, $(\ell-1)\nmid r$ as before. Check the proof carefully.
- **#60, #61, #73 S2BC**: give $\eta\colon(\Z/N\Z)^\times\to\mathcal O^\times$ with domain and codomain displayed.
  Display $X_\ell(\Q,r;\eta)$ in set-builder form. Add a hidden definition of the ramification index $e(\mathcal O)$
  ($\ell\mathcal O=\pi^{e}\mathcal O$ for a uniformizer $\pi$), linked from the term.
- **#62, #74 S2BD**: hidden statement of Shapiro's lemma in formulas,
  $H^i(G,\operatorname{Ind}_H^GM)\cong H^i(H,M)$, with a citation. Display $\mathcal X_r$ in set-builder form.
- **#63, #75, #76 S2BE**:
  - Add a hidden definition of the Teichmüller character: the unique character
    $\omega\colon(\Z/\ell\Z)^\times\to\Z_\ell^\times$ with $\omega(a)\equiv a\pmod\ell$, $\omega(a)^{\ell-1}=1$.
  - Write $\Delta_\ell=\operatorname{Gal}(F_\ell/\Q)\cong(\Z/\ell\Z)^\times$ explicitly, with $\sigma_a(\zeta)=\zeta^a$.
  - Answer #76 in the text: $\operatorname{Cl}(F)\otimes_\Z\Z_\ell$ is the $\ell$-primary part (Sylow $\ell$-subgroup),
    since $\Z/n\Z\otimes_\Z\Z_\ell\cong\Z/\ell^{v_\ell(n)}\Z$.
  - Add a listed example after S2BE: $\Z/12\Z\otimes\Z_2\cong\Z/4\Z$, $\otimes\Z_3\cong\Z/3\Z$, $\otimes\Z_5=0$.
    Add one class-group instance: $h(\Q(\mu_{23}))=3$, so $A_{23}=0$; and $h(\Q(\mu_{37}))=37$, so
    $A_{37}\cong\Z/37\Z$, the irregular prime $37\mid B_{32}$, with the eigenspace $A_{37}(\omega^{5})$, i.e.
    $A_{37}(\omega^{1-32})$.
  - **Verify every number** (class numbers from a reliable table in Washington, Bernoulli divisibility by script)
    and state the eigenspace convention consistently with S2BE/S2BF. If you cannot verify the eigenspace index,
    leave it out.
- **#77, #78 S2BH**: give separate results (statements in formulas, precise citations), placed before S2BH:
  - Poitou–Tate duality in the form used: $S_{\ell,r}(\Q)$ is Pontryagin dual to
    $H^2(\Z[1/\ell],\Z_\ell(1+r))$, under the hypotheses of Adriazola §17.2;
  - the Quillen–Lichtenbaum comparison, a theorem by Rost–Voevodsky for odd $\ell$:
    $H^2(\Z[1/\ell],\Z_\ell(1+r))\cong K_{2r}(\Z)\otimes\Z_\ell$ for the relevant $r$;
  - the consequence of the Main Conjecture (Mazur–Wiles) for $|K_{4k-2}(\Z)|$, as in Weibel's survey (key
    `WeibelSurvey`), with the exact normalization (numerator of $B_{2k}/4k$ vs $B_{2k}/2k$; they differ only at 2).
  Use only what Adriazola §17.2 / Remark 17.16 and Weibel state. Then S2BH combines them.
  Also define $\operatorname{num}$ by a formula ($q=a/b$ in lowest terms with $b>0$, $\operatorname{num}(q)=a$) and
  give the toy example $\operatorname{num}(B_4/4)=\operatorname{num}(-1/120)=-1$.

## Part B — 8JU8, S225, S226, and the status of the Selmer bound (8 remarks + status update)

New tags start with `EC`. Operation id `fix-remarks-B-2026-12-07b`, timestamps `'2026-12-07 21:30:00'`. Files:
- `scripts/fix-remarks-B-2026-12-07b.sql`;
- `scripts/check-fix-remarks-B-2026-12-07b.mjs`;
- optionally a generator `scripts/gen-fix-remarks-B-2026-12-07b.mjs`;
- report `implement_plan/tasks/2026-12-07-fix-remarks-round2-B.details.md`.

Do not touch `settings` or any row in section S224. You may link to tag `EA22` (the definition of $S_{\ell,r}(E)$,
created by Part A). In your check script, if Part A's SQL is absent, stub-insert a row for EA22 only in your test
database.

- **#64, #65, #66 8JU8**:
  - name the extension: "the maximal extension $E_{S_\ell}$ of $E$ unramified outside $S_\ell$", linked to S2B4;
  - explain "auxiliary field": it is $E=E(\psi,e(x),q,d)$ of Adriazola Definition 17.10 (link S2C2, or the
    definition the book already has in chapter 4 if one exists; search 8JVP and C4S2);
  - make the quantifier on $x$ explicit: "for every real $x$ in the window $[Y,Y^{3/2}]$ of C4S2, with the admissible
    data chosen there at $x$". Check C4S2 for the exact window.
  - Link $S_{\ell,r}(E)$ to EA22, and keep 8JU8's own displayed formula (chapter 4 needs it).
- **#79, #80 S2C2**: make the Legendre symbols explicit ("$\left(\frac aq\right)$ is the Legendre symbol"), with a
  hidden definition in a display. Add a hidden definition of the conductor of an abelian field (the least $f$ with
  $E\subset\Q(\mu_f)$), linked from the word.
- **#81 S2C8**: separate results introducing, each with a statement in formulas and a citation to
  `WashingtonCyclotomic` (chapters 4, 6, 13 and 15 as appropriate):
  - a hidden definition of generalized Bernoulli numbers $B_{n,\chi}$ via
    $\sum_{a=1}^{f}\chi(a)\frac{te^{at}}{e^{ft}-1}=\sum_n B_{n,\chi}\frac{t^n}{n!}$;
  - Stickelberger's theorem: the Stickelberger element annihilates the class group of $\Q(\mu_m)$;
  - the Main Conjecture for $\Q(\mu_\ell)$ in its finite-level form: for even $2\le k\le\ell-3$,
    $|A_\ell(\omega^{1-k})|=|B_k/k|_\ell^{-1}$, i.e. the $\ell$-part of $B_k/k$ (Mazur–Wiles; Washington, Theorem
    15.? or the chapter; check the eigenspace convention against S2BE);
  - "Kolyvagin system / Euler system of Gauss sums": a short remark, i.e. Rubin's proof of the Main Conjecture via
    Kolyvagin's Euler system of Gauss sums (Washington 2nd ed., Chapter 15).
  Then rewrite S2C8 in terms of these.
- **#82 S2D4**: definition of perfect forms in formulas: for a positive definite $Q$ on $\R^d$,
  $\min Q=\min_{v\in\Z^d\setminus0}Q(v)$, $S(Q)=\{v:Q(v)=\min Q\}$; $Q$ is perfect if $Q$ is the only form with
  minimum $\min Q$ and $Q'(v)=\min Q$ on $S(Q)$. Add a listed toy example right after it:
  - $x^2+xy+y^2$ is perfect, with minimal vectors $\pm(1,0),\pm(0,1),\pm(1,-1)$ giving three linear conditions on
    $(a,b,c)$;
  - $x^2+y^2$ is not perfect, with minimal vectors $\pm e_1,\pm e_2$ leaving $b$ free.
  Verify by script.
- **Status update (editor's decision today):** the Selmer bound is proved in the Lean development (blueprint
  Theorem 6.4, chapter 6 section S227). The chain-record hypothesis (Adriazola Hypothesis 18.10, Y22K) has no
  counterpart in the blueprint, so it stays an open input.
  - Y22J: change the type to `theorem`, title "The Selmer bound". Remove "This is the first input in \ref{PRB8}."
    The statement keeps the inequality. Cite \cite[Theorem 6.4]{LeanBlueprint} and Hypothesis 17.11 of Adriazola as
    the written form. Give it a proof row that points to Chapter 6 (\ref{S227}), saying the proof is the formal one.
  - PRB8: becomes only the chain-record hypothesis (Hypothesis 18.10); retitle it.
  - PRB9, C4S2, Y22K, the intros of 8JV5, 8JU3 and PRB6, and S2E4, S2E9: update every sentence that calls the
    Selmer bound an assumption or an input of PRB8. Search all TeX for `17.11`, `field-existence`, `Selmer-bound
    input`, `PRB8`, `two hypotheses`. Keep the chain-record input as the only open hypothesis. Report every changed
    sentence before and after.
  - Do not claim anything about chain records in Lean.
