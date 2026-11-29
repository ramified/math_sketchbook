import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, findRefTargets, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const baseline = read("../backup-before-ai-remarks-deploy-2026-11-29.sql");
const sql = read("./fix-remarks-1-5-2026-11-29.sql");
const operation = "fix-remarks-1-5-2026-11-29";
const timestamp = "2026-11-29 14:00:00";
const newTag = "KA28";
const fields = {
  result: { table: "results", tex: "statement_tex", cache: "statement_html_cache",
    keys: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"] },
  proof: { table: "proofs", tex: "body_tex", cache: "body_html_cache",
    keys: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
      "review_notes", "position", "understanding"] },
  setting: { keys: ["key", "value"] },
};
const changed = [
  ["result", 116, "8JS3", 7], ["result", 213, "KA22", 1], ["result", 218, "KA24", 1],
  ["result", 215, "KA25", 1], ["proof", 104, "8JS3", 6],
];

function restore() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  db.exec(baseline);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

function apply(db) {
  db.exec("BEGIN");
  try {
    db.exec(sql);
    db.exec("COMMIT");
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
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

function history(db, entity, row) {
  return db.prepare("SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
    .get(entity, row.key ?? String(row.id), row.revision);
}

function checkSnapshot(db, entity, row) {
  const saved = history(db, entity, row);
  assert.ok(saved, entity + " " + (row.key ?? row.id));
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp]);
  const snapshot = Object.fromEntries(fields[entity].keys.map((key) => [key, row[key]]));
  if (entity === "result") {
    snapshot.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), snapshot);
}

const byId = (db, table, id) => db.prepare("SELECT * FROM " + table + " WHERE id = ?").get(id);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const guardDb = restore();
checkGuard(guardDb, "new tag collision", (db) =>
  db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(newTag));
for (const [entity, id, tag, revision] of changed) {
  checkGuard(guardDb, tag + " " + entity + " wrong revision", (db) =>
    db.prepare("UPDATE " + fields[entity].table + " SET revision = revision + 1 WHERE id = ?").run(id));
  checkGuard(guardDb, tag + " " + entity + " newer history", (db) => db.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES (?, ?, ?, 'guard-test', '{}')",
  ).run(entity, String(id), revision + 1));
}
checkGuard(guardDb, "missing rebuild setting", (db) => db.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));

// Exercise baseline snapshot insertion independently of history already present in the dump.
const dropHistory = guardDb.prepare("DELETE FROM revisions WHERE entity = ? AND entity_key = ?");
const oldRows = changed.map(([entity, id]) => {
  dropHistory.run(entity, String(id));
  return [entity, byId(guardDb, fields[entity].table, id)];
});
dropHistory.run("setting", "needs_rebuild");
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldRebuild = setting(guardDb, "needs_rebuild");
checkGuard(guardDb, "wrong rebuild revision", (db) =>
  db.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "newer rebuild history", (db) => db.prepare(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', ?, 'guard-test', '{}')",
).run(oldRebuild.revision + 1));
apply(guardDb);
for (const [entity, row] of oldRows) checkSnapshot(guardDb, entity, row);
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
const allRows = (table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const before = new Map(tables.map(({ name }) => [name, allRows(name)]));
apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map(({ integrity_check }) => integrity_check), ["ok"]);
checkGuard(db, "rerun");
console.log("PASS: scratch SQLite apply, foreign keys, integrity, guard rollback, rerun and snapshot fallback");

const afterBook = await loadBook(bookDb, false);
const editorBook = await loadBook(bookDb, true);
const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const storedRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
function checkTex(label, tex, resultId, proofId = null) {
  const { html, refs, warnings } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  if (resultId !== undefined) {
    assert.deepEqual(storedRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
  }
  const linked = fillRefs(html, afterBook);
  for (const target of refs) {
    assert.ok(afterBook.byTag.has(target), label + " targets " + target);
    assert.ok(linked.includes('href="/tag/' + target + '"'), label + " links to " + target);
  }
  return { html, refCount: refs.length };
}

let refCount = 0;
let figureHtml;
for (const [entity, id, tag, revision] of changed) {
  const { table, tex, cache } = fields[entity];
  const old = before.get(table).find((row) => row.id === id);
  const row = byId(db, table, id);
  const label = tag + " " + entity;
  assert.equal(old.revision, revision, label);
  assert.equal(entity === "result" ? old.tag : byId(db, "results", old.result_id).tag, tag);
  assert.notEqual(row[tex], old[tex], label);
  assert.deepEqual({ ...row }, { ...old, [tex]: row[tex], [cache]: null, revision: revision + 1,
    updated_at: timestamp, updated_by: "codex" }, label);
  const savedBaseline = history(db, entity, old);
  assert.ok(savedBaseline, label);
  assert.equal(JSON.parse(savedBaseline.snapshot_json)[tex], old[tex], label);
  checkSnapshot(db, entity, row);
  const rendered = checkTex(label, row[tex], entity === "result" ? id : row.result_id, entity === "proof" ? id : null);
  refCount += rendered.refCount;
  if (tag === "KA24") figureHtml = rendered.html;
}

const example = db.prepare("SELECT * FROM results WHERE tag = ?").get(newTag);
const ka25 = byId(db, "results", 215);
const tagRow = db.prepare("SELECT * FROM tags WHERE tag = ?").get(newTag);
assert.ok(isTag(newTag));
assert.deepEqual({ ...tagRow }, { tag: newTag, kind: "result", created_at: timestamp });
assert.deepEqual({ ...example }, {
  id: 1 + Math.max(...before.get("results").map(({ id }) => id),
    ...before.get("revisions").filter(({ entity }) => entity === "result").map(({ entity_key }) => Number(entity_key))),
  tag: newTag, type: "example", title: "Saturation in $\\Z^2$", statement_tex: example.statement_tex,
  statement_html_cache: null, section_id: ka25.section_id,
  position: 1 + Math.max(...before.get("results").filter(({ section_id }) => section_id === ka25.section_id)
    .map(({ position }) => position)),
  visibility: "published", state: "active", replaced_by_id: null, derived_from_proof_id: null,
  derived_from_proof_revision: null, revision: 1, created_at: timestamp, updated_at: timestamp,
  created_by: "codex", updated_by: "codex", listed: 0, understanding: "unclear",
});
checkSnapshot(db, "result", example);
checkTex(newTag + " title", example.title);
refCount += checkTex(newTag + " statement", example.statement_tex, example.id).refCount;
assert.equal(afterBook.byTag.get(newTag).number, "");
assert.ok(!afterBook.resultsOf.get(ka25.section_id).some(({ tag }) => tag === newTag));
assert.ok(editorBook.resultsOf.get(ka25.section_id).some(({ tag }) => tag === newTag));
for (const [tag, entry] of beforeBook.byTag) assert.deepEqual(afterBook.byTag.get(tag), entry, tag);

const changedStatements = new Set(changed.filter(([e]) => e === "result").map(([, id]) => id));
const changedProofs = new Set(changed.filter(([e]) => e === "proof").map(([, id]) => id));
const keepRef = (row) => row.source_proof_id === null
  ? !changedStatements.has(row.source_result_id) && row.source_result_id !== example.id
  : !changedProofs.has(row.source_proof_id);
const unchanged = {
  results: ({ id }) => !changedStatements.has(id) && id !== example.id,
  proofs: ({ id }) => !changedProofs.has(id),
  tags: ({ tag }) => tag !== newTag,
  revisions: ({ operation_id }) => operation_id !== operation,
  refs: keepRef,
};
for (const [table, rows] of before) {
  const keep = unchanged[table] ?? (() => true);
  assert.deepEqual(allRows(table).filter(keep), rows.filter(keep), table);
}
assert.equal(allRows("refs").filter((row) => !keepRef(row)).length, refCount);
assert.equal(allRows("revisions").filter(({ operation_id }) => operation_id === operation).length, changed.length + 1);
assert.equal(setting(db, "needs_rebuild").value, "1");
console.log("PASS: four revised statements, one revised proof, one unlisted example, exact snapshots and unchanged ai_remarks");
console.log("PASS: renderer matched " + refCount + " rebuilt refs with no TeX warnings and unchanged reader numbering");

const reviewed = {
  "8JS3": ["8JS6 statement", "8JS9 statement", "8JT2 proof 109", "8JT3 proof 110",
    "8JUD proof 117", "8JVD proof 134", "8JV3 statement"],
  KA22: ["KA23 statement", "KA25 statement", "KA26 statement", "KB22 statement", "KE26 statement"],
  KA23: ["KA27 proof 165(ii)", "KB2B proof 167(ii)", "KE23 proof 180(ii)"],
  KA24: ["KA22 statement", "KA27 statement", "KB2E statement", "KE28 statement", "KE28 statement"],
  KA25: ["KA27 proof 165", "KA27 statement", "KB25 statement", "KB28 proof 169", "KC28 proof 175", "KA28 statement"],
};
const incoming = (results, proofs) => [
  ...results.flatMap(({ tag, statement_tex, title }) => [[tag + " statement", statement_tex], [tag + " title", title]]),
  ...proofs.map(({ id, result_id, body_tex }) => [results.find((row) => row.id === result_id).tag + " proof " + id, body_tex]),
  ...before.get("sections").flatMap(({ tag, intro_tex, title }) => [[tag + " intro", intro_tex], [tag + " title", title]]),
];
function incomingTex(target, sources) {
  const aliases = before.get("aliases").filter(({ tag }) => tag === target).map(({ alias }) => alias);
  const targets = [target, ...aliases];
  return sources.flatMap(([source, tex]) => {
    if (!targets.some((tag) => tex.includes(tag))) return [];
    return findRefTargets(tex).filter((hit) => targets.includes(hit.target)).map(({ end }) => {
      const part = tex.slice(end).match(/^[}\]](\([ivx]+\))/)?.[1] ?? "";
      return source + part;
    });
  }).sort();
}
function incomingRefs(target, results, refs) {
  return refs.filter(({ target_tag }) => target_tag === target)
    .map(({ source_result_id, source_proof_id }) =>
      results.find(({ id }) => id === source_result_id).tag +
      (source_proof_id === null ? " statement" : " proof " + source_proof_id)).sort();
}
const beforeSources = incoming(before.get("results"), before.get("proofs"));
const afterResults = allRows("results");
const afterSources = incoming(afterResults, allRows("proofs"));
for (const [target, expected] of Object.entries(reviewed)) {
  const asRows = (entries) => [...new Set(entries.map((source) => source.replace(/\([ivx]+\)$/, "")))].sort();
  const old = target === "KA23" ? [...expected, "KA22 statement"] :
    expected.filter((source) => source !== "KA28 statement");
  assert.deepEqual(incomingTex(target, beforeSources), old.sort(), target + " baseline TeX");
  assert.deepEqual(incomingRefs(target, before.get("results"), before.get("refs")), asRows(old), target + " baseline refs");
  assert.deepEqual(incomingTex(target, afterSources), expected.sort(), target + " revised TeX");
  assert.deepEqual(incomingRefs(target, afterResults, allRows("refs")), asRows(expected), target + " revised refs");
}
const ka23 = db.prepare("SELECT * FROM results WHERE tag = 'KA23'").get();
assert.equal(ka23.state, "active");
assert.ok(ka23.statement_tex.includes("\\item[(ii)]"));
console.log("PASS: audited incoming TeX and refs for all five existing tags, including the three KA23(ii) citations");

assert.match(figureHtml, /<div class="center">.*?A fundamental parallelogram.*?<\/div>\s*<figure class="tex-figure"><img src="\/static\/figures\/hexagonal-lattice-a2\.svg" alt="[^"]+" style="width:100%"/s);
const svg = read("../public/static/figures/hexagonal-lattice-a2.svg");
assert.match(svg, /<svg [^>]*width="500"/);
assert.match(svg, /@media \(prefers-color-scheme: dark\)/);
const [, coordinates] = svg.match(/<polygon class="cell" points="([^"]+)"/);
const [[x0, y0], [x1, y1], [x12, y12], [x2, y2]] = coordinates.split(" ").map(
  (point) => point.split(",").map(Number),
);
const scale = (x1 - x0) / Math.SQRT2;
assert.equal(y1, y0);
assert.ok(Math.abs((x2 - x0) / scale - 1 / Math.SQRT2) < 0.001);
assert.ok(Math.abs((y0 - y2) / scale - Math.sqrt(3 / 2)) < 0.001);
assert.ok(Math.abs(x12 + x0 - x1 - x2) < 0.02 && Math.abs(y12 + y0 - y1 - y2) < 0.02);
assert.ok(Math.abs((x1 - x0) * (y0 - y2) / scale ** 2 - Math.sqrt(3)) < 0.001);
assert.equal([...svg.matchAll(/<line class="vector" /g)].length, 2);
console.log("PASS: KA24 centered figure markup and SVG basis, parallelogram and area sqrt(3)");
db.close();
