// Verify the generated SQL against a fresh copy of the local baseline.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";
import { isAlias, isTag } from "../src/tags.ts";
import { bernoulliCharacterTables } from "./compute-bernoulli-tables-2026-12-08.mjs";

const operation = "fix-remarks-2026-12-08e";
const timestamp = "2026-12-08 22:00:00";
const backup = new URL("../backup-out/2026-12-08e/", import.meta.url);
const sql = readFileSync(new URL(`./${operation}.sql`, import.meta.url), "utf8");
const baseline = ["schema", "data"].map((file) => readFileSync(new URL(`${file}.sql`, backup), "utf8"));
function freshCopy() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  for (const script of baseline) db.exec(script);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

const before = freshCopy();
const after = freshCopy();
const apply = (db) => db.exec("BEGIN;\n" + sql + "COMMIT;");
apply(after);
assert.deepEqual(after.prepare("PRAGMA foreign_key_check").all(), []);

const rows = (db, table, order = "id") => db.prepare(`SELECT * FROM ${table} ORDER BY ${order}`).all();
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const proof = (db) => db.prepare("SELECT * FROM proofs WHERE id = 211").get();
const section = before.prepare("SELECT id FROM sections WHERE tag = 'S224'").get();
const anchor = result(before, "S2BF");
const modifiedTags = ["N222", "NB2C", "S2B3"];
const addedTags = ["HF22", "HF23"];
const shifted = rows(before, "results").filter((row) => row.section_id === section.id && row.position >= anchor.position);
const shiftedTags = new Set(shifted.map(({ tag }) => tag));
const oldResults = rows(before, "results");
const newResults = rows(after, "results");
assert.deepEqual(newResults.filter(({ tag }) => !addedTags.includes(tag)).map(({ tag }) => tag),
  oldResults.map(({ tag }) => tag));

const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes", "position", "understanding"],
};
const history = (db, entity, row) => db.prepare("SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
  .get(entity, String(row.id), row.revision);
const expectedHistory = [];
function checkSnapshot(db, entity, row, saved, author) {
  assert.ok(saved, `${entity} ${row.id} revision ${row.revision}`);
  const snapshot = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    snapshot.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias")
      .all(row.tag).map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), snapshot);
  assert.deepEqual([saved.operation_id, saved.created_at, saved.author], [operation, timestamp, author]);
  expectedHistory.push(saved.id);
}

function checkRevisions(entity, oldRow, newRow) {
  assert.equal(newRow.revision, (oldRow?.revision ?? 0) + 1);
  assert.deepEqual([newRow.updated_at, newRow.updated_by], [timestamp, "codex"]);
  if (oldRow) {
    const saved = history(before, entity, oldRow);
    const baseline = history(after, entity, oldRow);
    if (saved) assert.deepEqual(baseline, saved);
    else checkSnapshot(before, entity, oldRow, baseline, oldRow.updated_by ?? "(before history)");
  }
  checkSnapshot(after, entity, newRow, history(after, entity, newRow), "codex");
}

for (const oldRow of oldResults) {
  const newRow = result(after, oldRow.tag);
  const edited = modifiedTags.includes(oldRow.tag);
  const moved = shiftedTags.has(oldRow.tag);
  if (!edited && !moved) {
    assert.deepEqual(newRow, oldRow, oldRow.tag);
    continue;
  }
  if (edited) assert.notEqual(newRow.statement_tex, oldRow.statement_tex);
  checkRevisions("result", oldRow, newRow);
  assert.deepEqual({ ...newRow }, {
    ...oldRow, position: oldRow.position + (moved ? 2 : 0), statement_html_cache: null,
    statement_tex: edited ? newRow.statement_tex : oldRow.statement_tex,
    revision: oldRow.revision + 1, updated_at: timestamp, updated_by: "codex",
  }, oldRow.tag);
}

const aliases = ["hilbert-class-field", "hilbert-class-field-artin-isomorphism"];
assert.ok(!before.prepare("SELECT 1 FROM tags WHERE tag GLOB 'HF*'").get());
for (const [index, tag] of addedTags.entries()) {
  const row = result(after, tag);
  assert.ok(isTag(tag) && isAlias(aliases[index]));
  assert.deepEqual([row.type, row.listed, row.state, row.visibility, row.section_id, row.position],
    ["definition", 0, "active", "published", section.id, anchor.position + index]);
  assert.deepEqual([row.statement_html_cache, row.created_at, row.created_by], [null, timestamp, "codex"]);
  checkRevisions("result", undefined, row);
}
assert.deepEqual(rows(after, "tags", "tag").filter(({ tag }) => addedTags.includes(tag)).map((row) => ({ ...row })),
  addedTags.map((tag) => ({ tag, kind: "result", created_at: timestamp })));
assert.deepEqual(rows(after, "aliases", "alias").filter(({ tag }) => addedTags.includes(tag)).map((row) => ({ ...row })),
  aliases.map((alias, index) => ({ alias, tag: addedTags[index], created_at: timestamp })));
for (const [table, order] of [["tags", "tag"], ["aliases", "alias"]]) {
  assert.deepEqual(rows(after, table, order).filter(({ tag }) => !addedTags.includes(tag)), rows(before, table, order));
}

const oldProof = proof(before);
const newProof = proof(after);
assert.equal(newProof.result_id, anchor.id);
assert.notEqual(newProof.body_tex, oldProof.body_tex);
checkRevisions("proof", oldProof, newProof);
assert.deepEqual({ ...newProof }, {
  ...oldProof, body_tex: newProof.body_tex, body_html_cache: null,
  revision: oldProof.revision + 1, updated_at: timestamp, updated_by: "codex",
});
assert.deepEqual(rows(after, "proofs").filter(({ id }) => id !== 211), rows(before, "proofs").filter(({ id }) => id !== 211));
assert.deepEqual(rows(after, "revisions").filter((row) => row.operation_id !== operation), rows(before, "revisions"));
assert.deepEqual(rows(after, "revisions").filter((row) => row.operation_id === operation).map(({ id }) => id),
  expectedHistory.sort((a, b) => a - b));
for (const [table, order] of [
  ["sections", "id"], ["settings", "key"], ["ai_remarks", "id"], ["ai_remark_messages", "id"], ["write_guard", "rowid"],
]) {
  assert.deepEqual(rows(after, table, order), rows(before, table, order));
}
assert.equal(after.prepare("SELECT value FROM settings WHERE key = 'needs_rebuild'").get().value, "1");
console.log(`PASS: ${expectedHistory.length} new snapshots match their rows, ${shifted.length} positions shifted, and settings and remarks are unchanged.`);

const setting = after.prepare("SELECT value FROM settings WHERE key = ?");
const { macros, error } = buildMacros(setting.get("macros").value);
assert.equal(error, undefined);
const bib = new Set([...setting.get("bibliography").value.matchAll(/\\bibitem\{([^}]+)\}/g)].map((match) => match[1]));
const targets = new Set([...rows(after, "sections"), ...newResults].map(({ tag }) => tag));
const refsFor = after.prepare("SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag");
let refCount = 0;
function checkTex(label, source, resultId, proofId) {
  const { warnings, refs } = renderTex(source, macros);
  assert.deepEqual(warnings, [], label);
  for (const target of refs) assert.ok(targets.has(target), `${label}: missing target ${target}`);
  const sourceRefs = new Set([...source.matchAll(/\\(?:ref\{([^}]+)\}|hyperref\[([^\]]+)\])/g)]
    .map((match) => match[1] ?? match[2]));
  assert.deepEqual(new Set(refs), sourceRefs, `${label}: all source links must render`);
  for (const [, keys] of source.matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g)) {
    for (const key of keys.split(",")) assert.ok(bib.has(key.trim()), `${label}: missing citation ${key}`);
  }
  if (resultId !== undefined) {
    assert.deepEqual(refsFor.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
    refCount += refs.length;
  }
}

const changedIds = new Set();
for (const tag of [...modifiedTags, ...addedTags]) {
  const row = result(after, tag);
  if (addedTags.includes(tag)) checkTex(`${tag} title`, row.title);
  checkTex(`${tag} statement`, row.statement_tex, row.id, null);
  changedIds.add(row.id);
}
checkTex("S2BF proof #211", newProof.body_tex, newProof.result_id, newProof.id);
const otherRef = ({ source_result_id, source_proof_id }) =>
  source_proof_id === null ? !changedIds.has(source_result_id) : source_proof_id !== newProof.id;
assert.deepEqual(rows(after, "refs").filter(otherRef), rows(before, "refs").filter(otherRef));
console.log(`PASS: 6 statement/proof blocks and 2 new titles render with zero warnings, and ${refCount} reference rows resolve and match the renderer.`);

// Compare the saved arrays cell by cell with exact BigInt calculations from EC25.
const tableSource = result(after, "N222").statement_tex;
const tables = [...tableSource.matchAll(/\\begin\{array\}\{[^}]+\}([\s\S]*?)\\end\{array\}/g)]
  .map((match) => match[1].trim().split(/\\\\\s*(?:\\hline\s*)?/).map((row) => row.split("&").map((cell) => cell.trim())));
assert.equal(tables.length, 2);
const { characters, numbers } = bernoulliCharacterTables();
assert.deepEqual(tables[0], [["a", "\\text{modulus}", "1", "2", "3", "4", "\\chi(-1)"], ...characters]);
const normalized = tables[1].map((row) => row.map((cell) => cell.replaceAll("\\,", "")));
const computed = numbers.map((row) => row.map((cell) => cell.replaceAll("\\,", "")));
assert.deepEqual(normalized, [["n", "1", "2", "3", "4", "5", "6", "7"], ...computed]);
console.log(`PASS: all ${characters.length} character rows and ${numbers.length * 7} generalized Bernoulli values agree with the exact calculation.`);

assert.throws(() => apply(after), /CHECK constraint failed/);
assert.equal(after.isTransaction, false);
for (const [label, drift] of [
  ["newer result revision", "UPDATE results SET revision = revision + 1 WHERE tag = 'NB2C'"],
  ["newer proof history", "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) SELECT 'proof', '211', revision + 1, 'test', '{}' FROM proofs WHERE id = 211"],
  ["moved result", "UPDATE results SET position = position + 1 WHERE tag = 'S2BF'"],
  ["reserved tag", "INSERT INTO tags (tag, kind) VALUES ('HF22', 'result')"],
  ["reserved alias", "INSERT INTO aliases (alias, tag) VALUES ('hilbert-class-field', 'N222')"],
]) {
  const db = freshCopy();
  db.exec(drift);
  assert.throws(() => apply(db), /CHECK constraint failed/, label);
  assert.equal(db.isTransaction, false);
  assert.deepEqual(result(db, "N222"), result(before, "N222"), label);
  assert.equal(db.prepare("SELECT 1 FROM revisions WHERE operation_id = ?").get(operation), undefined, label);
  db.close();
}
console.log("PASS: reruns and five types of stale or conflicting baseline state are refused atomically.");
