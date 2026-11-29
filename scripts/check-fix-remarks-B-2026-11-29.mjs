import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, findRefTargets, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const baseline = read("../backup-before-remark-threads-2026-11-29.sql");
const sql = read("./fix-remarks-B-2026-11-29.sql");
const partAPath = new URL("./fix-remarks-A-2026-11-29.sql", import.meta.url);
const operation = "fix-remarks-B-2026-11-29";
const timestamp = "2026-11-29 16:30:00";
const changed = new Map([["KD25", 239], ["KD27", 240], ["KE22", 245], ["KE26", 246], ["KE2A", 252]]);
const additions = [
  ["NA22", "KD27", "definition", 0, 1], ["NA23", "KD27", "motivation", 1, 2],
  ["NA24", "KE22", "definition", 0, 1], ["NA25", "KE2A", "definition", 0, 2],
];
const snapshotKeys = [
  "tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding",
];
const all = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);

function restore() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  db.exec(baseline);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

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

function checkIntegrity(db) {
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map(({ integrity_check }) => integrity_check), ["ok"]);
}

function checkGuard(db, label, setup = () => {}) {
  const count = db.prepare("SELECT count(*) AS n FROM write_guard");
  const before = count.get().n;
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  setup(db);
  assert.throws(() => db.exec(sql), /CHECK constraint failed: ok = 1/, label);
  assert.equal(db.isTransaction, false, label);
  assert.equal(count.get().n, before, label);
}

function history(db, entity, key, revision) {
  return db.prepare("SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
    .get(entity, key, revision);
}

function checkSnapshot(db, entity, row) {
  const key = entity === "result" ? String(row.id) : row.key;
  const saved = history(db, entity, key, row.revision);
  assert.ok(saved, entity + " " + key);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp]);
  const keys = entity === "result" ? snapshotKeys : ["key", "value"];
  const expected = Object.fromEntries(keys.map((name) => [name, row[name]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected);
}

const guardDb = restore();
for (const [tag] of additions) {
  assert.ok(tag.startsWith("N") && isTag(tag), tag);
  checkGuard(guardDb, tag + " tag collision", (db) =>
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  checkGuard(guardDb, tag + " alias collision", (db) =>
    db.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'KD25')").run(tag.toLowerCase()));
}
for (const [tag, id] of changed) {
  checkGuard(guardDb, tag + " wrong revision", (db) =>
    db.prepare("UPDATE results SET revision = revision + 1 WHERE id = ?").run(id));
  checkGuard(guardDb, tag + " newer history", (db) => db.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('result', ?, 2, 'guard-test', '{}')",
  ).run(String(id)));
}
checkGuard(guardDb, "missing rebuild setting", (db) => db.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));

const dropHistory = guardDb.prepare("DELETE FROM revisions WHERE entity = 'result' AND entity_key = ?");
const oldRows = [...changed].map(([tag, id]) => {
  dropHistory.run(String(id));
  return result(guardDb, tag);
});
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldRebuild = setting(guardDb, "needs_rebuild");
checkGuard(guardDb, "wrong rebuild revision", (db) =>
  db.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "newer rebuild history", (db) => db.prepare(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', ?, 'guard-test', '{}')",
).run(oldRebuild.revision + 1));
apply(guardDb, sql);
for (const row of oldRows) checkSnapshot(guardDb, "result", row);
checkSnapshot(guardDb, "setting", oldRebuild);
const rebuild = setting(guardDb, "needs_rebuild");
assert.deepEqual({ ...rebuild }, { ...oldRebuild, value: "1", revision: oldRebuild.revision + 1 });
checkSnapshot(guardDb, "setting", rebuild);
guardDb.close();

const db = restore();
const bookDb = {
  prepare: (statement) => db.prepare(statement),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
};
const beforeBook = await loadBook(bookDb, false);
const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
const before = new Map(tables.map(({ name }) => [name, all(db, name)]));
apply(db, sql);
checkIntegrity(db);
checkGuard(db, "rerun");
console.log("PASS: scratch SQLite apply, integrity, revision and collision guards, rollback, rerun and snapshot fallback");

const afterBook = await loadBook(bookDb, false);
const editorBook = await loadBook(bookDb, true);
const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const storedRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS NULL ORDER BY target_tag",
);
let refCount = 0;
for (const tag of [...changed.keys(), ...additions.map(([tag]) => tag)]) {
  const row = result(db, tag);
  checkSnapshot(db, "result", row);
  assert.deepEqual(renderTex(row.title, macros).warnings, [], tag + " title");
  const { html, refs, warnings } = renderTex(row.statement_tex, macros);
  assert.deepEqual(warnings, [], tag + " statement");
  assert.deepEqual(storedRefs.all(row.id).map(({ target_tag }) => target_tag), [...refs].sort(), tag);
  const linked = fillRefs(html, afterBook);
  for (const target of refs) assert.ok(linked.includes('href="/tag/' + target + '"'), tag + " links to " + target);
  refCount += refs.length;
}

for (const [tag, id] of changed) {
  const old = before.get("results").find((row) => row.id === id);
  const row = result(db, tag);
  assert.deepEqual([old.tag, old.revision], [tag, 1]);
  assert.notEqual(row.statement_tex, old.statement_tex, tag);
  assert.deepEqual({ ...row }, {
    ...old, title: tag === "KE26" ? "Technical bounds for sums over a lattice" : old.title,
    statement_tex: row.statement_tex, statement_html_cache: null, revision: old.revision + 1,
    updated_at: timestamp, updated_by: "codex",
  }, tag);
  const saved = history(db, "result", String(id), old.revision);
  assert.equal(JSON.parse(saved.snapshot_json).statement_tex, old.statement_tex, tag + " baseline snapshot");
}
const firstId = 1 + Math.max(...before.get("results").map(({ id }) => id),
  ...before.get("revisions").filter(({ entity }) => entity === "result").map(({ entity_key }) => Number(entity_key)));
for (const [index, [tag, parent, type, listed, offset]] of additions.entries()) {
  const { section_id } = result(db, parent);
  const row = result(db, tag);
  const tagRow = db.prepare("SELECT * FROM tags WHERE tag = ?").get(tag);
  assert.deepEqual({ ...tagRow }, { tag, kind: "result", created_at: timestamp });
  const lastPosition = Math.max(...before.get("results").filter((r) => r.section_id === section_id)
    .map(({ position }) => position));
  assert.deepEqual({ ...row }, {
    id: firstId + index, tag, type, title: row.title, statement_tex: row.statement_tex, statement_html_cache: null,
    section_id, position: lastPosition + offset, visibility: "published", state: "active", replaced_by_id: null,
    derived_from_proof_id: null, derived_from_proof_revision: null, revision: 1, created_at: timestamp,
    updated_at: timestamp, created_by: "codex", updated_by: "codex", listed, understanding: "unclear",
  });
  assert.equal(Boolean(afterBook.byTag.get(tag).number), Boolean(listed), tag);
  assert.equal(afterBook.resultsOf.get(section_id).some((entry) => entry.tag === tag), Boolean(listed), tag);
  assert.ok(editorBook.resultsOf.get(section_id).some((entry) => entry.tag === tag), tag);
}
for (const [tag, entry] of beforeBook.byTag) assert.equal(afterBook.byTag.get(tag).number, entry.number, tag);
const partBTags = new Set([...changed.keys(), ...additions.map(([tag]) => tag)]);
const partBResultIds = new Set([...partBTags].map((tag) => result(db, tag).id));
const keepRef = (row) => row.source_proof_id !== null || !partBResultIds.has(row.source_result_id);
const keep = {
  results: ({ tag }) => !partBTags.has(tag),
  tags: ({ tag }) => !partBTags.has(tag) || changed.has(tag),
  revisions: ({ operation_id }) => operation_id !== operation,
  refs: keepRef,
};
for (const [table, rows] of before) {
  const retain = keep[table] ?? (() => true);
  assert.deepEqual(all(db, table).filter(retain), rows.filter(retain), table);
}
assert.equal(all(db, "revisions").filter(({ operation_id }) => operation_id === operation).length, partBTags.size);
assert.equal(all(db, "refs").filter((row) => !keepRef(row)).length, refCount);
assert.equal(setting(db, "needs_rebuild").value, "1");
console.log("PASS: five revised statements, three unlisted definitions, one listed motivation, exact snapshots and unchanged remarks");
console.log("PASS: renderer matched " + refCount + " rebuilt refs with no TeX warnings and preserved reader numbering");

const reviewed = {
  KD25: ["C4W2 statement", "KD26 statement", "KF29 statement"],
  KD27: ["8JV2 statement", "KC29 statement", "KD24 statement", "KD26 statement", "KD26 statement",
    "KD28 statement", "KD28 proof 178", "KD28 proof 178", "KD29 statement"],
  KE22: ["KE23 statement", "KE24 statement"],
  KE26: ["KD26 proof 177(i)", "KE23 statement", "KE23 proof 180(i)", "KE23 proof 180(i)", "KE25 statement"],
  KE2A: [],
  BSE6: [],
};
const newIncoming = { KD27: ["NA23 statement"], KE22: ["NA25 statement"] };

function auditIncoming(results, proofs, refs, added = {}) {
  const tagsById = new Map(results.map(({ id, tag }) => [id, tag]));
  const sources = [
    ...results.flatMap(({ tag, statement_tex, title }) => [[tag + " statement", statement_tex], [tag + " title", title]]),
    ...proofs.map(({ id, result_id, body_tex }) => [tagsById.get(result_id) + " proof " + id, body_tex]),
    ...before.get("sections").flatMap(({ tag, intro_tex, title }) => [[tag + " intro", intro_tex], [tag + " title", title]]),
  ];
  const aliases = before.get("aliases");
  for (const [tag, entries] of Object.entries(reviewed)) {
    const targets = [tag, ...aliases.filter((row) => row.tag === tag).map(({ alias }) => alias)];
    const expected = [...entries, ...(added[tag] ?? [])].sort();
    const texMatches = sources.flatMap(([label, tex]) => {
      if (!targets.some((target) => tex.includes(target))) return [];
      return findRefTargets(tex).filter(({ target }) => targets.includes(target)).map(({ end }) =>
        label + (tex.slice(end).match(/^[}\]](\([ivx]+\))/)?.[1] ?? ""));
    });
    assert.deepEqual(texMatches.sort(), expected, tag + " incoming TeX");
    const refMatches = refs.filter(({ target_tag }) => targets.includes(target_tag))
      .map(({ source_result_id, source_proof_id }) => tagsById.get(source_result_id) +
        (source_proof_id === null ? " statement" : " proof " + source_proof_id));
    const expectedRefs = [...new Set(expected.map((label) => label.replace(/\([ivx]+\)$/, "")))].sort();
    assert.deepEqual(refMatches.sort(), expectedRefs, tag + " incoming refs");
  }
}
auditIncoming(before.get("results"), before.get("proofs"), before.get("refs"));
auditIncoming(all(db, "results"), all(db, "proofs"), all(db, "refs"), newIncoming);
assert.ok(result(db, "KE26").statement_tex.endsWith(before.get("results").find(({ tag }) => tag === "KE26").statement_tex));
assert.match(result(db, "KD27").statement_tex, /\\cite\[Section 4\.3\]\{Zhang\}/);
console.log("PASS: incoming TeX and refs audited, including all three KE26(i) citations and the KD27 alias");
db.close();

function combinedState(db) {
  const results = db.prepare("SELECT * FROM results ORDER BY tag").all();
  const proofs = db.prepare("SELECT * FROM proofs ORDER BY position, id").all();
  const tagsById = new Map(results.map(({ id, tag }) => [id, tag]));
  const proofKeys = new Map(proofs.map(({ id, result_id, position }) => [id, tagsById.get(result_id) + "/" + position]));
  return {
    results: results.map(({ id, ...row }) => row),
    proofs: proofs.map(({ id, result_id, ...row }) => [proofKeys.get(id), row])
      .sort(([left], [right]) => left.localeCompare(right)),
    refs: all(db, "refs").map(({ source_result_id, source_proof_id, target_tag }) =>
      [tagsById.get(source_result_id), proofKeys.get(source_proof_id) ?? "", target_tag].join("\t")).sort(),
    settings: all(db, "settings"),
  };
}

if (existsSync(partAPath)) {
  const partA = readFileSync(partAPath, "utf8");
  const aThenB = restore();
  apply(aThenB, partA);
  apply(aThenB, sql);
  const bThenA = restore();
  apply(bThenA, sql);
  apply(bThenA, partA);
  for (const combined of [aThenB, bThenA]) {
    checkIntegrity(combined);
    assert.deepEqual(all(combined, "ai_remarks"), before.get("ai_remarks"));
    for (const [tag, parent] of additions) {
      const row = result(combined, tag);
      assert.equal(row.section_id, result(combined, parent).section_id, tag);
      assert.equal(combined.prepare("SELECT count(*) AS n FROM results WHERE section_id = ? AND position = ?")
        .get(row.section_id, row.position).n, 1, tag + " unique position");
    }
    for (const tag of partBTags) checkSnapshot(combined, "result", result(combined, tag));
  }
  assert.deepEqual(combinedState(aThenB), combinedState(bThenA));
  aThenB.close();
  bThenA.close();
  console.log("PASS: A then B and B then A on scratch SQLite, with distinct new positions and equivalent results");
} else {
  console.log("SKIP: A then B and B then A require scripts/fix-remarks-A-2026-11-29.sql");
}
