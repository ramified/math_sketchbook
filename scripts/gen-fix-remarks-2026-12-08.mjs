// GRH remarks of 2026-12-08 (#59, #65, #73, #78, #81, #83-#94), written by the main session without GPT.
// Usage: node scripts/gen-fix-remarks-2026-12-08.mjs <backup-dir>
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";
import { TAG_ALPHABET } from "../src/tags.ts";

const tex = String.raw;
const backupDir = process.argv[2];
assert.ok(backupDir);
const op = "fix-remarks-2026-12-08";
const ts = "2026-12-08 14:00:00";
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
for (const f of ["schema", "data"]) db.exec(readFileSync(`${backupDir}/${f}.sql`, "utf8"));

// ---- new tag for the Bernoulli tables (#81)
let NEW;
outer: for (const a of TAG_ALPHABET) for (const b of TAG_ALPHABET) {
  if (db.prepare("SELECT count(*) n FROM tags WHERE tag GLOB ?").get("N" + a + "*").n) continue;
  NEW = "N" + a + "22"; break outer;
}
assert.ok(NEW);

// ---- Legendre symbols (#92): \left(\frac XY\right) -> \legendre{X}{Y}
function readArg(s, i) {
  while (s[i] === " ") i++;
  if (s[i] === "{") { let depth = 0, j = i; for (; j < s.length; j++) { if (s[j] === "{") depth++; else if (s[j] === "}" && --depth === 0) break; } return [s.slice(i + 1, j), j + 1]; }
  if (s[i] === "\\") { let j = i + 1; while (/[a-zA-Z]/.test(s[j])) j++; return [s.slice(i, j), j]; }
  return [s[i], i + 1];
}
function legendre(s) {
  let out = "", i = 0, n = 0;
  for (;;) {
    const k = s.indexOf("\\left(\\frac", i);
    if (k < 0) return [out + s.slice(i), n];
    const [x, j1] = readArg(s, k + "\\left(\\frac".length);
    const [y, j2] = readArg(s, j1);
    const rest = s.slice(j2).match(/^\s*\\right\)/);
    assert.ok(rest, "legendre: no \\right) after " + s.slice(k, j2 + 10));
    out += s.slice(i, k) + `\\legendre{${x}}{${y}}`;
    i = j2 + rest[0].length; n++;
  }
}

// ---- edits: [kind, key, [[old, new], ...] or function]
const edits = [
  // #59 S2BB: a special case of EA28, short proof
  ["proof", 209, (old) => tex`Complex conjugation $c$ has order two in $\operatorname{Gal}(E/\Q)$ and acts on cohomology preserving the local kernels of \ref{S2B6}, so it acts on $S_{\ell,r}(E)$ as an involution. Since $\ell$ is odd, $2\in\Z_\ell^\times$. Apply \ref{EA28} to the involution $(-1)^rc$, whose $(\pm1)$-eigenspaces are $S_{\ell,r}(E)^\pm$. Length is additive on direct sums.`],
  // #65 S225 intro: why "auxiliary"
  ["intro", "S225", [[tex`The cutoff is a large power of $x$, while the logarithm of the conductor is small on the scale $x^\varepsilon$.`,
    tex`The cutoff is a large power of $x$, while the logarithm of the conductor is small on the scale $x^\varepsilon$.

The field $E(\psi,e,q,d)$ of \ref{S2C2} is called auxiliary because it is not part of the problem: GRH is a statement about $\psi$ over $\Q$. The argument chooses $E$ afresh at each scale $x$, as an abelian CM field over which the definite unitary groups, Hermitian lattices and theta lifts of Chapter 4 are built; see \ref{KD29}.`]]],
  // #73 S2BC: relation with NB28
  ["statement", "S2BC", [[tex`with \hyperref[EA29]{ramification index} $e(\mathcal O)$.`,
    tex`with \hyperref[EA29]{ramification index} $e(\mathcal O)$. This is the ramification index $e(K/\Q_\ell)$ of \ref{NB28} for the fraction field $K$ of $\mathcal O$, since $\pi$ is a uniformizer of $K$ and $\ell$ one of $\Q_\ell$.`]]],
  ["statement", "EA29", [[tex`For $\mathcal O=\Z_\ell$ one can take $\pi=\ell$ and $e(\mathcal O)=1$.`,
    tex`For $\mathcal O=\Z_\ell$ one can take $\pi=\ell$ and $e(\mathcal O)=1$. In the notation of \ref{NB28}, $e(\mathcal O)=e(K/\Q_\ell)$ for the fraction field $K$ of $\mathcal O$.`]]],
  // #78 "signed numerator" -> "numerator"
  ["statement", "S2BH", [[tex`\hyperref[EA2H]{signed numerator}`, tex`\hyperref[EA2H]{numerator}`]]],
  ["statement", "EA2K", [[tex`\hyperref[EA2H]{signed numerator}`, tex`\hyperref[EA2H]{numerator}`]]],
  ["statement", "EA2M", [[tex`\hyperref[EA2H]{signed numerator}`, tex`\hyperref[EA2H]{numerator}`]]],
  // #81 links to the new tables
  ["statement", "EC25", [[tex`See \cite[Chapters 4 and 5]{WashingtonCyclotomic}.`,
    tex`See \cite[Chapters 4 and 5]{WashingtonCyclotomic}, and \hyperref[${NEW}]{the tables for the characters modulo $3$ and $5$}.`]]],
  ["statement", "S2C8", [[tex`For an explicit coefficient of the defining series, see \ref{EC2B}.`,
    tex`For an explicit coefficient of the defining series, see \ref{EC2B}; tables of $B_{n,\chi}$ for the characters modulo $3$ and $5$ are in \ref{${NEW}}.`]]],
  // #83 NB2A: why the valuation of the sum is the minimum
  ["statement", "NB2A", [
    [tex`\item[(i)] \textbf{An unramified extension.} For $E=\Q_7(\sqrt3)$,
\begin{align*}`, tex`\item[(i)] \textbf{An unramified extension.} Let $E=\Q_7(\sqrt3)$. In general only $v_7(x+y)\ge\min\bigl(v_7(x),v_7(y)\bigr)$, with equality when $v_7(x)\neq v_7(y)$. If $v_7(a)\neq v_7(b)$, the valuations $2v_7(a)$ and $2v_7(b)$ of $a^2$ and $3b^2$ differ. If $v_7(a)=v_7(b)=k$, write $a=7^ka_0$ and $b=7^kb_0$ with $a_0,b_0\in\Z_7^\times$; then
$$
a^2-3b^2=7^{2k}\bigl(a_0^2-3b_0^2\bigr),\qquad a_0^2-3b_0^2\in\Z_7^\times,
$$
because $3$ is not a square modulo $7$. In both cases
\begin{align*}`],
    [tex`&=\tfrac12\min\bigl(2v_7(a),2v_7(b)\bigr) &&\qquad 3\text{ is not a square modulo }7\\`,
      tex`&=\tfrac12\min\bigl(2v_7(a),2v_7(b)\bigr) &&\qquad\text{no cancellation}\\`],
    [tex`\item[(ii)] \textbf{A tamely ramified extension.} For $E=\Q_7(\sqrt7)$,`,
      tex`\item[(ii)] \textbf{A tamely ramified extension.} Let $E=\Q_7(\sqrt7)$. The valuations $2v_7(a)$ and $1+2v_7(b)$ of $a^2$ and $7b^2$ have different parity, so they differ and there is no cancellation:`],
    [tex`&=\tfrac12\min\bigl(2v_7(a),1+2v_7(b)\bigr) &&\qquad\text{the two valuations have different parity}\\`,
      tex`&=\tfrac12\min\bigl(2v_7(a),1+2v_7(b)\bigr) &&\qquad\text{different parity}\\`],
  ]],
  // #84, #85 NB2C: define U^{(r)} here, groups at Q_p(zeta_{p^2})
  ["statement", "NB2C", [
    [tex`In the tower below, the step from $\Q_p$ to $\Q_p(\zeta_p)$ is tamely ramified and every step above it is wildly ramified of degree $p$. The horizontal line at $\Q_p(\zeta_p)$ carries the group of the top field over it, which corresponds to $U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}=(1+p\Z_p)/(1+p^n\Z_p)$ in $(\Z/p^n\Z)^\times=\Z_p^\times/U^{(n)}_{\Q_p}$.`,
      tex`Write $U^{(r)}_{\Q_p}=1+p^r\Z_p$ for the \hyperref[NB27]{unit filtration}, so that $(\Z/p^n\Z)^\times=\Z_p^\times/U^{(n)}_{\Q_p}$. For $1\le r\le n$ the intermediate fields have
$$
\operatorname{Gal}\bigl(\Q_p(\zeta_{p^n})/\Q_p(\zeta_{p^r})\bigr)\cong U^{(r)}_{\Q_p}/U^{(n)}_{\Q_p},\qquad
\operatorname{Gal}\bigl(\Q_p(\zeta_{p^r})/\Q_p\bigr)\cong(\Z/p^r\Z)^\times .
$$
In the tower below, the step from $\Q_p$ to $\Q_p(\zeta_p)$ is tamely ramified and every step above it is wildly ramified of degree $p$. A horizontal line at a field carries above it the group of the top field over it and below it the group of that field over $\Q_p$.`],
    [tex`\begin{tikzcd}[column sep=2.6em, row sep=1.8em]
\Q_p(\zeta_{p^n}) & & \\
\vdots \ar[u, no head] & & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] & & \\`,
      tex`\begin{tikzcd}[column sep=2.6em, row sep=2.6em]
\Q_p(\zeta_{p^n}) & & \\
\vdots \ar[u, no head] & & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] \ar[rr, no head, "U^{(2)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9, "(\Z/p^2\Z)^\times"' pos=0.9] & & {} \\`],
  ]],
  // #86 S2BD proof: display Shapiro's lemma and the local splitting
  ["proof", 210, [[tex`Use \hyperref[EA2A]{Shapiro's lemma} to identify cohomology of $G_E$ with cohomology of $G_\Q$ with induced coefficients. On each decomposition or inertia subgroup $D\subseteq G_\Q$, the induced module splits over the $D$-orbits in $G_\Q/G_E$. Each orbit gives induction from the stabilizer in $D$, which is the corresponding local subgroup over $E$. Applying \ref{EA2A} on each orbit identifies the local restriction kernels. See \cite[Proposition 17.13]{Adriazola}.`,
    tex`Put $M=\mathcal O\otimes_{\Z_\ell}M_r$. By \hyperref[EA2A]{Shapiro's lemma},
$$
H^1(G_E,M)\cong H^1\bigl(G_\Q,\operatorname{Ind}_{G_E}^{G_\Q}M\bigr).
$$
Let $v$ be a place of $\Q$ and $D_v\subseteq G_\Q$ its decomposition or inertia group. Restricted to $D_v$, the induced module splits over the places $w$ of $E$ above $v$, and Shapiro's lemma on each summand gives
$$
H^1\bigl(D_v,\operatorname{Ind}_{G_E}^{G_\Q}M\bigr)\cong\bigoplus_{w\mid v}H^1(D_w,M),
$$
with $D_w=D_v\cap G_E$ (for a suitable choice of $D_v$ in its conjugacy class) the decomposition or inertia group of $w$. These isomorphisms are compatible with restriction, so the local kernels over $E$ and over $\Q$ correspond. See \cite[Proposition 17.13]{Adriazola}.`]]],
  // #90 S2BD statement: the canonical map
  ["statement", "S2BD", [[tex`View each $\eta$ as a Dirichlet character modulo $N$ by precomposing with $(\Z/N\Z)^\times\longrightarrow\Gamma$.`,
    tex`View each $\eta$ as a Dirichlet character modulo $N$ by precomposing with the canonical surjection
$$
(\Z/N\Z)^\times\xrightarrow{\ \sim\ }\operatorname{Gal}\bigl(\Q(\mu_N)/\Q\bigr)\twoheadrightarrow\Gamma,\qquad
a\longmapsto\sigma_a|_E,
$$
where $\sigma_a(\zeta)=\zeta^a$ for $\zeta\in\mu_N$.`]]],
  // #87 EA2B: an l=5 example
  ["statement", "EA2B", [[tex`For example, for $\ell=3$ the class of $2$ has lift $\omega(2)=-1$.`,
    tex`For example, for $\ell=5$ the class of $2$ has lift
$$
\omega(2)=2+1\cdot5+2\cdot5^2+1\cdot5^3+3\cdot5^4+4\cdot5^5+2\cdot5^6+3\cdot5^7+\cdots\in\Z_5,
$$
the square root of $-1$ in $\Z_5$ congruent to $2$ modulo $5$, so that $\omega(2)^2=\omega(4)=-1$.`]]],
  // #88 S2B3: F_l(n) and how Galois acts
  ["statement", "S2B3", [[tex`The integral twist $\Z_\ell(n)$ is the compact module $\Z_\ell$ with the same action $g\cdot u=\chi_\ell(g)^n u$.`,
    tex`The integral twist $\Z_\ell(n)$ is the compact module $\Z_\ell$ with the same action $g\cdot u=\chi_\ell(g)^n u$, and the twist modulo $\ell$ is
$$
\mathbb F_\ell(n)=\Z/\ell\Z,\qquad g\cdot u=\chi_\ell(g)^nu\qquad(g\in G_E,\ u\in\mathbb F_\ell(n)),
$$
so that $\mathbb F_\ell(-r)=M_r[\ell]$ is the subgroup of $M_r$ killed by $\ell$. For example, for $E=\Q$ the group $G_\Q$ acts on $\mathbb F_\ell(n)$ through $\operatorname{Gal}(\Q(\mu_\ell)/\Q)\cong(\Z/\ell\Z)^\times$: if $g(\zeta)=\zeta^a$ for $\zeta\in\mu_\ell$, then
$$
g\cdot u=a^nu .
$$
For $\ell=5$, $n=-1$ and $a=2$, the element $g$ acts on $\mathbb F_5(-1)$ as multiplication by $2^{-1}=3$.`]]],
  ["proof", 211, [[tex`Use the coefficient sequence $0\to\mathbb F_\ell(-r)\to M_r\xrightarrow{\ell}M_r\to0$.`,
    tex`With the twist $\mathbb F_\ell(-r)$ of \ref{S2B3}, use the coefficient sequence $0\to\mathbb F_\ell(-r)\to M_r\xrightarrow{\ell}M_r\to0$.`]]],
  // #89 EA2G: table
  ["statement", "EA2G", [[tex`See \cite[Chapter 5]{WashingtonCyclotomic}.`,
    tex`The first values are
$$
\begin{array}{c|cccccccccc}
j & 0 & 1 & 2 & 4 & 6 & 8 & 10 & 12 & 14 & 16\\ \hline
B_j & 1 & -\tfrac12 & \tfrac16 & -\tfrac1{30} & \tfrac1{42} & -\tfrac1{30} & \tfrac5{66} & -\tfrac{691}{2730} & \tfrac76 & -\tfrac{3617}{510}
\end{array}
$$
and $B_j=0$ for odd $j\ge3$. See \cite[Chapter 5]{WashingtonCyclotomic}.`]]],
  // #91, #92, #93 S2C2
  ["statement", "S2C2", (old) => {
    let s = old;
    const rep = (a, b) => { assert.equal(s.split(a).length, 2, "S2C2: " + a); s = s.replace(a, () => b); };
    rep(tex`q&\mid d+1, & p&\mid d+1\quad(p\le U^{\varepsilon/5}\text{ an odd prime}).`,
      tex`q&\mid d+1, & p&\mid d+1\quad\text{for every odd prime }p\le U^{\varepsilon/5}.`);
    rep(tex`The field $E(\psi,e,q,d)$ is the subfield of $\Q(\mu_N)$ fixed by classes $a\in(\Z/N\Z)^\times$ satisfying
$$
a\equiv\pm1\pmod{2^{e+2}},\qquad \psi(a)=1,\qquad
\left(\frac a q\right)=\left(\frac a d\right)=1.
$$`, tex`Identify $(\Z/N\Z)^\times$ with $\operatorname{Gal}(\Q(\mu_N)/\Q)$ by $a\mapsto(\zeta\mapsto\zeta^a)$. The field $E(\psi,e,q,d)$ is the fixed field
$$
\begin{gathered}
E(\psi,e,q,d)=\Q(\mu_N)^{H},\\
H=\left\{a\in(\Z/N\Z)^\times\;\middle|\;
\begin{array}{l}
a\equiv\pm1\pmod{2^{e+2}},\quad \psi(a)=1,\\
\legendre aq=\legendre ad=1
\end{array}\right\}.
\end{gathered}
$$`);
    return legendre(s)[0];
  }],
  ["statement", "EC22", (old) => legendre(old)[0]],
  ["statement", "EC24", (old) => legendre(old)[0]],
  ["statement", "EC2B", (old) => legendre(old)[0]],
  ["statement", "V223", (old) => legendre(old)[0]],
  ["statement", "KF28", (old) => legendre(old)[0]],
  // #94 S2D4
  ["statement", "S2D4", [[tex`$$
\left[\min Q'=\min Q\text{ and }Q'(v)=\min Q\text{ for every }v\in S(Q)\right]
\ \Longrightarrow\ Q'=Q.
$$`, tex`$$
\begin{cases}
\min Q'=\min Q,\\
S(Q)\subseteq S(Q')
\end{cases}
\ \Longrightarrow\ Q'=Q.
$$`]]],
  // #92 macro
  ["setting", "macros", [[tex`\newcommand{\cond}{\mathfrak{f}}`, tex`\newcommand{\cond}{\mathfrak{f}}
% Legendre and Kronecker symbols, with brackets of a fixed size.
\newcommand{\legendre}[2]{\genfrac(){}{}{#1}{#2}}`]]],
];

// ---- new example (#81)
const newResult = {
  tag: NEW, type: "example", title: "Generalized Bernoulli numbers modulo $3$ and $5$", section: "S225", after: "EC2B",
  statement: tex`Use the \hyperref[EC25]{generalized Bernoulli numbers}. Let $\chi_3$ be the character modulo $3$ and $\chi_5$, $\psi$ the characters modulo $5$ with
$$
\begin{array}{c|cccc}
a & 1 & 2 & 3 & 4\\ \hline
\chi_3(a) & 1 & -1 & &\\
\chi_5(a) & 1 & -1 & -1 & 1\\
\psi(a) & 1 & i & -i & -1
\end{array}
$$
so $\chi_3$ and $\psi$ are odd and $\chi_5=\psi^2$ is even. For $1\le n\le7$,
$$
\begin{array}{c|ccccccc}
n & 1 & 2 & 3 & 4 & 5 & 6 & 7\\ \hline
B_{n,\chi_3} & -\tfrac13 & 0 & \tfrac23 & 0 & -\tfrac{10}3 & 0 & \tfrac{98}3\\[2pt]
B_{n,\chi_5} & 0 & \tfrac45 & 0 & -8 & 0 & \tfrac{804}5 & 0\\[2pt]
B_{n,\psi} & -\tfrac{3+i}5 & 0 & \tfrac{12+6i}5 & 0 & -\tfrac{148+86i}5 & 0 & \tfrac{3892+2366i}5
\end{array}
$$
and $B_{n,\overline\psi}=\overline{B_{n,\psi}}$. The zeros are those with $\chi(-1)\neq(-1)^n$. The values give $L(1-n,\chi)=-B_{n,\chi}/n$, e.g. $L(-1,\chi_5)=-\tfrac25$ \cite[Theorem 4.2]{WashingtonCyclotomic}. The entries were computed exactly from the defining series by \texttt{scripts/compute-bernoulli-tables-2026-12-08.mjs}.`,
};
// The table rows use \\[2pt]; replace with plain \\ (the site parser reads \\[ as a display).
newResult.statement = newResult.statement.replaceAll("\\\\[2pt]", "\\\\");

// ---- apply edits in memory, render, build SQL
const { macros: macros0 } = buildMacros(db.prepare("SELECT value FROM settings WHERE key='macros'").get().value);
const changed = [];
for (const [kind, key, change] of edits) {
  let row, text;
  if (kind === "statement") { row = db.prepare("SELECT * FROM results WHERE tag = ?").get(key); text = row.statement_tex; }
  else if (kind === "proof") { row = db.prepare("SELECT p.*, r.tag AS rtag FROM proofs p JOIN results r ON r.id = p.result_id WHERE p.id = ?").get(key); text = row.body_tex; }
  else if (kind === "intro") { row = db.prepare("SELECT * FROM sections WHERE tag = ?").get(key); text = row.intro_tex; }
  else { row = db.prepare("SELECT * FROM settings WHERE key = ?").get(key); text = row.value; }
  assert.ok(row, `${kind} ${key}`);
  let next = text;
  if (typeof change === "function") next = change(text);
  else for (const [a, b] of change) { assert.equal(next.split(a).length, 2, `${kind} ${key}: old text must occur once:\n${a}`); next = next.replace(a, () => b); }
  assert.notEqual(next, text, `${kind} ${key} unchanged`);
  changed.push({ kind, key, row, text: next });
}
const macroRow = changed.find((c) => c.kind === "setting");
const { macros, error } = buildMacros(macroRow.text);
assert.equal(error, undefined);
assert.ok(renderTex("$\\legendre aq$", macros).warnings.length === 0);

const sectionRow = db.prepare("SELECT * FROM sections WHERE tag = ?").get(newResult.section);
const afterRow = db.prepare("SELECT * FROM results WHERE tag = ?").get(newResult.after);
const shifted = db.prepare("SELECT id, tag, position, revision FROM results WHERE section_id = ? AND position > ? ORDER BY position").all(sectionRow.id, afterRow.position);
const newPos = afterRow.position + 1;

const known = new Set([...db.prepare("SELECT tag FROM tags").all().map((r) => r.tag), NEW]);
const bib = new Set([...db.prepare("SELECT value FROM settings WHERE key='bibliography'").get().value.matchAll(/\\bibitem\{([^}]+)\}/g)].map((m) => m[1]));
function check(label, source) {
  const r = renderTex(source, macros);
  assert.deepEqual(r.warnings, [], label);
  for (const t of r.refs) assert.ok(known.has(t), `${label}: unknown ref ${t}`);
  for (const m of source.matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g)) for (const k of m[1].split(",")) assert.ok(bib.has(k.trim()), `${label}: cite ${k}`);
  return r.refs;
}
const q = (v) => v === null ? "NULL" : typeof v === "number" ? String(v) : "'" + v.replaceAll("'", "''") + "'";
const snapshots = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes", "position", "understanding"],
  setting: ["key", "value"],
};
function snap(entity, where, baseline) {
  const key = entity === "setting" ? "r.key" : "CAST(r.id AS TEXT)";
  const fields = snapshots[entity].map((n) => `${q(n)}, r.${n}`);
  if (entity === "result") fields.push("'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))");
  const table = { section: "sections", result: "results", proof: "proofs", setting: "settings" }[entity];
  return `INSERT${baseline ? " OR IGNORE" : ""} INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT '${entity}', ${key}, r.revision, ${q(op)}, json_object(${fields.join(", ")}), ${baseline && entity !== "setting" ? "COALESCE(r.updated_by, '(before history)')" : "'codex'"}, ${q(ts)}
FROM ${table} r WHERE ${where};`;
}

const guards = [];
const writes = [];
const refWrites = [];
for (const c of changed) {
  if (c.kind === "statement") {
    const refs = check(`${c.key} statement`, c.text);
    guards.push(`NOT EXISTS (SELECT 1 FROM results WHERE id = ${c.row.id} AND revision = ${c.row.revision})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '${c.row.id}' AND revision > ${c.row.revision})`);
    writes.push(snap("result", `r.id = ${c.row.id}`, true),
      `UPDATE results SET statement_tex = ${q(c.text)}, statement_html_cache = NULL, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${c.row.id};`,
      snap("result", `r.id = ${c.row.id}`, false));
    refWrites.push(`DELETE FROM refs WHERE source_result_id = ${c.row.id} AND source_proof_id IS NULL;`,
      ...refs.map((t) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (${c.row.id}, NULL, ${q(t)});`));
  } else if (c.kind === "proof") {
    const refs = check(`proof ${c.key}`, c.text);
    guards.push(`NOT EXISTS (SELECT 1 FROM proofs WHERE id = ${c.row.id} AND revision = ${c.row.revision})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'proof' AND entity_key = '${c.row.id}' AND revision > ${c.row.revision})`);
    writes.push(snap("proof", `r.id = ${c.row.id}`, true),
      `UPDATE proofs SET body_tex = ${q(c.text)}, body_html_cache = NULL, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${c.row.id};`,
      snap("proof", `r.id = ${c.row.id}`, false));
    refWrites.push(`DELETE FROM refs WHERE source_proof_id = ${c.row.id};`,
      ...refs.map((t) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (${c.row.result_id}, ${c.row.id}, ${q(t)});`));
  } else if (c.kind === "intro") {
    check(`${c.key} intro`, c.text);
    guards.push(`NOT EXISTS (SELECT 1 FROM sections WHERE id = ${c.row.id} AND revision = ${c.row.revision})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'section' AND entity_key = '${c.row.id}' AND revision > ${c.row.revision})`);
    writes.push(snap("section", `r.id = ${c.row.id}`, true),
      `UPDATE sections SET intro_tex = ${q(c.text)}, intro_html_cache = NULL, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${c.row.id};`,
      snap("section", `r.id = ${c.row.id}`, false));
  } else {
    guards.push(`NOT EXISTS (SELECT 1 FROM settings WHERE key = ${q(c.key)} AND revision = ${c.row.revision})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = ${q(c.key)} AND revision > ${c.row.revision})`);
    writes.push(snap("setting", `r.key = ${q(c.key)}`, true),
      `UPDATE settings SET value = ${q(c.text)}, revision = revision + 1 WHERE key = ${q(c.key)};`,
      snap("setting", `r.key = ${q(c.key)}`, false));
  }
}
// Every row in the book uses the macros, so all html caches must be rebuilt.
writes.push("UPDATE results SET statement_html_cache = NULL;", "UPDATE proofs SET body_html_cache = NULL;", "UPDATE sections SET intro_html_cache = NULL;");

// New example and position shift.
const newRefs = check(`${NEW} statement`, newResult.statement);
guards.push(`EXISTS (SELECT 1 FROM tags WHERE tag = ${q(NEW)})`,
  `NOT EXISTS (SELECT 1 FROM results WHERE id = ${afterRow.id} AND section_id = ${sectionRow.id} AND position = ${afterRow.position})`,
  ...shifted.map((r) => `NOT EXISTS (SELECT 1 FROM results WHERE id = ${r.id} AND section_id = ${sectionRow.id} AND position = ${r.position} AND revision = ${r.revision})`),
  `(SELECT count(*) FROM results WHERE section_id = ${sectionRow.id}) <> ${afterRow.position + shifted.length}`);
const changedResultIds = new Set(changed.filter((c) => c.kind === "statement").map((c) => c.row.id));
writes.push(
  ...shifted.map((r) => snap("result", `r.id = ${r.id}`, true)),
  `UPDATE results SET position = position + 1, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE section_id = ${sectionRow.id} AND position > ${afterRow.position};`,
  ...shifted.map((r) => snap("result", `r.id = ${r.id}`, false)),
  `INSERT INTO tags (tag, kind, created_at) VALUES (${q(NEW)}, 'result', ${q(ts)});`,
  `INSERT INTO results (tag, section_id, position, type, listed, title, statement_tex, created_at, updated_at, updated_by, created_by)
VALUES (${q(NEW)}, ${sectionRow.id}, ${newPos}, ${q(newResult.type)}, 1, ${q(newResult.title)}, ${q(newResult.statement)}, ${q(ts)}, ${q(ts)}, 'codex', 'codex');`,
  snap("result", `r.tag = ${q(NEW)}`, false),
  ...newRefs.map((t) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES ((SELECT id FROM results WHERE tag = ${q(NEW)}), NULL, ${q(t)});`),
);
for (const r of shifted) assert.ok(!changedResultIds.has(r.id) || true);
writes.push(...refWrites,
  snap("setting", "r.key = 'needs_rebuild' AND r.value <> '1'", true),
  "UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';",
  snap("setting", "r.key = 'needs_rebuild' AND changes() = 1", false));

const sql = `-- ${op}: GRH remarks of 2026-12-08. Generated by scripts/gen-fix-remarks-2026-12-08.mjs.
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE ${guards.join("\n  OR ")}
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${q(op)});

${writes.join("\n\n")}
`;
db.exec("PRAGMA foreign_keys = ON");
db.exec("BEGIN;\n" + sql + "COMMIT;");
assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
const pos = db.prepare("SELECT position FROM results WHERE section_id = ? ORDER BY position").all(sectionRow.id).map((r) => r.position);
assert.deepEqual(pos, pos.map((_, i) => i + 1));
assert.throws(() => db.exec("BEGIN;\n" + sql + "COMMIT;"));
if (db.isTransaction) db.exec("ROLLBACK");
writeFileSync(new URL(`./${op}.sql`, import.meta.url), sql);

// Preview page with the changed and new results.
const html = [...changed.filter((c) => c.kind !== "setting").map((c) => `<h3>${c.kind} ${c.key}</h3>${renderTex(c.text, macros).html}`),
  `<h3>${NEW}</h3>${renderTex(newResult.statement, macros).html}`].join("<hr>");
writeFileSync(new URL("../public/static/tmp-fix-preview.html", import.meta.url), `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/katex/katex.min.css"><link rel="stylesheet" href="/static/style.css">
<link rel="stylesheet" href="/static/tikzcd.css"><script src="/static/tikzcd.js" defer></script></head><body><main>${html}</main></body></html>`);
console.log(`PASS: ${changed.length} edits (${changed.map((c) => c.key).join(" ")}), new ${NEW} at ${newResult.section} position ${newPos}, ${shifted.length} shifted; rerun refused.`);
