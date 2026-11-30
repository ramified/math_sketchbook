# Spec: worked examples for the divisibility lower bound (30 Nov 2026)

Implementer: gpt-coder (one run). Reviewer/applier: Claude. **Read `docs/CONVENTIONS.md` first** and follow it. English.

## Baseline and mechanics
- Baseline = live remote DB now (after remarks 38-43). First dump it:
  `npx wrangler d1 export grh-notes --remote --output backup-before-divisibility-examples-2026-11-30.sql`
  (read-only export is allowed). Load it into a scratch local SQLite. **Never write to the remote DB, never deploy, never commit.**
- Script rules exactly as in `scripts/remarks-38-43-2026-11-30.sql` (one transaction, `write_guard` on every touched row,
  baseline + new `revisions` rows with `src/store.ts` snapshot keys, bump `revision`, NULL caches, `tags` for new results,
  rebuild `refs`, `needs_rebuild`). Timestamp `'2026-11-30 18:00:00'`, op id `divisibility-examples-2026-11-30`, author `'codex'`.
  New tags: 4 chars starting with `Y`, unused (check `tags`; `Y222`-`Y22R` are taken), no `0 O 1 I L`. Do not touch remark tables.
- Sources: `docs/references/main.pdf` = \cite{Adriazola} (use `pdftotext`), `docs/references/GRH-natural-language-outline.pdf` = \cite{Outline}.

## Task
The editor found three small computations (from a chat) very helpful for understanding the term
$(\upsilon/p^i-W)_+$ in Ch. 2 §2.3 (`Q7MN` motivation, `Q7MP` Black box A). Add them to the book as **listed examples**
placed between `Q7MN` and `Q7MP` (same section), in this order, each short, each with a proof (computation) per CONVENTIONS
(examples hidden behind their result as the conventions say; statements without reasoning; proofs on the key step).

1. **"A minor absorbs at most one shift."** $X=(1,0)$, $Y=(0,1)$, $u=(1,1)$, real $s,t$:
   $\det(X+su,\,Y+tu)=1+s+t$; the $st$ term is missing because its coefficient is $\det(u,u)=0$. So a $2\times2$ minor
   moved along one direction is affine in each shift and has no mixed term: it can carry $s$ or $t$, never $st$.
2. **"Forced factors of $3$."** The coefficient of $z^5$ in $(1+3z)^5(1+z)^2$ is divisible by $3^{5-2}=27$: the factor
   $(1+z)^2$ (two "minors") supplies at most two $z$'s, so at least three come from $(1+3z)^5$, each carrying a $3$.
   Exact value: $3^5+2\binom54 3^4+\binom53 3^3=243+810+270=1323=27\cdot49$, so exactly $3^3$. Show the three-row table
   or an aligned sum.
3. **"The count at budget $81$."** With $p=3$, $\upsilon=81$, $W=2$ at every scale:
   $(81/3-2)_++(81/9-2)_++(81/27-2)_++(81/81-2)_++\dots=25+7+1+0=33$ — **check this arithmetic yourself**: the chat claimed
   $25+1=26$ using only scales $3$ and $27$; the book's sum runs over all $i\ge1$ (so $p^2=9$ is included). Use the book's
   definition in `Q7MN`/`8JU9` and state the correct value; mention in the report that the chat's $26$ skipped $i=2$
   (unless the book's count genuinely restricts $i$, in which case explain). Then say in one sentence how this compares with
   example 2: budget $\upsilon/p^i$ units at scale $p^i$, at most $W$ absorbed, the rest forced.

**Faithfulness:** examples 1-2 are toy models. Before saying anything that links them to the real theta-lift chain
("$W$ is the number of minors that can absorb a unit at scale $p^i$"), check \cite{Adriazola} (Sections 7, 13, 18.3-18.4, the
local divisibility estimate) and the book (`C4W2`, `Q7MP`, `8JV2`). If the source supports the "capacity of minors" reading,
say so with a precise citation; if not, present examples 1-3 only as an analogy for the shape $(\text{budget}-\text{capacity})_+$
and say plainly in the text that it is an analogy. Report which case holds and the evidence.

Optionally add one sentence at the end of `Q7MN` pointing to the three examples (`\ref`). Change nothing else.

## Constraints
- Render all new/changed TeX with `src/latex.ts` `renderTex`: no warnings, no broken refs, displays fit ~680px.
- Follow the memory style rules: one claim one proof, typed variables, no fluff.

## Deliverables
1. `scripts/divisibility-examples-2026-11-30.sql`
2. `scripts/check-divisibility-examples-2026-11-30.mjs`: loads the backup into a scratch DB, applies the script, checks write
   scope, refs resolve, renderTex clean, the outline of §2.3, guard aborts on rerun. Must not read any report file.
3. Detailed report at `implement_plan/tasks/2026-11-30-divisibility-examples.details.md`: full TeX of each new/changed result
   and proof, the faithfulness finding with citations, the 33-vs-26 finding, check-script and `npm test` output.

## Acceptance
```
node scripts/check-divisibility-examples-2026-11-30.mjs
npm test
```
