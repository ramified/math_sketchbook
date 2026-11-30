import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, findRefTargets, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const operation = "remarks-38-43-2026-11-30";
const timestamp = "2026-11-30 16:00:00";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const backup = read(`../backup-before-${operation}.sql`);
const patch = read(`./${operation}.sql`);

const outlines = {
  "8JV7": ["3.3", "8JVC 8JVP 8JVQ Y22H 8JU9 Y22D 8JVM! 8JVD"],
  "8JU3": ["4.2", "Y22J! Y22K! C4S2 8JV2 8JU8!"],
  "8JU4": ["4.3", "Y22M C4W2 Y22N Y22P 8JUC Y22Q 8JUA Y22R 8JUB!"],
};
const newTypes = {
  Y22H: "motivation", Y22J: "conjecture", Y22K: "conjecture", Y22M: "motivation",
  Y22N: "proposition", Y22P: "proposition", Y22Q: "definition", Y22R: "lemma",
};
const statementEdits = new Set([
  "8JUA", "Y22F", "C4W2", "C4S2", "8JV2", "8JUF", "8JVH", "8JUD",
  "C3T2", "8JU7", "Y22C", "V225", "D228", "D229",
]);
const proofAdds = ["Y22N", "Y22P", "Y22R", "V225", "D228", "D229"];
const keys = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
    "review_notes", "position", "understanding"],
  setting: ["key", "value"],
};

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

const rows = (db, table) => db.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all();
const tagged = (db, table, tag) => db.prepare(`SELECT * FROM ${table} WHERE tag = ?`).get(tag);
const setting = (db) => db.prepare("SELECT * FROM settings WHERE key = 'needs_rebuild'").get();
const bookFor = (db, hidden) => loadBook({
  prepare: (sql) => db.prepare(sql),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, hidden);
const revision = (db, entity, row) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);

function snapshot(db, entity, row) {
  const saved = revision(db, entity, row);
  const label = `${entity} ${row.tag ?? row.id ?? row.key}, revision ${row.revision}`;
  assert.ok(saved, label);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp], label);
  const expected = Object.fromEntries(keys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected, label);
}

function rejected(db, label, setup = () => {}) {
  const before = rows(db, "write_guard");
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  try {
    setup();
    assert.throws(() => db.exec(patch), /CHECK constraint failed: ok = 1/, label);
    assert.equal(db.isTransaction, false, label);
    assert.deepEqual(rows(db, "write_guard"), before, label);
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
  }
}

const before = restore();
const db = restore();
apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
assert.equal(setting(db).value, "1");
assert.deepEqual(setting(db), setting(before));
rejected(db, "rerun");

const book = await bookFor(db, false);
const editor = await bookFor(db, true);
const positions = new Map();
for (const [sectionTag, [number, outline]] of Object.entries(outlines)) {
  const section = tagged(db, "sections", sectionTag);
  assert.equal(book.byTag.get(sectionTag).number, number);
  const expected = outline.split(" ").map((entry, index) => ({
    tag: entry.replace(/!$/, ""), position: index + 1, listed: Number(!entry.endsWith("!")),
  }));
  const actual = db.prepare("SELECT tag, position, listed FROM results WHERE section_id = ? ORDER BY position")
    .all(section.id);
  assert.deepEqual(actual.map((row) => ({ ...row })), expected, sectionTag);
  assert.deepEqual(editor.resultsOf.get(section.id).map((row) => row.tag), expected.map((row) => row.tag));
  assert.deepEqual(book.resultsOf.get(section.id).map((row) => row.tag),
    expected.filter(({ listed }) => listed).map((row) => row.tag));
  for (const { tag, position, listed } of expected) {
    positions.set(tag, { section_id: section.id, position, listed });
    assert.equal(Boolean(book.byTag.get(tag).number), Boolean(listed), tag);
  }
  console.log(`PASS: §${number} outline — ${outline} (! = unlisted)`);
}

const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key = 'macros'").get().value);
assert.equal(error, undefined);
const actualRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
const rebuiltStatements = new Set();
const rebuiltProofs = new Set();
const stamp = { updated_by: "codex", updated_at: timestamp };
let texCount = 0;
let refCount = 0;
function render(tex, label, resultId = null, proofId = null) {
  const { html, warnings, refs } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const tag of refs) {
    assert.ok(book.byTag.has(tag) && filled.includes(`href="/tag/${tag}"`), `${label} → ${tag}`);
  }
  if (resultId !== null) {
    assert.deepEqual(actualRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
    (proofId === null ? rebuiltStatements : rebuiltProofs).add(proofId ?? resultId);
    refCount += refs.length;
  }
  texCount += 1;
}

const revised = [];
const added = [];
function checkUpdate(entity, old, row, updates, cache) {
  if (Object.entries(updates).some(([key, value]) => value !== old[key])) {
    Object.assign(updates, stamp, { revision: old.revision + 1, [cache]: null });
    revised.push([entity, old, row]);
  }
  assert.deepEqual({ ...row }, { ...old, ...updates }, old.tag ?? old.id);
}

for (const old of rows(before, "sections")) {
  const row = tagged(db, "sections", old.tag);
  const updates = {};
  if (old.tag === "8JU4") {
    assert.notEqual(row.intro_tex, old.intro_tex);
    updates.intro_tex = row.intro_tex;
    render(row.intro_tex, "8JU4 introduction");
  }
  checkUpdate("section", old, row, updates, "intro_html_cache");
}
assert.equal(rows(db, "sections").length, rows(before, "sections").length);

const oldResults = rows(before, "results");
for (const old of oldResults) {
  const row = tagged(db, "results", old.tag);
  const updates = { ...positions.get(old.tag) };
  if (statementEdits.has(old.tag)) {
    assert.notEqual(row.statement_tex, old.statement_tex, old.tag);
    updates.statement_tex = row.statement_tex;
    render(row.statement_tex, old.tag, row.id);
  }
  checkUpdate("result", old, row, updates, "statement_html_cache");
}
const newTags = Object.keys(newTypes);
assert.equal(rows(db, "results").length, oldResults.length + newTags.length);
assert.deepEqual(rows(db, "tags").filter(({ tag }) => !newTags.includes(tag)), rows(before, "tags"));
for (const [tag, type] of Object.entries(newTypes)) {
  assert.ok(tag.startsWith("Y") && isTag(tag), tag);
  assert.equal(tagged(before, "tags", tag), undefined);
  assert.equal(before.prepare("SELECT tag FROM aliases WHERE alias = ? COLLATE NOCASE").get(tag), undefined);
  assert.deepEqual({ ...tagged(db, "tags", tag) }, { tag, kind: "result", created_at: timestamp });
  const row = tagged(db, "results", tag);
  assert.deepEqual(
    [row.type, row.revision, row.visibility, row.state, row.created_at, row.updated_at, row.created_by,
      row.updated_by, row.statement_html_cache, row.understanding],
    [type, 1, "published", "active", timestamp, timestamp, "codex", "codex", null, "unclear"],
    tag,
  );
  added.push(["result", row]);
  render(row.title, tag + " title");
  render(row.statement_tex, tag, row.id);
}

const proofById = db.prepare("SELECT * FROM proofs WHERE id = ?");
const oldProofs = rows(before, "proofs");
const oldProofIds = new Set(oldProofs.map(({ id }) => id));
const boundId = tagged(db, "results", "8JUA").id;
for (const old of oldProofs) {
  const row = proofById.get(old.id);
  const updates = {};
  if (old.result_id === boundId) {
    assert.notEqual(row.body_tex, old.body_tex, "8JUA proof");
    updates.body_tex = row.body_tex;
    render(row.body_tex, "8JUA proof", row.result_id, row.id);
  }
  checkUpdate("proof", old, row, updates, "body_html_cache");
}
const newProofs = rows(db, "proofs").filter(({ id }) => !oldProofIds.has(id));
const tagForId = db.prepare("SELECT tag FROM results WHERE id = ?");
assert.deepEqual(newProofs.map((row) => tagForId.get(row.result_id).tag), proofAdds);
for (const row of newProofs) {
  const tag = tagForId.get(row.result_id).tag;
  assert.deepEqual(
    [row.position, row.revision, row.status, row.generated_by, row.visibility, row.created_at, row.updated_at,
      row.created_by, row.updated_by, row.body_html_cache, row.generator_detail, row.reviewed_by,
      row.review_notes, row.understanding],
    [1, 1, "ai_generated", "gpt", "published", timestamp, timestamp,
      "codex", "codex", null, null, null, null, "unclear"],
    tag,
  );
  added.push(["proof", row]);
  render(row.body_tex, tag + " proof", row.result_id, row.id);
  if (["V225", "D228", "D229"].includes(tag)) {
    assert.ok(row.body_tex.startsWith(String.raw`\textbf{Idea.}`), tag);
  }
  if (tag === "V225") {
    assert.deepEqual([...row.body_tex.matchAll(/\\emph\{\(([a-f])\)\}/g)].map((hit) => hit[1]),
      ["a", "b", "c", "d", "e", "f"]);
  }
}

const untouchedRef = ({ source_result_id, source_proof_id }) => source_proof_id === null
  ? !rebuiltStatements.has(source_result_id) : !rebuiltProofs.has(source_proof_id);
assert.deepEqual(rows(db, "refs").filter(untouchedRef), rows(before, "refs").filter(untouchedRef));
assert.equal(rows(db, "refs").filter((row) => !untouchedRef(row)).length, refCount);
for (const { target_tag } of rows(db, "refs")) assert.ok(editor.byTag.has(target_tag), target_tag);
for (const [table, fields] of [
  ["sections", ["title", "intro_tex"]], ["results", ["title", "statement_tex"]], ["proofs", ["body_tex"]],
]) {
  for (const row of rows(db, table)) {
    for (const field of fields) {
      for (const { target } of findRefTargets(row[field])) {
        assert.ok(editor.byTag.has(target), `${table} ${row.id} ${field} → ${target}`);
      }
    }
  }
}
for (const tag of ["C4W2", "C4S2", "8JUA", "8JUF", "8JVH", "8JUD", "C3T2", "8JU7"]) {
  assert.doesNotMatch(tagged(db, "results", tag).statement_tex, /\bthresholds?\b/, tag);
}
console.log(`PASS: renderTex on ${texCount} changed or added fields, ${refCount} rebuilt edges, all reference targets resolve`);

let baselinesAdded = 0;
for (const [entity, old, row] of revised) {
  snapshot(db, entity, row);
  const saved = revision(before, entity, old);
  if (saved) {
    assert.deepEqual(revision(db, entity, old), saved, old.tag ?? old.id);
  } else {
    snapshot(db, entity, old);
    baselinesAdded += 1;
  }
}
for (const [entity, row] of added) snapshot(db, entity, row);
const history = rows(db, "revisions");
assert.deepEqual(history.filter((row) => row.operation_id !== operation), rows(before, "revisions"));
assert.equal(history.filter((row) => row.operation_id === operation).length,
  revised.length + added.length + baselinesAdded);
const changedTables = new Set(["sections", "results", "proofs", "tags", "refs", "revisions"]);
const tables = before.prepare("SELECT name FROM sqlite_schema WHERE type = 'table'").all();
for (const { name } of tables) {
  if (!changedTables.has(name)) assert.deepEqual(rows(db, name), rows(before, name), name);
}
console.log(`PASS: exact write scope, ${revised.length} revised and ${added.length} added entities, snapshots, caches and remarks`);

const drift = restore();
for (const [entity, row] of revised) {
  rejected(drift, `${entity} ${row.id}: changed revision`, () =>
    drift.prepare(`UPDATE ${entity}s SET revision = revision + 1 WHERE id = ?`).run(row.id));
  rejected(drift, `${entity} ${row.id}: newer history`, () =>
    drift.prepare("INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES (?, ?, ?, 'test', '{}')")
      .run(entity, String(row.id), row.revision + 1));
}
for (const tag of newTags) {
  rejected(drift, tag + " tag collision", () =>
    drift.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  rejected(drift, tag + " alias collision", () =>
    drift.prepare("INSERT INTO aliases (alias, tag) VALUES (?, '8JU4')").run(tag.toLowerCase()));
}
rejected(drift, "result slot collision", () => drift.exec("UPDATE results SET position = 8 WHERE tag = '8JVP'"));
rejected(drift, "changed ref", () => drift.prepare(
  "DELETE FROM refs WHERE id = (SELECT min(id) FROM refs WHERE source_proof_id IS NULL AND source_result_id = ?)",
).run(boundId));
rejected(drift, "missing rebuild setting", () => drift.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
rejected(drift, "newer rebuild history", () => drift.exec(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', 2, 'test', '{}')",
));
drift.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldSetting = setting(drift);
apply(drift);
assert.deepEqual({ ...setting(drift) }, { ...oldSetting, value: "1", revision: oldSetting.revision + 1 });
snapshot(drift, "setting", oldSetting);
snapshot(drift, "setting", setting(drift));
console.log("PASS: SQLite integrity, guard rollback on rerun and drift, and rebuild-flag update");

for (const connection of [before, db, drift]) connection.close();
