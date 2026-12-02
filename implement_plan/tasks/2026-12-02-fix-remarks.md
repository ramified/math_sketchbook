# Spec: GRH remark #50 (2 Dec 2026)

Implementer: GPT. Reviewer/applier: Claude. STRICT: never touch the remote DB, never deploy, never commit, never edit remark tables.
Read `docs/CONVENTIONS.md` first, including "Lessons". Baseline: `backup-before-fix-remarks-2026-12-02.sql` (repo root).
Editor's latest message: "You can add a remark below Theorem 1.3.1, so that we know this reasonable to bound".

`X227` (after `8JK2`) already is that remark but hides the reason. Rewrite it, without adding a second one:
- Title: "Why the bound is reasonable: it holds for all large $x$ under GRH" (or shorter).
- Statement: same hypotheses; display that there is a real $C_\psi>0$ with $|\mathcal G_\psi(x)|\le C_\psi\sqrt{x}$ for every real
  $x\ge2$, then the existing $x^{1/2+\varepsilon}$ bound for $x\ge X(\psi,\varepsilon)$. No reasoning inside the statement.
- Proof 206: same mathematics, with an Idea sentence in plain words first (each zero contributes an oscillation of size
  $\sqrt{x}$), then short displayed chains for the explicit formula, the bound and the absorption of the constant.
Also link `X227` from the end of the `8JK2` statement ("Under GRH see \ref{X227}") only if it keeps the statement clean.

Deliver `scripts/fix-remarks-2026-12-02.sql` (rules of `scripts/fix-remarks-2026-12-01.sql`; op id `fix-remarks-2026-12-02`,
updated_by 'codex', timestamp '2026-12-02 12:00:00'), `scripts/check-fix-remarks-2026-12-02.mjs` (renderTex clean, refs, exact
write scope, rerun refused), and `implement_plan/tasks/2026-12-02-fix-remarks.details.md` (full TeX and an `ai_reply`).
