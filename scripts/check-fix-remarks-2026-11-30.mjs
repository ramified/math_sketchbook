import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, findRefTargets, parseBibliography, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const operation = "fix-remarks-2026-11-30";
const timestamp = "2026-11-30 23:00:00";
const file = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");
const backup = read(`../backup-before-${operation}.sql`);
const patch = read(`./${operation}.sql`);
const stamp = { updated_at: timestamp, updated_by: "codex" };

const outlines = {
  WJQV: ["2.2", "GCHB F22B 9DWZ 6HEC 9QGA! 3QUC 9KTS ZFM6 4Y6Q"],
  Q7MK: ["2.3", "Q7MN Y22S Y22T Y22U Q7MP Q7MQ Q7MR"],
  "8JV7": ["3.3", "8JVC 8JVP 8JVQ Y22H 8JU9 Y22D 8JVM! 8JVD"],
  "8JU3": ["4.2", "Y22J! Y22K! C4S2 8JV2 8JU8!"],
  "8JU4": ["4.3", "Y22M C4W2 F22A Y22N Y22P 8JUC Y22Q 8JUA Y22R 8JUB!"],
};
const introEdits = new Set(["8JU4", "WJQV"]);
const statementEdits = new Set(["8JV2", "Y22M", "Y22N", "Y22H", "8JU9", "Q7MN", "Y22S", "Y22T", "Y22U"]);
const draftProofs = new Map([[202, "Y22S"], [203, "Y22T"], [204, "Y22U"]]);
const additions = {
  F22A: { id: 317, type: "definition", title: String.raw`The divisibility gain $\Gamma$` },
  F22B: { id: 318, type: "motivation", title: "Why the lemniscate" },
};
const snapshotKeys = {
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

function rejected(db, label, setup = () => {}) {
  const oldGuard = rows(db, "write_guard");
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  try {
    setup();
    assert.throws(() => db.exec(patch), /CHECK constraint failed: ok = 1/, label);
    assert.equal(db.isTransaction, false, label);
    assert.deepEqual(rows(db, "write_guard"), oldGuard, label);
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
  }
}

const rows = (db, table) => db.prepare(`SELECT * FROM "${table.replaceAll('"', '""')}" ORDER BY rowid`).all();
const byId = (db, table, id) => db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
const tagged = (db, table, tag) => db.prepare(`SELECT * FROM ${table} WHERE tag = ?`).get(tag);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const revision = (db, entity, row) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);

function checkSnapshot(db, entity, row) {
  const label = `${entity} ${row.tag ?? row.id ?? row.key}, revision ${row.revision}`;
  const saved = revision(db, entity, row);
  assert.ok(saved, label);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp], label);
  const expected = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected, label);
}

const before = restore();
const db = restore();
apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
assert.equal(setting(db, "needs_rebuild").value, "1");

const bookDb = {
  prepare: (sql) => db.prepare(sql),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
};
const book = await loadBook(bookDb, false);
const editor = await loadBook(bookDb, true);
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
  assert.deepEqual(editor.resultsOf.get(section.id).map(({ tag }) => tag), expected.map(({ tag }) => tag));
  assert.deepEqual(book.resultsOf.get(section.id).map(({ tag }) => tag),
    expected.filter(({ listed }) => listed).map(({ tag }) => tag));
  for (const { tag, position, listed } of expected) {
    positions.set(tag, { section_id: section.id, position, listed });
    assert.equal(Boolean(book.byTag.get(tag).number), Boolean(listed), tag);
  }
}
console.log("PASS: contiguous outlines in sections 2.2, 2.3, 3.3, 4.2 and 4.3");

const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const bibliography = new Set(parseBibliography(setting(db, "bibliography").value).map(({ key }) => key));
const refTargets = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
const rebuiltStatements = new Set();
const rebuiltProofs = new Set();
let texCount = 0;
let refCount = 0;
function checkRender(tex, label, resultId, proofId = null) {
  const { html, warnings, refs } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const { target } of findRefTargets(tex)) {
    assert.ok(book.byTag.has(target) && filled.includes(`href="/tag/${target}"`), `${label} → ${target}`);
  }
  for (const [, citation] of filled.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    assert.ok(bibliography.has(decodeURIComponent(citation)), `${label} → ${citation}`);
  }
  if (resultId !== undefined) {
    assert.deepEqual(refTargets.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
    if (proofId === null) rebuiltStatements.add(resultId);
    else rebuiltProofs.add(proofId);
    refCount += refs.length;
  }
  texCount++;
  return filled;
}

const revised = [];
function checkUpdate(entity, old, row, updates, cache) {
  const label = old.tag ?? old.id;
  assert.ok(row, label);
  if (Object.entries(updates).some(([key, value]) => value !== old[key])) {
    Object.assign(updates, stamp, { revision: old.revision + 1, [cache]: null });
    revised.push([entity, old, row]);
  }
  assert.deepEqual({ ...row }, { ...old, ...updates }, label);
}

const oldSections = rows(before, "sections");
for (const old of oldSections) {
  const row = byId(db, "sections", old.id);
  const updates = {};
  if (introEdits.has(old.tag)) {
    assert.notEqual(row.intro_tex, old.intro_tex, old.tag);
    updates.intro_tex = row.intro_tex;
    checkRender(row.intro_tex, `${row.tag} intro`);
  }
  checkUpdate("section", old, row, updates, "intro_html_cache");
}
assert.equal(rows(db, "sections").length, oldSections.length);

const oldResults = rows(before, "results");
const figure = "/static/figures/grid-paper-parallelogram.svg";
for (const old of oldResults) {
  const row = byId(db, "results", old.id);
  const updates = { ...positions.get(old.tag) };
  if (statementEdits.has(old.tag)) {
    assert.notEqual(row.statement_tex, old.statement_tex, old.tag);
    updates.statement_tex = row.statement_tex;
  }
  if (statementEdits.has(old.tag) || (updates.position !== undefined && updates.position !== old.position)) {
    const html = checkRender(row.statement_tex, row.tag, row.id);
    if (old.tag === "Y22S") {
      assert.ok(html.includes(`src="${figure}"`));
      assert.ok(existsSync(file(`../public${figure}`)));
    }
  }
  checkUpdate("result", old, row, updates, "statement_html_cache");
}

const newTags = Object.keys(additions);
const newResults = rows(db, "results").filter(({ id }) => !oldResults.some((row) => row.id === id));
assert.deepEqual(newResults.map(({ tag }) => tag), newTags);
const oldTags = rows(before, "tags");
assert.deepEqual(rows(db, "tags").filter(({ tag }) => !newTags.includes(tag)), oldTags);
assert.equal(rows(db, "tags").length, oldTags.length + newTags.length);
for (const row of newResults) {
  const tag = row.tag;
  assert.ok(tag.startsWith("F") && isTag(tag), tag);
  assert.equal(before.prepare("SELECT 1 FROM tags WHERE tag = ? COLLATE NOCASE").get(tag), undefined);
  assert.equal(before.prepare("SELECT 1 FROM aliases WHERE alias = ? COLLATE NOCASE").get(tag), undefined);
  assert.deepEqual({ ...tagged(db, "tags", tag) }, { tag, kind: "result", created_at: timestamp });
  assert.ok(row.statement_tex.trim(), tag);
  assert.deepEqual({ ...row }, {
    ...additions[tag], ...positions.get(tag), ...stamp, tag, statement_tex: row.statement_tex,
    state: "active", visibility: "published", replaced_by_id: null, derived_from_proof_id: null,
    derived_from_proof_revision: null, statement_html_cache: null, revision: 1,
    created_at: timestamp, created_by: "codex", understanding: "unclear",
  });
  checkRender(row.title, `${tag} title`);
  checkRender(row.statement_tex, tag, row.id);
}

const oldProofs = rows(before, "proofs");
for (const old of oldProofs) {
  const row = byId(db, "proofs", old.id);
  const updates = {};
  if (draftProofs.has(old.id)) {
    const tag = draftProofs.get(old.id);
    assert.equal(old.result_id, tagged(db, "results", tag).id, tag);
    assert.equal(old.visibility, "published", tag);
    assert.match(book.byTag.get(tag).label, /^Example /, tag);
    updates.visibility = "draft";
    checkRender(row.body_tex, `${tag} draft proof`, row.result_id, row.id);
  }
  checkUpdate("proof", old, row, updates, "body_html_cache");
}
assert.equal(rows(db, "proofs").length, oldProofs.length);

const untouchedRef = ({ source_result_id, source_proof_id }) => source_proof_id === null
  ? !rebuiltStatements.has(source_result_id) : !rebuiltProofs.has(source_proof_id);
const afterRefs = rows(db, "refs");
assert.deepEqual(afterRefs.filter(untouchedRef), rows(before, "refs").filter(untouchedRef));
assert.equal(afterRefs.filter((row) => !untouchedRef(row)).length, refCount);
for (const { target_tag } of afterRefs) assert.ok(editor.byTag.has(target_tag), target_tag);
console.log(`PASS: renderTex on ${texCount} fields, ${refCount} rebuilt edges, and all reference targets resolve`);

let snapshots = newResults.length;
for (const [entity, old, row] of revised) {
  checkSnapshot(db, entity, row);
  snapshots++;
  const baseline = revision(before, entity, old);
  if (baseline) assert.deepEqual(revision(db, entity, old), baseline, old.tag ?? old.id);
  else {
    checkSnapshot(db, entity, old);
    snapshots++;
  }
}
for (const row of newResults) checkSnapshot(db, "result", row);
const history = rows(db, "revisions");
assert.deepEqual(history.filter((row) => row.operation_id !== operation), rows(before, "revisions"));
assert.equal(history.filter((row) => row.operation_id === operation).length, snapshots);

const changedTables = new Set(["sections", "results", "proofs", "tags", "refs", "revisions"]);
const schema = (db) => db.prepare("SELECT * FROM sqlite_schema ORDER BY name").all();
assert.deepEqual(schema(db), schema(before));
for (const { name, type } of schema(before)) {
  if (type === "table" && !changedTables.has(name)) assert.deepEqual(rows(db, name), rows(before, name), name);
}
console.log(`PASS: exact write scope, ${revised.length} revisions and ${newResults.length} new results, snapshots, caches, draft proofs, and remark tables`);

const statement = (tag) => tagged(db, "results", tag).statement_tex;
function isPrime(n) {
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false;
  }
  return n >= 2;
}

const illustration = statement("Y22H");
const [budget, oddWeight, oddCutoff, oddList, evenWeight, evenCutoff, evenList] = illustration.match(
  /\$\\upsilon=(\d+)\$:[\s\S]*?Odd class \}\(w=(\d+)\):\\quad &\\text\{cutoff \}(\d+), &&([\d,]+);[\s\S]*?Even class \}\(w=(\d+)\):\\quad &\\text\{cutoff \}(\d+), &&([\d,]+)\./,
).slice(1);
for (const [weight, cutoffText, list, parity] of [
  [oddWeight, oddCutoff, oddList, 1],
  [evenWeight, evenCutoff, evenList, 0],
]) {
  const cutoff = Number(budget) / Number(weight);
  assert.equal(cutoff, Number(cutoffText));
  const powers = [];
  for (let p = 2; p < cutoff; p++) {
    if (!isPrime(p) || p % 2 !== parity) continue;
    for (let power = p; power < cutoff; power *= p) powers.push(power);
  }
  assert.deepEqual(powers.sort((a, b) => a - b), list.split(",").map(Number));
}
assert.deepEqual([budget, oddCutoff, evenCutoff, oddList, evenList], ["12", "12", "4", "3,5,7,9,11", "2"]);

const determinant = (s, t) => (1 + s) * (1 + t) - s * t;
for (const [s, t] of [[0, 0], [1, 1], [-2, 3], [0.5, 2]]) assert.equal(determinant(s, t), 1 + s + t);
assert.match(statement("Y22S"), new RegExp(`oriented area \\$${determinant(1, 1)}\\$`));

let polynomial = [1];
for (const factor of [3, 3, 3, 3, 3, 1, 1]) {
  const product = Array(polynomial.length + 1).fill(0);
  for (const [i, coefficient] of polynomial.entries()) {
    product[i] += coefficient;
    product[i + 1] += factor * coefficient;
  }
  polynomial = product;
}
const coefficient = polynomial[5];
let valuation = 0;
for (let remaining = coefficient; remaining % 3 === 0; remaining /= 3) valuation++;
let ramp = 0;
for (let power = 3; 81 / power > 2; power *= 3) ramp += 81 / power - 2;
assert.deepEqual([coefficient, valuation, ramp], [1323, 3, 33]);
assert.ok(statement("Y22T").includes(`$${coefficient}$, with $3$-adic valuation $${valuation}$`));
assert.ok(statement("Y22U").includes(String.raw`\left(\frac{81}{3^i}-2\right)_+=${ramp}`));
console.log("PASS: toy counts use cutoffs 12 and 4, area 3, coefficient 1323 with v_3 = 3, and ramp sum 33");

const drift = restore();
rejected(db, "rerun");
for (const [entity, old] of revised) {
  rejected(drift, `${entity} ${old.id}: revision drift`, () => {
    drift.prepare(`UPDATE ${entity}s SET revision = revision + 1 WHERE id = ?`).run(old.id);
  });
  rejected(drift, `${entity} ${old.id}: position drift`, () => {
    drift.prepare(`UPDATE ${entity}s SET position = position + 100 WHERE id = ?`).run(old.id);
  });
  rejected(drift, `${entity} ${old.id}: newer history`, () => {
    drift.prepare("INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES (?, ?, ?, 'test', '{}')")
      .run(entity, String(old.id), old.revision + 1);
  });
}
for (const tag of newTags) {
  rejected(drift, `${tag}: tag collision`, () =>
    drift.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  rejected(drift, `${tag}: alias collision`, () =>
    drift.prepare("INSERT INTO aliases (alias, tag) VALUES (?, '8JU4')").run(tag.toLowerCase()));
}
rejected(drift, "result slot collision", () => drift.exec("UPDATE results SET section_id = 107, position = 3 WHERE tag = '8JVP'"));
rejected(drift, "changed ref", () => drift.exec("DELETE FROM refs WHERE id = (SELECT min(id) FROM refs WHERE source_proof_id = 204)"));
rejected(drift, "missing rebuild flag", () => drift.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
rejected(drift, "newer rebuild flag history", () => drift.exec(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', 2, 'test', '{}')",
));
drift.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldFlag = setting(drift, "needs_rebuild");
apply(drift);
const newFlag = setting(drift, "needs_rebuild");
assert.deepEqual({ ...newFlag }, { ...oldFlag, value: "1", revision: oldFlag.revision + 1 });
checkSnapshot(drift, "setting", oldFlag);
checkSnapshot(drift, "setting", newFlag);
console.log("PASS: SQLite integrity, guard rollback on rerun and drift, and rebuild flag");

for (const connection of [before, db, drift]) connection.close();
