import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, findRefTargets, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const baseline = read("../backup-before-remark-threads-2026-11-29.sql");
const sql = read("./fix-remarks-A-2026-11-29.sql");
const operation = "fix-remarks-A-2026-11-29";
const timestamp = "2026-11-29 16:00:00";
const changed = {
  KA24: 2, KA25: 2, KA28: 1, KB29: 1, KB27: 1, KB2C: 1,
  KB2E: 1, KE28: 1, KC27: 1, KC28: 1, KC29: 1,
};
const additions = {
  MA22: ["lemma", "KA25", 0], MA23: ["example", "KB29", 0],
  MA24: ["example", "KB27", 0], MA25: ["example", "KB2C", 0],
  MA26: ["motivation", "KC27", 1],
};
const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
    "review_notes", "position", "understanding"],
  setting: ["key", "value"],
};

function restore() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  db.exec(baseline);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

function apply(db, script = sql) {
  db.exec("BEGIN");
  try {
    db.exec(script);
    db.exec("COMMIT");
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}

const rows = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const saturationProof = (db) => db.prepare("SELECT * FROM proofs WHERE result_id = ?").get(result(db, "MA22").id);

function history(db, entity, row) {
  return db.prepare("SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
    .get(entity, row.key ?? String(row.id), row.revision);
}

function checkSnapshot(db, entity, row, partA = true) {
  const saved = history(db, entity, row);
  assert.ok(saved, entity + " " + (row.key ?? row.id));
  if (partA) {
    assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp]);
  }
  const expected = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected);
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

const guardDb = restore();
for (const tag of Object.keys(additions)) {
  assert.ok(isTag(tag) && tag.startsWith("M"), tag);
  checkGuard(guardDb, tag + " tag collision", (db) =>
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  checkGuard(guardDb, tag + " alias collision", (db) =>
    db.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'KA25')").run(tag.toLowerCase()));
}
for (const [tag, revision] of Object.entries(changed)) {
  const { id } = result(guardDb, tag);
  checkGuard(guardDb, tag + " wrong revision", (db) =>
    db.prepare("UPDATE results SET revision = revision + 1 WHERE id = ?").run(id));
  checkGuard(guardDb, tag + " newer history", (db) => db.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('result', ?, ?, 'guard-test', '{}')",
  ).run(String(id), revision + 1));
}
checkGuard(guardDb, "missing rebuild setting", (db) => db.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "unexpected position", (db) => db.exec("UPDATE results SET position = 7 WHERE tag = 'KC25'"));
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
checkGuard(guardDb, "wrong rebuild revision", (db) =>
  db.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "newer rebuild history", (db) => db.exec(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', 2, 'guard-test', '{}')",
));
const oldSetting = setting(guardDb, "needs_rebuild");
const oldResult = result(guardDb, "KB27");
guardDb.prepare("DELETE FROM revisions WHERE entity = 'result' AND entity_key = ?").run(String(oldResult.id));
apply(guardDb);
checkSnapshot(guardDb, "result", oldResult);
checkSnapshot(guardDb, "setting", oldSetting);
const newSetting = setting(guardDb, "needs_rebuild");
assert.deepEqual({ ...newSetting }, { ...oldSetting, value: "1", revision: oldSetting.revision + 1 });
checkSnapshot(guardDb, "setting", newSetting);
guardDb.close();

const before = restore();
const after = restore();
apply(after);
checkGuard(after, "rerun");

const duplicatePositions = (db) => db.prepare(
  "SELECT section_id, position, count(*) AS n FROM results GROUP BY section_id, position HAVING count(*) > 1",
).all();
const baselineDuplicates = duplicatePositions(before);
function checkIntegrity(db) {
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
  assert.deepEqual(duplicatePositions(db), baselineDuplicates);
}
checkIntegrity(after);
console.log("PASS: scratch SQLite apply, foreign keys, no new position collisions, guards, rollback, rerun and snapshot fallback");

const revised = Object.keys(changed).map((tag) => result(after, tag));
const inserted = Object.keys(additions).map((tag) => result(after, tag));
const editedTex = revised.filter(({ tag }) => tag !== "KC28" && tag !== "KC29");
const shifted = new Set(["KC27", "KC28", "KC29"]);
const renamed = new Set(["KA24", "KA28", "KB2E", "KE28"]);
for (const row of revised) {
  const { tag } = row;
  const old = result(before, tag);
  assert.equal(old.revision, changed[tag], tag);
  assert.notEqual(history(before, "result", old)?.author, "admin", tag);
  assert.equal(row.statement_tex !== old.statement_tex, editedTex.includes(row), tag);
  assert.equal(row.title !== old.title, renamed.has(tag), tag);
  assert.deepEqual({ ...row }, {
    ...old, title: row.title, statement_tex: row.statement_tex, statement_html_cache: null,
    position: old.position + Number(shifted.has(tag)), revision: old.revision + 1,
    updated_at: timestamp, updated_by: "codex",
  }, tag);
  checkSnapshot(after, "result", old, false);
  checkSnapshot(after, "result", row);
}
for (const row of inserted) {
  const [type, parent, listed] = additions[row.tag];
  assert.deepEqual({ ...after.prepare("SELECT * FROM tags WHERE tag = ?").get(row.tag) },
    { tag: row.tag, kind: "result", created_at: timestamp });
  assert.deepEqual({ ...row }, {
    id: row.id, tag: row.tag, type, title: row.title, statement_tex: row.statement_tex,
    statement_html_cache: null, section_id: result(after, parent).section_id, position: row.position,
    visibility: "published", state: "active", replaced_by_id: null, derived_from_proof_id: null,
    derived_from_proof_revision: null, revision: 1, created_at: timestamp, updated_at: timestamp,
    created_by: "codex", updated_by: "codex", listed, understanding: "unclear",
  });
  checkSnapshot(after, "result", row);
}
assert.equal(result(after, "MA26").position + 1, result(after, "KC27").position);
const proof = saturationProof(after);
assert.deepEqual({ ...proof }, {
  id: proof.id, result_id: result(after, "MA22").id, position: 1, body_tex: proof.body_tex,
  body_html_cache: null, status: "ai_generated", generated_by: "gpt",
  generator_detail: "Codex (spec by Claude Opus 5.5)", generation_run_id: null, reviewed_by: null,
  review_notes: null, visibility: "published", revision: 1, created_at: timestamp, updated_at: timestamp,
  created_by: "codex", updated_by: "codex", understanding: "unclear",
});
checkSnapshot(after, "proof", proof);
assert.equal(rows(after, "revisions").filter((row) => row.operation_id === operation).length,
  revised.length + inserted.length + 1);
assert.equal(setting(after, "needs_rebuild").value, "1");

const touched = new Set([...revised, ...inserted].map(({ tag }) => tag));
const rebuilt = new Set([...editedTex, ...inserted].map(({ id }) => id));
const keep = {
  tags: ({ tag }) => !Object.hasOwn(additions, tag),
  results: ({ tag }) => !touched.has(tag),
  proofs: ({ id }) => id !== proof.id,
  revisions: ({ operation_id }) => operation_id !== operation,
  refs: ({ source_result_id, source_proof_id }) =>
    source_proof_id === null ? !rebuilt.has(source_result_id) : source_proof_id !== proof.id,
};
for (const { name } of before.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) {
  assert.deepEqual(rows(after, name).filter(keep[name] ?? (() => true)),
    rows(before, name).filter(keep[name] ?? (() => true)), name);
}
console.log("PASS: 9 revised texts, 2 position-only updates, 5 new results, 1 new proof and exact snapshots");
console.log("PASS: all other rows match the baseline, including ai_remarks");

const bookDb = {
  prepare: (statement) => after.prepare(statement),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
};
const book = await loadBook(bookDb, false);
const editorBook = await loadBook(bookDb, true);
const { macros, error } = buildMacros(setting(after, "macros").value);
assert.equal(error, undefined);
const storedRefs = after.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
let refCount = 0;
function checkTex(label, tex, resultId, proofId = null) {
  const { html, refs, warnings } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  if (resultId !== undefined) {
    assert.deepEqual(storedRefs.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
    refCount += refs.length;
  }
  const linked = fillRefs(html, book);
  for (const target of refs) {
    assert.ok(book.byTag.has(target) && linked.includes('href="/tag/' + target + '"'), label + " links to " + target);
  }
  return linked;
}

const rendered = new Map();
for (const row of [...editedTex, ...inserted]) {
  checkTex(row.tag + " title", row.title);
  rendered.set(row.tag, checkTex(row.tag, row.statement_tex, row.id));
}
checkTex("MA22 proof", proof.body_tex, proof.result_id, proof.id);
for (const row of inserted) {
  assert.equal(book.resultsOf.get(row.section_id).some(({ tag }) => tag === row.tag), Boolean(row.listed), row.tag);
  assert.ok(editorBook.resultsOf.get(row.section_id).some(({ tag }) => tag === row.tag), row.tag);
}
assert.equal(rows(after, "refs").filter((row) => !keep.refs(row)).length, refCount);
console.log("PASS: renderer matched " + refCount + " rebuilt refs, rendered all new TeX without warnings and checked reader visibility");

const incoming = {
  KA24: ["KA22 statement", "KA27 statement", "KB2E statement", "KE28 statement", "KE28 statement"],
  KA25: ["KA27 statement", "KA27 proof 165", "KA28 statement", "KB25 statement", "KB28 proof 169", "KC28 proof 175"],
  KA27: ["KA24 statement(ii)", "KB24 proof 166(i)", "KB24 proof 166(ii)", "KB24 proof 166(iii)"],
  KA28: ["KA25 statement"],
  KB29: ["KB27 statement", "KB27 proof 171", "KB27 proof 171", "KB27 proof 171"],
  KB27: ["KB2C statement", "KB2D proof 172(ii)–(iii)", "KB2D proof 172(ii)–(iii)", "KB2E statement",
    "KC28 proof 175(ii)", "KC28 proof 175(ii)"],
  KB2C: ["KB2D statement", "KB2D proof 172", "KC28 proof 175"],
  KB2E: ["KB27 statement"],
  KE28: ["KE25 statement", "KE27 statement"],
  KC27: ["KC28 statement", "KC28 proof 175", "KC28 proof 175", "KC29 statement"],
  KC28: ["KC29 statement", "KC29 statement", "Q7MQ proof 162"],
  KC29: [],
};
const incomingAdded = {
  KA25: ["MA22 statement"], KA27: ["KA24 statement(i)", "KA24 statement(iii)", "MA23 statement(ii)"],
  KB29: ["MA23 statement"], KB27: ["MA24 statement"],
  KB2C: ["MA25 statement"], KC27: ["MA26 statement"], KC28: ["MA26 statement"],
};

function texSources(db) {
  return [
    ...rows(db, "results").flatMap(({ tag, statement_tex, title }) =>
      [[tag + " statement", statement_tex], [tag + " title", title]]),
    ...db.prepare("SELECT r.tag, p.id, p.body_tex FROM proofs p JOIN results r ON r.id = p.result_id").all()
      .map(({ tag, id, body_tex }) => [tag + " proof " + id, body_tex]),
    ...rows(db, "sections").flatMap(({ tag, intro_tex, title }) =>
      [[tag + " intro", intro_tex], [tag + " title", title]]),
  ];
}

const partSuffix = /\([ivx]+\)(?:–\([ivx]+\))?$/;
function verifyIncoming(db, sources, tag, expected) {
  const aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ?").all(tag).map(({ alias }) => alias);
  const keys = [tag, ...aliases];
  const actual = sources.flatMap(([source, tex]) => {
    if (!keys.some((key) => tex.includes(key))) return [];
    return findRefTargets(tex).filter(({ target }) => keys.includes(target)).map(({ end }) => {
      const suffix = tex.slice(end).match(/^[}\]](\([ivx]+\)(?:–\([ivx]+\))?)/)?.[1] ?? "";
      for (const part of suffix.matchAll(/\([ivx]+\)/g)) {
        assert.ok(result(db, tag).statement_tex.includes("\\item[" + part[0] + "]"), tag + part[0]);
      }
      return source + suffix;
    });
  });
  assert.deepEqual(actual.sort(), [...expected].sort(), tag + " incoming TeX");
  const refs = db.prepare(
    "SELECT r.tag, f.source_proof_id FROM refs f JOIN results r ON r.id = f.source_result_id WHERE f.target_tag = ?",
  ).all(tag).map(({ tag: source, source_proof_id: id }) => source + (id === null ? " statement" : " proof " + id));
  assert.deepEqual(refs.sort(), [...new Set(expected.map((source) => source.replace(partSuffix, "")))].sort(),
    tag + " incoming stored refs");
}

const beforeSources = texSources(before);
const afterSources = texSources(after);
for (const [tag, expected] of Object.entries(incoming)) {
  verifyIncoming(before, beforeSources, tag, expected);
  verifyIncoming(after, afterSources, tag, [...expected, ...(incomingAdded[tag] ?? [])]);
}
console.log("PASS: audited incoming TeX and stored refs, including aliases and cited parts");

function checkFigure(tag, name, altEnd) {
  assert.match(rendered.get(tag), /<div class="center">.*?<\/div>\s*<figure class="tex-figure">/s);
  assert.ok(rendered.get(tag).includes('src="/static/figures/' + name + '.svg"'), tag);
  assert.ok(rendered.get(tag).includes(altEnd + '" style="width:100%"'), tag);
  const svg = read("../public/static/figures/" + name + ".svg");
  assert.match(svg, /@media \(prefers-color-scheme: dark\)/);
  return svg;
}
const hex = checkFigure("KA24", "hexagonal-lattice-zeta3", "fundamental parallelogram shaded");
const [, coordinates] = hex.match(/<polygon class="cell" points="([^"]+)"/);
const [[x0, y0], [x1, y1], [x12, y12], [x2, y2]] = coordinates.split(" ").map(
  (point) => point.split(",").map(Number),
);
const scale = x1 - x0;
assert.ok(scale > 0 && y1 === y0);
assert.ok(Math.abs((x2 - x0) / scale + 1 / 2) < 0.001);
assert.ok(Math.abs((y0 - y2) / scale - Math.sqrt(3) / 2) < 0.001);
assert.equal(x12 + x0, x1 + x2);
assert.equal(y12 + y0, y1 + y2);
const coefficients = Array(10).fill(0);
for (let a = -4; a <= 4; a++) {
  for (let b = -4; b <= 4; b++) {
    const normSquared = a * a - a * b + b * b;
    if (normSquared < coefficients.length) coefficients[normSquared]++;
  }
}
assert.deepEqual(coefficients, [1, 6, 0, 6, 6, 0, 0, 12, 0, 6]);
const line = checkFigure("MA25", "hn-threshold-z-plus-3z", "Above 0 it has the zero lattice.");
const endpoints = [...line.matchAll(/<circle class="(open|closed)" cx="(\d+)" cy="(\d+)"/g)]
  .map(([, kind, x, y]) => [kind, Number(x), Number(y)]);
const [[firstKind, firstX, upper], [secondKind, secondX, middle],
  [thirdKind, thirdX, thirdY], [fourthKind, fourthX, fourthY]] = endpoints;
assert.deepEqual([firstKind, secondKind, thirdKind, fourthKind], ["closed", "open", "closed", "open"]);
assert.ok(firstX === secondX && secondX < thirdX && thirdX === fourthX);
assert.ok(upper < middle && middle === thirdY && upper === fourthY);
assert.ok(line.includes('x="' + firstX + '" y="184">−ln 3</text>'));
assert.ok(line.includes('x="' + thirdX + '" y="184">0</text>'));
console.log("PASS: centered figures, Eisenstein basis and theta coefficients, and threshold jump labels and endpoints");

// A/B can allocate different internal IDs. Compare content and links by permanent tag.
function canonical(db) {
  return [
    db.prepare("SELECT * FROM results ORDER BY tag").all().map(({ id, ...row }) => row),
    db.prepare("SELECT r.tag, p.* FROM proofs p JOIN results r ON r.id = p.result_id ORDER BY r.tag, p.position").all()
      .map(({ id, result_id, ...row }) => row),
    db.prepare("SELECT r.tag, p.position, f.target_tag FROM refs f " +
      "JOIN results r ON r.id = f.source_result_id LEFT JOIN proofs p ON p.id = f.source_proof_id " +
      "ORDER BY r.tag, p.position, f.target_tag").all(),
    db.prepare("SELECT * FROM tags ORDER BY tag").all(),
    db.prepare("SELECT * FROM settings ORDER BY key").all(),
  ];
}

if (process.argv.includes("--with-b")) {
  const partB = read("./fix-remarks-B-2026-11-29.sql");
  const onlyB = restore();
  const ab = restore();
  const ba = restore();
  apply(onlyB, partB);
  checkIntegrity(onlyB);
  for (const tag of touched) {
    assert.deepEqual(result(onlyB, tag), result(before, tag), tag + " untouched by B");
  }
  apply(ab);
  apply(ab, partB);
  apply(ba, partB);
  apply(ba);
  checkIntegrity(ab);
  checkIntegrity(ba);
  assert.deepEqual(canonical(ab), canonical(ba));
  for (const db of [ab, ba]) {
    for (const tag of touched) checkSnapshot(db, "result", result(db, tag));
    checkSnapshot(db, "proof", saturationProof(db));
    assert.deepEqual(rows(db, "ai_remarks"), rows(before, "ai_remarks"));
  }
  for (const db of [onlyB, ab, ba]) db.close();
  console.log("PASS: Part B alone and both apply orders A→B and B→A on fresh scratch copies");
}
before.close();
after.close();
