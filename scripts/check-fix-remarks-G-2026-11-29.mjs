import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const backup = read("../backup-before-fix-remarks-EF-2026-11-29.sql");
const sql = (part) => read("./fix-remarks-" + part + "-2026-11-29.sql");
const patch = sql("G");
const report = read("../implement_plan/tasks/2026-11-29-fix-remarks-G.md.report.md");
const operation = "fix-remarks-G-2026-11-29";
const timestamp = "2026-11-29 22:00:00";
const edits = ["NA25", "TA24", "UA22", "UA25"];
const additions = new Map([
  ["V222", ["definition", 0]], ["V223", ["example", 1]],
  ["V224", ["definition", 0]], ["V225", ["example", 0]],
]);
const proofId = 189;
const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
    "review_notes", "position", "understanding"],
  setting: ["key", "value"],
};

function apply(db, sql) {
  db.exec("BEGIN");
  try {
    db.exec(sql);
    db.exec("COMMIT");
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}

function restore() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  db.exec(backup);
  db.exec("PRAGMA foreign_keys = ON");
  for (const part of ["E", "F"]) apply(db, sql(part));
  return db;
}

const all = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const proof = (db) => db.prepare("SELECT * FROM proofs WHERE id = ?").get(proofId);
const setting = (db) => db.prepare("SELECT * FROM settings WHERE key = 'needs_rebuild'").get();
const load = (db, includeHidden) => loadBook({
  prepare: (statement) => db.prepare(statement),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, includeHidden);

function checkGuard(db, label, setup = () => {}) {
  const before = all(db, "write_guard");
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  setup();
  assert.throws(() => db.exec(patch), /CHECK constraint failed: ok = 1/, label);
  assert.equal(db.isTransaction, false, label);
  assert.deepEqual(all(db, "write_guard"), before, label);
}

function checkSnapshot(db, entity, row) {
  const saved = db.prepare(
    "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
  ).get(entity, row.key ?? String(row.id), row.revision);
  assert.ok(saved, entity + " " + (row.tag ?? row.id ?? row.key));
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp]);
  const expected = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected);
}

const guardDb = restore();
for (const tag of additions.keys()) {
  assert.ok(tag.startsWith("V") && isTag(tag), tag);
  checkGuard(guardDb, tag + " collision", () =>
    guardDb.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  checkGuard(guardDb, tag + " alias collision", () =>
    guardDb.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'KF26')").run(tag.toLowerCase()));
}
const touchedRows = [...edits.map((tag) => ["result", result(guardDb, tag)]), ["proof", proof(guardDb)]];
const guardedRows = [...touchedRows, ...["QA23", "KF26"].map((tag) => ["result", result(guardDb, tag)])];
for (const [entity, row] of guardedRows) {
  const label = row.tag ?? entity;
  checkGuard(guardDb, label + " stale revision", () =>
    guardDb.prepare("UPDATE " + entity + "s SET revision = revision + 1 WHERE id = ?").run(row.id));
  checkGuard(guardDb, label + " newer history", () => guardDb.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES (?, ?, ?, 'test', '{}')",
  ).run(entity, String(row.id), row.revision + 1));
}
checkGuard(guardDb, "anchor slot collision", () => guardDb.exec("UPDATE results SET position = 6 WHERE tag = 'KF28'"));
checkGuard(guardDb, "missing rebuild setting", () => guardDb.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldSetting = setting(guardDb);
checkGuard(guardDb, "stale rebuild setting", () =>
  guardDb.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "newer rebuild setting history", () => guardDb.prepare(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', ?, 'test', '{}')",
).run(oldSetting.revision + 1));
for (const [entity, row] of touchedRows) {
  guardDb.prepare("DELETE FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
    .run(entity, String(row.id), row.revision);
}
apply(guardDb, patch);
for (const [entity, row] of touchedRows) checkSnapshot(guardDb, entity, row);
checkSnapshot(guardDb, "setting", oldSetting);
assert.deepEqual({ ...setting(guardDb) }, { key: "needs_rebuild", value: "1", revision: oldSetting.revision + 1 });
checkSnapshot(guardDb, "setting", setting(guardDb));
guardDb.close();

const db = restore();
const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all();
const before = new Map(tables.map(({ name }) => [name, all(db, name)]));
const oldProof = proof(db);
const oldBook = await load(db, false);
apply(db, patch);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map(({ integrity_check }) => integrity_check), ["ok"]);
checkGuard(db, "rerun");
console.log("PASS: E/F baseline, Part G apply, SQLite integrity, guards, rollback, and snapshot fallback");

const reader = await load(db, false);
const editor = await load(db, true);
const section = result(db, "KF26").section_id;
const order = (book) => book.resultsOf.get(section).map(({ tag }) => tag);
for (const book of [reader, editor]) {
  const tags = order(book);
  assert.equal(tags[tags.indexOf("KF26") + 1], "V223");
  assert.ok(book.byTag.get("V223").number);
}
assert.equal(order(editor)[order(editor).indexOf("UA25") + 1], "V225");
for (const [tag, entry] of oldBook.byTag) {
  const actual = reader.byTag.get(tag).number;
  if (tag === "KF29") assert.equal(Number(actual.split(".").at(-1)), Number(entry.number.split(".").at(-1)) + 1);
  else assert.equal(actual, entry.number, tag);
}
const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key = 'macros'").get().value);
assert.equal(error, undefined);
const storedRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);

function checkRendering(tex, resultId, proofId, label) {
  const { html, refs, warnings } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  assert.deepEqual(storedRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
  const linked = fillRefs(html, reader);
  for (const target of refs) {
    assert.ok(reader.byTag.has(target), target);
    assert.ok(linked.includes('href="/tag/' + target + '"'), label + " → " + target);
  }
  const fence = ["~~~tex", tex, "~~~"].join("\n");
  assert.ok(report.includes(fence), label + " report TeX");
  return refs.length;
}

let refCount = 0;
for (const tag of edits) {
  const old = before.get("results").find((row) => row.tag === tag);
  const row = result(db, tag);
  assert.notEqual(row.statement_tex, old.statement_tex, tag);
  assert.deepEqual({ ...row }, { ...old, statement_tex: row.statement_tex, statement_html_cache: null,
    revision: old.revision + 1, updated_at: timestamp, updated_by: "codex" }, tag);
}
for (const [tag, [type, listed]] of additions) {
  const row = result(db, tag);
  assert.deepEqual([row.type, row.listed, row.section_id, row.state, row.visibility, row.revision],
    [type, listed, section, "active", "published", 1], tag);
  assert.deepEqual([row.created_at, row.updated_at, row.created_by, row.updated_by, row.statement_html_cache],
    [timestamp, timestamp, "codex", "codex", null], tag);
  assert.deepEqual({ ...db.prepare("SELECT * FROM tags WHERE tag = ?").get(tag) },
    { tag, kind: "result", created_at: timestamp });
  assert.ok(order(editor).includes(tag));
  assert.equal(order(reader).includes(tag), Boolean(listed));
  assert.equal(Boolean(reader.byTag.get(tag).number), Boolean(listed));
}
const tags = [...edits, ...additions.keys()];
for (const tag of tags) {
  const row = result(db, tag);
  checkSnapshot(db, "result", row);
  assert.deepEqual(renderTex(row.title, macros).warnings, [], tag);
  refCount += checkRendering(row.statement_tex, row.id, null, tag);
}
const newProof = proof(db);
assert.notEqual(newProof.body_tex, oldProof.body_tex);
assert.deepEqual({ ...newProof }, { ...oldProof, body_tex: newProof.body_tex, body_html_cache: null,
  revision: oldProof.revision + 1, updated_at: timestamp, updated_by: "codex" });
checkSnapshot(db, "proof", newProof);
refCount += checkRendering(newProof.body_tex, newProof.result_id, proofId, "QA23 proof");
assert.equal((report.match(/^### ai_reply$/gm) ?? []).length, 5);
console.log("PASS: exact report TeX, " + refCount + " matching stored refs, reader/editor order, and hidden links");

const resultIds = new Set(tags.map((tag) => result(db, tag).id));
const keepRef = ({ source_result_id, source_proof_id }) =>
  source_proof_id === null ? !resultIds.has(source_result_id) : source_proof_id !== proofId;
const keep = {
  results: ({ tag }) => !tags.includes(tag),
  proofs: ({ id }) => id !== proofId,
  tags: ({ tag }) => !additions.has(tag),
  revisions: ({ operation_id }) => operation_id !== operation,
  refs: keepRef,
};
for (const [table, rows] of before) {
  const retain = keep[table] ?? (() => true);
  assert.deepEqual(all(db, table).filter(retain), rows.filter(retain), table);
}
assert.equal(all(db, "refs").filter((row) => !keepRef(row)).length, refCount);
assert.equal(all(db, "revisions").filter(({ operation_id }) => operation_id === operation).length, tags.length + 1);
assert.equal(setting(db).value, "1");
console.log("PASS: snapshots and exact write scope, including KC27, MA26, and both remark tables");
db.close();
