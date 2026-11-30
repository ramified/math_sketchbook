import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, parseBibliography, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";
import { resultBlock } from "../src/views/reader.ts";

const operation = "divisibility-examples-2026-11-30";
const timestamp = "2026-11-30 18:00:00";
const file = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");
const patch = read(`./${operation}.sql`);
const exportPath = `../backup-before-${operation}.sql`;
const hasExport = existsSync(file(exportPath));
const backup = read(hasExport ? exportPath : "../backup-before-remarks-38-43-2026-11-30.sql");
const motivationTag = "Q7MN";
const positionChanges = new Map([["Q7MP", 5], ["Q7MQ", 6], ["Q7MR", 7], ["Y22F", 3]]);
const examples = new Map([
  ["Y22S", "A parallelogram on grid paper"],
  ["Y22T", "Forced factors of $3$."],
  ["Y22U", "The count at budget $81$."],
  ["Y22V", "Two vectors on grid paper"],
]);
const sections = [
  { tag: "Q7MK", number: "2.3", outline: ["Q7MN", "Y22S", "Y22T", "Y22U", "Q7MP", "Q7MQ", "Q7MR"] },
  { tag: "Y224", number: "4.1", outline: ["Y22E", "Y22V", "Y22F"] },
];
const figure = "/static/figures/grid-paper-parallelogram.svg";
const pointer = String.raw`See \ref{Y22S}, \ref{Y22T}, and \ref{Y22U} for three computations illustrating the ramp.`;
const stamp = { updated_at: timestamp, updated_by: "codex" };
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
  if (!hasExport) {
    // Reconstruct the post-remarks state in scratch SQLite when the live export is unavailable.
    apply(db, read("./remarks-38-43-2026-11-30.sql"));
    apply(db, read("./remark-replies-38-43-2026-11-30.sql"));
  }
  return db;
}

const rows = (db, table) => db.prepare(`SELECT * FROM "${table}" ORDER BY rowid`).all();
const tagged = (db, table, tag) => db.prepare(`SELECT * FROM ${table} WHERE tag = ?`).get(tag);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const getRevision = (db, entity, row) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);

function checkSnapshot(db, entity, row) {
  const label = `${entity} ${row.tag ?? row.id ?? row.key}, revision ${row.revision}`;
  const saved = getRevision(db, entity, row);
  assert.ok(saved, label);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp], label);
  const expected = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected, label);
}

function rejected(db, label, setup = () => {}) {
  const beforeGuard = rows(db, "write_guard");
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  try {
    setup();
    assert.throws(() => db.exec(patch), /CHECK constraint failed: ok = 1/, label);
    assert.equal(db.isTransaction, false, label);
    assert.deepEqual(rows(db, "write_guard"), beforeGuard, label);
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
  }
}

console.log(hasExport
  ? "Baseline: live-export SQL backup"
  : "Baseline: local pre-remarks backup with remarks 38–43 and replies replayed (live export unavailable)");
const before = restore();
const db = restore();
apply(db, patch);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");

const bookDb = {
  prepare: (sql) => db.prepare(sql),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
};
const book = await loadBook(bookDb, false);
const editor = await loadBook(bookDb, true);
const resultLocations = new Map();
for (const { tag, number, outline } of sections) {
  const section = tagged(db, "sections", tag);
  assert.equal(book.byTag.get(tag).number, number);
  const expected = outline.map((resultTag, index) => ({ tag: resultTag, position: index + 1, listed: 1 }));
  assert.deepEqual(db.prepare("SELECT tag, position, listed FROM results WHERE section_id = ? ORDER BY position")
    .all(section.id).map((row) => ({ ...row })), expected);
  assert.deepEqual(book.resultsOf.get(section.id).map(({ tag }) => tag), outline);
  assert.deepEqual(editor.resultsOf.get(section.id).map(({ tag }) => tag), outline);
  for (const { tag: resultTag, position } of expected) {
    resultLocations.set(resultTag, { section_id: section.id, position });
  }
  console.log(`PASS: §${number} listed outline — ${outline.join(" ")}`);
}
for (const tag of examples.keys()) assert.match(book.byTag.get(tag).label, /^Example /);

const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const bibliography = new Set(parseBibliography(setting(db, "bibliography").value).map(({ key }) => key));
const actualRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
let texCount = 0;
let rebuiltRefs = 0;
function render(tex, label, resultId, proofId = null) {
  const { html, warnings, refs } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const tag of refs) {
    assert.ok(book.byTag.has(tag) && filled.includes(`href="/tag/${tag}"`), `${label} → ${tag}`);
  }
  for (const [, encoded] of filled.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    assert.ok(bibliography.has(decodeURIComponent(encoded)), `${label} → ${encoded}`);
  }
  if (resultId !== undefined) {
    assert.deepEqual(actualRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
    rebuiltRefs += refs.length;
  }
  texCount++;
  return html;
}

let snapshots = 0;
const oldResults = rows(before, "results");
for (const old of oldResults) {
  const row = tagged(db, "results", old.tag);
  const updates = {};
  if (old.tag === motivationTag) updates.statement_tex = `${old.statement_tex}\n\n${pointer}`;
  if (positionChanges.has(old.tag)) updates.position = positionChanges.get(old.tag);
  if (Object.keys(updates).length) {
    Object.assign(updates, stamp, { revision: old.revision + 1, statement_html_cache: null });
    const baseline = getRevision(before, "result", old);
    if (baseline) {
      assert.deepEqual(getRevision(db, "result", old), baseline, old.tag);
    } else {
      checkSnapshot(db, "result", old);
      snapshots++;
    }
    checkSnapshot(db, "result", row);
    snapshots++;
    render(row.statement_tex, row.tag, row.tag === motivationTag ? row.id : undefined);
  }
  assert.deepEqual({ ...row }, { ...old, ...updates }, old.tag);
}

const newResults = rows(db, "results").slice(oldResults.length);
assert.deepEqual(newResults.map(({ tag }) => tag), [...examples.keys()]);
assert.deepEqual(rows(db, "tags").filter(({ tag }) => !examples.has(tag)), rows(before, "tags"));
assert.equal(rows(db, "tags").length, rows(before, "tags").length + examples.size);
const oldProofs = rows(before, "proofs");
assert.deepEqual(rows(db, "proofs").slice(0, oldProofs.length), oldProofs);
const newProofs = rows(db, "proofs").slice(oldProofs.length);
assert.deepEqual(newProofs.map(({ result_id }) => result_id), newResults.map(({ id }) => id));

for (const [index, row] of newResults.entries()) {
  const { tag } = row;
  assert.ok(tag.startsWith("Y") && isTag(tag), tag);
  assert.equal(tagged(before, "tags", tag), undefined);
  assert.equal(before.prepare("SELECT tag FROM aliases WHERE alias = ? COLLATE NOCASE").get(tag), undefined);
  assert.deepEqual({ ...tagged(db, "tags", tag) }, { tag, kind: "result", created_at: timestamp });
  assert.deepEqual({ ...row }, {
    id: 313 + index, tag, type: "example", title: examples.get(tag), statement_tex: row.statement_tex,
    ...resultLocations.get(tag), listed: 1, state: "active", visibility: "published",
    statement_html_cache: null, revision: 1, created_at: timestamp, created_by: "codex", ...stamp,
    understanding: "unclear", replaced_by_id: null, derived_from_proof_id: null, derived_from_proof_revision: null,
  });
  const proof = newProofs[index];
  assert.deepEqual({ ...proof }, {
    id: 202 + index, result_id: row.id, position: 1, body_tex: proof.body_tex, body_html_cache: null,
    status: "ai_generated", generated_by: "gpt", generator_detail: null, generation_run_id: null,
    reviewed_by: null, review_notes: null, visibility: "published", revision: 1,
    created_at: timestamp, created_by: "codex", ...stamp, understanding: "unclear",
  });
  checkSnapshot(db, "result", row);
  checkSnapshot(db, "proof", proof);
  snapshots += 2;
  render(row.title, `${tag} title`);
  const statementHtml = render(row.statement_tex, `${tag} statement`, row.id);
  const proofHtml = render(proof.body_tex, `${tag} proof`, row.id, proof.id);
  const ctx = { book, macros, settings: { fold_drafts: setting(db, "fold_drafts").value } };
  const block = await resultBlock(ctx, { ...row, statement_html_cache: statementHtml },
    [{ ...proof, body_html_cache: proofHtml }]);
  assert.match(block.value, /<details class="proof(?: draft-proof)?"><summary>/, tag);
  if (tag === "Y22S") {
    assert.ok(proofHtml.includes(`<figure class="tex-figure"><img src="${figure}" alt="The unit square`), tag);
    assert.match(read(`../public${figure}`), /^<svg\b/, tag);
  }
}

const newIds = new Set(newResults.map(({ id }) => id));
const motivationId = tagged(db, "results", motivationTag).id;
const untouchedRef = ({ source_result_id, source_proof_id }) => !newIds.has(source_result_id)
  && !(source_result_id === motivationId && source_proof_id === null);
assert.deepEqual(rows(db, "refs").filter(untouchedRef), rows(before, "refs").filter(untouchedRef));
assert.equal(rows(db, "refs").filter((row) => !untouchedRef(row)).length, rebuiltRefs);
for (const { target_tag } of rows(db, "refs")) assert.ok(editor.byTag.has(target_tag), target_tag);
console.log(`PASS: renderTex on ${texCount} fields, ${rebuiltRefs} rebuilt edges, bibliography, figure and folded proofs`);

const flagBefore = setting(before, "needs_rebuild");
const flagAfter = setting(db, "needs_rebuild");
assert.deepEqual({ ...flagAfter }, { ...flagBefore, value: "1", revision: flagBefore.revision + Number(flagBefore.value !== "1") });
if (flagBefore.value !== "1") {
  if (!getRevision(before, "setting", flagBefore)) {
    checkSnapshot(db, "setting", flagBefore);
    snapshots++;
  }
  checkSnapshot(db, "setting", flagAfter);
  snapshots++;
}
const history = rows(db, "revisions");
assert.deepEqual(history.filter((row) => row.operation_id !== operation), rows(before, "revisions"));
assert.equal(history.filter((row) => row.operation_id === operation).length, snapshots);

const schema = (connection) => connection.prepare("SELECT * FROM sqlite_schema ORDER BY name").all();
assert.deepEqual(schema(db), schema(before));
const checkedTables = new Set(["results", "proofs", "tags", "refs", "revisions"]);
for (const { name, type } of schema(before)) {
  if (type !== "table" || checkedTables.has(name)) continue;
  const untouchedRows = (connection) => rows(connection, name).filter(({ key }) => name !== "settings" || key !== "needs_rebuild");
  assert.deepEqual(untouchedRows(db), untouchedRows(before), name);
}
console.log(`PASS: exact write scope, 5 revised results, 4 added results and 4 added proofs, ${snapshots} snapshots, caches and remarks`);

rejected(db, "rerun");
const drift = restore();
for (const tag of [motivationTag, ...positionChanges.keys()]) {
  rejected(drift, `${tag} changed revision`, () =>
    drift.prepare("UPDATE results SET revision = revision + 1 WHERE tag = ?").run(tag));
}
for (const tag of examples.keys()) {
  rejected(drift, `${tag} tag collision`, () =>
    drift.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  rejected(drift, `${tag} alias collision`, () =>
    drift.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'Q7MK')").run(tag.toLowerCase()));
}
for (const { tag, outline } of sections) {
  const { section_id } = resultLocations.get(outline[0]);
  rejected(drift, `occupied slot in ${tag}`, () =>
    drift.prepare("UPDATE results SET section_id = ?, position = ? WHERE tag = '8JU9'").run(section_id, outline.length));
}
rejected(drift, "Y22E moved", () => drift.exec("UPDATE results SET position = 0 WHERE tag = 'Y22E'"));
rejected(drift, "changed refs", () => drift.exec("DELETE FROM refs WHERE id = 846"));
rejected(drift, "missing rebuild flag", () => drift.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
rejected(drift, "newer rebuild history", () => drift.exec(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', 2, 'test', '{}')",
));
drift.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const offFlag = setting(drift, "needs_rebuild");
const offHistory = getRevision(drift, "setting", offFlag);
apply(drift, patch);
assert.deepEqual({ ...setting(drift, "needs_rebuild") }, { ...offFlag, value: "1", revision: offFlag.revision + 1 });
if (offHistory) assert.deepEqual(getRevision(drift, "setting", offFlag), offHistory);
else checkSnapshot(drift, "setting", offFlag);
checkSnapshot(drift, "setting", setting(drift, "needs_rebuild"));
console.log("PASS: SQLite integrity, guard rollback on rerun and drift, and rebuild-flag update");

for (const connection of [before, db, drift]) connection.close();
