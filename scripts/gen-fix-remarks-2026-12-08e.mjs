// GRH remarks #81, #84, #88, #95 and #96. Reads only the local directory-form backup.
// Usage: node scripts/gen-fix-remarks-2026-12-08e.mjs backup-out/2026-12-08e
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";
import { isAlias, isTag } from "../src/tags.ts";

const tex = String.raw;
const backupDir = process.argv[2];
assert.ok(backupDir, "Pass the local backup directory");
const op = "fix-remarks-2026-12-08e";
const ts = "2026-12-08 22:00:00";
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
for (const file of ["schema", "data"]) db.exec(readFileSync(`${backupDir}/${file}.sql`, "utf8"));

// All admissible first letters occur in the backup. Reserve an unused two-letter prefix.
const prefix = "HF";
assert.ok(!db.prepare("SELECT 1 FROM tags WHERE tag GLOB ?").get(prefix + "*"));
const definitions = [
  {
    tag: "HF22",
    alias: "hilbert-class-field",
    title: "Hilbert class field",
    statement: tex`Let $F$ be a number field. Its Hilbert class field $H$ is the maximal abelian extension of $F$ unramified at every place, finite and infinite. At a real place, this means that every real embedding of $F$ extends only to real embeddings of $H$. See \cite[Appendix on class field theory]{WashingtonCyclotomic}.`,
  },
  {
    tag: "HF23",
    alias: "hilbert-class-field-artin-isomorphism",
    title: "Artin isomorphism of the Hilbert class field",
    statement: tex`Let $F$ be a number field and $H$ its \hyperref[HF22]{Hilbert class field}. For a nonzero prime ideal $\mathfrak p\subset\mathcal O_F$, let $\mathfrak P\subset\mathcal O_H$ be any prime above $\mathfrak p$ and put $N\mathfrak p=|\mathcal O_F/\mathfrak p|$. The Frobenius $\operatorname{Frob}_{\mathfrak p}\in\operatorname{Gal}(H/F)$ is the unique element satisfying
$$
\operatorname{Frob}_{\mathfrak p}(x)\equiv x^{N\mathfrak p}\pmod{\mathfrak P}
\qquad(x\in\mathcal O_H).
$$
Write $\operatorname{Cl}(F)$ for the \hyperref[S2BE]{ideal class group}. The Artin isomorphism is the well-defined isomorphism of groups
$$
\operatorname{Art}_{H/F}\colon\operatorname{Cl}(F)\xrightarrow{\sim}\operatorname{Gal}(H/F),
\qquad [\mathfrak p]\longmapsto\operatorname{Frob}_{\mathfrak p}.
$$
See \cite[Appendix on class field theory]{WashingtonCyclotomic}.

For example, for $F=\Q(\sqrt{-5})$, its Hilbert class field is $H=F(i)$ and $|\operatorname{Cl}(F)|=[H:F]=2$.`,
  },
];

const bernoulli = tex`Use the \hyperref[EC25]{generalized Bernoulli numbers}. Let $\chi_3$ be the character modulo $3$ with $\chi_3(2)=-1$ and let $\psi$ be the character modulo $5$ with $\psi(2)=i$. Their powers are listed below. A blank marks a nonunit. The column $\chi(-1)$ gives parity, with $1$ for even and $-1$ for odd.
$$
\begin{array}{c|c|cccc|c}
a & \text{modulus} & 1 & 2 & 3 & 4 & \chi(-1)\\ \hline
\chi_3^0(a) & 3 & 1 & 1 & & 1 & 1\\
\chi_3(a) & 3 & 1 & -1 & & 1 & -1\\
\psi^0(a) & 5 & 1 & 1 & 1 & 1 & 1\\
\psi(a) & 5 & 1 & i & -i & -1 & -1\\
\psi^2(a) & 5 & 1 & -1 & -1 & 1 & 1\\
\psi^3(a) & 5 & 1 & -i & i & -1 & -1
\end{array}
$$
Write $\psi^2=\chi_5$ and $\psi^3=\overline\psi$. For both trivial powers use the character $\mathbf 1$ of conductor $1$ from \ref{EC25}, with $B_{n,\mathbf 1}=B_n$ except $B_{1,\mathbf 1}=+\tfrac12$.

The \hyperref[EC2B]{series for $\chi_3$} gives $B_{1,\chi_3}=-\tfrac13$. The values for $1\le n\le7$ are
$$
\begin{array}{c|ccccccc}
n & 1 & 2 & 3 & 4 & 5 & 6 & 7\\ \hline
B_{n,\mathbf 1} & \tfrac{1}{2} & \tfrac{1}{6} & 0 & -\tfrac{1}{30} & 0 & \tfrac{1}{42} & 0\\
B_{n,\chi_3} & -\tfrac{1}{3} & 0 & \tfrac{2}{3} & 0 & -\tfrac{10}{3} & 0 & \tfrac{98}{3}\\
B_{n,\psi} & -\tfrac{3+i}{5} & 0 & \tfrac{12+6i}{5} & 0 & -\tfrac{148+86i}{5} & 0 & \tfrac{3892+2366i}{5}\\
B_{n,\psi^2} & 0 & \tfrac{4}{5} & 0 & -8 & 0 & \tfrac{804}{5} & 0\\
B_{n,\psi^3} & -\tfrac{3-i}{5} & 0 & \tfrac{12-6i}{5} & 0 & -\tfrac{148-86i}{5} & 0 & \tfrac{3892-2366i}{5}
\end{array}
$$
For a nontrivial character $\chi$ in the table, $B_{n,\chi}=0$ when $\chi(-1)\ne(-1)^n$. The values give $L(1-n,\chi)=-B_{n,\chi}/n$, for example $L(-1,\chi_5)=-\tfrac25$ \cite[Theorem 4.2]{WashingtonCyclotomic}. The check script \texttt{scripts/check-fix-remarks-2026-12-08e.mjs} recomputes all entries exactly from the character powers and the defining series.`;

function replaceOnce(source, oldText, newText) {
  assert.equal(source.split(oldText).length, 2, `Expected exactly one occurrence of ${oldText}`);
  return source.replace(oldText, () => newText);
}

function fieldDiagram(source) {
  const start = "In the tower below,";
  const end = tex`\end{tikzcd}`;
  assert.equal(source.split(start).length, 2);
  assert.equal(source.split(end).length, 2);
  return source.slice(0, source.indexOf(start)) + tex`In the tower below, the step from $\Q_p$ to $\Q_p(\zeta_p)$ is tamely ramified and every step above it is wildly ramified of degree $p$. A horizontal line at a field carries above it the group of the top field over it and below it the group of that field over $\Q_p$. For $1\le r\le n$, write $U^{(r)}=U^{(r)}_{\Q_p}$.
\begin{tikzcd}[column sep=4em, row sep=2.6em]
\Q_p(\zeta_{p^n}) & & \\
\vdots \ar[u, no head] & & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] \ar[rr, no head, "\textstyle U^{(2)}/U^{(n)}" pos=0.9, "(\Z/p^2\Z)^\times"' pos=0.9] & & {} \\
\Q_p(\zeta_p) \ar[u, no head, "\Z/p\Z"'] \ar[rr, no head, "\textstyle U^{(1)}/U^{(n)}" pos=0.9] & & {} \\
\Q_p \ar[u, no head, "(\Z/p\Z)^\times"'] & &
\end{tikzcd}` + source.slice(source.indexOf(end) + end.length);
}

function twistSequence(source) {
  return replaceOnce(source, tex`so that $\mathbb F_\ell(-r)=M_r[\ell]$ is the subgroup of $M_r$ killed by $\ell$. For example,`,
    tex`so that $\mathbb F_\ell(-r)=M_r[\ell]$ is the subgroup of $M_r$ killed by $\ell$. It sits in the short exact sequence of $G_E$-modules
\begin{tikzcd}
0 \ar[r] & \mathbb F_\ell(-r) \ar[r, hook, "\iota"] & M_r \ar[r, "\ell"] & M_r \ar[r] & 0
\end{tikzcd}
with $\iota$ the inclusion and $\ell$ multiplication by $\ell$.

For example,`);
}

const classGroupProof = tex`Use the coefficient sequence in \ref{S2B3}, and put $V=\mathbb F_\ell(-r)$. Write $D_\ell$ for the \hyperref[S2BK]{decomposition group} at $\ell$ and $I_q$ for inertia at a finite prime $q\ne\ell$ of $\Q$, with a choice of place above each prime. The action of $G_\Q$ on $V$ is through $\omega^{-r}$ on $\Delta_\ell$, which is nontrivial as $(\ell-1)\nmid r$, and $D_\ell$ surjects onto $\Delta_\ell$ as $F_\ell/\Q$ is totally ramified at $\ell$. Hence $V^{G_\Q}=V^{D_\ell}=0$, so $M_r^{G_\Q}=M_r^{D_\ell}=0$. At $I_q$ the action is trivial and $M_r/\ell M_r=0$. The long exact sequences identify $S_{\ell,r}(\Q)[\ell]$ with the classes $c$ in $H^1(G_\Q,V)$ with $c|_{I_q}=0$ for every $q\ne\ell$ and $c|_{D_\ell}=0$ by \ref{EA22}.

Put $F=F_\ell=\Q(\mu_\ell)$ and $\Delta=\Delta_\ell=\operatorname{Gal}(F/\Q)$. Restriction gives
\begin{alignat*}{2}
H^1(G_\Q,V)&\xrightarrow{\sim}H^1(G_F,V)^\Delta
  &&\qquad\text{by \hyperref[EA26]{inflation--restriction}, } \ell\nmid|\Delta|=\ell-1,\\
&=\operatorname{Hom}_\Delta(G_F,V)
  &&\qquad\text{as }\chi_\ell|_{G_F}\equiv1\bmod\ell .
\end{alignat*}
Let $\varphi=c|_{G_F}$ under this identification, choose a primitive $\ell$-th root $\zeta\in F$, and set $\lambda=(1-\zeta)$ and $D_\lambda=D_\ell\cap G_F$. The local conditions become
\begin{alignat*}{2}
c|_{I_q}=0&\ \Longleftrightarrow\ \varphi|_{I_q}=0 \quad(q\ne\ell)
  &&\qquad\text{as }I_q\subseteq G_F,\\
c|_{D_\ell}=0&\ \Longleftrightarrow\ \varphi|_{D_\lambda}=0
  &&\qquad\text{by \hyperref[EA26]{inflation--restriction}, } [D_\ell:D_\lambda]=\ell-1 .
\end{alignat*}
Thus $\varphi$ vanishes on all finite inertia groups, and $F$ has only complex infinite places. The abelian extension fixed by $\ker\varphi$ lies in the \hyperref[HF22]{Hilbert class field} $H$ of $F$. Conversely, for a homomorphism through $\operatorname{Gal}(H/F)$, the condition at $\lambda$ follows from the \hyperref[HF23]{Artin isomorphism}:
$$
[\lambda]=1\quad\Longrightarrow\quad
\operatorname{im}\bigl(D_\lambda\longrightarrow\operatorname{Gal}(H/F)\bigr)
=\langle\operatorname{Frob}_\lambda\rangle=\{1\}.
$$
These are the local conditions in \cite[Proposition 17.8]{Adriazola}. The Artin isomorphism is $\Delta$-equivariant, with conjugation on $\operatorname{Gal}(H/F)$. By \ref{S2BE}, equivariance of $f\colon\operatorname{Cl}(F)\longrightarrow V$ means
$$
f(\delta a)=\omega(\delta)^{-r}f(a)
\qquad(\delta\in\Delta,\ a\in\operatorname{Cl}(F)).
$$
Thus
\begin{alignat*}{2}
S_{\ell,r}(\Q)[\ell]&\cong\operatorname{Hom}_\Delta(\operatorname{Gal}(H/F),V)
  &&\qquad\text{by the local conditions above},\\
&\cong\operatorname{Hom}_\Delta(\operatorname{Cl}(F),V)
  &&\qquad\text{by \ref{HF23}},\\
&\cong\operatorname{Hom}_{\mathbb F_\ell}\bigl((A_\ell/\ell A_\ell)(\omega^{-r}),\mathbb F_\ell\bigr)
  &&\qquad\text{by eigenspace projection in \ref{S2BE}} .
\end{alignat*}
For an $\ell$-primary torsion group $S$ and a finite abelian $\ell$-group $A$ with $\Delta$-action,
\begin{alignat*}{2}
S=0 &\ \Longleftrightarrow\ S[\ell]=0
  &&\qquad\text{by taking an element of order }\ell,\\
A(\omega^{-r})=0 &\ \Longleftrightarrow\ (A/\ell A)(\omega^{-r})=0
  &&\qquad\text{as }(A/\ell A)(\omega^{-r})=A(\omega^{-r})/\ell A(\omega^{-r}) .
\end{alignat*}
The last equality uses that $|\Delta|$ is a unit in $\Z_\ell$.`;

const edits = [
  ["result", "N222", () => bernoulli],
  ["result", "NB2C", fieldDiagram],
  ["result", "S2B3", twistSequence],
  ["proof", 211, () => classGroupProof],
];
const tables = { result: "results", proof: "proofs", section: "sections", setting: "settings" };
const texFields = { result: "statement_tex", proof: "body_tex" };
const cacheFields = { result: "statement_html_cache", proof: "body_html_cache" };
const snapshots = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes", "position", "understanding"],
};
const q = (value) => typeof value === "number" ? String(value) : "'" + value.replaceAll("'", "''") + "'";
const guards = [];
const writes = [];
const refWrites = [];

function guard(entity, row, extra = "") {
  const key = entity === "setting" ? row.key : row.id;
  const column = entity === "setting" ? "key" : "id";
  guards.push(`NOT EXISTS (SELECT 1 FROM ${tables[entity]} WHERE ${column} = ${q(key)} AND revision = ${row.revision}${extra})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = ${q(entity)} AND entity_key = ${q(String(key))} AND revision > ${row.revision})`);
}

function snap(entity, where, baseline) {
  const fields = snapshots[entity].map((name) => `${q(name)}, r.${name}`);
  if (entity === "result") {
    fields.push("'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))");
  }
  const author = baseline ? "COALESCE(r.updated_by, '(before history)')" : "'codex'";
  return `INSERT${baseline ? " OR IGNORE" : ""} INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT '${entity}', CAST(r.id AS TEXT), r.revision, ${q(op)}, json_object(${fields.join(", ")}), ${author}, ${q(ts)}
FROM ${tables[entity]} r WHERE ${where};`;
}

const setting = db.prepare("SELECT * FROM settings WHERE key = ?");
const macroRow = setting.get("macros");
const bibliography = setting.get("bibliography");
const rebuild = setting.get("needs_rebuild");
assert.equal(rebuild.value, "1", "The baseline must already have the rebuild flag set");
for (const row of [macroRow, bibliography]) guard("setting", row);
guard("setting", rebuild, " AND value = '1'");
const { macros, error } = buildMacros(macroRow.value);
assert.equal(error, undefined);
const bib = new Set([...bibliography.value.matchAll(/\\bibitem\{([^}]+)\}/g)].map((match) => match[1]));
const known = new Set([
  ...db.prepare("SELECT tag FROM sections UNION SELECT tag FROM results").all().map(({ tag }) => tag),
  ...definitions.map(({ tag }) => tag),
]);

function check(label, source) {
  const { warnings, refs } = renderTex(source, macros);
  assert.deepEqual(warnings, [], label);
  for (const tag of refs) assert.ok(known.has(tag), `${label}: unknown ref ${tag}`);
  for (const [, keys] of source.matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g)) {
    for (const key of keys.split(",")) assert.ok(bib.has(key.trim()), `${label}: unknown citation ${key}`);
  }
  return refs;
}

const resultByTag = db.prepare("SELECT * FROM results WHERE tag = ?");
for (const tag of ["EC25", "EC2B", "EA22", "EA26", "S2BE", "S2BK"]) guard("result", resultByTag.get(tag));
for (const [entity, key, change] of edits) {
  const row = entity === "result" ? resultByTag.get(key) : db.prepare("SELECT * FROM proofs WHERE id = ?").get(key);
  assert.ok(row, `${entity} ${key}`);
  if (entity === "proof") assert.equal(resultByTag.get("S2BF").id, row.result_id);
  const field = texFields[entity];
  const next = change(row[field]);
  assert.notEqual(next, row[field]);
  const refs = check(`${entity} ${key}`, next);
  const resultId = entity === "result" ? row.id : row.result_id;
  const proofId = entity === "proof" ? row.id : "NULL";
  guard(entity, row);
  writes.push(
    snap(entity, `r.id = ${row.id}`, true),
    `UPDATE ${tables[entity]} SET ${field} = ${q(next)}, ${cacheFields[entity]} = NULL, revision = revision + 1,
  updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${row.id};`,
    snap(entity, `r.id = ${row.id}`, false),
  );
  refWrites.push(
    `DELETE FROM refs WHERE source_result_id = ${resultId} AND source_proof_id IS ${proofId};`,
    ...refs.map((tag) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (${resultId}, ${proofId}, ${q(tag)});`),
  );
}

const section = db.prepare("SELECT * FROM sections WHERE tag = 'S224'").get();
const anchor = resultByTag.get("S2BF");
assert.equal(anchor.section_id, section.id);
const tail = db.prepare("SELECT * FROM results WHERE section_id = ? AND position >= ? ORDER BY position")
  .all(section.id, anchor.position);
assert.equal(tail[0].id, anchor.id);
const tailWhere = `section_id = ${section.id} AND position >= ${anchor.position}`;
guard("section", section);
guards.push(
  `(SELECT count(*) FROM results WHERE ${tailWhere}) <> ${tail.length}`,
  `EXISTS (SELECT 1 FROM tags WHERE tag GLOB ${q(prefix + "*")})`,
);
for (const row of tail) {
  guard("result", row, ` AND section_id = ${section.id} AND position = ${row.position}`);
  writes.push(snap("result", `r.id = ${row.id}`, true));
}
writes.push(
  `UPDATE results SET position = position + ${definitions.length}, statement_html_cache = NULL, revision = revision + 1,
  updated_at = ${q(ts)}, updated_by = 'codex' WHERE ${tailWhere};`,
  ...tail.map((row) => snap("result", `r.id = ${row.id}`, false)),
);

for (const [index, { tag, alias, title, statement }] of definitions.entries()) {
  assert.ok(isTag(tag) && tag.startsWith(prefix), tag);
  assert.ok(isAlias(alias) && !db.prepare("SELECT 1 FROM aliases WHERE alias = ?").get(alias), alias);
  guards.push(
    `EXISTS (SELECT 1 FROM tags WHERE tag = ${q(tag)})`,
    `EXISTS (SELECT 1 FROM aliases WHERE alias = ${q(alias)})`,
  );
  check(`${tag} title`, title);
  const refs = check(`${tag} statement`, statement);
  writes.push(
    `INSERT INTO tags (tag, kind, created_at) VALUES (${q(tag)}, 'result', ${q(ts)});`,
    `INSERT INTO aliases (alias, tag, created_at) VALUES (${q(alias)}, ${q(tag)}, ${q(ts)});`,
    `INSERT INTO results (tag, section_id, position, type, listed, title, statement_tex, created_at, updated_at, updated_by, created_by)
VALUES (${q(tag)}, ${section.id}, ${anchor.position + index}, 'definition', 0, ${q(title)}, ${q(statement)}, ${q(ts)}, ${q(ts)}, 'codex', 'codex');`,
    snap("result", `r.tag = ${q(tag)}`, false),
  );
  refWrites.push(...refs.map((target) =>
    `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES ((SELECT id FROM results WHERE tag = ${q(tag)}), NULL, ${q(target)});`));
}

const sql = `-- ${op}: GRH remarks #81, #84, #88, #95 and #96.
-- Generated by scripts/gen-fix-remarks-2026-12-08e.mjs. The rebuild flag is already set.
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE ${guards.join("\n  OR ")}
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${q(op)});

${[...writes, ...refWrites].join("\n\n")}
`;
db.exec("PRAGMA foreign_keys = ON");
db.exec("BEGIN;\n" + sql + "COMMIT;");
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
const positions = db.prepare("SELECT position FROM results WHERE section_id = ? ORDER BY position")
  .all(section.id).map(({ position }) => position);
assert.deepEqual(positions, positions.map((_, index) => index + 1));
assert.throws(() => db.exec("BEGIN;\n" + sql + "COMMIT;"), /CHECK constraint failed/);
assert.ok(!db.isTransaction);
writeFileSync(new URL(`./${op}.sql`, import.meta.url), sql);
console.log(`PASS: ${edits.length} edits and ${definitions.length} hidden definitions (${definitions.map(({ tag }) => tag).join(", ")}) render with zero warnings.`);
console.log(`PASS: ${tail.length} positions shifted in S224, foreign keys valid, and SQL rerun refused.`);
