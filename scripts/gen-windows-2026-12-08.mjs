// GRH remark #66: windows of scales, auxiliary prime pairs and fields, and the Selmer bound move into Chapter 6;
// Chapter 4 cites them and gets a black-box definition of admissible arithmetic data. Main session, 2026-12-08.
// Usage: node scripts/gen-windows-2026-12-08.mjs <backup-dir>
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";
import { TAG_ALPHABET } from "../src/tags.ts";

const tex = String.raw;
const backupDir = process.argv[2];
assert.ok(backupDir);
const op = "windows-2026-12-08";
const ts = "2026-12-08 16:00:00";
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
for (const f of ["schema", "data"]) db.exec(readFileSync(`${backupDir}/${f}.sql`, "utf8"));
const one = (sql, ...a) => db.prepare(sql).get(...a);
const all = (sql, ...a) => db.prepare(sql).all(...a);

// ---- new tags: N + free second letter
let PRE;
for (const a of TAG_ALPHABET) if (!one("SELECT count(*) n FROM tags WHERE tag GLOB ?", "N" + a + "*").n) { PRE = "N" + a; break; }
assert.ok(PRE);
const T = { SEC: PRE + "22", WIN: PRE + "23", MOT: PRE + "24", FLD: PRE + "25", ADM: PRE + "26" };

// ---- new rows
const newSection = {
  tag: T.SEC, title: "Windows and the Selmer bound",
  intro: tex`The Selmer bound holds on windows of scales, for fields built from a pair of auxiliary primes. We define windows, auxiliary prime pairs and auxiliary fields, state the Selmer bound \ref{Y22J}, and rescale it in \ref{8JU8} to the windows used in Chapter 4, which uses both results as black boxes.`,
};
const newResults = {
  [T.WIN]: { type: "definition", listed: 1, title: "Windows of scales",
    statement: tex`For real $W\ge1$ and $c>1$, the \emph{window of scales} $[W,W^c]$ is the set of real numbers $x$ with $W\le x\le W^c$. A property holds \emph{on the window} if it holds at every real $x$ in it. The book uses the windows $[W_0,W_0^2]$ in \ref{Y22J}, $[Y,Y^{3/2}]$ in \ref{8JU8} and \ref{C4S2}, and $[Y^{1-a},Y^{1+a}]$ in \ref{8JK2}. A window of scales is an interval of real numbers. It is unrelated to the \hyperref[S2C2]{auxiliary prime pairs}, which \cite[Definition 17.9]{Adriazola} calls window pairs.` },
  [T.MOT]: { type: "motivation", listed: 1, title: "Why the argument works window by window",
    statement: tex`The \hyperref[8JK2]{arithmetic interval estimate} asks, for arbitrarily large $Y$, for a bound at every real $x$ in one interval $[Y^{1-a},Y^{1+a}]$, not at every large $x$. This weaker requirement is what the construction can meet. The data used at a point $x$, namely a pair of auxiliary primes $q,d$ and the \hyperref[${T.FLD}]{auxiliary field} built from them, satisfy the Selmer bound \ref{Y22J} only at the points of a \hyperref[${T.WIN}]{window of scales} that depends on the pair. So the argument fixes an \hyperref[S2C2]{auxiliary prime pair}, takes the window it provides, and works at every point of that window. Chapter 4 does this in \ref{C4S2}, with windows $[Y,Y^{3/2}]$.` },
  [T.FLD]: { type: "definition", listed: 1, title: "Auxiliary fields", statement: null /* filled from S2C2 below */ },
  [T.ADM]: { type: "definition", listed: 1, title: "Admissible arithmetic data",
    statement: tex`Fix a primitive Dirichlet character $\psi$ of conductor $N_0$, real numbers $0<\varepsilon<1/52$ and $J\ge2$, an integer $c_*\ge1$ depending only on $\psi$, and a real $x\ge3$. \emph{Admissible arithmetic data} at $x$ consist of the following.
\begin{itemize}
\item[(i)] \textbf{Base and primes.} A base $Y_{\rm base}$ with $3\le Y_{\rm base}\le x\le Y_{\rm base}^J$, and primes, among them $q$ and $d$, satisfying the prime conditions of \ref{8JU7} at this base and exponent.
\item[(ii)] \textbf{Tower.} The residue groups and the group $A$ of \ref{8JVC} for these primes, with
$$
x^{2+8\varepsilon}\le n=|A|\le2x^{2+8\varepsilon}.
$$
\item[(iii)] \textbf{Auxiliary field.} The \hyperref[${T.FLD}]{auxiliary field} $E=E(\psi,e(x),q,d)$, where the integer $e(x)\ge0$ satisfies
$$
x^{2+8\varepsilon}\le c_*2^{e(x)}\le2x^{2+8\varepsilon}.
$$
\item[(iv)] \textbf{Shifts and columns.} Sets $T,T_2\subseteq A$ satisfying the coset, density and orbit conditions of \ref{8JVE}.
\end{itemize}
These are the data of \cite[Definitions 6.1 and 18.1, and Proposition 18.3]{Adriazola}. The \hyperref[Y22K]{chain records} are extra data on top of them.` },
};

// ---- the three result layouts that change
const layout = {
  "8JU3": ["Y22K", T.ADM, "C4S2", "8JV2"],
  [T.SEC]: [T.WIN, T.MOT, "S2C2", "EC22", "EC2C", "EC23", T.FLD, "Y22J", "8JU8"],
};
const s225 = all("SELECT r.tag AS tag FROM results r JOIN sections s ON s.id = r.section_id WHERE s.tag = 'S225' ORDER BY r.position").map((r) => r.tag);
layout.S225 = s225.filter((t) => !["S2C2", "EC22", "EC2C", "EC23"].includes(t));

// ---- statement and proof edits
const S2C2old = one("SELECT statement_tex t FROM results WHERE tag = 'S2C2'").t;
const splitAt = S2C2old.indexOf("For odd primes $q,d$");
assert.ok(splitAt > 0);
const pairPart = S2C2old.slice(0, splitAt).trimEnd();
const fieldPart = S2C2old.slice(splitAt);
{
  let f = fieldPart.replace("For odd primes $q,d$, put", "Let $\\psi$ be a primitive Dirichlet character of conductor $N_0$, $e\\ge0$ an integer and $q,d$ odd primes. Put");
  f = f.replace("These are the data of \\cite[Definitions 17.9 and 17.10]{Adriazola}.", "This is the field of \\cite[Definition 17.10]{Adriazola}; it is called auxiliary because it serves only as a tool, see the introduction of \\ref{S225}.");
  assert.notEqual(f, fieldPart);
  newResults[T.FLD].statement = f;
}
const pairStatement = (() => {
  const a = "Let $\\psi$ be a primitive Dirichlet character of conductor $N_0$, let $0<\\varepsilon<1/52$ and $U\\ge2$ be real, and let $e\\ge0$ be an integer. A window pair $(q,d)$ at scale $U$ is a pair of primes satisfying";
  assert.ok(pairPart.startsWith(a), "S2C2 opening");
  return pairPart.replace(a, "Let $0<\\varepsilon<1/52$ and $U\\ge2$ be real. An \\emph{auxiliary prime pair} $(q,d)$ at scale $U$ is a pair of primes satisfying")
    + "\nThese are the window pairs of \\cite[Definition 17.9]{Adriazola} and \\texttt{WinPair} in \\ref{S2E2}; this book avoids that name because a \\hyperref[" + T.WIN + "]{window of scales} is something else.";
})();

const rep = (pairs) => (old) => {
  let s = old;
  for (const [a, b] of pairs) { assert.ok(s.includes(a), `missing: ${a.slice(0, 70)}`); s = s.split(a).join(b); }
  return s;
};
const resultEdits = {
  S2C2: { title: "Auxiliary prime pairs", listed: 1, statement: () => pairStatement },
  Y22J: { listed: 1, statement: rep([
    [tex`\hyperref[S2C2]{window pair}`, tex`\hyperref[S2C2]{auxiliary prime pair}`],
    [tex`on whose window $[W_0,W_0^2]$`, tex`on whose \hyperref[${T.WIN}]{window} $[W_0,W_0^2]$`],
    [tex`let $E=E(\psi,e(x),q,d)$ be the fixed field of \cite[Definition 17.10]{Adriazola}, with Galois group $B$ in the notation of \ref{8JVP}, and set`,
      tex`let $E=E(\psi,e(x),q,d)$ be the \hyperref[${T.FLD}]{auxiliary field} and set`],
  ]) },
  "8JU8": { type: "corollary", listed: 1, title: "The Selmer bound on the windows of Chapter 4",
    statement: () => tex`Let $\psi$ be a primitive Dirichlet character, $0<\varepsilon<1/52$ real, $\alpha=2+8\varepsilon$, $c_*\ge1$ an integer and $e\colon[1,\infty)\longrightarrow\Z_{\ge0}$ a function with
$$
x^\alpha\le c_*2^{e(x)}\le2x^\alpha\qquad(x\ge1).
$$
Put $k=c_*^{1/\alpha}$. There are real $J\ge1$ and $X_0\ge1$ such that for every real $X\ge X_0$ and every \hyperref[S2C2]{auxiliary prime pair} $(q,d)$ at scale $X^{1/J}$ there is a real $Y\in[kX^{1/J},kX^{1/2}]$ with the following property. For every real $x$ in the \hyperref[${T.WIN}]{window} $[Y,Y^{3/2}]$, let $E=E(\psi,e(x),q,d)$ be the \hyperref[${T.FLD}]{auxiliary field}, $s=\lfloor x^{400}\rfloor$ and $b=\exp(x^\varepsilon)$. The groups \hyperref[EA22]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and for every finite set $P$ of primes
$$
\sum_{\ell\in P}(\ln\ell)\sum_{1\le r<s}
 \operatorname{length}_{\Z_\ell} S_{\ell,r}(E)\le\sqrt b.
$$` },
  C4S2: { statement: () => tex`Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Let $\psi$ be a primitive Dirichlet character, $\varepsilon_0(\psi)$ as in \ref{Y22K}, and $0<\varepsilon<\varepsilon_0(\psi)$ real. There are real numbers $J=J(\psi,\varepsilon)\ge2$ and $x_{\rm chain}=x_{\rm chain}(\psi,\varepsilon)\ge3$, depending only on $\psi$ and $\varepsilon$, such that for every real $Y_0\ge3$ there are a \hyperref[${T.WIN}]{window of scales} $[Y,Y^{3/2}]$ with $Y\ge\max(Y_0,x_{\rm chain})$ and a base $3\le Y_{\rm base}\le Y$ with $Y^2\le Y_{\rm base}^J$ such that at every real $x$ in the window the following hold.
\begin{itemize}
\item[(i)] \textbf{Admissible data.} There are \hyperref[${T.ADM}]{admissible arithmetic data} at $x$ with this base and $J$.
\item[(ii)] \textbf{Cohomological lengths.} Their auxiliary field satisfies the finiteness and the bound of \ref{8JU8} at $x$.
\item[(iii)] \textbf{Chain records.} They admit \hyperref[Y22K]{chain records} with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}.
\end{itemize}
The data may depend on $x$; the numbers $J$, $x_{\rm chain}$ and the record constants do not.` },
  Y22K: { statement: rep([[tex`at which admissible data for a given window and base exist`, tex`at which \hyperref[${T.ADM}]{admissible arithmetic data} for a given window and base exist`]]) },
  C4W2: { statement: rep([[tex`any admissible arithmetic data as in \ref{C4S2} at $x$`, tex`any \hyperref[${T.ADM}]{admissible arithmetic data} at $x$`]]) },
  "8JUF": { statement: rep([[tex`there are admissible arithmetic data of \ref{C4S2}`, tex`there are \hyperref[${T.ADM}]{admissible arithmetic data} as in \ref{C4S2}`]]) },
  X226: { statement: rep([[tex`A real cutoff $x$ is admissible when it belongs to a window with the arithmetic data specified in \ref{C4S2}.`,
    tex`A real cutoff $x$ is admissible when it belongs to a \hyperref[${T.WIN}]{window of scales} of \ref{C4S2}, so that \hyperref[${T.ADM}]{admissible arithmetic data} exist at $x$.`]]) },
  S2C3: { statement: rep([[tex`\hyperref[S2C2]{auxiliary field}`, tex`\hyperref[${T.FLD}]{auxiliary field}`]]) },
  S2C7: { statement: rep([[tex`Then the window bound of \ref{Y22J} holds`, tex`Then the bound of \ref{Y22J} on its windows holds`]]) },
  S2D8: { statement: rep([
    [tex`together with existence of window pairs`, tex`together with existence of \hyperref[S2C2]{auxiliary prime pairs}`],
    [tex`for the window-pair existence used by the formal argument`, tex`for the existence of auxiliary prime pairs (window pairs) used by the formal argument`],
  ]) },
  S2E2: { statement: rep([[tex`The last two encode the pair conditions and the fixed-field description of \ref{S2C2}.`,
    tex`The last two encode the pair conditions of \ref{S2C2} and the fixed-field description of \ref{${T.FLD}}.`]]) },
  S2E3: { statement: rep([[tex`\hyperref[S2C2]{window pair}`, tex`\hyperref[S2C2]{auxiliary prime pair}`]]) },
  S2E4: { statement: (old) => {
    const a = old.indexOf("The admissible field in \\ref{8JU8}");
    const b = old.indexOf("gives the bound of \\ref{8JU8} at scale $x$.");
    assert.ok(a > 0 && b > a, "S2E4 cut");
    const end = b + "gives the bound of \\ref{8JU8} at scale $x$.".length;
    return old.slice(0, a) + "Corollary \\ref{8JU8} rescales this bound to the windows $[Y,Y^{3/2}]$ used in Chapter 4, with cutoff $\\lfloor x^{400}\\rfloor$; its proof is the rescaling of \\cite[Proposition 18.3]{Adriazola}." + old.slice(end);
  } },
  S2A2: { statement: rep([[tex`Use the admissible windows of \ref{C4S2}.`, tex`Use the \hyperref[${T.WIN}]{windows of scales} of \ref{Y22J}.`]]) },
};
const proofEdits = {
  113: () => tex`Put $e'(y)=e(ky)$ for real $y\ge1$. Dividing the hypothesis at $x=ky$ by $c_*=k^\alpha$ gives
$$
y^\alpha\le2^{e'(y)}\le2y^\alpha\qquad(y\ge1).
$$
Apply \ref{Y22J} to $\psi,\varepsilon,e'$; it gives $J$ and $X_1$. Take $X_0\ge X_1$ with $X_0^{1/J}\ge k^{401}$. For real $X\ge X_0$ and a pair $(q,d)$ at scale $X^{1/J}$, let $[W_0,W_0^2]$ be the window of \ref{Y22J}, so $W_0\ge X^{1/J}\ge k^{401}\ge k$, and put $Y=kW_0$. For $x\in[Y,Y^{3/2}]$ put $y=x/k$. Then
\begin{alignat*}{2}
W_0\le y&\le k^{1/2}W_0^{3/2}\le W_0^2 &&\qquad\text{by }W_0\ge k,\\
E(\psi,e'(y),q,d)&=E(\psi,e(x),q,d) &&\qquad\text{by }e'(y)=e(x),\\
\lfloor x^{400}\rfloor&\le\lfloor y^{401}\rfloor &&\qquad\text{by }x\ge W_0\ge k^{401},\\
\exp(\tfrac12y^\varepsilon)&\le\exp(\tfrac12x^\varepsilon) &&\qquad\text{by }y\le x.
\end{alignat*}
So \ref{Y22J} at the point $y$ of its window applies to the same field, with a twist range containing $1\le r<\lfloor x^{400}\rfloor$. It gives the finiteness, and its bound, with fewer nonnegative summands, gives the inequality for every finite $P$. See \ref{S2E4} for the formal statement.`,
  151: (old) => {
    const [p1, p2] = old.split("\n\n");
    assert.ok(p1 && p2);
    const p1rest = p1.slice(p1.indexOf("In Proposition 18.3 the field input"));
    assert.ok(p1rest.startsWith("In Proposition 18.3"));
    const s2 = p2.slice(p2.indexOf("Definition 18.1 uses"), p2.indexOf("The chain-record constants depend"));
    assert.ok(s2.startsWith("Definition 18.1 uses"));
    return tex`\emph{(i)} Put $J=J(\psi,\varepsilon)$ from \cite[Proposition 18.4]{Adriazola}, and let $x_{\rm chain}$ be the chain-record threshold of Hypothesis 18.10, increased to at least $3$. Proposition 18.4 gives admissibility on windows arbitrarily far out with $Y_{\rm base}\le Y$ and $Y^2\le Y_{\rm base}^J$, and above $x_{\rm chain}$ Hypothesis 18.10 supplies admissible data at each point of such a window, using the same $J$ and base. ` + s2.trim() + tex`

\emph{(ii)} Apply the Selmer bound \ref{Y22J} in the construction of admissible fields in \cite[Propositions 18.3--18.4]{Adriazola}. ` + p1rest.trim() + tex` This rescaling is \ref{8JU8}.

\emph{(iii)} Hypothesis 18.10 also supplies chain records with these exponents for the same data. The chain-record constants depend on $\psi,\varepsilon,J$. Since $J$ is fixed once $\psi,\varepsilon$ are fixed, the threshold and those constants are uniform in the window and its points.`;
  },
  212: rep([[tex`\textbf{The window pair satisfies (I).}`, tex`\textbf{The auxiliary prime pair satisfies (I).}`], [tex`For a window pair at $U$,`, tex`For an auxiliary prime pair at $U$,`]]),
  214: rep([[tex`give a \hyperref[S2C2]{window pair}`, tex`give an \hyperref[S2C2]{auxiliary prime pair}`], [tex`prime to the cyclotomic modulus in \ref{S2C2}`, tex`prime to the cyclotomic modulus in \ref{${T.FLD}}`]]),
};
const introEdits = {
  "8JU3": (old) => {
    const p = old.split("\n\n");
    assert.equal(p.length, 2);
    return tex`Chapter 4 works on the \hyperref[${T.WIN}]{windows of scales} of \ref{C4S2}; \ref{${T.MOT}} explains why. At each point of such a window it uses \hyperref[${T.ADM}]{admissible arithmetic data}. The Selmer bound \ref{Y22J} of Chapter 6, in the form \ref{8JU8}, controls the cohomological lengths of their auxiliary fields, and these lengths control the loss in divisibility. The \hyperref[Y22K]{chain-record hypothesis} supplies the error exponents of \ref{8JV2} for the lattice comparison.

` + p[1];
  },
  "8JV5": rep([[tex`The Selmer bound \ref{Y22J} and the \hyperref[Y22K]{chain-record hypothesis} give the data at each point of the common window in \ref{C4S2}.`,
    tex`The Selmer bound \ref{Y22J} of Chapter 6 and the \hyperref[Y22K]{chain-record hypothesis} give \hyperref[${T.ADM}]{admissible arithmetic data} at each point of a common \hyperref[${T.WIN}]{window of scales} in \ref{C4S2}.`]]),
  S225: rep([[tex`The field $E(\psi,e,q,d)$ of \ref{S2C2} is called auxiliary`, tex`The field $E(\psi,e,q,d)$ of \ref{${T.FLD}} is called auxiliary`]]),
};

// ---- build
const { macros, error } = buildMacros(one("SELECT value FROM settings WHERE key='macros'").value);
assert.equal(error, undefined);
const known = new Set([...all("SELECT tag FROM tags").map((r) => r.tag), ...Object.values(T)]);
const bib = new Set([...one("SELECT value FROM settings WHERE key='bibliography'").value.matchAll(/\\bibitem\{([^}]+)\}/g)].map((m) => m[1]));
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
};
function snap(entity, where, baseline) {
  const fields = snapshots[entity].map((n) => `${q(n)}, r.${n}`);
  if (entity === "result") fields.push("'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))");
  const table = { section: "sections", result: "results", proof: "proofs" }[entity];
  return `INSERT${baseline ? " OR IGNORE" : ""} INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT '${entity}', CAST(r.id AS TEXT), r.revision, ${q(op)}, json_object(${fields.join(", ")}), ${baseline ? "COALESCE(r.updated_by, '(before history)')" : "'codex'"}, ${q(ts)}
FROM ${table} r WHERE ${where};`;
}
const guards = [], writes = [], refWrites = [], preview = [];
const guardRow = (entity, row) => {
  const table = { section: "sections", result: "results", proof: "proofs" }[entity];
  guards.push(`NOT EXISTS (SELECT 1 FROM ${table} WHERE id = ${row.id} AND revision = ${row.revision}) OR EXISTS (SELECT 1 FROM revisions WHERE entity = '${entity}' AND entity_key = '${row.id}' AND revision > ${row.revision})`);
};

// sections: new section at position 3 of chapter S222, later sections shift
const chapter = one("SELECT * FROM sections WHERE tag = 'S222'");
const chSecs = all("SELECT * FROM sections WHERE parent_id = ? ORDER BY position", chapter.id);
assert.deepEqual(chSecs.map((s) => s.tag), ["S223", "S224", "S225", "S226", "S227"]);
check("new section intro", newSection.intro);
for (const s of chSecs.filter((s) => s.position >= 3)) {
  guardRow("section", s);
  writes.push(snap("section", `r.id = ${s.id}`, true));
}
writes.push(`UPDATE sections SET position = position + 1, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE parent_id = ${chapter.id} AND position >= 3;`);
for (const s of chSecs.filter((s) => s.position >= 3)) writes.push(snap("section", `r.id = ${s.id}`, false));
const newTags = Object.values(T);
for (const t of newTags) guards.push(`EXISTS (SELECT 1 FROM tags WHERE tag = ${q(t)})`);
writes.push(`INSERT INTO tags (tag, kind, created_at) VALUES ${[tuple(T.SEC, "section"), ...[T.WIN, T.MOT, T.FLD, T.ADM].map((t) => tuple(t, "result"))].join(", ")};`,
  `INSERT INTO sections (tag, parent_id, kind, title, intro_tex, position, created_at, updated_at, updated_by) VALUES (${q(T.SEC)}, ${chapter.id}, 'section', ${q(newSection.title)}, ${q(newSection.intro)}, 3, ${q(ts)}, ${q(ts)}, 'codex');`,
  snap("section", `r.tag = ${q(T.SEC)}`, false));
function tuple(tag, kind) { return `(${q(tag)}, ${q(kind)}, ${q(ts)})`; }

// intros
for (const [tag, f] of Object.entries(introEdits)) {
  const s = one("SELECT * FROM sections WHERE tag = ?", tag);
  const next = f(s.intro_tex);
  assert.notEqual(next, s.intro_tex);
  check(`${tag} intro`, next);
  if (!chSecs.some((c) => c.id === s.id && c.position >= 3)) { guardRow("section", s); writes.push(snap("section", `r.id = ${s.id}`, true)); }
  writes.push(`UPDATE sections SET intro_tex = ${q(next)}, intro_html_cache = NULL, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${s.id};`,
    snap("section", `r.id = ${s.id}`, false));
  preview.push([`intro ${tag}`, next]);
}

// results: final positions and contents
const sectionId = (tag) => tag === T.SEC ? `(SELECT id FROM sections WHERE tag = ${q(T.SEC)})` : String(one("SELECT id FROM sections WHERE tag = ?", tag).id);
const target = new Map(); // tag -> {section, position}
for (const [sec, tags] of Object.entries(layout)) tags.forEach((t, i) => target.set(t, { sec, position: i + 1 }));
// Guard the full current layout of every section touched.
for (const sec of ["8JU3", "S225"]) {
  const rows = all("SELECT r.id, r.position FROM results r JOIN sections s ON s.id = r.section_id WHERE s.tag = ? ORDER BY r.position", sec);
  guards.push(`(SELECT group_concat(id || ':' || position, ',') FROM (SELECT id, position FROM results WHERE section_id = ${sectionId(sec)} ORDER BY position)) <> ${q(rows.map((r) => `${r.id}:${r.position}`).join(","))}`);
}
// Temporarily move touched results out of the way of the position uniqueness, then set final values.
const touched = new Set([...target.keys()].filter((t) => !newTags.includes(t)).concat(Object.keys(resultEdits)));
for (const tag of touched) {
  const r = one("SELECT * FROM results WHERE tag = ?", tag);
  assert.ok(r, tag);
  guardRow("result", r);
  const e = resultEdits[tag] ?? {};
  const statement = e.statement ? e.statement(r.statement_tex) : r.statement_tex;
  if (e.statement) assert.notEqual(statement, r.statement_tex, `${tag} statement unchanged`);
  const refs = check(`${tag} statement`, statement);
  const tgt = target.get(tag);
  const sets = [`statement_tex = ${q(statement)}`, "statement_html_cache = NULL"];
  if (tgt) sets.push(`section_id = ${sectionId(tgt.sec)}`, `position = ${tgt.position}`);
  if (e.type) sets.push(`type = ${q(e.type)}`);
  if (e.title) { check(`${tag} title`, e.title); sets.push(`title = ${q(e.title)}`); }
  if (e.listed !== undefined) sets.push(`listed = ${e.listed}`);
  writes.push(snap("result", `r.id = ${r.id}`, true));
  r.__update = `UPDATE results SET ${sets.join(", ")}, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${r.id};`;
  r.__after = snap("result", `r.id = ${r.id}`, false);
  r.__refs = refs;
  touched[tag] = r;
  if (e.statement) preview.push([tag, statement]);
}
writes.push(`UPDATE results SET position = position + 1000 WHERE id IN (${[...touched].map((t) => touched[t].id).join(", ")});`);
for (const tag of touched) {
  const r = touched[tag];
  writes.push(r.__update, r.__after);
  refWrites.push(`DELETE FROM refs WHERE source_result_id = ${r.id} AND source_proof_id IS NULL;`,
    ...r.__refs.map((t) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (${r.id}, NULL, ${q(t)});`));
}
for (const tag of [T.WIN, T.MOT, T.FLD, T.ADM]) {
  const n = newResults[tag];
  const refs = check(`${tag} statement`, n.statement);
  check(`${tag} title`, n.title);
  const tgt = target.get(tag);
  writes.push(`INSERT INTO results (tag, section_id, position, type, listed, title, statement_tex, created_at, updated_at, updated_by, created_by)
VALUES (${q(tag)}, ${sectionId(tgt.sec)}, ${tgt.position}, ${q(n.type)}, ${n.listed}, ${q(n.title)}, ${q(n.statement)}, ${q(ts)}, ${q(ts)}, 'codex', 'codex');`,
    snap("result", `r.tag = ${q(tag)}`, false));
  refWrites.push(...refs.map((t) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES ((SELECT id FROM results WHERE tag = ${q(tag)}), NULL, ${q(t)});`));
  preview.push([tag, n.statement]);
}
// proofs
for (const [id, f] of Object.entries(proofEdits)) {
  const p = one("SELECT * FROM proofs WHERE id = ?", Number(id));
  const next = f(p.body_tex);
  assert.notEqual(next, p.body_tex, `proof ${id}`);
  const refs = check(`proof ${id}`, next);
  guardRow("proof", p);
  writes.push(snap("proof", `r.id = ${p.id}`, true),
    `UPDATE proofs SET body_tex = ${q(next)}, body_html_cache = NULL, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${p.id};`,
    snap("proof", `r.id = ${p.id}`, false));
  refWrites.push(`DELETE FROM refs WHERE source_proof_id = ${p.id};`,
    ...refs.map((t) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (${p.result_id}, ${p.id}, ${q(t)});`));
  preview.push([`proof ${id}`, next]);
}
writes.push(...refWrites,
  `INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at) SELECT 'setting', r.key, r.revision, ${q(op)}, json_object('key', r.key, 'value', r.value), 'codex', ${q(ts)} FROM settings r WHERE r.key = 'needs_rebuild' AND r.value <> '1';`,
  "UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';",
  `INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at) SELECT 'setting', r.key, r.revision, ${q(op)}, json_object('key', r.key, 'value', r.value), 'codex', ${q(ts)} FROM settings r WHERE r.key = 'needs_rebuild' AND changes() = 1;`);

const sql = `-- ${op}: GRH remark #66. Generated by scripts/gen-windows-2026-12-08.mjs.
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE ${guards.join("\n  OR ")}
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${q(op)});

${writes.join("\n\n")}
`;
db.exec("PRAGMA foreign_keys = ON");
db.exec("BEGIN;\n" + sql + "COMMIT;");
assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
for (const [sec, tags] of Object.entries(layout)) {
  const got = all("SELECT tag FROM results WHERE section_id = (SELECT id FROM sections WHERE tag = ?) ORDER BY position", sec).map((r) => r.tag);
  assert.deepEqual(got, tags, `layout ${sec}`);
  const pos = all("SELECT position FROM results WHERE section_id = (SELECT id FROM sections WHERE tag = ?) ORDER BY position", sec).map((r) => r.position);
  assert.deepEqual(pos, pos.map((_, i) => i + 1));
}
assert.deepEqual(all("SELECT tag FROM sections WHERE parent_id = ? ORDER BY position", chapter.id).map((s) => s.tag), ["S223", "S224", T.SEC, "S225", "S226", "S227"]);
assert.throws(() => db.exec("BEGIN;\n" + sql + "COMMIT;"));
if (db.isTransaction) db.exec("ROLLBACK");
writeFileSync(new URL(`./${op}.sql`, import.meta.url), sql);
writeFileSync(new URL("../public/static/tmp-windows-preview.html", import.meta.url), `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/katex/katex.min.css"><link rel="stylesheet" href="/static/style.css">
<link rel="stylesheet" href="/static/tikzcd.css"><script src="/static/tikzcd.js" defer></script></head><body><main>${
  preview.map(([h, s]) => `<h3>${h}</h3>${renderTex(s, macros).html}`).join("<hr>")}</main></body></html>`);
console.log(`PASS: new section ${T.SEC}; new results ${[T.WIN, T.MOT, T.FLD, T.ADM].join(" ")}; ${touched.size} results touched; ${Object.keys(proofEdits).length} proofs; rerun refused.`);
