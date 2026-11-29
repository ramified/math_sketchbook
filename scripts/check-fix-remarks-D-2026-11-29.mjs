import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, findRefTargets, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const baseline = read("../backup-before-fix-remarks-6-17-2026-11-29.sql");
const partA = read("./fix-remarks-A-2026-11-29.sql");
const partB = read("./fix-remarks-B-2026-11-29.sql");
const partCPath = new URL("./fix-remarks-C-2026-11-29.sql", import.meta.url);
const partD = read("./fix-remarks-D-2026-11-29.sql");
const operation = "fix-remarks-D-2026-11-29";
const timestamp = "2026-11-29 18:30:00";
const edits = new Map([["NA24", 269], ["NA25", 270]]);
const additions = new Map([["QA22", "definition"], ["QA23", "lemma"]]);
const tags = [...edits.keys(), ...additions.keys()];
const resultKeys = ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"];
const proofKeys = ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
  "review_notes", "position", "understanding"];
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const proof = (db) => db.prepare("SELECT p.* FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag = 'QA23'").get();
const setting = (db) => db.prepare("SELECT * FROM settings WHERE key = 'needs_rebuild'").get();
const all = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const history = (db, entity, key, revision) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, String(key), revision);

function apply(db, patch) {
  db.exec("BEGIN");
  try {
    db.exec(patch);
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
  apply(db, partA);
  apply(db, partB);
  return db;
}

function load(db, includeHidden) {
  return loadBook({
    prepare: (statement) => db.prepare(statement),
    batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
  }, includeHidden);
}

function checkIntegrity(db) {
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map(({ integrity_check }) => integrity_check), ["ok"]);
}

function checkGuard(db, label, setup = () => {}) {
  const count = db.prepare("SELECT count(*) AS n FROM write_guard");
  const before = count.get().n;
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  setup(db);
  assert.throws(() => db.exec(partD), /CHECK constraint failed: ok = 1/, label);
  assert.equal(db.isTransaction, false, label);
  assert.equal(count.get().n, before, label);
}

function checkSnapshot(db, entity, row, operationId = operation, createdAt = timestamp) {
  const saved = history(db, entity, row.id ?? row.key, row.revision);
  assert.ok(saved);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operationId, "codex", createdAt]);
  const keys = { result: resultKeys, proof: proofKeys, setting: ["key", "value"] }[entity];
  const expected = Object.fromEntries(keys.map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected, entity + " " + (row.tag ?? row.id ?? row.key));
}

const guardDb = restore();
for (const tag of additions.keys()) {
  assert.ok(tag.startsWith("Q") && isTag(tag), tag);
  checkGuard(guardDb, tag + " tag collision", (db) =>
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  checkGuard(guardDb, tag + " alias collision", (db) =>
    db.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'NA24')").run(tag.toLowerCase()));
}
for (const [tag, id] of edits) {
  checkGuard(guardDb, tag + " stale revision", (db) =>
    db.prepare("UPDATE results SET revision = revision + 1 WHERE id = ?").run(id));
  checkGuard(guardDb, tag + " newer history", (db) => db.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('result', ?, 2, 'guard-test', '{}')",
  ).run(String(id)));
  checkGuard(guardDb, tag + " unexpected position", (db) =>
    db.prepare("UPDATE results SET position = 100 WHERE id = ?").run(id));
  guardDb.prepare("DELETE FROM revisions WHERE entity = 'result' AND entity_key = ?").run(String(id));
}
checkGuard(guardDb, "missing rebuild setting", (db) => db.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const originalSetting = setting(guardDb);
checkGuard(guardDb, "stale rebuild revision", (db) =>
  db.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "newer rebuild history", (db) => db.prepare(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', ?, 'guard-test', '{}')",
).run(originalSetting.revision + 1));
const originalEdits = [...edits.keys()].map((tag) => result(guardDb, tag));
apply(guardDb, partD);
for (const row of originalEdits) checkSnapshot(guardDb, "result", row);
checkSnapshot(guardDb, "setting", originalSetting);
assert.deepEqual({ ...setting(guardDb) }, { key: "needs_rebuild", value: "1", revision: 2 });
checkSnapshot(guardDb, "setting", setting(guardDb));
guardDb.close();

const db = restore();
const beforeBook = await load(db, false);
const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
const before = new Map(tables.map(({ name }) => [name, all(db, name)]));
apply(db, partD);
checkIntegrity(db);
checkGuard(db, "rerun");
console.log("PASS: A/B baseline, Part D apply, SQLite integrity, guard rollback, rerun, and snapshot fallback");

const afterBook = await load(db, false);
const editorBook = await load(db, true);
const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key = 'macros'").get().value);
assert.equal(error, undefined);
const renderedRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);

function checkRendering(tex, resultId, proofId) {
  const { html, refs, warnings } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], tex);
  assert.deepEqual(renderedRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort());
  const linked = fillRefs(html, afterBook);
  for (const target of refs) assert.ok(linked.includes('href="/tag/' + target + '"'), target);
  return refs.length;
}

let refCount = 0;
for (const [tag, id] of edits) {
  const old = before.get("results").find((row) => row.tag === tag);
  const row = result(db, tag);
  assert.equal(old.id, id);
  assert.equal(old.revision, 1);
  assert.notEqual(row.statement_tex, old.statement_tex, tag);
  assert.deepEqual({ ...row }, { ...old, statement_tex: row.statement_tex, statement_html_cache: null,
    revision: 2, updated_at: timestamp, updated_by: "codex" }, tag);
  checkSnapshot(db, "result", old, "fix-remarks-B-2026-11-29", "2026-11-29 16:30:00");
}
const section = result(db, "NA25").section_id;
const lastPosition = Math.max(...before.get("results").filter(({ section_id }) => section_id === section)
  .map(({ position }) => position));
for (const [index, [tag, type]] of [...additions].entries()) {
  const row = result(db, tag);
  assert.deepEqual([row.type, row.section_id, row.position, row.listed, row.state, row.visibility],
    [type, section, lastPosition + index + 1, 0, "active", "published"]);
  assert.deepEqual([row.revision, row.created_at, row.updated_at, row.created_by, row.updated_by,
    row.statement_html_cache, row.understanding], [1, timestamp, timestamp, "codex", "codex", null, "unclear"]);
  assert.deepEqual({ ...db.prepare("SELECT * FROM tags WHERE tag = ?").get(tag) },
    { tag, kind: "result", created_at: timestamp });
  assert.ok(!afterBook.resultsOf.get(section).some((entry) => entry.tag === tag));
  assert.ok(editorBook.resultsOf.get(section).some((entry) => entry.tag === tag));
  assert.equal(afterBook.byTag.get(tag).number, "", tag);
}
for (const tag of tags) {
  const row = result(db, tag);
  checkSnapshot(db, "result", row);
  assert.deepEqual(renderTex(row.title, macros).warnings, [], tag);
  refCount += checkRendering(row.statement_tex, row.id, null);
}
const newProof = proof(db);
assert.deepEqual([newProof.status, newProof.generated_by, newProof.generator_detail, newProof.visibility,
  newProof.revision, newProof.created_at, newProof.updated_at, newProof.created_by, newProof.updated_by,
  newProof.body_html_cache],
[ "ai_generated", "gpt", "Codex (spec by Claude Opus 5.5)", "published", 1, timestamp, timestamp, "codex", "codex", null ]);
checkSnapshot(db, "proof", newProof);
refCount += checkRendering(newProof.body_tex, newProof.result_id, newProof.id);
for (const [tag, entry] of beforeBook.byTag) assert.equal(afterBook.byTag.get(tag).number, entry.number, tag);
console.log("PASS: all new TeX renders, " + refCount + " stored refs match the renderer, and reader numbers are preserved");

const resultIds = new Set(tags.map((tag) => result(db, tag).id));
const keepRef = ({ source_result_id, source_proof_id }) =>
  source_proof_id === null ? !resultIds.has(source_result_id) : source_proof_id !== newProof.id;
const keep = {
  results: ({ tag }) => !tags.includes(tag),
  proofs: ({ id }) => id !== newProof.id,
  tags: ({ tag }) => !additions.has(tag),
  revisions: ({ operation_id }) => operation_id !== operation,
  refs: keepRef,
};
for (const [table, rows] of before) {
  const retain = keep[table] ?? (() => true);
  assert.deepEqual(all(db, table).filter(retain), rows.filter(retain), table);
}
assert.equal(all(db, "refs").filter((row) => !keepRef(row)).length, refCount);
assert.equal(all(db, "revisions").filter(({ operation_id }) => operation_id === operation).length, 5);
assert.equal(setting(db).value, "1");
console.log("PASS: exact snapshots and write scope, including unchanged KE2A and remark tables");

function auditIncoming(state, expected) {
  const resultTags = new Map(state.get("results").map(({ id, tag }) => [id, tag]));
  const sources = [
    ...state.get("results").flatMap(({ tag, statement_tex, title }) => [[tag + " statement", statement_tex], [tag + " title", title]]),
    ...state.get("proofs").map(({ id, result_id, body_tex }) => [resultTags.get(result_id) + " proof " + id, body_tex]),
    ...state.get("sections").flatMap(({ tag, intro_tex, title }) => [[tag + " intro", intro_tex], [tag + " title", title]]),
  ];
  for (const [tag, entries] of Object.entries(expected)) {
    const targets = [tag, ...state.get("aliases").filter((row) => row.tag === tag).map(({ alias }) => alias)];
    const texMatches = sources.flatMap(([label, tex]) => findRefTargets(tex)
      .filter(({ target }) => targets.includes(target)).map(({ end }) =>
        label + (tex.slice(end).match(/^[}\]](\([ivx]+\))/)?.[1] ?? "")));
    assert.deepEqual(texMatches.sort(), [...entries].sort(), tag + " incoming TeX");
    const storedMatches = state.get("refs").filter(({ target_tag }) => targets.includes(target_tag))
      .map(({ source_result_id, source_proof_id }) => resultTags.get(source_result_id) +
        (source_proof_id === null ? " statement" : " proof " + source_proof_id));
    assert.deepEqual(storedMatches.sort(), [...new Set(entries)].sort(), tag + " incoming stored refs");
  }
}
auditIncoming(before, { NA24: ["KE22 statement", "NA25 statement"], NA25: ["KE2A statement"] });
auditIncoming(new Map(tables.map(({ name }) => [name, all(db, name)])), {
  NA24: ["KE22 statement", "NA25 statement"],
  NA25: ["KE2A statement", "QA23 statement", "QA23 proof " + newProof.id],
  QA22: ["NA25 statement", "QA23 statement", "QA23 proof " + newProof.id],
  QA23: ["NA25 statement"],
});
console.log("PASS: incoming TeX and stored references audited");

function combinedState(combined) {
  const results = combined.prepare("SELECT * FROM results ORDER BY tag").all();
  const resultTags = new Map(results.map(({ id, tag }) => [id, tag]));
  const proofs = combined.prepare("SELECT p.*, r.tag FROM proofs p JOIN results r ON r.id = p.result_id ORDER BY r.tag, p.position").all();
  const proofLabels = new Map(proofs.map(({ id, tag, position }) => [id, tag + "/" + position]));
  return {
    results: results.map(({ id, ...row }) => row),
    proofs: proofs.map(({ id, result_id, ...row }) => row),
    refs: all(combined, "refs").map(({ source_result_id, source_proof_id, target_tag }) =>
      [resultTags.get(source_result_id), proofLabels.get(source_proof_id) ?? "", target_tag].join("\t")).sort(),
    settings: all(combined, "settings"),
  };
}

if (existsSync(partCPath)) {
  const partC = readFileSync(partCPath, "utf8");
  const cThenD = restore();
  const dThenC = restore();
  apply(cThenD, partC);
  apply(cThenD, partD);
  apply(dThenC, partD);
  apply(dThenC, partC);
  for (const combined of [cThenD, dThenC]) {
    checkIntegrity(combined);
    for (const table of ["ai_remarks", "ai_remark_messages"]) assert.deepEqual(all(combined, table), before.get(table));
    for (const tag of tags) checkSnapshot(combined, "result", result(combined, tag));
    checkSnapshot(combined, "proof", proof(combined));
    for (const tag of additions.keys()) {
      const { section_id, position } = result(combined, tag);
      assert.equal(combined.prepare("SELECT count(*) AS n FROM results WHERE section_id = ? AND position = ?")
        .get(section_id, position).n, 1, tag + " unique position");
    }
  }
  assert.deepEqual(combinedState(cThenD), combinedState(dThenC));
  cThenD.close();
  dThenC.close();
  console.log("PASS: C then D and D then C have equivalent results, proofs, refs, and settings in scratch SQLite");
} else {
  console.log("SKIP: both application orders require scripts/fix-remarks-C-2026-11-29.sql");
}
db.close();
