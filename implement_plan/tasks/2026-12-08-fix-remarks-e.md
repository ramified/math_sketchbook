# Spec: GRH remarks #81, #84, #88, #95, #96 (8 Dec 2026, evening run "e")

Implementer: gpt-coder. Reviewer and applier: Claude. **Never touch the remote DB, never run wrangler, never deploy,
never commit.**

Remark threads: `implement_plan/tasks/2026-12-08-remarks.md`. Address the **latest editor message** of each thread.
(#94 needs no change: the editor already edited S2D4 by hand. Do not touch S2D4.)

Baseline (fresh, directory form): `backup-out/2026-12-08e/` (`schema.sql`, `data.sql`; load into node:sqlite with
foreign keys off).

## Files

- Generator `scripts/gen-fix-remarks-2026-12-08e.mjs`, modelled **exactly** on `scripts/gen-fix-remarks-2026-12-08.mjs`
  (same edit mechanism, guards, revisions, refs, tags/aliases, in-memory test). Usage:
  `node scripts/gen-fix-remarks-2026-12-08e.mjs backup-out/2026-12-08e` → writes `scripts/fix-remarks-2026-12-08e.sql`.
  - operation id `fix-remarks-2026-12-08e`, timestamps `'2026-12-08 22:00:00'`, updated_by `'codex'`;
  - `write_guard` rows for every revision you read and for every new tag;
  - baseline and new `revisions` rows with the `src/store.ts` snapshot keys; `revision` + 1; NULL `*_html_cache`;
    `refs` rebuilt with the site renderer; `needs_rebuild`;
  - new tags: a fresh leading letter checked against `tags` (never 0/O/1/I/L), with `tags`/`aliases` rows;
  - every TeX block passes `renderTex` with **no warnings**; the generator asserts this and applies the SQL to the
    in-memory copy in a transaction.
- Check script `scripts/check-fix-remarks-2026-12-08e.mjs`: re-runs the generator logic or loads the SQL into a fresh
  copy of the baseline, asserts the new revisions, the absence of render warnings, the numbers of #81 (recomputed
  exactly, see below) and that every `\ref`/`\hyperref` target exists. It must not read any report file.
- Detailed report `implement_plan/tasks/2026-12-08-fix-remarks-e.details.md`: full new TeX of every changed or new
  block, and one `ai_reply` per remark (#81, #84, #88, #95, #96), each a short paragraph answering the editor directly.

Read `docs/CONVENTIONS.md`, especially "Lessons from the editor's remarks", and `docs/conventions/grh.md`. Check every
new block against each lesson before finishing: examples directly after the result they illustrate; essential
examples listed; hidden definitions = unlisted definitions linked from the term (`\hyperref[TAG]{term}`); explicit
displayed formulas instead of prose; no reasoning inside definitions or statements; domain and codomain of every
map; all text in English; readers are bachelor students. Cite only keys that exist in `settings.bibliography` of the
baseline; never invent theorem or page numbers (cite a chapter if unsure). Do not touch `settings`.

## What to do

- **#81 N222** (example "Generalized Bernoulli numbers modulo 3 and 5"): the editor wants **all** powers of the
  characters listed, since the groups are finite. Rewrite both tables:
  - character table: rows $\chi_3^0,\chi_3$ (mod 3) and $\psi^0,\psi,\psi^2,\psi^3$ (mod 5), columns $a=1,\dots,4$
    (blank where $a$ is not a unit). Say $\psi^2=\chi_5$ (keep the name $\chi_5$, other results may use it — grep),
    $\psi^3=\overline\psi$, and give the parity of each.
  - Bernoulli table: $B_{n,\chi}$ for $1\le n\le7$ for every row of the character table. For the trivial powers use
    the trivial character $\mathbf 1$ of conductor $1$, as in EC25 ($B_{n,\mathbf 1}=B_n$ except $B_{1,\mathbf 1}=+\tfrac12$
    with EC25's series); say this in one sentence. One table with six rows is fine; the two trivial rows coincide, so
    you may merge them into one row $\mathbf 1$.
  - Recompute **every** entry exactly (rational / Gaussian-rational arithmetic with BigInt) in the check script from
    EC25's series, not by copying. Extend or reuse `scripts/compute-bernoulli-tables-2026-12-08.mjs`. Update the
    sentence naming the script.
- **#84 NB2C** (figure): the labels $U^{(2)}_{\Q_p}/U^{(n)}_{\Q_p}$ in the tikzcd render cramped and tiny (double
  sub/superscripts in script size). In the prose, introduce the short name $U^{(r)}=U^{(r)}_{\Q_p}$ just before the
  diagram and use $U^{(2)}/U^{(n)}$, $U^{(1)}/U^{(n)}$ as the labels. Make the horizontal side lines long enough that
  the labels clear the field names (see the field-diagram rule in `docs/CONVENTIONS.md`); look at how the tikzcd
  renderer in `src/` sizes labels and, if a label style such as `"\displaystyle …"` or a larger label font is
  supported, use it only if it renders without warnings. Render the TeX locally with `renderTex` and inspect the SVG
  to check that no label overlaps a node.
- **#88 S2B3** (Definition 6.2.1, Tate twists): add the short exact sequence of $G_E$-modules
  $0\to\mathbb F_\ell(-r)\to M_r\xrightarrow{\ \ell\ }M_r\to0$ as a `tikzcd` display right after
  "$\mathbb F_\ell(-r)=M_r[\ell]$". Name the maps (inclusion; multiplication by $\ell$). Keep it a definition: no
  reasoning in the statement beyond saying it is exact and $G_E$-equivariant; if you want a reason (multiplication
  by $\ell$ is surjective on $\Q_\ell/\Z_\ell$ with kernel $\ell^{-1}\Z_\ell/\Z_\ell\cong\Z/\ell\Z$), put it in a
  one-line display, not prose. In the proof of S2BF, refer to this sequence by `\ref{S2B3}` instead of restating
  it.
- **#95 S2BF proof** ("Artin"): add **two hidden (unlisted) definitions** in section S224, placed directly before
  S2BF (shift later positions), linked from the words in the proof of S2BF:
  1. the Hilbert class field $H$ of a number field $F$: the maximal abelian extension of $F$ unramified at all places
     (finite and infinite);
  2. the Artin isomorphism: for $\mathfrak p$ a prime of $F$, $\operatorname{Frob}_{\mathfrak p}\in\operatorname{Gal}(H/F)$;
     the map $\operatorname{Cl}(F)\to\operatorname{Gal}(H/F)$, $[\mathfrak p]\mapsto\operatorname{Frob}_{\mathfrak p}$, is a
     well-defined isomorphism. Display it with domain and codomain. Define $\operatorname{Frob}_{\mathfrak p}$ by
     $\operatorname{Frob}_{\mathfrak p}(x)\equiv x^{N\mathfrak p}\bmod\mathfrak P$ for $x\in\mathcal O_H$.
  Cite a textbook in the bibliography (Washington has class field theory in an appendix; check what keys exist).
  Give a toy example in one line if it is cheap and correct (e.g. $h(\Q(\sqrt{-5}))=2$, $H=\Q(\sqrt{-5},i)$).
- **#96 S2BF proof, second paragraph**: "Use formulas rather than the vague texts." Rewrite the second paragraph of
  proof #211 as a chain of displayed isomorphisms with a short justification per line (`\begin{alignat*}` with a
  right-hand reason column, as elsewhere in the book). With $F=F_\ell=\Q(\mu_\ell)$, $\Delta=\Delta_\ell$, $H$ the
  Hilbert class field of $F$, the content is:
  - restriction $H^1(G_\Q,\mathbb F_\ell(-r))\xrightarrow{\sim}H^1(G_F,\mathbb F_\ell(-r))^{\Delta}
    =\operatorname{Hom}_\Delta(G_F,\mathbb F_\ell(-r))$, because $\ell\nmid|\Delta|=\ell-1$ (inflation–restriction,
    link the existing hidden statement) and $G_F$ acts trivially on $\mathbb F_\ell(-r)$ ($\chi_\ell\equiv1\bmod\ell$ on
    $G_F$);
  - the classes in $S_{\ell,r}(\Q)[\ell]$ (local conditions of EA22) correspond to homomorphisms unramified at every
    place: away from $\ell$ by the definition, at the unique prime $\lambda=(1-\zeta)$ over $\ell$ by the local
    condition; infinite places are complex. Hence they factor through $\operatorname{Gal}(H/F)$. Be precise and
    correct about what EA22's local condition at $\ell$ gives; check with `\cite[Proposition 17.8]{Adriazola}` as
    the proof already does. If you are not sure the local condition at $\ell$ amounts exactly to "unramified at
    $\lambda$" (rather than "split at $\lambda$", which the principal prime $\lambda$ gives for free), say which one
    and why, with formulas, and flag it in the report;
  - $\operatorname{Hom}_\Delta(\operatorname{Gal}(H/F),\mathbb F_\ell(-r))\cong\operatorname{Hom}_\Delta(\operatorname{Cl}(F),
    \mathbb F_\ell(-r))\cong\operatorname{Hom}_{\mathbb F_\ell}\bigl((A_\ell/\ell A_\ell)(\omega^{-r}),\mathbb F_\ell\bigr)$
    via the Artin isomorphism (link the #95 definition) and the eigenspace decomposition (check the sign of the
    exponent against S2BE's convention and the action $(\delta\varphi)(g)=\delta\,\varphi(\delta^{-1}g\delta)$);
  - the last sentence as two displayed equivalences: $S=0\iff S[\ell]=0$ for an $\ell$-primary torsion group $S$, and
    $A(\omega^{-r})=0\iff(A/\ell A)(\omega^{-r})=0$ for a finite $\ell$-group $A$ with $\Delta$-action
    (eigenspace projection commutes with reduction mod $\ell$ since $|\Delta|$ is a unit).
  Keep the first paragraph's content (but use the S2B3 sequence by reference). Keep the proof short: one line per
  step, no repetition.

## Acceptance

```
node scripts/gen-fix-remarks-2026-12-08e.mjs backup-out/2026-12-08e
node scripts/check-fix-remarks-2026-12-08e.mjs
```
both succeed with no render warnings. Report the commands' output in the details file.
