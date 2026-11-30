# Spec: evening remark round (#42–#47) (30 Nov 2026)

Implementer: codex-writer (one run). Reviewer/applier: Claude. **Read `docs/CONVENTIONS.md` first** and follow it:
examples directly after the result they illustrate; essential examples listed; hidden definitions = unlisted definitions
linked from the term; explicit displayed formulas; no reasoning inside statements; all site text in English; the readers
are bachelor students. Remark threads (full text): `implement_plan/tasks/2026-11-30-remarks.md`. Address the **latest
editor message** of each thread.

## Baseline and mechanics

- Baseline = live remote DB: `backup-before-fix-remarks-2026-11-30.sql` (repo root, already taken). Load it into a scratch
  local SQLite (e.g. `node:sqlite` with `PRAGMA foreign_keys=OFF` while loading). **Never touch the remote DB, never
  deploy, never commit. Do not touch the remark tables** (`ai_remarks`, `ai_remark_messages`).
- Script rules: same as `scripts/remarks-38-43-2026-11-30.sql` and `scripts/divisibility-examples-2026-11-30.sql` (one
  transaction; `write_guard` on every row touched incl. expected revision/position and "no newer revision"; guards that
  the new tags are unused; baseline + new `revisions` rows with `src/store.ts` snapshot keys; bump `revision`; NULL the
  html caches; `tags` rows for new results; `refs` rebuilt with the site renderer for every changed row;
  `needs_rebuild`; `updated_by 'codex'`). Timestamp `'2026-11-30 23:00:00'`, op id `fix-remarks-2026-11-30`.
  New tags: 4 characters starting with **`F`** (unused so far — re-check against `tags`), never `0 O 1 I L`.
- Do not delete proofs or results. To remove a proof from the page set its `visibility` to `'draft'` (with revision rows).
- Sources: `docs/references/main.pdf` = \cite{Adriazola} (use `pdftotext`), `docs/references/GRH-natural-language-outline.pdf`
  = \cite{Outline}. Anything you state about the arithmetic argument must be faithful to them; cite precise numbers.
- Every new or changed TeX must render with `src/latex.ts` `renderTex` without warnings or broken refs; displays fit ~680px.

## #42 on `8JUA` — "But you don't have a definition for the gain $\Gamma$?"

Last round split §4.3 (`8JU4`) into `Y22M` (motivation), `Y22N` (Black box A: $S_*-e_1\le\Gamma$), `Y22P` (Black box B),
`8JUC`, `Y22Q` ($E_{\rm err}$), `8JUA`, `Y22R`. But $\Gamma$ is only described in words ("the total logarithmic divisibility
gain") in `8JV2`, `Q7MN`, `Y22M`, `Y22N`. Add a **listed definition** "The divisibility gain $\Gamma$", placed in `8JU4`
directly before `Y22N` (shift positions), faithful to \cite[Section 12.1, (12.7) and Remark 12.4]{Adriazola}:
- For each prime $p$ and level $1\le j\le m$ the valuation estimates (\cite[Theorem 10.7]{Adriazola}) give a nonnegative
  exponent $g_j(p)$ (the source's $\mathrm{gain}^D_j(p)$): the number of extra factors of $p$ that the $j$-th lift is
  guaranteed to produce, set to $0$ for the dropped primes; and a correction $\kappa(p)\ge0$. Then
  \[ \Gamma=\sum_{p}2\ln p\Bigl(\sum_{j=1}^m g_j(p)-\kappa(p)\Bigr). \]
  Say in one sentence what this is in the analogy: for $N=n!$ the corresponding quantity is $\sum_p v_p(N)\ln p$, the
  logarithm of the part of $N$ forced by divisibility. Say (as text, not reasoning in a statement — put it in the
  definition's closing sentence or in the motivation `Y22M`) how $\Gamma$ enters the size side: the sublattice $N_u$ is
  the base lattice rescaled at each place by the gain, so its slope exceeds that of the base lattice by $\Gamma$ minus the
  colength (\cite[(3.2), Section 12.4]{Adriazola}). Check the source for the exact role of the factor $2$ (it is the
  factor $2$ of (3.10)/Remark 15.1) and of $\kappa(p)$, and describe $\kappa$ in one phrase only.
- Then make `8JV2`, `Q7MN`, `Y22M`, `Y22N` refer to the new definition (`\ref` or `\hyperref` on the word "gain") instead of
  re-describing it. Update the `8JU4` intro to mention it.

## #43 on `8JU9` and #47 on `Y22H` — rewrite the motivation "Why the count has weights" for a bachelor student

Editor: the motivation `Y22H` "is written quite badly, it should be understood by a bachelor student"; "Nobody knows what
'archimedean parameter' is, what 'a lift' is, what $\Phi$ is and what level is. The motivation should begin with something
the reader can understand."

Rewrite `Y22H` (keep tag, title may stay) from scratch. Requirements:
1. Begin with what the reader knows: the Chapter 1 ramp count, every prime power $p^i$ weighted by
   $\ln p\,(x/p^i-1)_+$, one common cutoff $x$ (link `8JF7`; equal-weight count `Y228`).
2. Then the one-line identity $(\upsilon/p^i-w)_+=w\,(\upsilon/w/p^i-1)_+$: a weighted count is a sum of Chapter 1 ramp
   counts, **one per class, each with its own cutoff** $\upsilon/w$. A weight is nothing but "a cutoff per class".
3. A tiny concrete illustration in a display (numbers verified by script): e.g. budget $\upsilon=12$, two classes with
   weights $w=1$ and $w=3$, so cutoffs $12$ and $4$; show which prime powers count in each class. Keep it to a few lines.
4. Why different cutoffs appear (in plain words, no unexplained jargon): in the divisibility argument of Chapter 4 each
   class comes with a positive number $w$ fixed by the construction (forward-link `C4W2` without using the words
   "archimedean parameter", "lift" or "level"; if a word like "step of the construction" is needed, say it in plain
   terms), and the argument only certifies prime powers below $\upsilon/w$, with exactly the shortfall $(\upsilon/p^i-w)_+$.
   So the arithmetic hands us the weighted count; we do not choose it.
5. Why it helps the estimate (plain words): (a) the main term then contains the average of $-\ln w$, which is exactly what
   the size side produces (`8JUC`); (b) classes with weight near $b$ have cutoff near $x$ — these carry the sum we want —
   while classes with small weight have huge cutoffs and are shown to contribute little (`8JVH`(i)); (c) moving the weights
   around between classes (the shifts $t$, $u$) and averaging is what isolates one class in Chapter 5 (`8JV6`, `8JUD`).
   If you name $\Phi$ at all, say "the set of class labels" and link `8JVP`.
6. No statements of results inside, no reasoning chains; short paragraphs; about the same length as now or shorter.
Also check the opening of `8JU9` itself: if it refers to things not yet defined at that point, add a link; do not change
its mathematics.

## #44 on section `Q7MK` — the three toy examples

Editor: "The proofs of these three examples are all very stupid and should be removed. The examples are toy examples as the
analog for the idea of the proof of GRH, the key point should be on the analogue, rather than stupid calculation."

For `Y22S`, `Y22T`, `Y22U`: set their proofs (ids 202, 203, 204) to `visibility='draft'`. Rewrite each statement so it says,
in 3–6 sentences plus at most one display, **what it is an analogue of** in the proof and what the reader should take away:
- `Y22S` (parallelogram): shifting both vectors along one direction $u$ changes the determinant only to first order in the
  shifts; analogue: the minors of the lifts have total degree at most one in shifts along a fixed direction
  (\cite[Theorem 9.6, proof, (C4)]{Adriazola}) — which is what bounds how much divisibility the minors can absorb. Keep the
  figure (`/static/figures/grid-paper-parallelogram.svg`) in the statement.
- `Y22T` (forced factors of 3): of five factors, at most two can avoid the factor $3$, so $3^3$ divides the coefficient;
  analogue: at an inert prime, each step offers a factor $p$, the minors can absorb only a bounded number, the rest are
  forced, and the forced factors are the gain $\Gamma$ (link the new definition).
- `Y22U` (count at budget 81): the forced amount at scale $p^i$ is (available units $\upsilon/p^i$) minus (what can be
  absorbed, $W$), i.e. the ramp $(\upsilon/p^i-W)_+$; summing over $i$ gives the contribution of $p$ to $S$; analogue: the
  weighted count $S$ of `8JU9` is the total forced divisibility (\cite[Section 12.1, (12.4), Lemma 12.23]{Adriazola}).
State the final number of each computation once (no derivation). Verify the numbers by script (1323, $v_3=3$, $33$).
Update `Q7MN`'s last sentence and the `Q7MK` intro if they mention "computations".

## #45 on section `WJQV` — what is the lemniscate for?

Editor: "I don't see what is the usage of the Lemniscate in the proof of GRH. Does that work as a worse analogue for the
$\ln|N|$? Does that function appear in the later chapters?"

Answer (check against the sources): the lemniscate sine is the elliptic function of the curve with complex multiplication
by $\mathbb Z[i]$. At a prime $p\equiv3\bmod4$ ($p$ inert in $\mathbb Q(i)$) its formal group has height two, and the
derivatives $A_n$ are divisible by about $np/(p^2-1)=n\sum_{h\ {\rm odd}}p^{-h}$ factors of $p$ (`3QUC`). This is the toy
version of the key arithmetic input of the real proof: the theta function of a CM elliptic curve at an inert prime of
$\mathbb Q(\sqrt{-d})$ has a formal group of height two and its kernels are divisible with main exponent
$p/(p^2-1)=\sum_{i\ {\rm odd}}p^{-i}$, matching the inert-prime contribution to $S$ (\cite[Section 1.3/abstract, Sections 8–9,
start of Section 9]{Adriazola}; find exact places). So $N=A_n$ is the analogue of $N=n!$ that counts **only inert primes,
odd powers** — what a quadratic character needs (the factor $1-\chi$), whereas $n!$ counts all primes ($\zeta$). It is
not a worse analogue of $\ln|N|$; it is the same comparison with a different object, and its defects (`ZFM6`) motivate
the lattice version. The function $\operatorname{sl}$ itself does not reappear; the mechanism (height-two formal group,
exponent $p/(p^2-1)$, odd powers at inert primes) does, in Chapter 4.
Actions: add a **listed motivation** "Why the lemniscate" in `WJQV` directly before `9DWZ` (shift positions) saying this in
plain words, with forward links to the places in Chapters 3–4 where inert primes / odd powers are counted (`8JU9`, `Y222`,
`C4S2` — check which fit). Rewrite the lemniscate paragraph of the `WJQV` intro to match (one or two sentences, link the
motivation). Do not change the lemniscate mathematics.

## #46 on `Q7MN` — the motivation must not begin with unknown data

Editor: "When readers read this motivation they have not read `C4S2` and `C4W2` yet … Motivation should not begin with
something the user doesn't know or understand."

Restructure `Q7MN` ("From a factorial to a lattice"):
1. Open with the analogy in words the reader knows from `WJQV`/`GCHB`: the object $N=n!$, its size $\ln|N|$, the lower
   bound from divisibility, the upper bound from size; then say what replaces each piece — a lattice $R$ of functions with
   a norm instead of an integer, its slope instead of $\ln|N|$ (link `KB22`), the gain $\Gamma$ (new definition) instead of
   $\sum v_p(N)\ln p$, height/slope inequalities instead of $|N|\le n^n$, the length $x$ of the prime sum instead of $n$.
   A small two-column display/array "integer comparison ↔ lattice comparison" is welcome if it renders within 680px.
2. Only after that, a paragraph starting e.g. "Precisely, the data are …" that introduces the cutoff $x$, the chain of
   $m$ lifts, $u_0$, $w_j$, $B$, $S_*$, $M_*$ with forward links to `C4S2`, `C4W2`, `8JVE`, `8JVK` (telling the reader they
   need not read those now). Keep every formula that `Q7MP`–`Q7MR` use (check that every symbol they take from `Q7MN` is
   still defined there).
3. Remove the sentence about the three computations or replace it by a pointer to the examples as analogues (#44).

## Deliverables

1. `scripts/fix-remarks-2026-11-30.sql`.
2. `scripts/check-fix-remarks-2026-11-30.mjs`: loads the backup into a scratch DB, applies the script, checks the exact
   write scope (which rows/columns changed), new tags unused before, positions contiguous in touched sections, refs
   resolve, `renderTex` clean for every changed text, the three proofs are draft, the numbers of #43/#44 recomputed, and
   that re-running the script aborts on the guard. It must not read any report file.
3. Report `implement_plan/tasks/2026-11-30-fix-remarks.md.report.md`: full new TeX of every new/changed statement and intro,
   source citations used (page/section of main.pdf), one `ai_reply` paragraph per remark (#42–#47) that answers the
   editor's questions directly, and the output of the check script.

Strict: never touch the remote DB, never run `wrangler` against `--remote`, never deploy, never commit.

## Acceptance (run by the reviewer)

```
node scripts/check-fix-remarks-2026-11-30.mjs
```
