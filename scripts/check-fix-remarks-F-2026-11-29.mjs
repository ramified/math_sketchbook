import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const script = (part) => "./fix-remarks-" + part + "-2026-11-29.sql";
const baseline = read("../backup-before-fix-remarks-CD-2026-11-29.sql");
const partC = read(script("C"));
const partD = read(script("D"));
const partF = read(script("F"));
const operation = "fix-remarks-F-2026-11-29";
const timestamp = "2026-11-29 20:30:00";
const edits = new Map([["KF24", 255], ["KF26", 258], ["KF29", 260]]);
const definitions = new Map([
  ["UA22", ["Functions on a genus", "KF24"]],
  ["UA23", ["Local representation density", "KF26"]],
  ["UA24", ["Automorphic forms", "KF29"]],
  ["UA25", ["Kudla's seesaw identity", "KF29"]],
]);
const proofId = 185;
const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
    "review_notes", "position", "understanding"],
  setting: ["key", "value"],
};

const all = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const proof = (db) => db.prepare("SELECT * FROM proofs WHERE id = ?").get(proofId);
const setting = (db) => db.prepare("SELECT * FROM settings WHERE key = 'needs_rebuild'").get();
const history = (db, entity, row) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);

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
  db.exec(baseline);
  db.exec("PRAGMA foreign_keys = ON");
  apply(db, partC);
  apply(db, partD);
  return db;
}

function checkIntegrity(db) {
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map(({ integrity_check }) => integrity_check), ["ok"]);
}

function checkGuard(db, label, setup = () => {}) {
  const before = all(db, "write_guard");
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  setup(db);
  assert.throws(() => db.exec(partF), /CHECK constraint failed: ok = 1/, label);
  assert.equal(db.isTransaction, false, label);
  assert.deepEqual(all(db, "write_guard"), before, label);
}

function checkSnapshot(db, entity, row, operationId = operation, createdAt = timestamp) {
  const saved = history(db, entity, row);
  assert.ok(saved, entity + " " + (row.tag ?? row.id ?? row.key));
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operationId, "codex", createdAt]);
  const expected = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected);
}

const guardDb = restore();
for (const tag of definitions.keys()) {
  assert.ok(tag.startsWith("U") && isTag(tag), tag);
  checkGuard(guardDb, tag + " tag collision", (db) =>
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  checkGuard(guardDb, tag + " alias collision", (db) =>
    db.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'KF24')").run(tag.toLowerCase()));
}
const guardTargets = [
  ...[...edits.keys()].map((tag) => ["result", "results", result(guardDb, tag)]),
  ["proof", "proofs", proof(guardDb)],
];
for (const [entity, table, row] of guardTargets) {
  checkGuard(guardDb, (row.tag ?? entity) + " stale revision", (db) =>
    db.prepare("UPDATE " + table + " SET revision = revision + 1 WHERE id = ?").run(row.id));
  checkGuard(guardDb, (row.tag ?? entity) + " newer history", (db) => db.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES (?, ?, ?, 'guard-test', '{}')",
  ).run(entity, String(row.id), row.revision + 1));
  guardDb.prepare("DELETE FROM revisions WHERE entity = ? AND entity_key = ?").run(entity, String(row.id));
}
checkGuard(guardDb, "missing rebuild setting", (db) => db.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldSetting = setting(guardDb);
checkGuard(guardDb, "stale rebuild setting", (db) =>
  db.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "newer rebuild history", (db) => db.prepare(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', ?, 'guard-test', '{}')",
).run(oldSetting.revision + 1));
apply(guardDb, partF);
for (const [entity, , row] of guardTargets) checkSnapshot(guardDb, entity, row);
checkSnapshot(guardDb, "setting", oldSetting);
assert.deepEqual({ ...setting(guardDb) }, { key: "needs_rebuild", value: "1", revision: oldSetting.revision + 1 });
checkSnapshot(guardDb, "setting", setting(guardDb));
guardDb.close();

const load = (db, includeHidden) => loadBook({
  prepare: (statement) => db.prepare(statement),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, includeHidden);

const db = restore();
const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all();
const before = new Map(tables.map(({ name }) => [name, all(db, name)]));
const beforeBook = await load(db, false);
const section = result(db, "KF29").section_id;
const lastPosition = db.prepare("SELECT max(position) AS position FROM results WHERE section_id = ?").get(section).position;
apply(db, partF);
checkIntegrity(db);
checkGuard(db, "rerun");
console.log("PASS: C/D baseline, Part F apply, SQLite integrity, revision guards, rollback, and snapshot fallback");

const book = await load(db, false);
const editorBook = await load(db, true);
const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key = 'macros'").get().value);
assert.equal(error, undefined);
const refTargets = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);

function checkRendering(tex, resultId, proofId, label) {
  const { html, refs, warnings } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  assert.deepEqual(refTargets.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
  const linked = fillRefs(html, book);
  for (const target of refs) assert.ok(linked.includes('href="/tag/' + target + '"'), label + " → " + target);
  return refs.length;
}

let refCount = 0;
for (const [tag, id] of edits) {
  const old = before.get("results").find((row) => row.tag === tag);
  const row = result(db, tag);
  const title = tag === "KF24" ? "Inner product and mass of a genus" : old.title;
  assert.equal(old.id, id);
  assert.notEqual(row.statement_tex, old.statement_tex, tag);
  assert.deepEqual({ ...row }, { ...old, title, statement_tex: row.statement_tex, statement_html_cache: null,
    revision: old.revision + 1, updated_at: timestamp, updated_by: "codex" }, tag);
  checkSnapshot(db, "result", old, "lattice-appendix-part2-2026-11-28", "2026-11-28 15:30:00");
}
for (const [index, [tag, [title, source]]] of [...definitions].entries()) {
  const row = result(db, tag);
  assert.deepEqual([row.type, row.title, row.section_id, row.position, row.listed, row.state, row.visibility],
    ["definition", title, section, lastPosition + index + 1, 0, "active", "published"]);
  assert.deepEqual([row.revision, row.created_at, row.updated_at, row.created_by, row.updated_by,
    row.statement_html_cache, row.understanding], [1, timestamp, timestamp, "codex", "codex", null, "unclear"]);
  assert.deepEqual({ ...db.prepare("SELECT * FROM tags WHERE tag = ?").get(tag) },
    { tag, kind: "result", created_at: timestamp });
  assert.ok(!book.resultsOf.get(section).some((entry) => entry.tag === tag));
  assert.ok(editorBook.resultsOf.get(section).some((entry) => entry.tag === tag));
  assert.equal(book.byTag.get(tag).number, "", tag);
  assert.deepEqual(db.prepare(
    "SELECT r.tag FROM refs f JOIN results r ON r.id = f.source_result_id WHERE f.target_tag = ? AND f.source_proof_id IS NULL",
  ).all(tag).map(({ tag }) => tag), [source]);
}
const tags = [...edits.keys(), ...definitions.keys()];
for (const tag of tags) {
  const row = result(db, tag);
  checkSnapshot(db, "result", row);
  assert.deepEqual(renderTex(row.title, macros).warnings, [], tag);
  refCount += checkRendering(row.statement_tex, row.id, null, tag);
}
const oldProof = before.get("proofs").find(({ id }) => id === proofId);
const newProof = proof(db);
assert.notEqual(oldProof.body_tex, newProof.body_tex);
assert.deepEqual({ ...newProof }, { ...oldProof, body_tex: newProof.body_tex, body_html_cache: null,
  revision: oldProof.revision + 1, updated_at: timestamp, updated_by: "codex" });
checkSnapshot(db, "proof", oldProof, "lattice-appendix-part2-2026-11-28", "2026-11-28 15:30:00");
checkSnapshot(db, "proof", newProof);
refCount += checkRendering(newProof.body_tex, newProof.result_id, proofId, "KF26 proof");
for (const [tag, entry] of beforeBook.byTag) assert.equal(book.byTag.get(tag).number, entry.number, tag);
console.log("PASS: rendered TeX, " + refCount + " matching stored refs, hidden definitions, and preserved reader numbers");

const resultIds = new Set(tags.map((tag) => result(db, tag).id));
const keepRef = ({ source_result_id, source_proof_id }) =>
  source_proof_id === null ? !resultIds.has(source_result_id) : source_proof_id !== proofId;
const keep = {
  results: ({ tag }) => !tags.includes(tag),
  proofs: ({ id }) => id !== proofId,
  tags: ({ tag }) => !definitions.has(tag),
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
console.log("PASS: exact snapshots and write scope, including all Part E baseline rows and remark tables");
db.close();

function combinedState(combined) {
  const results = combined.prepare("SELECT * FROM results ORDER BY tag").all();
  const resultTags = new Map(results.map(({ id, tag }) => [id, tag]));
  const proofs = combined.prepare(
    "SELECT p.*, r.tag FROM proofs p JOIN results r ON r.id = p.result_id ORDER BY r.tag, p.position, p.id",
  ).all();
  const proofLabels = new Map(proofs.map(({ id, tag, position }) => [id, tag + "/" + position]));
  return {
    results: results.map(({ id, ...row }) => row),
    proofs: proofs.map(({ id, result_id, ...row }) => row),
    refs: all(combined, "refs").map(({ source_result_id, source_proof_id, target_tag }) =>
      [resultTags.get(source_result_id), proofLabels.get(source_proof_id) ?? "", target_tag].join("\t")).sort(),
    settings: all(combined, "settings"),
  };
}

const partEPath = new URL(script("E"), import.meta.url);
if (existsSync(partEPath)) {
  const partE = readFileSync(partEPath, "utf8");
  const eThenF = restore();
  const fThenE = restore();
  apply(eThenF, partE);
  apply(eThenF, partF);
  apply(fThenE, partF);
  apply(fThenE, partE);
  for (const combined of [eThenF, fThenE]) {
    checkIntegrity(combined);
    for (const table of ["ai_remarks", "ai_remark_messages"]) assert.deepEqual(all(combined, table), before.get(table));
    for (const tag of tags) checkSnapshot(combined, "result", result(combined, tag));
    checkSnapshot(combined, "proof", proof(combined));
    for (const tag of definitions.keys()) {
      const { section_id, position } = result(combined, tag);
      assert.equal(combined.prepare("SELECT count(*) AS n FROM results WHERE section_id = ? AND position = ?")
        .get(section_id, position).n, 1, tag + " position");
    }
  }
  assert.deepEqual(combinedState(eThenF), combinedState(fThenE));
  eThenF.close();
  fThenE.close();
  console.log("PASS: E then F and F then E have equivalent results, proofs, refs, and settings in scratch SQLite");
} else {
  console.log("SKIP: both application orders require scripts/fix-remarks-E-2026-11-29.sql");
}
