import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, parseBibliography, renderTex } from "../src/latex.ts";

const operation = "fix-remarks-2026-12-02";
const timestamp = "2026-12-02 12:00:00";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const backup = read("../backup-before-fix-remarks-2026-12-02.sql");
const patch = read("./fix-remarks-2026-12-02.sql").replaceAll("\r\n", "\n");
const details = read("../implement_plan/tasks/2026-12-02-fix-remarks.details.md").replaceAll("\r\n", "\n");
const documentedTex = new Map(
  Array.from(details.matchAll(/^### (.+)\n\n~~~tex\n([\s\S]*?)\n~~~$/gm), ([, label, tex]) => [label, tex]),
);

function restore() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  db.exec(backup);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

function apply(db) {
  db.exec("BEGIN");
  try {
    db.exec(patch);
    db.exec("COMMIT");
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}

const rows = (db, table) => db.prepare('SELECT * FROM "' + table.replaceAll('"', '""') + '" ORDER BY rowid').all();
const byId = (db, table, id) => db.prepare("SELECT * FROM " + table + " WHERE id = ?").get(id);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const schema = (db) => db.prepare("SELECT * FROM sqlite_schema ORDER BY name").all();
const revision = (db, entity, key, version) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, key, version);
const operationRows = (db) => rows(db, "revisions").filter((row) => row.operation_id === operation);

const before = restore();
const db = restore();
apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");

const book = await loadBook({
  prepare: (sql) => db.prepare(sql),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, false);
assert.deepEqual(book.resultsOf.get(103).slice(0, 2).map(({ tag, label }) => ({ tag, label })), [
  { tag: "8JK2", label: "Theorem 1.3.1" },
  { tag: "X227", label: "Remark 1.3.2" },
]);

const theorem = byId(db, "results", 110);
const remark = byId(db, "results", 325);
const proof = byId(db, "proofs", 206);
const backlink = "\n\nUnder GRH, see \\ref{X227}.";
assert.equal(theorem.statement_tex, byId(before, "results", 110).statement_tex + backlink);
assert.equal(remark.title, "Why the bound is reasonable under GRH");
assert.ok(details.includes("## ai_reply #50\n\n"));

const snippets = [
  ["8JK2 statement", theorem.statement_tex, 110, null, ["8JG8", "X227"]],
  ["X227 title", remark.title, null, null, []],
  ["X227 statement", remark.statement_tex, 325, null, ["8JG8"]],
  ["X227 proof (206)", proof.body_tex, 325, 206, ["8JG8", "8JN4", "8JS6", "8JV3"]],
];
const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const bibliography = new Set(parseBibliography(setting(db, "bibliography").value).map(({ key }) => key));
const refsFor = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
for (const [label, tex, resultId, proofId, expectedRefs] of snippets) {
  assert.equal(tex, documentedTex.get(label), label);
  const { html, warnings, refs } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  assert.deepEqual([...refs].sort(), expectedRefs, label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const tag of refs) {
    assert.ok(book.byTag.has(tag) && filled.includes('href="/tag/' + tag + '"'), label + " → " + tag);
  }
  for (const [, citation] of filled.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    assert.ok(bibliography.has(decodeURIComponent(citation)), label + " → " + citation);
  }
  if (resultId !== null) {
    assert.deepEqual(refsFor.all(resultId, proofId).map(({ target_tag }) => target_tag), expectedRefs, label);
  }
}
console.log("PASS: Theorem 1.3.1 is followed by X227, and all four TeX snippets render with seven resolved refs");

const stamp = { updated_at: timestamp, updated_by: "codex" };
const edited = new Map([
  ["results", new Map([
    [110, { statement_tex: theorem.statement_tex, statement_html_cache: null }],
    [325, { title: remark.title, statement_tex: remark.statement_tex, statement_html_cache: null }],
  ])],
  ["proofs", new Map([[206, { body_tex: proof.body_tex, body_html_cache: null }]])],
]);
for (const [table, changes] of edited) {
  const expected = rows(before, table).map((row) =>
    changes.has(row.id) ? { ...row, ...changes.get(row.id), ...stamp, revision: row.revision + 1 } : { ...row });
  assert.deepEqual(rows(db, table).map((row) => ({ ...row })), expected, table);
}

const inScopeRef = ({ source_result_id, source_proof_id }) =>
  source_proof_id === 206 || (source_proof_id === null && edited.get("results").has(source_result_id));
const finalRefs = rows(db, "refs");
assert.deepEqual(finalRefs.filter((row) => !inScopeRef(row)), rows(before, "refs").filter((row) => !inScopeRef(row)));
assert.equal(finalRefs.filter(inScopeRef).length, 7);
assert.deepEqual(rows(db, "revisions").filter((row) => row.operation_id !== operation), rows(before, "revisions"));

const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes",
    "position", "understanding"],
  setting: ["key", "value"],
};
function checkSnapshot(db, entity, row) {
  const key = row.key ?? String(row.id);
  const label = [entity, key, row.revision].join(" ");
  const saved = revision(db, entity, key, row.revision);
  assert.ok(saved, label);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp], label);
  const expected = Object.fromEntries(snapshotKeys[entity].map((name) => [name, row[name]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias")
      .all(row.tag).map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected, label);
}

const changes = [
  ["result", "results", theorem],
  ["result", "results", remark],
  ["proof", "proofs", proof],
];
for (const [entity, table, row] of changes) {
  const old = byId(before, table, row.id);
  const original = revision(before, entity, String(row.id), old.revision);
  assert.ok(original);
  assert.deepEqual(revision(db, entity, String(row.id), old.revision), original);
  checkSnapshot(db, entity, row);
}
assert.equal(operationRows(db).length, changes.length);

const changedTables = new Set(["results", "proofs", "refs", "revisions"]);
const tableNames = schema(before).filter(({ type }) => type === "table").map(({ name }) => name);
assert.deepEqual(schema(db), schema(before));
for (const name of tableNames.filter((name) => !changedTables.has(name))) {
  assert.deepEqual(rows(db, name), rows(before, name), name);
}
assert.equal(setting(db, "needs_rebuild").value, "1");
console.log("PASS: exact write scope, two revised results, one revised proof, three new snapshots, and preserved remark tables");

function rejected(db, label, setup = () => {}) {
  const original = tableNames.map((name) => rows(db, name));
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  try {
    setup();
    assert.throws(() => db.exec(patch), /CHECK constraint failed: ok = 1/, label);
    assert.equal(db.isTransaction, false, label);
    assert.deepEqual(tableNames.map((name) => rows(db, name)), original, label);
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
  }
}

rejected(db, "rerun");
for (const [entity, table, row] of changes) {
  rejected(before, entity + " revision drift", () => {
    before.prepare("UPDATE " + table + " SET revision = revision + 1 WHERE id = ?").run(row.id);
  });
  rejected(before, entity + " placement drift", () => {
    before.prepare("UPDATE " + table + " SET position = 10 WHERE id = ?").run(row.id);
  });
  rejected(before, entity + " newer history", () => {
    before.prepare("INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES (?, ?, ?, 'test', '{}')")
      .run(entity, String(row.id), row.revision);
  });
}
rejected(before, "changed refs", () => before.exec("DELETE FROM refs WHERE id = 1515"));

const fallback = restore();
const removeRevision = fallback.prepare("DELETE FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?");
for (const [entity, , row] of changes) removeRevision.run(entity, String(row.id), row.revision - 1);
fallback.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldFlag = setting(fallback, "needs_rebuild");
apply(fallback);
for (const [entity, table, row] of changes) {
  checkSnapshot(fallback, entity, byId(before, table, row.id));
  checkSnapshot(fallback, entity, byId(fallback, table, row.id));
}
const newFlag = setting(fallback, "needs_rebuild");
assert.deepEqual({ ...newFlag }, { ...oldFlag, value: "1", revision: oldFlag.revision + 1 });
checkSnapshot(fallback, "setting", oldFlag);
checkSnapshot(fallback, "setting", newFlag);
assert.equal(operationRows(fallback).length, 8);
console.log("PASS: SQLite integrity, guard rollback on rerun and drift, missing baseline history, and rebuild flag");

for (const connection of [before, db, fallback]) connection.close();
