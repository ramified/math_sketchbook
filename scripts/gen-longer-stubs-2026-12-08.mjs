// Longer side lines in field diagrams (editor, 2026-12-08): run each side line across two columns.
// Usage: node scripts/gen-longer-stubs-2026-12-08.mjs <backup-dir>
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";

const tex = String.raw;
const backupDir = process.argv[2];
assert.ok(backupDir);
const op = "longer-stubs-2026-12-08";
const now = "2026-12-08 13:00:00";

const edits = {
  EA24: [[tex`\begin{tikzcd}[column sep=2.4em, row sep=2.2em]
 & \overline E & \\
 & & \overline E^{I_v} \ar[ul, no head, "I_v"'] \\
 & E_{S_\ell} \ar[uu, no head, "H"] \ar[ur, no head] & \\
{} & E \ar[u, no head, "G_{E,S_\ell}"'] \ar[l, no head, "G_E"' pos=0.9] & \\
 & \Q \ar[u, no head] &
\end{tikzcd}`, tex`\begin{tikzcd}[column sep=2.4em, row sep=2.2em]
 & & \overline E & \\
 & & & \overline E^{I_v} \ar[ul, no head, "I_v"'] \\
 & & E_{S_\ell} \ar[uu, no head, "H"] \ar[ur, no head] & \\
{} & & E \ar[u, no head, "G_{E,S_\ell}"'] \ar[ll, no head, "G_E"' pos=0.9] & \\
 & & \Q \ar[u, no head] &
\end{tikzcd}`]],
  NB2C: [[tex`\begin{tikzcd}[column sep=2.6em, row sep=1.8em]
\Q_p(\zeta_{p^n}) & \\
\vdots \ar[u, no head] & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] & \\
\Q_p(\zeta_p) \ar[u, no head, "\Z/p\Z"'] \ar[r, no head, "U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9] & {} \\
\Q_p \ar[u, no head, "(\Z/p\Z)^\times"'] &
\end{tikzcd}`, tex`\begin{tikzcd}[column sep=2.6em, row sep=1.8em]
\Q_p(\zeta_{p^n}) & & \\
\vdots \ar[u, no head] & & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] & & \\
\Q_p(\zeta_p) \ar[u, no head, "\Z/p\Z"'] \ar[rr, no head, "U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9] & & {} \\
\Q_p \ar[u, no head, "(\Z/p\Z)^\times"'] & &
\end{tikzcd}`]],
  NB2H: [[tex`\begin{tikzcd}[column sep=2.6em, row sep=2.2em]
{} & & F^{\mathrm{sep}} & \\
 & F^{\mathrm{ab}}\cdot F^{\mathrm{tr}} \ar[ur, no head] & & \\
 & & F^{\mathrm{tr}} \ar[uu, no head, "P_F"'] \ar[ul, no head, "U_F^{(1)}"'] \ar[r, no head, "\widehat\Z^{(p)}\rtimes\widehat\Z"' pos=0.9] & {} \\
{} & F^{\mathrm{ab}} \ar[uu, no head, "(q-1)\widehat\Z^{(p)}"] \ar[l, no head, "\widehat{F^\times}" pos=0.9] & & \\
 & & F^{\mathrm{ur}} \ar[uu, no head, "\widehat\Z^{(p)}"'] \ar[ul, no head, "\mathcal O_F^\times"'] \ar[r, no head, "I_F" pos=0.9] & {} \\
 & & F \ar[u, no head, "\widehat\Z"'] &
\end{tikzcd}`, tex`\begin{tikzcd}[column sep=2.6em, row sep=2.2em]
{} & & & F^{\mathrm{sep}} & & \\
 & & F^{\mathrm{ab}}\cdot F^{\mathrm{tr}} \ar[ur, no head] & & & \\
 & & & F^{\mathrm{tr}} \ar[uu, no head, "P_F"'] \ar[ul, no head, "U_F^{(1)}"'] \ar[rr, no head, "\widehat\Z^{(p)}\rtimes\widehat\Z"' pos=0.9] & & {} \\
{} & & F^{\mathrm{ab}} \ar[uu, no head, "(q-1)\widehat\Z^{(p)}"] \ar[ll, no head, "\widehat{F^\times}" pos=0.9] & & & \\
 & & & F^{\mathrm{ur}} \ar[uu, no head, "\widehat\Z^{(p)}"'] \ar[ul, no head, "\mathcal O_F^\times"'] \ar[rr, no head, "I_F" pos=0.9] & & {} \\
 & & & F \ar[u, no head, "\widehat\Z"'] & &
\end{tikzcd}`]],
};

const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
for (const f of ["schema", "data"]) db.exec(readFileSync(`${backupDir}/${f}.sql`, "utf8"));
const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key = 'macros'").get().value);
assert.equal(error, undefined);
const q = (v) => "'" + v.replaceAll("'", "''") + "'";

const rows = Object.entries(edits).map(([tag, pairs]) => {
  const row = db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
  let text = row.statement_tex;
  for (const [from, to] of pairs) {
    assert.equal(text.split(from).length, 2, `${tag}: old block must occur once`);
    text = text.replace(from, () => to);
  }
  const r = renderTex(text, macros);
  assert.deepEqual(r.warnings, [], tag);
  assert.deepEqual([...r.refs].sort(), [...renderTex(row.statement_tex, macros).refs].sort(), `${tag} refs unchanged`);
  return { row, text };
});

const snap = (id, ignore) => `INSERT ${ignore ? "OR IGNORE " : ""}INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, ${q(op)},
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  ${ignore ? "COALESCE(r.updated_by, '(before history)')" : "'codex'"}, ${q(now)}
FROM results r WHERE r.id = ${id};`;

const guard = `INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE ${rows.map(({ row }) => `NOT EXISTS (SELECT 1 FROM results WHERE id = ${row.id} AND tag = ${q(row.tag)} AND revision = ${row.revision})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '${row.id}' AND revision > ${row.revision})`).join("\n  OR ")}
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${q(op)});`;
const body = rows.map(({ row, text }) => `-- ${row.tag}
${snap(row.id, true)}
UPDATE results SET statement_tex = ${q(text)}, statement_html_cache = NULL,
  revision = revision + 1, updated_at = ${q(now)}, updated_by = 'codex'
WHERE id = ${row.id};
${snap(row.id, false)}`).join("\n\n");
const sql = `-- ${op}\n${guard}\n\n${body}\n`;

db.exec("BEGIN;\n" + sql + "COMMIT;");
for (const { row, text } of rows) {
  const after = db.prepare("SELECT * FROM results WHERE id = ?").get(row.id);
  assert.equal(after.revision, row.revision + 1);
  assert.equal(after.statement_tex, text);
  assert.equal(after.statement_html_cache, null);
}
assert.throws(() => db.exec("BEGIN;\n" + sql + "COMMIT;"));
if (db.isTransaction) db.exec("ROLLBACK");
writeFileSync(new URL(`./${op}.sql`, import.meta.url), sql);
writeFileSync(new URL("../public/static/tmp-stubs-preview.html", import.meta.url), `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/katex/katex.min.css"><link rel="stylesheet" href="/static/style.css">
<link rel="stylesheet" href="/static/tikzcd.css"><script src="/static/tikzcd.js" defer></script></head><body><main>${
  rows.map(({ row, text }) => `<h3>${row.tag}</h3>${renderTex(text, macros).html}`).join("<hr>")}</main></body></html>`);
console.log(`PASS: ${rows.map(({ row }) => `${row.tag} ${row.revision}->${row.revision + 1}`).join(", ")}; rerun refused.`);
