// Shared helper for remark-fix generators: text edits of statements and proofs with guards, revisions,
// NULL html caches, rebuilt refs, an in-memory test and a refused rerun.
// Usage: import { runEdits } from "./lib-remark-edits.mjs" (from scripts/ or ../../scripts/ in private/).
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";

export function openBackup(dir) {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  for (const f of ["schema", "data"]) db.exec(readFileSync(`${dir}/${f}.sql`, "utf8"));
  return db;
}

// edits: [kind ("statement" | "proof"), key (tag | proof id), change (function old->new | [[old, new], ...])]
export function runEdits({ db, op, ts, edits, sqlPath, detailsPath, title }) {
  const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key='macros'").get().value);
  assert.equal(error, undefined);
  const known = new Set(db.prepare("SELECT tag FROM results WHERE state = 'active' UNION SELECT tag FROM sections").all().map((r) => r.tag));
  const bib = new Set([...(db.prepare("SELECT value FROM settings WHERE key='bibliography'").get()?.value ?? "").matchAll(/\\bibitem\{([^}]+)\}/g)].map((m) => m[1]));
  const q = (v) => v === null ? "NULL" : typeof v === "number" ? String(v) : "'" + v.replaceAll("'", "''") + "'";
  const fieldsOf = {
    result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
    proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes", "position", "understanding"],
  };
  const snap = (entity, id, baseline) => {
    const fields = fieldsOf[entity].map((n) => `${q(n)}, r.${n}`);
    if (entity === "result") fields.push("'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))");
    return `INSERT${baseline ? " OR IGNORE" : ""} INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT '${entity}', CAST(r.id AS TEXT), r.revision, ${q(op)}, json_object(${fields.join(", ")}), ${baseline ? "COALESCE(r.updated_by, '(before history)')" : "'codex'"}, ${q(ts)}
FROM ${entity === "result" ? "results" : "proofs"} r WHERE r.id = ${id};`;
  };
  const guards = [], writes = [], refWrites = [], changed = [];
  for (const [kind, key, change] of edits) {
    const entity = kind === "statement" ? "result" : "proof", table = entity + "s", field = kind === "statement" ? "statement" : "body";
    const row = kind === "statement" ? db.prepare("SELECT * FROM results WHERE tag = ?").get(key) : db.prepare("SELECT * FROM proofs WHERE id = ?").get(key);
    assert.ok(row, `${kind} ${key}`);
    const text = row[field + "_tex"];
    let next = text;
    if (typeof change === "function") next = change(text);
    else for (const [a, b] of change) { assert.equal(next.split(a).length, 2, `${kind} ${key}: ${a.slice(0, 80)}`); next = next.replace(a, () => b); }
    assert.notEqual(next, text, `${kind} ${key} unchanged`);
    const r = renderTex(next, macros);
    assert.deepEqual(r.warnings, [], `${kind} ${key}`);
    for (const t of r.refs) assert.ok(known.has(t), `${kind} ${key}: unknown ref ${t}`);
    for (const m of next.matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g)) for (const k of m[1].split(",")) assert.ok(bib.has(k.trim()), `${kind} ${key}: cite ${k}`);
    changed.push({ kind, key, text: next });
    guards.push(`NOT EXISTS (SELECT 1 FROM ${table} WHERE id = ${row.id} AND revision = ${row.revision}) OR EXISTS (SELECT 1 FROM revisions WHERE entity = '${entity}' AND entity_key = '${row.id}' AND revision > ${row.revision})`);
    writes.push(snap(entity, row.id, true),
      `UPDATE ${table} SET ${field}_tex = ${q(next)}, ${field}_html_cache = NULL, revision = revision + 1, updated_at = ${q(ts)}, updated_by = 'codex' WHERE id = ${row.id};`,
      snap(entity, row.id, false));
    const resultId = kind === "statement" ? row.id : row.result_id, proofId = kind === "statement" ? "NULL" : row.id;
    refWrites.push(`DELETE FROM refs WHERE source_result_id = ${resultId} AND source_proof_id IS ${proofId};`,
      ...r.refs.map((t) => `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (${resultId}, ${proofId}, ${q(t)});`));
  }
  writes.push(
    `INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at) SELECT 'setting', r.key, r.revision, ${q(op)}, json_object('key', r.key, 'value', r.value), 'codex', ${q(ts)} FROM settings r WHERE r.key = 'needs_rebuild' AND r.value <> '1';`,
    "UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';",
    ...refWrites);
  const sql = `-- ${op}: ${title}
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE ${guards.join("\n  OR ")}
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${q(op)});

${writes.join("\n\n")}
`;
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("BEGIN;\n" + sql + "COMMIT;");
  assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
  assert.throws(() => db.exec("BEGIN;\n" + sql + "COMMIT;"));
  if (db.isTransaction) db.exec("ROLLBACK");
  writeFileSync(sqlPath, sql);
  if (detailsPath) writeFileSync(detailsPath, `# ${title}\n\n` + changed.map((c) => `## ${c.kind} ${c.key}\n\n\`\`\`tex\n${c.text}\n\`\`\`\n`).join("\n"));
  console.log(`PASS: ${changed.length} edits (${changed.map((c) => c.key).join(" ")}); no render warnings; rerun refused.`);
  return changed;
}
