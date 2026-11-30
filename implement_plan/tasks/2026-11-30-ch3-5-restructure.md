# Spec: split the old Chapters 3–4 into three chapters, concrete first (30 Nov 2026)

Implementer: gpt-coder (one run). Reviewer/applier: Claude. **Read `docs/CONVENTIONS.md` first** and follow it
(no reasoning inside definitions/statements, one claim one proof, short proofs on the key step, aligned estimate
chains, typed variables, `o\cdot r`, one-row maps, `\frac{L'(1,\chi)}{L(1,\chi)}` style, etc.). All text in English.

## Goal

A reader found the current Chapter 3 ("The Fourier step", section row 105, tag `8JU2`) and Chapter 4 ("The
arithmetic bound", row 111, tag `8JV5`) unreadable: they start with the full machinery (groups $A$, $B$, $\Phi$,
shifts, weights) before the reader knows what is being counted or why. Reorganize them into three chapters,
each opening with a small concrete computation, then the general results (which are kept, mostly verbatim):

| New | Chapter row | Job | Opens with |
|---|---|---|---|
| Ch. 3 "Counting inert primes: the count and the strategy" | reuse row 105 / tag `8JU2` (retitle, new intro) | introduce the count $S$ and its main term $M$, the identity behind them, the plan | the "two subtractions" and the $\mathbb Q(\sqrt{-7})$, $y=5$ table |
| Ch. 4 "The arithmetic bound" | keep row 111 / tag `8JV5` (new intro) | prove the upper bound $\Delta_u\le E$ and $D_\psi(x)\le 20x^{1/2+\eta}$ | "if $45\mid D$ and $D\ne0$, a bound on $\lvert D\rvert$ bounds its prime factors" |
| Ch. 5 "Isolating the target sum" | **new** chapter row, new tag | the finite-group averages, the auxiliary primes, the Fourier comparison and the final corollary | "knowing $G_{\mathbf 1}-G_\chi\le U$ does not bound $G_{\mathbf 1}$" |
| Ch. 6 "Open problems" | row 120, position 5 → 6 | unchanged | |

Chapter numbers are computed from `sections.position` (`src/book.ts`), so new chapter 5 gets position 5 and Open
problems position 6. Chapters 1, 2 and appendices are untouched except for the literal "Chapter N" fixes below.

## Live state and baseline

- Baseline = live remote DB, exported to `backup-before-ch3-5-restructure-2026-11-30.sql` (repo root). Load it into a
  local D1/SQLite to develop and test. **Never touch the remote DB, never deploy, never commit.**
- Readable dump of the two chapters as they are now (all section intros, statements, proofs, ids, revisions,
  positions, listed flags): `implement_plan/tasks/data/ch3-4-live.tex.txt`. Read it in full.
- Script mechanics: same rules as `scripts/fix-remarks-G-2026-11-29.sql` and `scripts/check-fix-remarks-G-2026-11-29.mjs`
  (one transaction; `write_guard` row guarding the revision/section/position/listed of **every** row you modify or
  move, and that no newer revision exists; baseline + new rows in `revisions` with the snapshot keys used by
  `src/store.ts`; bump `revision`; `*_html_cache = NULL` on every changed row; `tags` (+ `aliases` if useful) for new
  results/sections; rebuild `refs` for every changed statement/proof, as `scripts/refs-sync.mts` does; set the
  `needs_rebuild` setting like Part G). Timestamp `'2026-11-30 12:00:00'`, operation id `ch3-5-restructure-2026-11-30`,
  author/updated_by `'codex'`.
- New tags: 4 characters, start with `Y` (no tag starts with Y yet), no `0 O 1 I L`; check against `tags`/`aliases`.
- Find out whether the cached HTML of results *outside* these chapters embeds chapter/section/result numbers (e.g.
  `\ref` labels like "Lemma 3.2.4"). If it does, NULL every cache that references a moved section or result (use
  `refs.target_tag`), so the numbers re-render. Say in the report what you found.
- Result 160 (`8JVC`) and others may contain the editor's own edits (author `admin`): **move such rows without
  changing their TeX** unless this spec asks for a specific edit, and never revert anything to an older revision.

## New structure (section by section)

Below, "move" = change `section_id`/`position` only (plus a revision row with the new snapshot); "keep" = untouched;
"new" = new row. Rewrite every section intro that no longer describes its contents or that points to results that
moved. Prefer `\ref{TAG}` to literal "Chapter N" everywhere.

### Chapter 3 (row 105, tag `8JU2`) "Counting inert primes: the count and the strategy"

Chapter intro (new, short): the question "with only additions and subtractions, how do we single out the prime
powers we want?"; then one paragraph saying what the three chapters do: Chapter 3 defines the count and its main
term and proves the identity that links them to smoothed prime sums; \ref{8JV5} bounds the count from above by
divisibility; \ref{<new ch5 tag>} recovers $\mathcal G_\psi$ from the bound and controls the auxiliary characters.
Replace the current intro's display ($D_\psi\le Cx^{1/2+\eta}$, $\mathcal G_\psi\le D_\psi+\dots$) by a reference
to the strategy result of §3.2 below.

**§3.1 new section "Selecting inert primes with a character"** (new section row/tag, position 1):

1. *motivation* (new, listed, type `motivation`) "Two ways of adding": numbers split into a $+$ group of total $P$
   and a $-$ group of total $N$; $(P+N)-(P-N)=2N$. For the quadratic character $\chi$ of an imaginary quadratic field
   $K$ (a real primitive Dirichlet character), split primes have $\chi(p)=1$, inert $\chi(p)=-1$, ramified
   $\chi(p)=0$, and $\chi(p^i)=\chi(p)^i$; so the weight $1-\chi(p^i)$ is $2$ on odd powers of inert primes, $0$ on
   split primes and on even powers of inert primes, $1$ on ramified primes. Say (one sentence, linking \ref{8JV5})
   that inert prime powers are the ones that force extra divisibility in the arithmetic argument.
2. *definition* (new, listed) "The equal-weight count": for a real primitive character $\chi\ne\mathbf 1$ and real
   $a\ge b>0$,
   $$S_\chi(a,b)=\sum_{n\ge1}\Lambda(n)\bigl(1-\chi(n)\bigr)\Bigl(\frac an-b\Bigr)_+,\qquad
     M_\chi(a,b)=a\Bigl(\ln\frac ab-1-\gamma+\frac{L'(1,\chi)}{L(1,\chi)}\Bigr).$$
   (Choose notation that does not collide with the book's $M_\chi(y)$ of `8JS3` — e.g. $S^{\rm eq}_\chi$, $M^{\rm eq}_\chi$;
   check `8JF7`, `8JS3`, `8JG8` for the existing names $R_\chi$, $M_\chi$, $G_\chi$ and use those for the smoothed sums.)
   No commentary inside the definition.
3. *example* (new, **listed**, right after the definition) "Inert primes below $5$ for $\mathbb Q(\sqrt{-7})$": $\chi=(\tfrac{\cdot}{7})$
   (squares mod 7: $1,2,4$), $a=10$, $b=2$, so $(10/n-2)_+=2(5/n-1)_+$ and $y=a/b=5$. Table with columns
   $n$, $\chi(n)$, $\Lambda(n)(5/n-1)_+$, $\chi(n)\Lambda(n)(5/n-1)_+$, difference, rows $n=2,3,4$:
   $\tfrac32\ln2$, $\tfrac23\ln3$, $\tfrac14\ln2$; only $n=3$ (inert) survives; $S^{\rm eq}_\chi(10,2)/2=\tfrac43\ln3$.
   Verify the numbers by script. (This example is deliberately listed: it is the chapter's starting point.)
4. *lemma* (new, listed) "The equal-weight identity": for $\chi$ as above and $a\ge b>0$, with $y=a/b$,
   $$\frac{S^{\rm eq}_\chi(a,b)-M^{\rm eq}_\chi(a,b)}{b}=G_{\mathbf 1}(y)-G_\chi(y).$$
   Proof, short: $(a/n-b)_+=b(y/n-1)_+$ gives $S^{\rm eq}/b=R_{\mathbf 1}(y)-R_\chi(y)$; $M^{\rm eq}/b=M_{\mathbf 1}(y)-M_\chi(y)$ by
   the main terms of `8JS3`; regroup as an `align*` chain $(R_{\mathbf1}-R_\chi)-(M_{\mathbf1}-M_\chi)=(R_{\mathbf1}-M_{\mathbf1})-(R_\chi-M_\chi)$.
   Check the sign conventions and the $y\ge1$ hypothesis against `8JF7`/`8JS3` (e.g. whether $G_\chi$ is defined for $y\ge1$).
   Add a sentence after the proof only if needed: the identity drops no term; nothing is yet known about the size of either side.

**§3.2 new section "The plan"** (new section row/tag, position 2):

1. *corollary* (new, listed) "An upper bound on the count bounds $G_{\mathbf 1}$ up to a twist": if
   $S^{\rm eq}_\chi(a,b)-M^{\rm eq}_\chi(a,b)\le E$ then $G_{\mathbf 1}(y)\le E/b+\lvert G_\chi(y)\rvert$. One-line proof.
2. *motivation* (new, listed) "What the general argument adds": three differences from the model, each with a
   link to where it is handled: (i) the arithmetic argument produces weights $w$ that vary with the class
   (archimedean parameters of theta lifts, \ref{C4W2}), so the cutoffs $a/w$ differ, and the count becomes $S(t,\upsilon,w)$
   of `8JU9` over the class group $B$ of `8JVP`; (ii) the target is $\mathcal G_\psi$ (weights $a_\chi$ of `8JG8`), not
   $G_{\mathbf 1}$, which needs averages over finite groups (§5.1); (iii) the auxiliary quadratic characters at $q,d$
   appear and must be small (\ref{8JU7}, \ref{8JVH}). Then the chain of the proof as one displayed pair, with links:
   $D_\psi(x)\le 20x^{1/2+\eta}$ (\ref{8JVG}, Chapter 4) and $\mathcal G_\psi(x)\le D_\psi(x)+\dots$ (\ref{8JUD}, Chapter 5),
   combined in \ref{8JVJ}. (Take this content from the old intros of rows 105 and 108 and from the old §3.3 intro.)

**§3.3 = existing section 113 "Prime classes and weighted counts"** (move to position 3; keep `8JVC`, `8JVP`, `8JVQ`, `8JU9`,
`8JVM`, `8JVD` in their current order). Rewrite the section intro so it starts from §3.1: the counted coset
$B\smallsetminus\Phi$ is where the bit at $d$ is $1$, i.e. where $\xi_c=-1$ — the same selection $1-\chi$ as in §3.1 with
$\chi=(\tfrac{\cdot}{d})$; the rest of the old intro can be shortened.
Add after `8JU9` a new **listed lemma** "Constant weights give the equal-weight count": if $w_\alpha=b$ for all
$\alpha\in\Phi$ and $b\le\upsilon$, then for every $t\in A$, $S(t,\upsilon,w)=S^{\rm eq}_{\chi_d}(\upsilon,b)$ and
$M(\upsilon,w)=M^{\rm eq}_{\chi_d}(\upsilon,b)$, where $\chi_d=\xi_c^*=(\tfrac{\cdot}{d})$. Proof: for $p\nmid N$ the class
indicator is $2\cdot\mathbf 1[\xi_c(i\vartheta_p)=-1]=1-\chi_d(p^i)$; for $p\mid N$, $p\ne d$, the coset $i\vartheta_p+I_p$
lies entirely inside or outside $\Phi$ (the $d$-bit is fixed on it), giving the same value; for $p=d$ half the coset is
outside $\Phi$ and $\chi_d(d^i)=0$, giving $1$. **Check every step against `8JVP`, `8JVQ`, `8JU9`** (in particular
that $\xi_c^*=(\tfrac{\cdot}{d})$ and $\xi_c(\vartheta_p)=(\tfrac pd)$); if something fails, state the corrected
lemma and explain in the report. Link it from §3.1's lemma ("this is the special case …" belongs in the new lemma's
text or the section intro, not in a statement).

**§3.4 = existing section 114, retitled "The normalized count"** (position 4). Keep only `8JVK`, `8JVE`, `8JVF` (in that
order, positions 1–3). Move `C3R2`, `8JU7`, `C3T2` to §5.2 and `8JVG` to §4.4 (below). Rewrite the intro: keep the
paragraphs that explain the two kinds of shifts, the scale-$x$ terms and the one-line derivation of the denominator
$hm\cdot bh_2/f=Q\delta_2/2$ (this derivation is what the reader asked for — keep it as a displayed line); drop or
redirect the sentences about choosing primes and sets (now in Chapter 5). End with one sentence: Chapter 4 bounds
$D_\psi(x)$ from above (\ref{8JVG}) and Chapter 5 shows that it essentially contains $\mathcal G_\psi(x)$ (\ref{8JUD}).

### Chapter 4 (row 111, tag `8JV5`) "The arithmetic bound"

New chapter intro opening with the integer model, then what is proved and under which hypotheses (keep the
conditionality paragraph about \cite[Hypotheses 17.11 and 18.10]{Adriazola} verbatim).

**§4.1 new section "Divisibility as an upper bound"** (new section row/tag, position 1; shift sections 106, 107, 109 to
positions 2, 3, 4):

1. *example* (new, listed) "Prime factors forced by divisibility": if $D$ is a nonzero integer with $45\mid D$ and
   $\lvert D\rvert\le X$, then $2\ln3+\ln5\le\ln X$; more generally $\sum_{p^i\mid D}\Lambda(p^i)=\ln\lvert D\rvert$
   for $D\ne0$, so any set of prime powers known to divide $D$ has total $\Lambda$-weight at most $\ln\lvert D\rvert$.
2. *motivation* (new, listed) "From integers to lattices": a short table or paragraph matching the model to the
   argument — integer $D$ ↔ lattice of automorphic forms at the top of a chain of theta lifts; prime powers forced to
   divide ↔ inert prime powers counted by $S$ (\ref{8JU9}); $\ln\lvert D\rvert$ ↔ slope / Bost-type inequality
   (\ref{KC24}); the main term $M$ ↔ what the size side gives (\ref{8JUC}); the excess $S-M$ ↔ the losses $E$
   (\ref{8JUA}). Take material from the current intro of section 107 (the "For a model, …" paragraph), then shorten
   that intro so it is not repeated.

**§4.2 = section 106**, **§4.3 = section 107**: move, keep contents, fix intros.

**§4.4 = section 109 "Balancing and normalizing the errors"**: keep `8JUF`, `8JUG`; append `8JVG` (moved from old
§3.3) as position 3. Rewrite the intro to say *why* the parameters are chosen as they are, from the four terms in the
proof of `8JUG`: $a_E/(mb)\le 2x/m$ decreases in $m$ while $2nmx^\varepsilon/h$ grows like $m$, so the chain length $m$
is taken near $\sqrt x$; the term $a_Em/(bk)$ needs $k\ge xm$ and the term $h_2kx^{2\varepsilon}/(hn^2)$ needs
$k\le n^2x^{1/2-\varepsilon}$, which is why the rank parameter $k$ can be neither small nor large. Numbers only as
they occur in `8JUG`; no new constants.

### Chapter 5 (new chapter row, new tag, position 5) "Isolating the target sum"

Chapter intro (new): start from §3.2's corollary — an upper bound on $G_{\mathbf 1}-G_\chi$ bounds $G_{\mathbf 1}$ only
once $G_\chi$ is controlled; in general the normalized count contains $\mathcal G_\psi$, characters to be removed, and
auxiliary twists. Two different averages do the work: exact averages over finite groups remove characters
(§5.1); a mean-square choice among candidate auxiliary primes makes the remaining twists small (§5.2). §5.3 combines
them.

- **§5.1 = section 112 "Two finite-group averages"**: move (position 1), keep all four results. Fix the intro's
  pointers (e.g. "For the prime-power count in \ref{8JU5}").
- **§5.2 new section "Auxiliary primes and shifts"** (new section row/tag, position 2): move `8JU7` (pos 1), `C3R2`
  (unlisted, pos 2), `C3T2` (pos 3). Intro: why the primes $q,d$ must be chosen (the twists by $(\tfrac{\cdot}{q})$,
  $(\tfrac{\cdot}{d})$ survive the subgroup average and need square-root bounds at the cutoff $x$), and that the choice
  is by an average over candidates (mean square + maximum test in the proof of `8JU7`), not by a formula; the sets
  $T,T_2$ of `C3T2` give the coset proportions and the density used in §5.3.
- **§5.3 = section 108 "Recovering the weighted prime sum"**: move (position 3), keep `8JVH`, `8JUE`, `8JUW`, `8JUD`,
  `8JVJ`. Add a new **listed example** directly before `8JUD` (shift positions) "The case $\psi=\mathbf 1$": first check in
  `8JG8`/`8JH4` that the trivial character is allowed as $\psi$ (order $o=1$, $\mathcal C_\psi=\{\mathbf 1\}$,
  $a_{\mathbf 1}=1$); then $A_0=A$, the coset average is trivial, $\mathcal H$ consists of the four characters of the two
  quadratic bits, $\mathcal K=\{\mathbf 1\}$, $\sigma_\xi=(-1)^{(\text{d-bit exponent})}$, and step (b)–(d) of `8JUD` give
  $$D_{\mathbf 1}(x)\approx G_{\mathbf 1}(x)-G_{\chi_d}(x)+G_{\chi_q}(x)-G_{\chi_q\chi_d}(x)$$
  up to the errors of (a) and (c) (state precisely with real parts and the error terms as in `8JUD`; verify the signs
  from the formula for $P(u,t)$). Explain in one sentence why $\chi_q$ appears although §3.1 had only $\chi_d$: the kept
  positions $\Phi_u$ all have $q$-bit $1$, so the weights depend on the $q$-bit. If the check shows $\psi=\mathbf1$ is
  not allowed, make the example "the case of order $o=1$" or drop it and say so in the report.
- Rewrite the section intro of 108 accordingly.

### Chapter 6: Open problems (row 120): position 6, contents unchanged (fix literal chapter numbers only).

## Literal chapter numbers to fix (found by a search of the live DB; search again yourself)

`8JV3` statement "…count} of Chapter 3." (still Ch. 3: check, prefer \ref{8JU2}); `PRB9` "Chapter 4 outlines the
arithmetic bound" (still Ch. 4; prefer \ref{8JV5}); section `8JU6` intro "Chapter 3 normalization" (fine, or
\ref); section `PRB6` intro; old `8JU2` intro "Chapter 4 (\ref{8JV5})" (rewritten anyway); `8JV8` intro text.
Also search proofs and statements in Chapters 1–2 and appendices for "Chapter 3/4/5", "Section 3.x/4.x", "next
chapter", "previous chapter" and make them correct for the new order.

## Constraints

- Moved results keep their tags, ids and TeX unless this spec names an edit; new TeX must satisfy CONVENTIONS.md.
- Do not touch Chapters 1–2 and the appendices except for literal-number fixes; do not touch the remark/parked-remark tables.
- Render every new or changed TeX (statements, proofs, intros) with `src/latex.ts` `renderTex`; zero errors, zero
  broken `\ref`/`\hyperref`. Displays must fit the ~680px column (short right-column reasons).
- Every `\ref`/`\hyperref` target used must exist (old or new tag).

## Deliverables

1. `scripts/ch3-5-restructure-2026-11-30.sql` — applies on the baseline backup in one go.
2. `scripts/check-ch3-5-restructure-2026-11-30.mjs` — loads the backup into a scratch local DB, applies the script,
   then checks: chapter order 1,2,3,4,5,6 with the titles above; each section's result list and positions as specified;
   no duplicate positions; all refs resolve; renderTex clean on all changed rows; the $\mathbb Q(\sqrt{-7})$ numbers;
   the guard aborts when run twice.
3. `implement_plan/tasks/2026-11-30-ch3-5-restructure.md.report.md` — new outline (chapter → section → results with
   tags, listed/unlisted), full TeX of every new or rewritten statement, proof and intro, the answers to the
   "check" items above (`8JF7`/`8JS3` conventions, the constant-weights lemma, $\psi=\mathbf 1$ allowed, html caches),
   and the output of the check script and `npm test`.

## Acceptance (run by the reviewer)

```
node scripts/check-ch3-5-restructure-2026-11-30.mjs
npm test
```
