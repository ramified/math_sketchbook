import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, renderTex, REF_OPEN, REF_CLOSE } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const operation = "ch3-5-restructure-2026-11-30";
const timestamp = "2026-11-30 12:00:00";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const backup = read(`../backup-before-${operation}.sql`);
const patch = read(`./${operation}.sql`);
const report = read(`../implement_plan/tasks/2026-11-30-ch3-5-restructure.md.report.md`);

const chapters = [
  ["7HA2", "From an interval estimate to GRH"],
  ["UTUF", "From Chebyshev's method to smooth divisibility"],
  ["8JU2", "Counting inert primes: the count and the strategy", ["Y222", "Y223", "8JV7", "8JV8"]],
  ["8JV5", "The arithmetic bound", ["Y224", "8JU3", "8JU4", "8JU6"]],
  ["Y225", "Isolating the target sum", ["8JV6", "Y226", "8JU5"]],
  ["PRB5", "Open problems", ["PRB6", "PRB7"]],
];
const sections = [
  ["Y222", "Selecting inert primes with a character", "Y227 Y228 Y229 Y22A"],
  ["Y223", "The plan", "Y22B Y22C"],
  ["8JV7", "Prime classes and weighted counts", "8JVC 8JVP 8JVQ 8JU9 Y22D 8JVM! 8JVD"],
  ["8JV8", "The normalized count", "8JVK 8JVE 8JVF"],
  ["Y224", "Divisibility as an upper bound", "Y22E Y22F"],
  ["8JU3", "Error exponents and cohomological lengths", "C4S2 8JV2 8JU8!"],
  ["8JU4", "Bounding the centered count by theta lifts", "C4W2 8JUA 8JUB! 8JUC!"],
  ["8JU6", "Balancing and normalizing the errors", "8JUF 8JUG! 8JVG"],
  ["8JV6", "Two finite-group averages", "8JV9 8JVA 8JVB 8JVN"],
  ["Y226", "Auxiliary primes and shifts", "8JU7 C3R2! C3T2"],
  ["8JU5", "Recovering the weighted prime sum", "8JVH 8JUE! 8JUW Y22G 8JUD 8JVJ"],
  ["PRB6", "Inputs of the proof", "PRB8 PRB9 PRBA"],
  ["PRB7", "Simple zeros", "PRBC PRBD PRBE"],
];
const newSections = ["Y222", "Y223", "Y224", "Y225", "Y226"];
const newResultTypes = {
  Y227: "motivation", Y228: "definition", Y229: "example", Y22A: "lemma", Y22B: "corollary",
  Y22C: "motivation", Y22D: "lemma", Y22E: "example", Y22F: "motivation", Y22G: "example",
};
const introEdits = new Set(["8JU2", "8JV5", "8JV7", "8JV8", "8JU3", "8JU4", "8JU6", "8JV6", "8JU5", "PRB6"]);
const statementEdits = new Set(["8JV3", "PRB9"]);
const proofTags = ["Y22A", "Y22B", "Y22D"];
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

const all = (db, table) => db.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all();
const tagged = (db, table, tag) => db.prepare(`SELECT * FROM ${table} WHERE tag = ?`).get(tag);
const importBook = (db, includeHidden) => loadBook({
  prepare: (sql) => db.prepare(sql),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, includeHidden);
const setting = (db) => db.prepare("SELECT * FROM settings WHERE key = 'needs_rebuild'").get();
const revision = (db, entity, row) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);

function snapshot(db, entity, row) {
  const saved = revision(db, entity, row);
  assert.ok(saved, `${entity} ${row.tag ?? row.id ?? row.key}`);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp]);
  const expected = Object.fromEntries(keys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected);
}

function rejected(db, label, setup = () => {}) {
  const before = all(db, "write_guard");
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  try {
    setup();
    assert.throws(() => db.exec(patch), /CHECK constraint failed: ok = 1/, label);
    assert.equal(db.isTransaction, false, label);
    assert.deepEqual(all(db, "write_guard"), before, label);
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
  }
}

const before = restore();
const db = restore();
apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map((row) => row.integrity_check), ["ok"]);
assert.equal(setting(db).value, "1");
assert.deepEqual(setting(db), setting(before), "already requested on the baseline");
rejected(db, "second application");

const oldBook = await importBook(before, false);
const book = await importBook(db, false);
const editor = await importBook(db, true);
const numbered = db.prepare("SELECT tag, title, position FROM sections WHERE kind = 'chapter' AND appendix = 0 ORDER BY position").all();
assert.deepEqual(numbered.map(({ tag, title, position }) => [tag, title, position]),
  chapters.map(([tag, title], index) => [tag, title, index + 1]));
assert.deepEqual(book.chapters.filter((c) => c.kind === "chapter" && /^\d+$/.test(c.number))
  .map(({ tag, number }) => [tag, number]), chapters.map(([tag], index) => [tag, String(index + 1)]));

const sectionLayout = new Map();
const resultLayout = new Map();
for (const [chapterTag, title, children] of chapters) {
  const chapter = tagged(db, "sections", chapterTag);
  sectionLayout.set(chapterTag, { position: numbered.find((row) => row.tag === chapterTag).position, title });
  if (!children) continue;
  assert.deepEqual(db.prepare("SELECT tag, position FROM sections WHERE parent_id = ? ORDER BY position").all(chapter.id)
    .map(({ tag, position }) => [tag, position]), children.map((tag, index) => [tag, index + 1]), chapterTag);
  children.forEach((tag, index) => sectionLayout.set(tag, { parent_id: chapter.id, position: index + 1 }));
}
for (const [sectionTag, title, entries] of sections) {
  const section = tagged(db, "sections", sectionTag);
  sectionLayout.get(sectionTag).title = title;
  assert.equal(section.title, title, sectionTag);
  const expected = entries.split(" ").map((item) => [item.replace(/!$/, ""), Number(!item.endsWith("!"))]);
  assert.deepEqual(db.prepare("SELECT tag, position, listed FROM results WHERE section_id = ? ORDER BY position").all(section.id)
    .map(({ tag, position, listed }) => [tag, position, listed]),
  expected.map(([tag, listed], index) => [tag, index + 1, listed]), sectionTag);
  assert.deepEqual(editor.resultsOf.get(section.id).map((r) => r.tag), expected.map(([tag]) => tag));
  assert.deepEqual(book.resultsOf.get(section.id).map((r) => r.tag), expected.filter(([, listed]) => listed).map(([tag]) => tag));
  expected.forEach(([tag, listed], index) => {
    resultLayout.set(tag, { section_id: section.id, position: index + 1, listed });
    assert.equal(Boolean(book.byTag.get(tag).number), Boolean(listed), tag);
  });
}
const duplicateSections = (conn) => conn.prepare(
  "SELECT parent_id, position, count(*) AS n FROM sections GROUP BY parent_id, position HAVING n > 1",
).all();
const duplicateResults = (conn) => conn.prepare(`
  SELECT r.section_id, r.position, count(*) AS n, c.appendix
  FROM results r JOIN sections s ON s.id = r.section_id JOIN sections c ON c.id = s.parent_id
  GROUP BY r.section_id, r.position HAVING n > 1 ORDER BY r.section_id, r.position
`).all();
assert.deepEqual(duplicateSections(db), []);
const legacyDuplicates = duplicateResults(before);
assert.deepEqual(duplicateResults(db), legacyDuplicates, "no new result-position collisions");
assert.ok(legacyDuplicates.every((row) => row.appendix === 1));
console.log(`PASS: chapter order, section and result positions, and reader/editor listing (${legacyDuplicates.length} existing appendix collisions unchanged)`);

const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key = 'macros'").get().value);
assert.equal(error, undefined);
const storedRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
let renderCount = 0;
let refCount = 0;
function render(tex, label, resultId = null, proofId = null, inReport = false) {
  const { html, warnings, refs } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const tag of refs) {
    assert.ok(book.byTag.has(tag), `${label} → ${tag}`);
    assert.ok(filled.includes(`href="/tag/${tag}"`), `${label} → ${tag}`);
  }
  if (resultId !== null) {
    assert.deepEqual(storedRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
    refCount += refs.length;
  }
  if (inReport) assert.ok(report.includes(`~~~tex\n${tex}\n~~~`), `${label} report TeX`);
  renderCount += 1;
}

// Check all existing rows against the baseline, with only the authorized edits and moves applied.
const revised = [];
for (const old of all(before, "sections")) {
  const row = tagged(db, "sections", old.tag);
  const fields = { ...sectionLayout.get(old.tag) };
  if (introEdits.has(old.tag)) {
    assert.notEqual(row.intro_tex, old.intro_tex, old.tag);
    fields.intro_tex = row.intro_tex;
  }
  const changed = Object.entries(fields).some(([key, value]) => value !== old[key]);
  if (changed) {
    Object.assign(fields, { revision: old.revision + 1, intro_html_cache: null, updated_at: timestamp, updated_by: "codex" });
    render(row.title, old.tag + " title");
    render(row.intro_tex, old.tag + " introduction", null, null, introEdits.has(old.tag));
    revised.push(["section", old, row]);
  }
  assert.deepEqual({ ...row }, { ...old, ...fields }, old.tag);
}
for (const old of all(before, "results")) {
  const row = tagged(db, "results", old.tag);
  const fields = { ...resultLayout.get(old.tag) };
  if (statementEdits.has(old.tag)) {
    assert.notEqual(row.statement_tex, old.statement_tex, old.tag);
    fields.statement_tex = row.statement_tex;
  }
  const changed = Object.entries(fields).some(([key, value]) => value !== old[key]);
  if (changed) {
    Object.assign(fields, { revision: old.revision + 1, statement_html_cache: null, updated_at: timestamp, updated_by: "codex" });
    render(row.title, old.tag + " title");
    const textEdited = statementEdits.has(old.tag);
    render(row.statement_tex, old.tag + " statement", textEdited ? row.id : null, null, textEdited);
    revised.push(["result", old, row]);
  }
  assert.deepEqual({ ...row }, { ...old, ...fields }, old.tag);
}
for (const [entity, old, row] of revised) {
  snapshot(db, entity, row);
  const saved = revision(before, entity, old);
  if (saved) assert.deepEqual(revision(db, entity, old), saved, old.tag);
  else snapshot(db, entity, old);
}

const newTags = [...newSections, ...Object.keys(newResultTypes)];
for (const tag of newTags) {
  assert.ok(tag.startsWith("Y") && isTag(tag), tag);
  assert.equal(before.prepare("SELECT tag FROM tags WHERE tag = ? COLLATE NOCASE").get(tag), undefined);
  assert.equal(before.prepare("SELECT alias FROM aliases WHERE alias = ? COLLATE NOCASE").get(tag), undefined);
  const section = newSections.includes(tag);
  const entity = section ? "section" : "result";
  const row = tagged(db, `${entity}s`, tag);
  assert.deepEqual([row.revision, row.created_at, row.updated_at, row.updated_by], [1, timestamp, timestamp, "codex"], tag);
  assert.deepEqual({ ...tagged(db, "tags", tag) }, { tag, kind: entity, created_at: timestamp });
  snapshot(db, entity, row);
  render(row.title, tag + " title");
  if (section) {
    assert.equal(row.intro_html_cache, null, tag);
    render(row.intro_tex, tag + " introduction", null, null, true);
  } else {
    assert.deepEqual([row.type, row.listed, row.state, row.visibility, row.created_by, row.statement_html_cache],
      [newResultTypes[tag], 1, "active", "published", "codex", null], tag);
    render(row.statement_tex, tag + " statement", row.id, null, true);
  }
}

const oldProofs = all(before, "proofs");
const oldProofIds = new Set(oldProofs.map(({ id }) => id));
const proofs = all(db, "proofs");
assert.deepEqual(proofs.filter(({ id }) => oldProofIds.has(id)), oldProofs);
const additions = proofs.filter(({ id }) => !oldProofIds.has(id));
assert.deepEqual(additions.map(({ result_id }) => book.byTag.get(
  db.prepare("SELECT tag FROM results WHERE id = ?").get(result_id).tag,
).tag), proofTags);
for (const p of additions) {
  assert.deepEqual([p.position, p.revision, p.visibility, p.created_by, p.updated_by, p.created_at, p.updated_at, p.body_html_cache],
    [1, 1, "published", "codex", "codex", timestamp, timestamp, null]);
  snapshot(db, "proof", p);
  render(p.body_tex, `proof ${p.id}`, p.result_id, p.id, true);
}

// Every stored edge and every LaTeX reference in the book must point to an existing entry.
for (const { target_tag } of all(db, "refs")) assert.ok(editor.byTag.has(target_tag), target_tag);
for (const [table, column] of [
  ["sections", "title"], ["sections", "intro_tex"], ["results", "title"], ["results", "statement_tex"], ["proofs", "body_tex"],
]) {
  for (const row of all(db, table)) {
    const { refs } = renderTex(row[column], macros);
    for (const tag of refs) assert.ok(editor.byTag.has(tag), `${table} ${row.id} ${column} → ${tag}`);
  }
}
const legacyRef = tagged(before, "results", "4Y6Q");
const cache = legacyRef.statement_html_cache;
assert.equal(tagged(db, "results", "4Y6Q").statement_html_cache, cache);
assert.ok(cache.includes(`${REF_OPEN}8JU9${REF_CLOSE}`));
assert.ok(storedRefs.all(legacyRef.id, null).some(({ target_tag }) => target_tag === "8JU9"));
assert.notEqual(oldBook.byTag.get("8JU9").label, book.byTag.get("8JU9").label);
assert.ok(fillRefs(cache, oldBook).includes(`>${oldBook.byTag.get("8JU9").label}</a>`));
assert.ok(fillRefs(cache, book).includes(`>${book.byTag.get("8JU9").label}</a>`));
console.log(`PASS: renderTex on ${renderCount} changed or added TeX fields, ${refCount} matching rebuilt refs, all targets resolve, cached refs receive current numbers`);

const changedRefIds = new Set([...statementEdits, ...Object.keys(newResultTypes)]
  .map((tag) => tagged(db, "results", tag).id));
const keepRef = (row) => row.source_proof_id === null
  ? !changedRefIds.has(row.source_result_id) : oldProofIds.has(row.source_proof_id);
assert.deepEqual(all(db, "refs").filter(keepRef), all(before, "refs").filter(keepRef));
assert.equal(all(db, "refs").filter((row) => !keepRef(row)).length, refCount);
assert.deepEqual(all(db, "tags").filter((row) => !newTags.includes(row.tag)), all(before, "tags"));
assert.equal(all(db, "sections").length, all(before, "sections").length + newSections.length);
assert.equal(all(db, "results").length, all(before, "results").length + Object.keys(newResultTypes).length);
assert.deepEqual(all(db, "revisions").filter((row) => row.operation_id !== operation), all(before, "revisions"));
const baselinesAdded = revised.filter(([entity, row]) => !revision(before, entity, row)).length;
assert.equal(all(db, "revisions").filter((row) => row.operation_id === operation).length,
  revised.length + newTags.length + additions.length + baselinesAdded);
const changedTables = new Set(["sections", "results", "tags", "proofs", "refs", "revisions"]);
for (const { name } of before.prepare("SELECT name FROM sqlite_schema WHERE type = 'table'").all()) {
  if (!changedTables.has(name)) assert.deepEqual(all(db, name), all(before, name), name);
}
console.log("PASS: exact write scope, baseline and new revision snapshots, cache clearing, and preservation of existing proofs and remarks");

const drift = restore();
for (const [entity, row] of revised) {
  const table = `${entity}s`;
  const updates = entity === "result"
    ? ["revision = revision + 1", "section_id = 102", "position = position + 10", "listed = 1 - listed"]
    : ["revision = revision + 1", "parent_id = 100", "position = position + 10"];
  for (const update of updates) {
    if (update === "parent_id = 100" && row.kind === "chapter") continue;
    const assignment = row.section_id === 102 && update === "section_id = 102" ? "section_id = 103" : update;
    rejected(drift, `${row.tag} ${assignment}`, () =>
      drift.prepare(`UPDATE ${table} SET ${assignment} WHERE id = ?`).run(row.id));
  }
  rejected(drift, `${row.tag} newer history`, () => drift.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES (?, ?, ?, 'test', '{}')",
  ).run(entity, String(row.id), row.revision + 1));
}
for (const tag of newTags) {
  rejected(drift, `${tag} tag collision`, () =>
    drift.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'section')").run(tag));
  rejected(drift, `${tag} alias collision`, () =>
    drift.prepare("INSERT INTO aliases (alias, tag) VALUES (?, '7HA2')").run(tag.toLowerCase()));
}
rejected(drift, "occupied result slot", () => drift.exec("UPDATE results SET position = 5 WHERE tag = '8JU9'"));
rejected(drift, "occupied chapter slot", () => drift.exec("UPDATE sections SET position = 6 WHERE tag = '7HA2'"));
rejected(drift, "missing rebuild setting", () => drift.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
drift.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldSetting = setting(drift);
apply(drift);
assert.deepEqual({ ...setting(drift) }, { key: "needs_rebuild", value: "1", revision: oldSetting.revision + 1 });
snapshot(drift, "setting", oldSetting);
snapshot(drift, "setting", setting(drift));
console.log("PASS: SQLite integrity, stale rows and history, tag and slot collisions, rebuild flag, and rollback on rerun");

const squares = new Set(Array.from({ length: 6 }, (_, i) => (i + 1) ** 2 % 7));
assert.deepEqual([...squares].sort(), [1, 2, 4]);
const numeric = [];
for (const [n, prime] of [[2, 2], [3, 3], [4, 2]]) {
  const signed = squares.has(n % 7) ? 1 : -1;
  const weight = Math.log(prime) * Math.max(5 / n - 1, 0);
  numeric.push([n, signed, weight, signed * weight, (1 - signed) * weight]);
}
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} ≠ ${expected}`);
const ln2 = Math.log(2);
const ln3 = Math.log(3);
const expected = [
  [2, 1, 3 * ln2 / 2, 3 * ln2 / 2, 0],
  [3, -1, 2 * ln3 / 3, -2 * ln3 / 3, 4 * ln3 / 3],
  [4, 1, ln2 / 4, ln2 / 4, 0],
];
numeric.forEach((row, i) => row.forEach((value, j) => close(value, expected[i][j])));
const sum = numeric.reduce((total, row) => total + row[4], 0);
close(sum, 4 * ln3 / 3);
const example = tagged(db, "results", "Y229").statement_tex;
const exampleRows = example.split("\n").filter((line) => /^[234] &/.test(line))
  .map((line) => line.replace(/\\\\$/, "").split("&").map((cell) => cell.trim()));
assert.deepEqual(exampleRows, [
  ["2", "1", "\\tfrac32\\ln 2", "\\tfrac32\\ln 2", "0"],
  ["3", "-1", "\\tfrac23\\ln 3", "-\\tfrac23\\ln 3", "\\tfrac43\\ln 3"],
  ["4", "1", "\\tfrac14\\ln 2", "\\tfrac14\\ln 2", "0"],
]);
assert.match(example, /S\^\{\\rm eq\}_\\chi\(10,2\)\/2=\\tfrac43\\ln 3/);
console.log(`PASS: Q(sqrt(-7)) at y = 5, S_eq(10,2) / 2 = ${sum.toFixed(12)} = (4/3) ln 3`);

for (const conn of [before, db, drift]) conn.close();
