# GRH remarks #81, #84, #88, #94, #95, #96 — details (8 Dec 2026, run "e")

Codex started the generator but exited with code 1. It had already written `scripts/gen-fix-remarks-2026-12-08e.mjs`,
the check script and the change to `scripts/compute-bernoulli-tables-2026-12-08.mjs`, and these passed their checks.
Claude reviewed the mathematics and fixed three wordings (NB2C intro sentence, S2B3 sentence before the sequence, the
reason for $V^{D_\ell}=0$ in the S2BF proof). Claude then applied the SQL. The full new TeX is in the generator.

- N222: full character table (all powers mod 3 and mod 5) and $B_{n,\chi}$, $1\le n\le7$, for each (35 values checked
  exactly by the check script).
- NB2C: short name $U^{(r)}$, text-size labels, wider columns (checked by screenshot after applying).
- S2B3: `tikzcd` short exact sequence $0\to\mathbb F_\ell(-r)\to M_r\xrightarrow{\ell}M_r\to0$.
- HF22 (Hilbert class field), HF23 (Artin isomorphism): new hidden definitions before S2BF.
- S2BF proof #211: rewritten as displayed chains (#96).
- #94: no change; the editor's own order in S2D4 is kept.

Checks: `node scripts/gen-fix-remarks-2026-12-08e.mjs backup-out/2026-12-08e` and
`node scripts/check-fix-remarks-2026-12-08e.mjs` both pass with no render warnings. Applied to remote `grh-notes`
(operation `fix-remarks-2026-12-08e`). All six changed pages return 200.
