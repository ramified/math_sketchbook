import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, parseBibliography, renderTex } from "../src/latex.ts";
import { isAlias, isTag } from "../src/tags.ts";

const operation = "fix-remarks-B-2026-12-07b";
const timestamp = "2026-12-07 21:30:00";
const path = (file) => new URL(file, import.meta.url);
const read = (file) => readFileSync(path(file), "utf8");
const backup = read("../backup-before-fix-remarks-2026-12-07b.sql");
const patch = read(`./${operation}.sql`);
const partAFile = "./fix-remarks-A-2026-12-07b.sql";
const standalone = process.argv.includes("--standalone");
const partA = !standalone && existsSync(path(partAFile)) ? read(partAFile) : null;
const tag = (db, table, value) => db.prepare(`SELECT * FROM ${table} WHERE tag = ?`).get(value);
const setting = (db, key) => db.prepare("SELECT value FROM settings WHERE key = ?").get(key).value;
const rows = (db, table) => db.prepare(`SELECT * FROM "${table}" ORDER BY rowid`).all();

function restore() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  db.exec(backup);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

function stubEA22(db) {
  db.exec(`INSERT INTO tags (tag, kind) VALUES ('EA22', 'result');
    INSERT INTO results (tag, section_id, position, type, title)
    SELECT 'EA22', id, 1000000, 'definition', 'Groups for restricted ramification' FROM sections WHERE tag = 'S224';`);
}

function apply(db, sql) {
  db.exec("BEGIN");
  try {
    db.exec(sql);
    db.exec("COMMIT");
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
  }
  assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map(({ integrity_check }) => integrity_check), ["ok"]);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
}

const before = restore();
const db = restore();
if (!partA) stubEA22(db);
apply(db, patch);
// The snapshot has no EA22. A real Part A row or the local-only stub resolves its links.
const tableNames = before.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all().map(({ name }) => name);
const newTags = new Set("EC22 EC23 EC24 EC25 EC26 EC27 EC28 EC29 EC2A EC2B EC2C".split(" "));
const sectionEdits = new Set(["8JU3", "8JV5", "PRB6"]);
const resultEdits = new Set(("8JU8 C4S2 Y22J Y22K PRB8 PRB9 Y22M Y22Q Q7MP S2E4 S2E9 "
  + "S2C2 S2C3 S2C4 S2C5 S2C6 S2C7 S2C8 S2C9 S2D4 S2D5 S2D6 S2D7 S2D8").split(" "));
const proofEdits = new Set(["8JU8", "C4S2", "Q7MP", "Q7MQ", "8JVG", "S2D7"]);
const scope = {
  sections: ({ tag }) => sectionEdits.has(tag),
  results: ({ tag }) => resultEdits.has(tag) || newTags.has(tag),
};
const stamp = { updated_at: timestamp, updated_by: "codex" };
const snapshotKeys = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes",
    "position", "understanding"],
};
const cacheField = { section: "intro_html_cache", result: "statement_html_cache", proof: "body_html_cache" };
const saved = (db, entity, row) => db.prepare("SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
  .get(entity, String(row.id), row.revision);
function checkSnapshot(db, entity, row) {
  const revision = saved(db, entity, row);
  assert.ok(revision, `${entity} ${row.id} revision ${row.revision}`);
  assert.deepEqual([revision.operation_id, revision.author, revision.created_at], [operation, "codex", timestamp]);
  const expected = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag).map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(revision.snapshot_json), expected);
}

function checkChange(initial, current) {
  const resultRows = rows(current, "results");
  const newResults = resultRows.filter(scope.results).filter(({ tag }) => newTags.has(tag));
  assert.deepEqual(new Set(newResults.map(({ tag }) => tag)), newTags);
  const newProofs = rows(current, "proofs").filter(({ id }) => !initial.prepare("SELECT id FROM proofs WHERE id = ?").get(id));
  assert.equal(newProofs.length, 1);
  assert.equal(newProofs[0].result_id, tag(current, "results", "Y22J").id);
  assert.equal(newProofs[0].position, 1);
  assert.match(newProofs[0].body_tex, /\\ref\{S227\}/);
  const affectedProofs = rows(initial, "proofs").filter(({ result_id }) =>
    proofEdits.has(initial.prepare("SELECT tag FROM results WHERE id = ?").get(result_id)?.tag));
  assert.equal(affectedProofs.length, proofEdits.size);
  const proofIds = new Set([...affectedProofs, ...newProofs].map(({ id }) => id));

  const edited = [
    ...rows(initial, "sections").filter(scope.sections).map((row) => ["section", "sections", row]),
    ...rows(initial, "results").filter(scope.results).map((row) => ["result", "results", row]),
    ...affectedProofs.map((row) => ["proof", "proofs", row]),
  ];
  assert.equal(edited.length, sectionEdits.size + resultEdits.size + proofEdits.size);
  for (const [entity, table, old] of edited) {
    const updated = current.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(old.id);
    assert.deepEqual([updated.revision, updated.updated_at, updated.updated_by, updated[cacheField[entity]]],
      [old.revision + 1, timestamp, "codex", null]);
    const baseline = saved(initial, entity, old);
    if (baseline) assert.deepEqual(saved(current, entity, old), baseline);
    else checkSnapshot(current, entity, old);
    checkSnapshot(current, entity, updated);
  }
  for (const [entity, added] of [["result", newResults], ["proof", newProofs]]) {
    for (const row of added) {
      assert.deepEqual([row.created_at, row.created_by, row.revision, row[cacheField[entity]]],
        [timestamp, "codex", 1, null]);
      assert.deepEqual([row.updated_at, row.updated_by], [stamp.updated_at, stamp.updated_by]);
      checkSnapshot(current, entity, row);
    }
  }

  const sourceResults = new Set(newResults.map(({ id }) => id));
  for (const [entity, table, old] of edited) {
    if (entity === "result" && current.prepare(`SELECT statement_tex FROM ${table} WHERE id = ?`).get(old.id).statement_tex !== old.statement_tex) {
      sourceResults.add(old.id);
    }
  }
  const mutable = {
    ...scope,
    proofs: ({ id }) => proofIds.has(id),
    refs: ({ source_result_id, source_proof_id }) =>
      source_proof_id === null ? sourceResults.has(source_result_id) : proofIds.has(source_proof_id),
    revisions: ({ operation_id }) => operation_id === operation,
    tags: ({ tag }) => newTags.has(tag),
    aliases: ({ tag }) => newTags.has(tag),
  };
  for (const table of tableNames) {
    const keep = (row) => !mutable[table]?.(row);
    assert.deepEqual(rows(current, table).filter(keep), rows(initial, table).filter(keep), table);
  }
  assert.equal(setting(current, "needs_rebuild"), "1");
  const operationRows = rows(current, "revisions").filter(mutable.revisions);
  assert.equal(operationRows.length, newResults.length + newProofs.length + edited.length
    + edited.filter(([entity, , row]) => !saved(initial, entity, row)).length);
  const registered = rows(current, "tags").filter(mutable.tags);
  const aliases = rows(current, "aliases").filter(mutable.aliases);
  assert.deepEqual(new Set(registered.map(({ tag }) => tag)), newTags);
  assert.deepEqual(new Set(aliases.map(({ tag }) => tag)), newTags);
  assert.equal(aliases.length, newTags.size);
  assert.ok(registered.every(({ tag, kind, created_at }) => isTag(tag) && kind === "result" && created_at === timestamp));
  assert.ok(aliases.every(({ alias, created_at }) => isAlias(alias) && created_at === timestamp));
  return { sourceResults, proofIds, editedCount: edited.length, snapshots: operationRows.length };
}

// Compare the B-only run with its actual initial state, including the test fixture when needed.
const standaloneInitial = restore();
if (!partA) stubEA22(standaloneInitial);
const change = checkChange(standaloneInitial, db);
console.log(`PASS: Part B on the baseline, exact write scope, ${change.editedCount} revised rows, ${newTags.size} new results, one proof, ${change.snapshots} snapshots, and unchanged settings and S224`);

if (partA) {
  const aFirst = restore();
  const onlyA = restore();
  apply(aFirst, partA);
  apply(onlyA, partA);
  apply(aFirst, patch);
  checkChange(onlyA, aFirst);
  apply(db, partA);
  const logical = (connection, table, key) => rows(connection, table).map((row) => {
    const { id, ...fields } = row;
    if (table === "proofs") {
      fields.result_id = connection.prepare("SELECT tag FROM results WHERE id = ?").get(row.result_id).tag;
    }
    return fields;
  }).sort((a, b) => String(a[key]).localeCompare(String(b[key])) || (a.position ?? 0) - (b.position ?? 0));
  for (const [table, key] of [["sections", "tag"], ["results", "tag"], ["proofs", "result_id"]]) {
    assert.deepEqual(logical(db, table, key), logical(aFirst, table, key), table);
  }
  const graph = (connection) => connection.prepare(`SELECT r.tag, p.position AS proof_position, f.target_tag
    FROM refs f JOIN results r ON r.id = f.source_result_id LEFT JOIN proofs p ON p.id = f.source_proof_id
    ORDER BY r.tag, p.position, f.target_tag`).all();
  assert.deepEqual(graph(db), graph(aFirst));
  assert.deepEqual(rows(db, "settings"), rows(aFirst, "settings"));
  assert.deepEqual(tag(db, "results", "EA22").section_id, tag(db, "sections", "S224").id);
  for (const connection of [aFirst, onlyA]) connection.close();
  console.log("PASS: Real Part A → Part B and Part B → Part A, identical notebook content and reference graph");
} else {
  console.log("PASS: Standalone reference checks use a local EA22 fixture");
}

const allResults = rows(db, "results");
const expectOrder = {
  S225: "EC22 EC2C EC23 S2C2 EC24 S2C3 S2C4 S2C5 S2C6 S2C7 EC25 EC2B EC26 EC27 EC28 S2C8 S2C9",
  S226: "S2D2 S2D3 S2D4 EC29 EC2A S2D5 S2D6 S2D7 S2D8",
};
for (const [sectionTag, expected] of Object.entries(expectOrder)) {
  const siblings = allResults.filter((row) => row.section_id === tag(db, "sections", sectionTag).id)
    .sort((a, b) => a.position - b.position);
  assert.deepEqual(siblings.map(({ tag }) => tag), expected.split(" "));
  assert.ok(siblings.every(({ position }, index) => position === index + 1));
}
for (const value of ["EC22", "EC23", "EC25", "EC2A", "EC2B", "EC2C"]) assert.equal(tag(db, "results", value).listed, 0);
for (const value of ["EC24", "EC26", "EC27", "EC28", "EC29"]) assert.equal(tag(db, "results", value).listed, 1);
for (const value of ["EC26", "EC27", "EC2C", "Y22J"]) assert.equal(tag(db, "results", value).type, "theorem");
assert.equal(tag(db, "results", "PRB8").type, "conjecture");

const { macros, error } = buildMacros(setting(before, "macros"));
assert.equal(error, undefined);
const bibliography = new Set(parseBibliography(setting(before, "bibliography")).map(({ key }) => key));
const book = await loadBook({ prepare: (query) => query, batch: (queries) =>
  queries.map((query) => ({ results: db.prepare(query).all() })) }, false);
const citationSources = { Adriazola: new Set(), LeanBlueprint: new Set(), WashingtonCyclotomic: new Set() };
let rendered = 0;
function checkRender(label, source) {
  const { html, refs, warnings } = renderTex(source, macros);
  assert.deepEqual(warnings, [], label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const target of refs) assert.ok(filled.includes(`href="/tag/${target}"`), `${label} to ${target}`);
  for (const [, citation] of filled.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    assert.ok(bibliography.has(decodeURIComponent(citation)), `${label}: ${citation}`);
  }
  for (const [, locator, key] of source.matchAll(/\\cite\[([^\]]+)\]\{([^}]+)\}/g)) {
    citationSources[key]?.add(locator);
  }
  rendered++;
  return [...refs].sort();
}
const refsFor = (id, proofId) => db.prepare("SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag")
  .all(id, proofId).map(({ target_tag }) => target_tag);
for (const row of rows(db, "sections").filter(scope.sections)) {
  checkRender(`${row.tag} title`, row.title);
  checkRender(`${row.tag} intro`, row.intro_tex);
}
for (const row of allResults.filter(scope.results)) {
  checkRender(`${row.tag} title`, row.title);
  const refs = checkRender(`${row.tag} statement`, row.statement_tex);
  if (change.sourceResults.has(row.id)) assert.deepEqual(refsFor(row.id, null), refs, row.tag);
}
for (const row of rows(db, "proofs").filter(({ id }) => change.proofIds.has(id))) {
  assert.deepEqual(refsFor(row.result_id, row.id), checkRender(`proof ${row.id}`, row.body_tex));
}
for (const row of allResults.filter(({ tag, listed }) => newTags.has(tag) && listed === 0)) {
  assert.ok(rows(db, "refs").some(({ target_tag }) => target_tag === row.tag), `Unlinked ${row.tag}`);
}
assert.ok(refsFor(tag(db, "results", "8JU8").id, null).includes("EA22"));
console.log(`PASS: ${rendered} TeX blocks with zero warnings, resolvable public links, baseline bibliography keys, and exact rebuilt references`);

function sourceText(file) {
  return execFileSync("pdftotext", ["-layout", "-enc", "UTF-8", fileURLToPath(path(file)), "-"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 })
    .replace(/[ \t]+/g, " "); // -layout pads words with runs of spaces on some pdftotext builds
}
const adriazola = sourceText("../docs/references/main.pdf");
const blueprint = sourceText("../docs/references/rh-lean-blueprint-2026-11-24.pdf");
const locators = [
  [adriazola, /^\s*Definition 17\.10 \(χ-fields\)/m],
  [adriazola, /^\s*Definition 17\.9 \(Window pairs\)/m],
  [adriazola, /^\s*Hypothesis 17\.11 \(Selmer bound on windows\)/m],
  [adriazola, /^\s*Theorem 17\.12 \(decomposition\)/m],
  [adriazola, /^\s*Hypothesis 18\.10 \(chain records\)/m],
  [adriazola, /^\s*Proposition 18\.3 \(the Selmer window\)/m],
  [adriazola, /^\s*Proposition 18\.4\. Assume Hypothesis 17\.11/m],
  [adriazola, /^\s*Lemma 17\.4\..*finite set of finite places/m],
  [adriazola, /^\s*Definition 6\.1\..*Y be a real number/m],
  [adriazola, /^\s*Definition 18\.1\..*real numbers/m],
  [adriazola, /^\s*Definition 18\.9\..*A chain record/m],
  [adriazola, /^\s*\(K1\) S − Γ .*0 ≤ I/m],
  [adriazola, /^\s*\(K4\) \S*min\(R.*s \+ \S*max/m],
  [blueprint, /^\s*Theorem 6\.4 \(Vandiver window bound\)/m],
  [blueprint, /^\s*Remark 6\.5\b/m],
  [blueprint, /^\s*Proposition 6\.7 \(Odd parity, Bernoulli bound\)/m],
];
for (const [source, heading] of locators) assert.ok(heading.test(source), `Missing PDF locator ${heading}`);
assert.ok(citationSources.LeanBlueprint.has("Theorem 6.4"));
assert.ok(citationSources.LeanBlueprint.has("Proposition 6.7"));
assert.ok(citationSources.Adriazola.has("Hypothesis 17.11") && citationSources.Adriazola.has("Hypothesis 18.10"));
// Washington section numbers are deliberately kept at chapter precision. The names
// and numbering were checked against the second-edition publisher contents.
const washingtonLocators = new Set(["Chapters 4 and 5", "Chapters 6 and 15", "Chapters 6, 13 and 15", "Chapter 15", "Chapter 13", "Chapter 14"]);
assert.deepEqual(citationSources.WashingtonCyclotomic, washingtonLocators);
const oldY22J = tag(before, "results", "Y22J").statement_tex;
const y22j = tag(db, "results", "Y22J").statement_tex;
assert.equal(y22j.match(/\\\[[\s\S]*?\\\]/)[0], oldY22J.match(/\\\[[\s\S]*?\\\]/)[0]);
const c4s2 = tag(db, "results", "C4S2").statement_tex;
const length = tag(db, "results", "8JU8").statement_tex;
const window = c4s2.match(/\$\[Y,Y\^\{3\/2\}\]\$/)[0].slice(1, -1);
assert.ok(length.includes(`For every real $x\\in${window}$`));
assert.ok(length.includes("s=\\lfloor x^{400}\\rfloor") && y22j.includes("s=\\lfloor x^{401}\\rfloor"));
assert.match(tag(db, "results", "PRB8").statement_tex, /Hypothesis 18\.10/);
const bookTex = [
  ...allResults.flatMap(({ tag, title, statement_tex }) => [[tag, title], [tag, statement_tex]]),
  ...rows(db, "sections").map(({ tag, intro_tex }) => [tag, intro_tex]),
  ...rows(db, "proofs").map(({ result_id, body_tex }) => [allResults.find(({ id }) => id === result_id).tag, body_tex]),
];
const obsolete = /field[- ]existence|Selmer-bound input|under two hypotheses|two hypotheses in \\ref\{PRB8\}|Hypotheses 17\.11 and 18\.10|Assume \\ref\{Y22J\}|(?:first|second) input in \\ref\{PRB8\}|inputs of \\ref\{C4S2\}/i;
for (const [label, source] of bookTex) assert.doesNotMatch(source, obsolete, label);
assert.deepEqual(new Set(bookTex.filter(([, source]) => /17\.11/.test(source)).map(([label]) => label)), new Set(["Y22J", "S2E4", "S2E9"]));
console.log("PASS: Local PDF citation locators, unchanged Selmer inequality, exact C4S2 window, and book-wide status audit");

function expectRollback(label, setup) {
  const initial = tableNames.map((table) => rows(before, table));
  before.exec("BEGIN");
  if (setup) before.exec(setup);
  assert.throws(() => before.exec(patch), /CHECK constraint failed: ok = 1/, label);
  assert.equal(before.isTransaction, false, label);
  assert.deepEqual(tableNames.map((table) => rows(before, table)), initial, label);
}
const drift = [
  ["result edit", "UPDATE results SET revision = revision + 1 WHERE tag = '8JU8'"],
  ["section edit", "UPDATE sections SET revision = revision + 1 WHERE tag = 'PRB6'"],
  ["proof edit", "UPDATE proofs SET revision = revision + 1 WHERE result_id = (SELECT id FROM results WHERE tag = 'C4S2')"],
  ["new tag", "INSERT INTO tags (tag, kind) VALUES ('EC22', 'result')"],
  ["alias", "INSERT INTO aliases (alias, tag) VALUES ('legendre-symbol', 'Y22J')"],
  ["layout", "UPDATE results SET position = 12 WHERE tag = 'S2C7'"],
  ["reference drift", "DELETE FROM refs WHERE source_result_id = (SELECT id FROM results WHERE tag = '8JU8')"],
  ["newer history", `INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json)
    SELECT 'result', CAST(id AS TEXT), revision + 1, 'test', '{}' FROM results WHERE tag = 'Y22J'`],
];
for (const [label, setup] of drift) expectRollback(label, setup);
const original = tableNames.map((table) => rows(before, table));
before.exec("BEGIN");
before.exec(patch);
assert.throws(() => before.exec(patch), /CHECK constraint failed: ok = 1/, "rerun");
assert.equal(before.isTransaction, false);
assert.deepEqual(tableNames.map((table) => rows(before, table)), original);
const fallback = restore();
const old = tag(fallback, "results", "Y22J");
fallback.prepare("DELETE FROM revisions WHERE entity = 'result' AND entity_key = ? AND revision = ?").run(String(old.id), old.revision);
apply(fallback, patch);
checkSnapshot(fallback, "result", old);
checkSnapshot(fallback, "result", tag(fallback, "results", "Y22J"));
console.log(`PASS: Atomic rollback for rerun and ${drift.length} conflicts, and missing baseline snapshot recovery`);

const vectors = [];
for (let x = -2; x <= 2; x++) {
  for (let y = -2; y <= 2; y++) if (x !== 0 || y !== 0) vectors.push([x, y]);
}
function minimizers(a, b, c) {
  // For these tests, Q(x,y) >= (x²+y²)/2, so any vector outside the box has value > 1.
  assert.ok(a === 1 && c === 1 && Math.abs(b) <= 1);
  const q = ([x, y]) => a * x * x + b * x * y + c * y * y;
  assert.equal(Math.min(...vectors.map(q)), 1);
  return vectors.filter((v) => q(v) === 1);
}
const hexagonal = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]];
const square = [[-1, 0], [0, -1], [0, 1], [1, 0]];
assert.deepEqual(minimizers(1, 1, 1), hexagonal);
for (const b of [0, 1 / 2, -1 / 2]) assert.deepEqual(minimizers(1, b, 1), square);
function coefficientRows(minimalVectors) {
  return [...new Set(minimalVectors.map(([x, y]) => [x * x, x * y, y * y].join(",")))].sort();
}
assert.deepEqual(coefficientRows(hexagonal), ["0,0,1", "1,-1,1", "1,0,0"]);
assert.deepEqual(coefficientRows(square), ["0,0,1", "1,0,0"]);
const [u, v, w] = coefficientRows(hexagonal).map((row) => row.split(",").map(Number));
assert.equal(Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0])
  + u[2] * (v[0] * w[1] - v[1] * w[0])), 1);
const toy = tag(db, "results", "EC29").statement_tex;
assert.ok(toy.includes("\\pm(1,0),\\,\\pm(0,1),\\,\\pm(1,-1)") && toy.includes("a-b+c=1"));
const residues = new Set([1, 2].map((a) => a * a % 3));
const chi = [0, 1, 2].map((a) => a === 0 ? 0 : residues.has(a) ? 1 : -1);
assert.deepEqual(chi, [0, 1, -1]);
assert.equal(chi.reduce((sum, value) => sum + value, 0), 0);
assert.equal(chi.reduce((sum, value, a) => sum + a * value, 0), -1);
assert.ok(tag(db, "results", "EC2B").statement_tex.includes("B_{0,\\chi}=0,\\quad B_{1,\\chi}=-\\tfrac13"));
console.log("PASS: Both perfect-form examples, independent coefficient equations, Legendre values, and the generalized Bernoulli example");

for (const connection of [before, db, standaloneInitial, fallback]) connection.close();
