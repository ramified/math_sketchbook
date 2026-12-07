# Spec: GRH remark #53 — a new chapter explaining the Selmer bound (7 Dec 2026)

Implementer: gpt-coder (one run). Reviewer and applier: Claude. **Never touch the remote DB, never deploy, never
commit.** Remark thread: `implement_plan/tasks/2026-12-07-remarks.md`.

## The remark

On the conjecture **Y22J** ("The Selmer-bound input", section 8JU3), the editor asks for a new chapter that explains
in detail the inequality
\[
\sum_{\ell}(\ln\ell)\sum_{1\le r<s}\operatorname{length}_{\Z_\ell}S_{\ell,r}(E)\le\exp\bigl(\tfrac12x^\varepsilon\bigr)=\sqrt b,
\]
with motivation and examples. They called it the estimate of most importance to learn.

**Status, which the chapter must state accurately.** The written account \cite{Adriazola} states this bound as
Hypothesis 17.11. It reduces it to the two statements (I) and (II) of Theorem 17.12 and says that neither is proved
there. The **Lean development proves it as a theorem**: `UpperTheory.Top.VWin`, Theorem 6.4 of the Lean blueprint.
The editor wants the chapter to explain three things:
(a) what the inequality says, with motivation and examples;
(b) why any proof of it beats the published bounds toward Vandiver's conjecture;
(c) how the Lean proof establishes it, and so supersedes the hypothesis of the written account.

Do **not** present the bound as an open problem. Do **not** claim more about the Lean proof than the sources say.
Every statement about Lean (theorem names, file names, the wiring, which inputs are theorems) must come from the
blueprint or the handbook, and must say so. Do not invent Lean names.

## Sources (read them; cite by number from the documents)

- \cite{Adriazola} = `docs/references/main.pdf`. Text extract:
  `C:/Users/bbh8149/AppData/Local/Temp/claude/s/053520469907/scratchpad/main.txt`.
  - §17 is at lines ~16300–17750: definitions 17.9, 17.10; Lemmas 17.5, 17.6; Propositions 17.7, 17.8;
    Hypothesis 17.11; Theorem 17.12 with proof; Propositions 17.13, 17.14; §17.4 (statement (V), Corollary 17.15,
    the comparison with Kurihara, Soulé and de la Torre Durán, Remark 17.16, Proposition 17.22 and the paragraph
    after it, (OneChar), (G1)–(G4)); §17.4.3.
  - §18.1 is at ~17748–17950 (Proposition 18.3).
  - The reference list is at ~18625. Copy bibliography entries **from there**.
  - The extract is garbled in places (Greek letters and exponents lost). When a formula is unclear, read the PDF.
- Lean blueprint = `docs/references/rh-lean-blueprint-2026-11-24.pdf`. Extract:
  `C:/Users/bbh8149/AppData/Local/Temp/claude/s/053520469907/scratchpad/rh-lean-blueprint-2026-11-24.txt`.
  - §6 starts at line ~3059: Definitions 6.1–6.3 (`shaLen`, `IsChiField`, `WinPair`, `VVle`), Theorem 6.4
    (`VWin`, `VWinAt`), Remark 6.5, the proof of Theorem 6.4 (wiring `vwin_of_row → … → vwin_of_counts`, the
    case split, Proposition 6.6, Theorems 6.13 and 6.18, `Row0b`), §§6.2–6.4.
- Handbook = `docs/references/riemann-handbook-02-proof-0.1.32.pdf`. Extract: `.../scratchpad/handbook.txt`
  (search VWin, CountI…CountZ, Sha D e, Vlen).
- Also useful: `docs/references/GRH note.pdf` (~line 3269 onward, Remark 5.2) and `reconstruction.pdf`.

**Check the exact bound before writing.** Y22J has $\exp(\frac12x^\varepsilon)$ and $s=\lfloor x^{401}\rfloor$.
Section 8JU8 has $s=\lfloor x^{400}\rfloor$ and $\sqrt b$. The blueprint's `VVle(E, x^{401}, …)` and Remark 6.5
mention `error_terms_le_sqrt_exp_rpow` and the rescaling $400\to401$. Read the PDFs and state precisely how the Lean
bound, Hypothesis 17.11 and Y22J/8JU8 match. If the constants really differ, say so in the report; do not paper over
it.

## The chapter

New chapter at **position 6**, just before "Open problems" (PRB5, which moves to position 7). Suggested title:
"The Selmer bound". Sections, each with a short intro:

1. **Motivation** (a `motivation` result first, as in the other chapters).
   - Where the bound enters: the congruence defects at twisted places, then the heights of the period maps, then
     the error terms of the slope inequality (§17 intro, Remark 6.5 of the blueprint).
   - Why the target is $\sqrt b$: the main term is of size about $mb$, and every error must be $o(b)$.
   - Why the trivial bound is useless: it is far larger than $b$ (the blueprint quotes the trivial bound from
     LemmaK).
   - Link Y22J, 8JU8, C4S2.
2. **Tate–Shafarevich groups of Tate twists.**
   - Definitions, each a separate result, with the unlisted helper definitions linked from their terms:
     the Tate twist $\Q_\ell/\Z_\ell(-r)$; the group $G_{E,S_\ell}$; the groups $S_{\ell,r}(E)$ (reuse 8JU8, do
     not duplicate it); length over $\Z_\ell$.
   - The identity $\sum_\ell(\ln\ell)\operatorname{length}_{\Z_\ell}A_\ell=\ln|A|$ for a finite abelian group
     $A=\bigoplus A_\ell$. Put it in a definition or a remark, not as a trivial lemma with a proof. This shows that
     the left side of the inequality is the logarithm of the order of one finite group.
   - The reduction to $\Q$: Proposition 17.7 for $(\ell-1)\nmid e$, the plus/minus splitting (Lemma 17.6) and
     Proposition 17.13. State them with references; prove them only where the proof is short.
   - Listed examples placed right after the results they illustrate:
     - odd twists over $\Q$ and Bernoulli numbers (Remark 17.16, via $K$-theory and Mazur–Wiles): a table of
       $e=2k-1$, the numerator of $B_{2k}/(2k)$ and the primes $\ell$ with nonzero groups (691 at $e=11$, and so on);
     - even twists and class groups of $\Q(\mu_\ell)$ (Proposition 17.8) and Vandiver's conjecture.
     **All numbers must be computed by the check script** (exact rationals for $B_{2k}$, factorisations).
3. **What the inequality requires.**
   - The sizes, with displayed formulas: $b=\exp(x^\varepsilon)$, $t$ or $s\approx x^{401}$,
     $2^{e(x)}\approx x^{2+8\varepsilon}$, the degree $n$ and conductor $f$ of $E$, and the bound for
     $\log(ft)$ from the proof of Theorem 17.12.
   - Theorem 17.12 (decomposition into (I) and (II)) **with its full proof**. Each term of the assembly is a
     displayed inequality.
   - The minus part (II): its relation to the Main Conjecture (Mazur–Wiles, Wiles) and Ferrero–Washington, i.e.
     a bound by generalized Bernoulli numbers. Per the paper, the formal proof derives it from Stickelberger's
     theorem and a Kolyvagin system of Gauss sums.
   - The plus part (I): its five cases, as the paper describes them.
4. **Why the bound goes beyond the published Vandiver bounds.**
   - Statement (V), Corollary 17.15 with proof, and Proposition 17.22 with proof.
   - The comparison table: Kurihara ($e=2$), Soulé (threshold $\exp(O(e^4\log e))$), de la Torre Durán
     ($\exp(O(e^2\log e))$), and (V) (polynomial).
   - In terms of $T(e)$: the published bounds give at best $\log\log P(T)\ll T^2\log T$, while Proposition 17.22
     needs $\log\log P(T)\le T^\varepsilon$ along a sequence.
   - Why counting cells of the Voronoi complex cannot reach this: the number of perfect forms grows like
     $e^{\Theta(n^2\log n)}$.
   - Remark 17.16: the odd twists are the classical analogue (plausibility only).
   - Conclude clearly: any proof of Y22J gives a bound toward Vandiver's conjecture one exponential stronger than
     the published ones.
5. **The proof in the Lean development.**
   - State Theorem 6.4 of the blueprint (`VWin`, `VWinAt`, `VVle`, `shaLen`) in the notation of this book, and
     how it matches Y22J/8JU8.
   - Then the route, step by step, with Lean names and the files the blueprint gives:
     - `vwin_of_row`;
     - the `LiteratureAutomorphyHypothesis` structure (15 fields, 14 named theorems, one `Row0b`, which is
       Theorem 6.18);
     - `baseChangeN`;
     - the case split `vwin_of_counts` by $\ell$ and parity: $\ell=2$, the minus part, and the plus part with
       cases I–V and Z and their `Count…` statements;
     - (OneChar) and (G1)–(G4) of \cite{Adriazola} §17.4, i.e. deformation rings and automorphy of all points.
   - Explain plainly why this supersedes Hypothesis 17.11: the written account assumes the statement, while the
     formal proof derives it from published theorems that are formalized or carried as named inputs. Say which
     inputs the blueprint lists as carried rather than proved in Lean, if any (e.g. the "Caution" notes of §6).
   - Keep this section factual and short; it is a guide to the formal proof, not a new proof.

Also:
- Add one sentence at the end of the Y22J statement pointing to the new chapter (e.g. "\ref{NEWCHAP} explains this
  bound and its proof in the Lean development."). Change nothing else in Y22J.
- Do not change PRB8 or PRB9. List in the report what in them would need changing now that the bound has a Lean
  proof; the editor will decide.
- Bibliography (`settings.bibliography`): add the entries you cite, copied from the reference list of
  \cite{Adriazola} (Soulé, de la Torre Durán, Kurihara, Mazur–Wiles, Wiles, Ferrero–Washington, Weibel's survey,
  Washington's book if cited). Also add the Lean blueprint as `\bibitem{LeanBlueprint}`, with the title from its
  first page and the date 24 November 2026. Guard the settings row like the other rows.

## Writing rules

Read `docs/CONVENTIONS.md` (especially "Lessons from the editor's remarks") and `docs/conventions/grh.md`. Check
every new block against each lesson before finishing, in particular:
- examples directly after the result they illustrate, and essential examples listed;
- hidden definitions are unlisted definitions linked from the term;
- formulas displayed, not described in prose;
- no reasoning inside definitions or statements;
- one claim, one proof; short proofs on the key step;
- name and cite every standard theorem used;
- all text in English; readers are bachelor students: define $\ell$-adic cohomology terms briefly or link them;
- typed variables.

## Script rules

Same rules as `scripts/fix-remarks-2026-12-02.sql` and the 2026-11-29 round scripts:
- guards on the revisions you read and on the new tags;
- `revisions` rows with the `src/store.ts` snapshot keys;
- NULL html caches;
- `refs` rebuilt with the site renderer;
- `needs_rebuild`;
- updated_by `'codex'`;
- operation id `fix-remarks-2026-12-07`;
- timestamps `'2026-12-07 15:00:00'`.

New sections and chapters are added the way earlier chapter-creating scripts did. See the lattice appendix
(2026-11-28) and the restructure of 2026-11-30 in `scripts/` and the git history.

New tags all start with one fresh leading letter not used by any tag in `tags`. Check it against the baseline, and
never use 0, O, 1, I, L.

Baseline: load `backup-before-fix-remarks-2026-12-07.sql` (repo root, taken just now) into node:sqlite. Every TeX
block must pass `renderTex` from `src/latex.ts` without warnings. The SQL must apply cleanly to the baseline in a
transaction.

Files:
- `scripts/fix-remarks-2026-12-07.sql`;
- `scripts/check-fix-remarks-2026-12-07.mjs` (applies the SQL to the baseline, renders everything, verifies the
  Bernoulli/table numbers and the size inequalities you display);
- the generator, if you use one: `scripts/gen-fix-remarks-2026-12-07.mjs`;
- the detailed report `implement_plan/tasks/2026-12-07-fix-remarks.details.md`: the full new TeX of every block,
  the check output, how the bound constants match, the PRB8/PRB9 notes, and one `ai_reply` for remark #53.
  Never make the check script depend on the report.
