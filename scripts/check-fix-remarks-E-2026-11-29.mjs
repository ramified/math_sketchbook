import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, parseBibliography, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const backup = read("../backup-before-fix-remarks-CD-2026-11-29.sql");
const partC = read("./fix-remarks-C-2026-11-29.sql");
const partD = read("./fix-remarks-D-2026-11-29.sql");
const partE = read("./fix-remarks-E-2026-11-29.sql");
const partFPath = new URL("./fix-remarks-F-2026-11-29.sql", import.meta.url);
const operation = "fix-remarks-E-2026-11-29";
const timestamp = "2026-11-29 20:00:00";
const edits = new Map([["KE28", 251], ["KF22", 253], ["KF23", 254], ["KF28", 259]]);
const additions = new Map([["TA22", "example"], ["TA23", "example"], ["TA24", "remark"], ["TA25", "example"]]);
const tags = [...edits.keys(), ...additions.keys()];
const provedTags = ["TA22", "TA23", "TA25"];
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const setting = (db, key = "needs_rebuild") => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const proof = (db, tag) => db.prepare(
  "SELECT p.* FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag = ? AND p.position = 1",
).get(tag);
const rows = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();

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
  db.exec(backup);
  db.exec("PRAGMA foreign_keys = ON");
  apply(db, partC);
  apply(db, partD);
  return db;
}

function load(db) {
  return loadBook({
    prepare: (sql) => db.prepare(sql),
    batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
  }, false);
}

function checkIntegrity(db) {
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
}

function checkGuard(db, label, change = () => {}) {
  const count = db.prepare("SELECT count(*) AS n FROM write_guard");
  const before = count.get().n;
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  change(db);
  assert.throws(() => db.exec(partE), /CHECK constraint failed: ok = 1/, label);
  assert.equal(db.isTransaction, false, label);
  assert.equal(count.get().n, before, label);
}

function checkSnapshot(db, entity, row) {
  const revision = db.prepare(
    "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
  ).get(entity, String(row.id ?? row.key), row.revision);
  assert.ok(revision, entity + " " + (row.tag ?? row.id ?? row.key));
  assert.deepEqual([revision.operation_id, revision.author, revision.created_at], [operation, "codex", timestamp]);
  const keys = {
    result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
    proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
      "review_notes", "position", "understanding"],
    setting: ["key", "value"],
  }[entity];
  const expected = Object.fromEntries(keys.map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(revision.snapshot_json), expected);
}

function snapshotTables(db) {
  const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
  return new Map(tables.map(({ name }) => [name, rows(db, name)]));
}

function checkScope(db, before) {
  const resultIds = new Set(tags.map((tag) => result(db, tag).id));
  const proofIds = new Set(provedTags.map((tag) => proof(db, tag).id));
  const keep = {
    results: ({ tag }) => !tags.includes(tag),
    proofs: ({ id }) => !proofIds.has(id),
    tags: ({ tag }) => !additions.has(tag),
    revisions: ({ operation_id }) => operation_id !== operation,
    refs: ({ source_result_id, source_proof_id }) =>
      source_proof_id === null ? !resultIds.has(source_result_id) : !proofIds.has(source_proof_id),
  };
  for (const [table, originalRows] of before) {
    const retain = keep[table] ?? (() => true);
    assert.deepEqual(rows(db, table).filter(retain), originalRows.filter(retain), table);
  }
}

const guardDb = restore();
for (const tag of additions.keys()) {
  assert.ok(tag.startsWith("T") && isTag(tag), tag);
  assert.equal(guardDb.prepare("SELECT 1 FROM tags WHERE tag = ?").get(tag), undefined, tag);
  checkGuard(guardDb, tag + " tag collision", (db) =>
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  checkGuard(guardDb, tag + " alias collision", (db) =>
    db.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'KF22')").run(tag.toLowerCase()));
}
for (const [tag, id] of edits) {
  checkGuard(guardDb, tag + " changed revision", (db) =>
    db.prepare("UPDATE results SET revision = revision + 1 WHERE id = ?").run(id));
}
checkGuard(guardDb, "unexpected prefix row", (db) =>
  db.exec("UPDATE results SET position = 0 WHERE tag = 'KF25'"));
const originals = [...edits.keys()].map((tag) => result(guardDb, tag));
for (const row of originals) {
  guardDb.prepare("DELETE FROM revisions WHERE entity = 'result' AND entity_key = ? AND revision = ?")
    .run(String(row.id), row.revision);
}
guardDb.exec("DELETE FROM revisions WHERE entity = 'setting' AND entity_key = 'needs_rebuild'");
guardDb.exec("UPDATE settings SET value = '0', revision = 1 WHERE key = 'needs_rebuild'");
const originalSetting = setting(guardDb);
apply(guardDb, partE);
for (const row of originals) checkSnapshot(guardDb, "result", row);
checkSnapshot(guardDb, "setting", originalSetting);
assert.deepEqual({ ...setting(guardDb) }, { key: "needs_rebuild", value: "1", revision: 2 });
checkSnapshot(guardDb, "setting", setting(guardDb));
checkGuard(guardDb, "rerun");
checkIntegrity(guardDb);
guardDb.close();
console.log("PASS: C/D baseline, guarded apply, rollback, rerun, and baseline snapshots");

const db = restore();
const before = snapshotTables(db);
apply(db, partE);
checkIntegrity(db);
checkScope(db, before);
assert.equal(setting(db).value, "1");
const book = await load(db);
const sectionId = result(db, "KF22").section_id;
assert.deepEqual(book.resultsOf.get(sectionId).map(({ tag }) => tag).slice(0, 7),
  ["KF22", "TA22", "TA23", "TA24", "KF23", "TA25", "KF24"]);

for (const [tag, id] of edits) {
  const old = before.get("results").find((row) => row.id === id);
  const current = result(db, tag);
  assert.deepEqual({ ...current }, {
    ...old, position: { KF22: old.position - 5, KF23: old.position - 2 }[tag] ?? old.position,
    statement_tex: current.statement_tex, statement_html_cache: null, revision: old.revision + 1,
    updated_at: timestamp, updated_by: "codex",
  }, tag);
  assert.equal(current.statement_tex === old.statement_tex, tag === "KF22", tag);
}
for (const [tag, type] of additions) {
  const current = result(db, tag);
  assert.deepEqual([current.type, current.section_id, current.listed, current.state, current.visibility],
    [type, sectionId, 1, "active", "published"]);
  assert.deepEqual([current.revision, current.created_at, current.updated_at, current.created_by,
    current.updated_by, current.statement_html_cache], [1, timestamp, timestamp, "codex", "codex", null]);
  assert.ok(book.byTag.get(tag).number, tag);
  assert.deepEqual({ ...db.prepare("SELECT * FROM tags WHERE tag = ?").get(tag) },
    { tag, kind: "result", created_at: timestamp });
}
for (const tag of provedTags) {
  const p = proof(db, tag);
  assert.deepEqual([p.position, p.status, p.generated_by, p.visibility, p.revision, p.created_at, p.updated_at,
    p.created_by, p.updated_by, p.body_html_cache],
  [1, "ai_generated", "gpt", "published", 1, timestamp, timestamp, "codex", "codex", null]);
  checkSnapshot(db, "proof", p);
}
for (const tag of tags) checkSnapshot(db, "result", result(db, tag));
console.log("PASS: listed examples and remark in reader order, exact snapshots, caches, and write scope");

const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const bibliography = new Set(parseBibliography(setting(db, "bibliography").value).map(({ key }) => key));
const storedRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
let refCount = 0;
function checkRendering(tex, resultId, proofId = null) {
  const { html, refs, warnings } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], tex);
  assert.deepEqual(storedRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort());
  const linked = fillRefs(html, book);
  for (const target of refs) assert.ok(linked.includes('href="/tag/' + target + '"'), target);
  for (const [, key] of html.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    assert.ok(bibliography.has(decodeURIComponent(key)), key);
  }
  refCount += refs.length;
  return html;
}

const figures = new Map([
  ["KE28", "hexagonal-lattice-zeta3-shells"],
  ["KF28", "genus-discriminant-23"],
]);
for (const tag of tags) {
  const row = result(db, tag);
  assert.deepEqual(renderTex(row.title, macros).warnings, [], tag);
  const html = checkRendering(row.statement_tex, row.id);
  if (figures.has(tag)) {
    assert.ok(html.includes('<figure class="tex-figure"><img src="/static/figures/' + figures.get(tag) + '.svg" alt="'));
  }
  if (tag === "TA24") {
    for (const [, link] of row.statement_tex.matchAll(/\\href\{([^}]+)\}/g)) {
      assert.ok(html.includes('href="' + link + '"'), link);
    }
  }
}
for (const tag of provedTags) {
  const p = proof(db, tag);
  checkRendering(p.body_tex, p.result_id, p.id);
}
assert.ok(result(db, "KA24").statement_tex.includes("/static/figures/hexagonal-lattice-zeta3.svg"));
console.log("PASS: all Part E TeX renders, " + refCount + " stored refs match, and both figures are embedded");

const shellSvg = read("../public/static/figures/hexagonal-lattice-zeta3-shells.svg");
const genusSvg = read("../public/static/figures/genus-discriminant-23.svg");
for (const svg of [shellSvg, genusSvg]) {
  const [, width] = svg.match(/viewBox="0 0 (\d+) \d+"/);
  assert.ok(Number(width) <= 680);
  assert.ok(svg.includes("prefers-color-scheme: dark"));
}
const shells = [1, 3, 4, 7, 9];
const epsilon = .001;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < epsilon, [actual, expected]);
const countHits = (m) => [...shellSvg.matchAll(
  /<circle class="hit" cx="([\d.]+)" cy="([\d.]+)" r="4" data-norm-squared="(\d+)"/g,
)].filter((hit) => Number(hit[3]) === m);
const rings = [...shellSvg.matchAll(/class="ring" cx="250" cy="196" r="([\d.]+)" data-shell="(\d+)"/g)];
assert.deepEqual(rings.map((ring) => Number(ring[2])), shells);
assert.ok(shellSvg.includes('class="origin" cx="250" cy="196"'));
assert.equal([...shellSvg.matchAll(/stroke-dasharray="1,5"/g)].length, shells.length);
assert.deepEqual(shells.map((m) => countHits(m).length), [6, 6, 6, 12, 6]);
for (const [, radius, m] of rings) {
  close(Number(radius) / 46, Math.sqrt(Number(m)));
  for (const [, x, y] of countHits(Number(m))) {
    close(Math.hypot(Number(x) - 250, Number(y) - 196) / 46, Math.sqrt(Number(m)));
  }
}
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
const panels = [...genusSvg.matchAll(/<g class="lattice lattice\d">([\s\S]*?)<\/g>/g)];
assert.equal(panels.length, 2);
for (const [index, [, panel]] of panels.entries()) {
  const basis = [...panel.matchAll(/class="basis stroke\d" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)];
  const [u, v] = basis.map(([, x1, y1, x2, y2]) => [(x2 - x1) / 29, (y1 - y2) / 29]);
  close(dot(u, u), [2, 4][index]);
  close(dot(u, v), 1);
  close(dot(v, v), [12, 6][index]);
  close(u[0] * v[1], Math.sqrt(23));
  for (const [, x, y, a, b] of panel.matchAll(
    /class="point\d" cx="([\d.]+)" cy="([\d.]+)" r="3.1" data-a="(-?\d+)" data-b="(-?\d+)"/g,
  )) {
    close((x - basis[0][1]) / 29, a * u[0] + b * v[0]);
    close((basis[0][2] - y) / 29, a * u[1] + b * v[1]);
  }
}

const reduced = [];
for (let a = 1; 3 * a * a <= 23; a++) {
  for (let b = 1 - a; b <= a; b++) {
    const c = (23 + b * b) / (4 * a);
    if (Number.isInteger(c) && c >= a) reduced.push([a, b, c]);
  }
}
assert.deepEqual(reduced, [[1, 1, 6], [2, -1, 3], [2, 1, 3]]);
const q1 = (x, y) => x * x + x * y + 6 * y * y;
const q2 = (x, y) => 2 * x * x + x * y + 3 * y * y;
assert.deepEqual([q2(1, -1), q2(3, 1), q2(4, 0)].map((n) => n / 4), [1, 6, 8]);
for (const modulus of [2, 4, 8, 16]) {
  const remainders = Array.from({ length: modulus }, (_, index) => index);
  const hyperbolicBasisExists = (q) => remainders.some((x) => remainders.some((y) =>
    q(x, y) % modulus === 0 && remainders.some((u) => remainders.some((v) =>
      q(u, v) % modulus === 0 && (x * v - y * u) % 2 !== 0 && q(x + u, y + v) % modulus === 1))));
  assert.ok(hyperbolicBasisExists(q1) && hyperbolicBasisExists(q2), "mod " + modulus);
}
const residues = (q) => {
  const values = new Set();
  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 5; y++) values.add(q(x, y) % 5);
  }
  return [...values].sort();
};
assert.deepEqual(residues((x, y) => x * x + 5 * y * y), [0, 1, 4]);
assert.deepEqual(residues((x, y) => 2 * x * x + 2 * x * y + 3 * y * y), [0, 2, 3]);
console.log("PASS: SVG shell counts and plotted Gram matrices, reduced forms, and local arithmetic");

function combinedState(combined) {
  const results = combined.prepare("SELECT * FROM results ORDER BY tag").all();
  const resultTags = new Map(results.map(({ id, tag }) => [id, tag]));
  const proofs = combined.prepare("SELECT p.*, r.tag FROM proofs p JOIN results r ON r.id = p.result_id ORDER BY r.tag, p.position").all();
  const proofLabels = new Map(proofs.map(({ id, tag, position }) => [id, tag + "/" + position]));
  return {
    results: results.map(({ id, ...row }) => row),
    proofs: proofs.map(({ id, result_id, ...row }) => row),
    refs: rows(combined, "refs").map(({ source_result_id, source_proof_id, target_tag }) =>
      [resultTags.get(source_result_id), proofLabels.get(source_proof_id) ?? "", target_tag].join("\t")).sort(),
    settings: rows(combined, "settings"),
  };
}

if (existsSync(partFPath)) {
  const partF = readFileSync(partFPath, "utf8");
  const eThenF = restore();
  const fThenE = restore();
  apply(eThenF, partE);
  apply(eThenF, partF);
  apply(fThenE, partF);
  const afterF = snapshotTables(fThenE);
  apply(fThenE, partE);
  checkScope(fThenE, afterF);
  for (const combined of [eThenF, fThenE]) {
    checkIntegrity(combined);
    assert.deepEqual(combined.prepare(
      "SELECT position FROM results WHERE section_id = ? GROUP BY position HAVING count(*) > 1",
    ).all(sectionId), []);
    for (const tag of tags) checkSnapshot(combined, "result", result(combined, tag));
    for (const tag of provedTags) checkSnapshot(combined, "proof", proof(combined, tag));
    for (const table of ["ai_remarks", "ai_remark_messages"]) assert.deepEqual(rows(combined, table), before.get(table));
  }
  assert.deepEqual(combinedState(eThenF), combinedState(fThenE));
  eThenF.close();
  fThenE.close();
  console.log("PASS: E then F and F then E agree in scratch SQLite, with disjoint edits and unique positions");
} else {
  console.log("SKIP: both application orders require scripts/fix-remarks-F-2026-11-29.sql");
}
db.close();
