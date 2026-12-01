# Spec: remark round #42, #48–#52 (1 Dec 2026)

Implementer: gpt-coder (one run). Reviewer/applier: Claude. **Read `docs/CONVENTIONS.md` first** and follow it (no
reasoning inside statements/definitions; one claim, one proof; hidden = unlisted results linked with `\hyperref`; examples
directly after the result they illustrate; explicit quantifiers; no unexplained numerical constants; all site text in
English; readers are bachelor students). Remark threads (full text): `implement_plan/tasks/2026-12-01-remarks.md`.
Address the **latest editor message** of each thread.

## Baseline and mechanics

- Baseline = live remote DB: `backup-before-fix-remarks-2026-12-01.sql` (repo root, already taken). Load it into a scratch
  local SQLite (`node:sqlite`, `PRAGMA foreign_keys=OFF` while loading). **Never touch the remote DB, never run wrangler
  with `--remote`, never deploy, never commit. Do not touch the remark tables** (`ai_remarks`, `ai_remark_messages`).
- Script rules: same as `scripts/fix-remarks-2026-11-30.sql` (one transaction; `write_guard` on every row touched incl.
  expected revision/position and "no newer revision"; guards that new tags are unused; baseline + new `revisions` rows with
  `src/store.ts` snapshot keys; bump `revision`; NULL the html caches; `tags` rows for new results; `refs` rebuilt with the
  site renderer for every changed row; `needs_rebuild`; `updated_by 'codex'`). Timestamp `'2026-12-01 15:00:00'`, op id
  `fix-remarks-2026-12-01`. New tags: 4 characters starting with **`X`** (unused so far — re-check), never `0 O 1 I L`.
- Never overwrite the user's manual edits: compare with the latest revision of each row (author `admin` = the user).
- Sources: `docs/references/main.pdf` = \cite{Adriazola}, `docs/references/GRH-natural-language-outline.pdf` =
  \cite{Outline} (use `pdftotext`). Every new or changed TeX must render with `src/latex.ts` `renderTex` without warnings
  or broken refs; displays fit ~680px.

## #42 on `F22A` — plain-language gain, fewer forward/outside references

Editor: "You still cited a lot for the notation of the next chapter and outside reference, could you avoid that? If not,
could you explain in plain language what this gain Γ stand for so that a high school student can also understand it?"

1. Add a **listed motivation** "What the gain measures" in section `8JU4` directly before `F22A` (shift positions). High-school
   level, no forward references, no citations: take a concrete factorial, e.g. $N=10!$, list the prime powers that divide it
   because of how it is built ($2^8\cdot3^4\cdot5^2\cdot7$; verify by script), and say: the gain is the logarithm of the part of
   $N$ that is guaranteed by divisibility alone, $\sum_p v_p(N)\ln p$. Then one or two sentences: in the real proof the object
   is built in $m$ steps, each step is guaranteed to produce some extra factors $p$, and $\Gamma$ adds up $\ln p$ for all those
   guaranteed factors (with a small correction). Compare with the size bound in one sentence. Short.
2. Slim `F22A` to a pure definition: the display $\Gamma=\sum_p2\ln p(\sum_j g_j(p)-\kappa(p))$ with $g_j(p)$ and $\kappa(p)$
   each described in one plain phrase and linked to **unlisted** definitions (new tags) that hold the precise content and the
   Adriazola citations (Section 12.1, Thm 10.7, Def. 12.3, (12.7), Remark 12.4, (3.10)/Remark 15.1 — move them there). Keep at
   most one forward reference in `F22A` itself (to the construction it depends on). Remove the "For $N=n!$ …" sentence from
   `F22A` (it now lives in the motivation). Keep every symbol that `Y22M`, `Y22N`, `8JV2`, `Q7MN` use from `F22A`.

## #48 on `6HEC` — table of the first nonzero terms and a growth picture

Add an **unlisted example** "The first lemniscate derivatives" placed directly after `6HEC`, linked from the end of the `6HEC`
statement ("See the \hyperref[TAG]{first values} …"). Contents:
- A table of the first ~8 nonzero $A_n$ ($n=1,5,9,\dots,29$), exact integers computed by script with BigInt from the
  recurrence (if an integer is too wide for 680px, give it in the form $\pm d_1d_2d_3\ldots\times10^k$ with the digit count, or
  split the table in two columns).
- A figure: new `scripts/plot-lemniscate-growth.mjs` writing `public/static/figures/lemniscate-growth.svg`, style as the other
  `scripts/plot-*.mjs` (no title or formula text inside the SVG, axis tick numbers only). Plot $\log_{10}|A_n|$ against $n$ for
  nonzero terms up to $n\approx 200$, and overlay the comparison curve $\log_{10} n!$ (or whatever growth rate the data and a
  short check show; say what it is). Above the image a KaTeX title `\begin{center}\textbf{} …\end{center}` naming what is
  plotted, and one sentence below on how fast the terms grow (state only what is verified numerically; no proof).

## #49 on `Q7MN` — "The cutoff $x$" needs a hidden definition

Add an **unlisted definition** "The cutoff" (new tag): in plain words the real number $x$ that says how far the prime-power
sum runs (prime powers $p^i$ with weight $\ln p\,(x/p^i-1)_+$ count only for $p^i<x$), and, in one sentence, which cutoffs
are admissible with a link to `C4S2`. In `Q7MN` link the words "The cutoff $x$" to it; also link the first occurrence of
"admissible real cutoff" later in `Q7MN`.

## #50 on section `7HH9` — "If GRH is true, will we get this Theorem 1.3.1 for all $x\gg1$? How?"

Answer: yes. Under GRH for the characters involved, the explicit formula gives a bound of the shape
$\mathcal G_\psi(x)\ll x^{1/2}(\log x)^2$ for all $x\ge2$, hence $\le x^{1/2+\varepsilon}$ for all large $x$, not only on windows.
Check the exact definition of $\mathcal G_\psi$ (`8JG8`) and what the book already has (explicit formula / zeros, Chapter 1
and appendices) before writing. Add a **listed remark** "Under GRH the estimate holds for all large $x$" after `8JK2`
(shift positions): statement = the converse direction in one display, then a short proof paragraph (pointing to the book's
own results where possible, otherwise to a standard reference such as Davenport, *Multiplicative Number Theory*, Ch. 19–20 —
use `\cite` only if a bib key exists; check `src` for how citations are resolved). Add one sentence to the `7HH9` intro: the
theorem only asks for windows, which is what makes it weaker than GRH and equivalent to it via \ref{8JP5}.

## #51 on `8JK2` — window $Y^{1-a}\le x\le Y^{1+a}$, no unexplained $3/2$

Editor: "I doubt if it is just enough to be true for $Y^{1-a}\le x\le Y^{1+a}$ for a fixed $a>0$; the black box don't
introduce extra numbers unexplained, that would be better."

The interval criterion `8JP5` already takes the window $Y^{1-a}\le x\le Y^{1+a}$ with $0<a<1$. Restate `8JK2` so it is exactly
the hypothesis `8JP5` needs and contains no number like $3/2$: e.g. "there is a real $0<a<1$ such that for every real
$\varepsilon>0$ and every real $Y_0\ge1$ there is a real $Y\ge Y_0$ with $\mathcal G_\psi(x)\le x^{1/2+\varepsilon}$ for
$Y^{1-a}\le x\le Y^{1+a}$" (choose the precise quantifier order after checking how Chapter 1 uses `8JK2` with `8JP5`, and
what `8JVJ`/`8JVG` actually deliver — if they give windows $[Y,Y^{3/2}]$, the proof of `8JK2` does the reparametrization
$Y'=Y^{5/4}$, $a=1/5$ in one line; if they give windows for every $a$, say so). Fix the sentence "This is equivalent to (W)
of \cite{Outline}" if it is no longer literally equivalent. Update every result that quotes the old window (search all
statements/proofs/intros for `Y^{3/2}` and `3/2` near `8JK2`, `8JP5`, `8JVJ`, `8JVG`, `8JT2`, the Chapter 1 main proof) so
the chain stays correct; list every changed tag in the report. Do not change figures.

## #52 on `8UBZ` — "Why not remove this lemma? It is empty"

`8UBZ` (result id 319) is an empty draft lemma in `7HH9` created by the user. Remove it the way the site removes a result
(check `src/store.ts` / routes for a delete or retire operation and mirror it: probably `state='retired'` plus revision row;
if the store hard-deletes unreferenced empty results, do that, including its `tags` row only if the store does). Renumber
positions in `7HH9` to stay contiguous.

## Deliverables

1. `scripts/fix-remarks-2026-12-01.sql`, `scripts/plot-lemniscate-growth.mjs`, `public/static/figures/lemniscate-growth.svg`.
2. `scripts/check-fix-remarks-2026-12-01.mjs`: loads the backup into a scratch DB, applies the script, checks the exact write
   scope (which rows/columns changed), new tags unused before, positions contiguous in touched sections, refs resolve,
   `renderTex` clean for every changed text, `8UBZ` removed/retired, the numbers of #42 ($10!$) and #48 (table) recomputed,
   the SVG exists, and that re-running the script aborts on the guard. It must not read any report file.
3. Detailed report at **`implement_plan/tasks/2026-12-01-fix-remarks.details.md`** (not the `.md.report.md` path, which the
   wrapper overwrites): full new TeX of every new/changed statement, proof and intro; source places used; one `ai_reply`
   paragraph per remark (#42, #48–#52) answering the editor directly in plain text; the output of the check script.

Strict: never touch the remote DB, never deploy, never commit.

## Acceptance (run by the reviewer)

```
node scripts/check-fix-remarks-2026-12-01.mjs
```
