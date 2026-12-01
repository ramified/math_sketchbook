import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, parseBibliography, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";
import { growthSvg, lemniscateDerivatives } from "./plot-lemniscate-growth.mjs";

const operation = "fix-remarks-2026-12-01";
const timestamp = "2026-12-01 15:00:00";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const backup = read(`../backup-before-${operation}.sql`);
const patch = read(`./${operation}.sql`);
const stamp = { updated_at: timestamp, updated_by: "codex" };
const created = { ...stamp, created_at: timestamp, created_by: "codex", revision: 1 };

const outlines = {
  "7HH9": "8JK2 X227 8UBZ~",
  "8JU4": "Y22M C4W2 X222! X223! X224 F22A Y22N Y22P 8JUC Y22Q 8JUA Y22R 8JUB!",
  WJQV: "GCHB F22B 9DWZ 6HEC X225! 9QGA! 3QUC 9KTS ZFM6 4Y6Q",
  Q7MK: "X226! Q7MN Y22S Y22T Y22U Q7MP Q7MQ Q7MR",
};
const statementEdits = new Set("F22A 6HEC Q7MN 8JK2 8JT7 8JTA 8JV2 Y22N".split(" "));
const proofEdits = new Map([[103, "8JR6"], [131, "8JK2"]]);
const additions = {
  X222: [320, "definition", "Factors credited to each lift"],
  X223: [321, "definition", "The local deduction and index loss"],
  X224: [322, "motivation", "What the gain measures"],
  X225: [323, "example", "The first lemniscate derivatives"],
  X226: [324, "definition", "The cutoff"],
  X227: [325, "remark", "Under GRH the estimate holds for all large $x$"],
};
const newTags = Object.keys(additions);
const newProofId = 206;
const snapshots = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes",
    "position", "understanding"],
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

const rows = (db, table) => db.prepare(`SELECT * FROM "${table.replaceAll('"', '""')}" ORDER BY rowid`).all();
const byId = (db, table, id) => db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
const byTag = (db, table, tag) => db.prepare(`SELECT * FROM ${table} WHERE tag = ?`).get(tag);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const revision = (db, entity, row) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);

function checkSnapshot(db, entity, row) {
  const label = `${entity} ${row.tag ?? row.id ?? row.key}, revision ${row.revision}`;
  const saved = revision(db, entity, row);
  assert.ok(saved, label);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp], label);
  const expected = Object.fromEntries(snapshots[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias")
      .all(row.tag).map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected, label);
}

const before = restore();
const db = restore();
assert.deepEqual(before.prepare("SELECT tag FROM tags WHERE tag LIKE 'X%'").all(), []);
for (const tag of newTags) {
  assert.ok(tag.startsWith("X") && isTag(tag), tag);
  assert.equal(before.prepare("SELECT 1 FROM aliases WHERE alias = ? COLLATE NOCASE").get(tag), undefined);
}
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
const placements = new Map();
for (const [sectionTag, outline] of Object.entries(outlines)) {
  const section = byTag(db, "sections", sectionTag);
  const expected = outline.split(" ").map((label, index) => {
    const tag = label.replace(/[!~]$/, "");
    const placement = { position: index + 1, listed: Number(!label.endsWith("!")),
      state: label.endsWith("~") ? "retired" : "active" };
    placements.set(tag, { section_id: section.id, ...placement });
    return { tag, ...placement };
  });
  const actual = db.prepare("SELECT tag, position, listed, state FROM results WHERE section_id = ? ORDER BY position")
    .all(section.id);
  assert.deepEqual(actual.map((row) => ({ ...row })), expected, sectionTag);
  assert.deepEqual(editor.resultsOf.get(section.id).map(({ tag }) => tag), expected.map(({ tag }) => tag), sectionTag);
  assert.deepEqual(book.resultsOf.get(section.id).map(({ tag }) => tag),
    expected.filter(({ listed, state }) => listed && state === "active").map(({ tag }) => tag), sectionTag);
  for (const { tag, listed, state } of expected) {
    if (state === "active") assert.equal(Boolean(book.byTag.get(tag)?.number), Boolean(listed), tag);
  }
}
const retired = byTag(db, "results", "8UBZ");
assert.deepEqual([retired.id, retired.title, retired.statement_tex, retired.visibility, retired.state],
  [319, "", "", "draft", "retired"]);
assert.equal(book.byTag.has("8UBZ"), false);
assert.equal(editor.byTag.get("8UBZ").hidden, true);
assert.ok(byTag(db, "tags", "8UBZ"));
console.log("PASS: contiguous positions in four sections, public and editor outlines, and retirement of 8UBZ");

const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const bibliography = new Set(parseBibliography(setting(db, "bibliography").value).map(({ key }) => key));
const refsFor = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag",
);
const resultSources = new Set();
const proofSources = new Set();
let texCount = 0;
let refCount = 0;
function checkRender(tex, label, resultId, proofId = null) {
  const { html, warnings, refs } = renderTex(tex, macros);
  assert.deepEqual(warnings, [], label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const tag of refs) {
    assert.ok(book.byTag.has(tag) && filled.includes(`href="/tag/${tag}"`), `${label} → ${tag}`);
  }
  for (const [, citation] of filled.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    assert.ok(bibliography.has(decodeURIComponent(citation)), `${label} → ${citation}`);
  }
  if (resultId !== undefined) {
    assert.deepEqual(refsFor.all(resultId, proofId).map(({ target_tag }) => target_tag), [...refs].sort(), label);
    if (proofId === null) resultSources.add(resultId);
    else proofSources.add(proofId);
    refCount += refs.length;
  }
  texCount++;
  return filled;
}

const revised = [];
function checkUpdate(entity, old, row, updates, cache) {
  const label = old.tag ?? String(old.id);
  assert.ok(row, label);
  if (Object.entries(updates).some(([key, value]) => value !== old[key])) {
    Object.assign(updates, stamp, { revision: old.revision + 1, [cache]: null });
    revised.push([entity, old, row]);
  }
  assert.deepEqual({ ...row }, { ...old, ...updates }, label);
}

const oldSections = rows(before, "sections");
assert.equal(rows(db, "sections").length, oldSections.length);
for (const old of oldSections) {
  const row = byId(db, "sections", old.id);
  const updates = {};
  if (old.tag === "7HH9") {
    assert.ok(row.intro_tex.startsWith(old.intro_tex + " "));
    assert.notEqual(row.intro_tex, old.intro_tex);
    updates.intro_tex = row.intro_tex;
    checkRender(row.intro_tex, "7HH9 intro");
  }
  checkUpdate("section", old, row, updates, "intro_html_cache");
}

const oldResults = rows(before, "results");
for (const old of oldResults) {
  const row = byId(db, "results", old.id);
  const updates = { ...placements.get(old.tag) };
  if (statementEdits.has(old.tag)) {
    assert.notEqual(row.statement_tex, old.statement_tex, old.tag);
    updates.statement_tex = row.statement_tex;
  }
  if (statementEdits.has(old.tag) || updates.position !== undefined && updates.position !== old.position) {
    checkRender(row.statement_tex, old.tag, row.id);
  }
  checkUpdate("result", old, row, updates, "statement_html_cache");
}
const addedResults = rows(db, "results").filter(({ id }) => !byId(before, "results", id));
assert.deepEqual(addedResults.map(({ tag }) => tag), newTags);
const figure = "/static/figures/lemniscate-growth.svg";
for (const row of addedResults) {
  const { tag } = row;
  const [id, type, title] = additions[tag];
  assert.ok(row.statement_tex.trim(), tag);
  assert.deepEqual({ ...row }, {
    id, tag, type, title, ...placements.get(tag), ...created,
    statement_tex: row.statement_tex, statement_html_cache: null, visibility: "published",
    replaced_by_id: null, derived_from_proof_id: null, derived_from_proof_revision: null, understanding: "unclear",
  });
  checkRender(row.title, `${tag} title`);
  const html = checkRender(row.statement_tex, tag, row.id);
  if (tag === "X225") assert.ok(html.includes(`src="${figure}"`));
}
assert.deepEqual(rows(db, "tags").filter(({ tag }) => !newTags.includes(tag)), rows(before, "tags"));
for (const tag of newTags) {
  assert.deepEqual({ ...byTag(db, "tags", tag) }, { tag, kind: "result", created_at: timestamp });
}

const oldProofs = rows(before, "proofs");
assert.equal(rows(db, "proofs").length, oldProofs.length + 1);
for (const old of oldProofs) {
  const row = byId(db, "proofs", old.id);
  const tag = proofEdits.get(old.id);
  const updates = {};
  if (tag) {
    assert.equal(old.result_id, byTag(before, "results", tag).id, tag);
    assert.notEqual(row.body_tex, old.body_tex, tag);
    updates.body_tex = row.body_tex;
    checkRender(row.body_tex, `${tag} proof`, row.result_id, row.id);
  }
  checkUpdate("proof", old, row, updates, "body_html_cache");
}
const newProof = byId(db, "proofs", newProofId);
assert.ok(newProof.body_tex.trim());
assert.deepEqual({ ...newProof }, {
  id: newProofId, result_id: additions.X227[0], position: 1, body_tex: newProof.body_tex,
  body_html_cache: null, status: "ai_generated", generated_by: "gpt", generator_detail: "Codex",
  generation_run_id: null, reviewed_by: null, review_notes: null, visibility: "published",
  understanding: "unclear", ...created,
});
checkRender(newProof.body_tex, "X227 proof", newProof.result_id, newProof.id);

const untouchedRef = ({ source_result_id, source_proof_id }) => source_proof_id === null
  ? !resultSources.has(source_result_id) : !proofSources.has(source_proof_id);
const afterRefs = rows(db, "refs");
assert.deepEqual(afterRefs.filter(untouchedRef), rows(before, "refs").filter(untouchedRef));
assert.equal(afterRefs.filter((row) => !untouchedRef(row)).length, refCount);
for (const { target_tag } of afterRefs) assert.ok(editor.byTag.has(target_tag), target_tag);
assert.ok(!afterRefs.some(({ source_result_id, target_tag }) => source_result_id === retired.id || target_tag === retired.tag));
console.log(`PASS: renderTex and references for ${texCount} fields, ${refCount} rebuilt edges, and resolvable citations`);

let snapshotCount = addedResults.length + 1;
for (const [entity, old, row] of revised) {
  checkSnapshot(db, entity, row);
  snapshotCount++;
  const baseline = revision(before, entity, old);
  if (baseline) assert.deepEqual(revision(db, entity, old), baseline, old.tag ?? old.id);
  else {
    checkSnapshot(db, entity, old);
    snapshotCount++;
  }
}
for (const row of addedResults) checkSnapshot(db, "result", row);
checkSnapshot(db, "proof", newProof);
const history = rows(db, "revisions");
assert.deepEqual(history.filter((row) => row.operation_id !== operation), rows(before, "revisions"));
assert.equal(history.filter((row) => row.operation_id === operation).length, snapshotCount);

const changedTables = new Set(["sections", "results", "proofs", "tags", "refs", "revisions"]);
const schema = (db) => db.prepare("SELECT * FROM sqlite_schema ORDER BY name").all();
assert.deepEqual(schema(db), schema(before));
for (const { name, type } of schema(before)) {
  if (type === "table" && !changedTables.has(name)) assert.deepEqual(rows(db, name), rows(before, name), name);
}
console.log(`PASS: exact write scope, ${revised.length} revised rows, ${addedResults.length} new results, one new proof, and preserved remark tables`);

const statement = (tag) => byTag(db, "results", tag).statement_tex;
const factorial = (n) => Array.from({ length: n }, (_, index) => BigInt(index + 1)).reduce((product, k) => product * k, 1n);
const tenFactorial = factorial(10);
const factorization = [];
let remaining = tenFactorial;
for (let p = 2n; p <= remaining; p++) {
  let exponent = 0;
  while (remaining % p === 0n) {
    remaining /= p;
    exponent++;
  }
  if (exponent) factorization.push(exponent === 1 ? String(p) : `${p}^${exponent}`);
}
assert.ok(statement("X224").includes(`10!=${factorization.join("\\cdot")}=${tenFactorial}`));

// Evaluate the recurrence independently by composing two binomial coefficients.
const binomial = [[1n]];
for (let n = 1; n <= 200; n++) {
  const previous = binomial[n - 1];
  binomial.push(Array.from({ length: n + 1 }, (_, k) => (previous[k - 1] ?? 0n) + (previous[k] ?? 0n)));
}
const exact = [0n, 1n];
for (let m = 0; m <= 198; m++) {
  let sum = 0n;
  for (let i = 0; i <= m; i++) {
    if (!exact[i]) continue;
    for (let j = 0; i + j <= m; j++) {
      const k = m - i - j;
      if (exact[j] && exact[k]) {
        sum += binomial[m][i] * binomial[m - i][j] * exact[i] * exact[j] * exact[k];
      }
    }
  }
  exact.push(-2n * sum);
}
const { derivatives } = lemniscateDerivatives(200);
assert.deepEqual(derivatives, exact);
const table = [...statement("X225").matchAll(/^(\d+) & (-?\d+) \\\\$/gm)]
  .map(([, n, value]) => [Number(n), BigInt(value)]);
const firstEight = exact.flatMap((value, n) => value === 0n ? [] : [[n, value]]).slice(0, 8);
assert.deepEqual(table, firstEight);
const last = exact.findLastIndex((value) => value !== 0n);
const magnitude = (value) => value < 0n ? -value : value;
const digits = magnitude(exact[last]).toString().length;
const factorialDigits = factorial(last).toString().length;
assert.ok(statement("X225").includes(`At $n=${last}$, the last nonzero derivative shown has $${digits}$ digits in absolute value, and $${last}!$ has $${factorialDigits}$ digits.`));
assert.ok(exact.every((value, n) => n <= 1 || magnitude(value) < factorial(n)));
const svg = read(`../public${figure}`);
assert.equal(svg, growthSvg());
assert.match(svg, /^<svg\b/);
assert.equal([...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].every(([, label]) => /^\d+$/.test(label)), true);
console.log(`PASS: 10! = ${tenFactorial}, eight exact derivatives, and reproducible SVG through index 200 (${digits} vs ${factorialDigits} digits at ${last})`);

const drift = restore();
function rejected(connection, label, setup = () => {}) {
  const oldGuard = rows(connection, "write_guard");
  connection.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  try {
    setup();
    assert.throws(() => connection.exec(patch), /CHECK constraint failed: ok = 1/, label);
    assert.equal(connection.isTransaction, false, label);
    assert.deepEqual(rows(connection, "write_guard"), oldGuard, label);
  } finally {
    if (connection.isTransaction) connection.exec("ROLLBACK");
  }
}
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
    drift.prepare("INSERT INTO aliases (alias, tag) VALUES (?, '7HH9')").run(tag.toLowerCase()));
}
rejected(drift, "result slot collision", () => drift.exec("UPDATE results SET section_id = 103, position = 2 WHERE tag = '8JVP'"));
rejected(drift, "changed refs", () => drift.exec("DELETE FROM refs WHERE id = (SELECT min(id) FROM refs WHERE source_proof_id = 103)"));
rejected(drift, "nonempty editor draft", () => drift.exec("UPDATE results SET statement_tex = 'New text' WHERE id = 319"));
rejected(drift, "missing rebuild flag", () => drift.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
rejected(drift, "newer rebuild flag history", () => drift.exec(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', 2, 'test', '{}')",
));
drift.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldFlag = setting(drift, "needs_rebuild");
apply(drift);
const newFlag = setting(drift, "needs_rebuild");
assert.deepEqual({ ...newFlag }, { ...oldFlag, value: "1", revision: oldFlag.revision + 1 });
if (!revision(before, "setting", oldFlag)) checkSnapshot(drift, "setting", oldFlag);
checkSnapshot(drift, "setting", newFlag);
console.log("PASS: SQLite integrity, guard rollback on rerun and drift, and rebuild flag");
for (const connection of [before, db, drift]) connection.close();
