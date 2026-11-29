import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, findRefTargets, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const script = (part) => read("./fix-remarks-" + part + "-2026-11-29.sql");
const sql = script("C");
const operation = "fix-remarks-C-2026-11-29";
const timestamp = "2026-11-29 18:00:00";
const positions = {
  "8JR6": 13, "8JS5": 14, "8JT3": 15, "8JT4": 16, "8JT6": 17, "8JT7": 18, "8JT8": 11, "8JT9": 12,
  "8JVD": 6, "8JVM": 5,
  KA26: 5, KA27: 6, KA24: 7, KA28: 4,
  KB29: 8, MA23: 9, KB27: 11, MA24: 12, KB2E: 14, KB2C: 15, MA25: 16, KB2D: 17,
  KD24: 6, KD28: 7,
};
const relisted = new Set(["MA23", "MA24", "MA25"]);
const edited = new Set(["KB29", "KB27", "KB2C", "MA24", "MA25"]);
const newResults = { PA22: ["proposition", 10], PA23: ["example", 13] };
const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by",
    "review_notes", "position", "understanding"],
  setting: ["key", "value"],
};

function apply(db, migration) {
  db.exec("BEGIN");
  try {
    db.exec(migration);
    db.exec("COMMIT");
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}

function restore() {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  db.exec(read("../backup-before-fix-remarks-6-17-2026-11-29.sql"));
  db.exec("PRAGMA foreign_keys = ON");
  apply(db, script("A"));
  apply(db, script("B"));
  return db;
}

const all = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const setting = (db, key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const proof = (db, resultId) => db.prepare("SELECT * FROM proofs WHERE result_id = ?").get(resultId);

function history(db, entity, row) {
  return db.prepare("SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
    .get(entity, row.key ?? String(row.id), row.revision);
}

function checkSnapshot(db, entity, row) {
  const saved = history(db, entity, row);
  assert.ok(saved, entity + " " + (row.key ?? row.id));
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp]);
  const expected = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected);
}

function rejects(db, label, setup = () => {}) {
  const count = db.prepare("SELECT count(*) AS n FROM write_guard");
  const before = count.get().n;
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  setup(db);
  assert.throws(() => db.exec(sql), /CHECK constraint failed: ok = 1/, label);
  assert.equal(db.isTransaction, false, label);
  assert.equal(count.get().n, before, label);
}

const guardDb = restore();
for (const tag of Object.keys(newResults)) {
  assert.ok(tag.startsWith("P") && isTag(tag), tag);
  rejects(guardDb, "tag collision " + tag, (db) =>
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  rejects(guardDb, "alias collision " + tag, (db) =>
    db.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'KB29')").run(tag.toLowerCase()));
}
for (const tag of Object.keys(positions)) {
  const { id, revision } = result(guardDb, tag);
  rejects(guardDb, "stale " + tag, (db) =>
    db.prepare("UPDATE results SET revision = revision + 1 WHERE id = ?").run(id));
  rejects(guardDb, "newer history " + tag, (db) => db.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('result', ?, ?, 'guard-test', '{}')",
  ).run(String(id), revision + 1));
}
rejects(guardDb, "occupied slope position", (db) => db.exec("UPDATE results SET position = 16 WHERE tag = 'KB28'"));
rejects(guardDb, "moved anchor", (db) => db.exec("UPDATE results SET position = 7 WHERE tag = '8JU9'"));
rejects(guardDb, "missing rebuild setting", (db) => db.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
rejects(guardDb, "stale rebuild setting", (db) =>
  db.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
const oldSetting = setting(guardDb, "needs_rebuild");
const oldResult = result(guardDb, "KB27");
guardDb.prepare("DELETE FROM revisions WHERE entity = 'result' AND entity_key = ?").run(String(oldResult.id));
apply(guardDb, sql);
checkSnapshot(guardDb, "result", oldResult);
checkSnapshot(guardDb, "setting", oldSetting);
const newSetting = setting(guardDb, "needs_rebuild");
assert.deepEqual({ ...newSetting }, { ...oldSetting, value: "1", revision: oldSetting.revision + 1 });
checkSnapshot(guardDb, "setting", newSetting);
guardDb.close();

const before = restore();
const after = restore();
apply(after, sql);
rejects(after, "rerun");
const duplicatePositions = (db) => db.prepare(
  "SELECT section_id, position, count(*) AS n FROM results GROUP BY section_id, position HAVING count(*) > 1",
).all();
function checkIntegrity(db) {
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
  assert.deepEqual(duplicatePositions(db), duplicatePositions(before));
}
checkIntegrity(after);
console.log("PASS: scratch SQLite apply, integrity, position collisions, guards, rollback, rerun and snapshot fallback");

for (const [tag, position] of Object.entries(positions)) {
  const old = result(before, tag);
  const row = result(after, tag);
  assert.notEqual(history(before, "result", old)?.author ?? old.updated_by, "admin", tag);
  assert.equal(row.statement_tex !== old.statement_tex, edited.has(tag), tag);
  assert.equal(row.title !== old.title, tag === "MA24", tag);
  assert.deepEqual({ ...row }, {
    ...old, position, listed: relisted.has(tag) ? 1 : old.listed,
    title: row.title, statement_tex: row.statement_tex, statement_html_cache: null,
    revision: old.revision + 1, updated_at: timestamp, updated_by: "codex",
  }, tag);
  const oldSnapshot = history(before, "result", old);
  if (oldSnapshot) assert.deepEqual(history(after, "result", old), oldSnapshot);
  else checkSnapshot(after, "result", old);
  checkSnapshot(after, "result", row);
}

const slopeSection = result(after, "KB29").section_id;
const proofs = [];
for (const [tag, [type, position]] of Object.entries(newResults)) {
  const row = result(after, tag);
  assert.deepEqual({ ...after.prepare("SELECT * FROM tags WHERE tag = ?").get(tag) },
    { tag, kind: "result", created_at: timestamp });
  assert.deepEqual({ ...row }, {
    id: row.id, tag, type, title: row.title, statement_tex: row.statement_tex,
    statement_html_cache: null, section_id: slopeSection, position,
    visibility: "published", state: "active", replaced_by_id: null, derived_from_proof_id: null,
    derived_from_proof_revision: null, revision: 1, created_at: timestamp, updated_at: timestamp,
    created_by: "codex", updated_by: "codex", listed: 1, understanding: "unclear",
  });
  checkSnapshot(after, "result", row);
  const p = proof(after, row.id);
  assert.deepEqual({ ...p }, {
    id: p.id, result_id: row.id, position: 1, body_tex: p.body_tex, body_html_cache: null,
    status: "ai_generated", generated_by: "gpt", generator_detail: "Codex (spec by Claude Opus 5.5)",
    generation_run_id: null, reviewed_by: null, review_notes: null, visibility: "published",
    revision: 1, created_at: timestamp, updated_at: timestamp, created_by: "codex",
    updated_by: "codex", understanding: "unclear",
  });
  checkSnapshot(after, "proof", p);
  proofs.push(p);
}
assert.equal(setting(after, "needs_rebuild").value, "1");

const rebuilt = new Set([...edited, ...Object.keys(newResults)].map((tag) => result(after, tag).id));
const proofIds = new Set(proofs.map(({ id }) => id));
const keep = {
  tags: ({ tag }) => !Object.hasOwn(newResults, tag),
  results: ({ tag }) => !Object.hasOwn(positions, tag) && !Object.hasOwn(newResults, tag),
  proofs: ({ id }) => !proofIds.has(id),
  revisions: ({ operation_id }) => operation_id !== operation,
  refs: ({ source_result_id, source_proof_id }) => source_proof_id === null
    ? !rebuilt.has(source_result_id) : !proofIds.has(source_proof_id),
};
const tables = before.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
for (const { name } of tables) {
  const filter = keep[name] ?? (() => true);
  assert.deepEqual(all(after, name).filter(filter), all(before, name).filter(filter), name);
}
console.log("PASS: 24 result revisions, 2 new results and proofs, exact snapshots, and untouched rows including remark tables");

const load = (db, hidden = false) => loadBook({
  prepare: (statement) => db.prepare(statement),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, hidden);
const oldBook = await load(before);
const book = await load(after);
const editorBook = await load(after, true);
const auditedGroups = [
  ["8JT5", "8JT8", "8JT9"], ["8JT4", "8JT6", "8JT7"], ["8JU9", "8JVM", "8JVD"],
  ["KA25", "KA28", "KA26", "KA27", "KA24"], ["KD26", "KD24", "KD28"],
  ["KB29", "MA23", "PA22", "KB27", "MA24", "PA23", "KB2E", "KB2C", "MA25", "KB2D"],
];
function checkOrder(inBook, tags) {
  const { parentId } = inBook.byTag.get(tags[0]);
  const section = inBook.resultsOf.get(parentId).map(({ tag }) => tag);
  const start = section.indexOf(tags[0]);
  assert.ok(start >= 0, tags[0]);
  assert.deepEqual(section.slice(start, start + tags.length), tags);
}
for (const tags of auditedGroups) checkOrder(editorBook, tags);
checkOrder(book, auditedGroups.at(-1).filter((tag) => tag !== "KB2E"));
const exampleCount = (db) => db.prepare("SELECT count(*) AS n FROM results WHERE type = 'example'").get().n;
assert.equal(exampleCount(before), 27);
assert.equal(exampleCount(after), 28);

const numbers = {
  MA23: ["", "B.2.6"], PA22: ["", "B.2.7"], KB27: ["B.2.6", "B.2.8"],
  MA24: ["", "B.2.9"], PA23: ["", "B.2.10"], KB2C: ["B.2.7", "B.2.11"],
  MA25: ["", "B.2.12"], KB2D: ["B.2.8", "B.2.13"],
};
const numberChanges = {};
for (const [tag, { number }] of book.byTag) {
  const oldNumber = oldBook.byTag.get(tag)?.number ?? "";
  if (number !== oldNumber) numberChanges[tag] = [oldNumber, number];
}
assert.deepEqual(numberChanges, numbers);
console.log("PASS: 28 examples accounted for, section adjacency and all 8 reader label changes");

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
for (const tag of [...edited, ...Object.keys(newResults)]) {
  const row = result(after, tag);
  checkTex(tag + " title", row.title);
  checkTex(tag, row.statement_tex, row.id);
}
for (const p of proofs) checkTex("proof " + p.id, p.body_tex, p.result_id, p.id);
assert.equal(all(after, "refs").filter((row) => !keep.refs(row)).length, refCount);

function incoming(db) {
  const sources = db.prepare(
    "SELECT tag || ' title' AS source, title AS tex FROM results" +
    " UNION ALL SELECT tag || ' statement', statement_tex FROM results" +
    " UNION ALL SELECT r.tag || ' proof ' || p.position, p.body_tex FROM proofs p JOIN results r ON r.id = p.result_id" +
    " UNION ALL SELECT tag || ' title', title FROM sections" +
    " UNION ALL SELECT tag || ' intro', intro_tex FROM sections",
  ).all();
  const aliases = new Map(all(db, "aliases").map(({ tag, alias }) => [alias.toLowerCase(), tag]));
  const affected = new Set([...Object.keys(positions), ...Object.keys(newResults)]);
  const links = new Set();
  for (const { source, tex } of sources) {
    assert.doesNotMatch(tex, /(?:^|[^\d.])B\.2\.[6-8](?![\d.])/, source + " hard-codes a changed label");
    for (const { target, end } of findRefTargets(tex)) {
      const tag = aliases.get(target.toLowerCase()) ?? target;
      if (!affected.has(tag)) continue;
      const part = tex.slice(end).match(/^[}\]](\([ivx]+\))/)?.[1] ?? "";
      if (part) assert.ok(result(db, tag).statement_tex.includes("\\item[" + part + "]"), tag + part);
      links.add(source + " → " + tag + part);
    }
  }
  return links;
}
const afterIncoming = incoming(after);
for (const link of incoming(before)) assert.ok(afterIncoming.has(link), "preserved " + link);
for (const [tag, [, number]] of Object.entries(numbers)) {
  const html = checkTex(tag + " label", "\\ref{" + tag + "}");
  assert.ok(html.includes(" " + number + "</a>"), tag);
}
console.log("PASS: renderer matched " + refCount + " rebuilt refs, accepted all new TeX and preserved incoming links and cited parts");

const figure = checkTex("MA25", result(after, "MA25").statement_tex);
assert.match(figure, /<div class="center">.*?<\/div>\s*<figure class="tex-figure">/s);
assert.match(figure, /src="\/static\/figures\/hn-threshold-z-plus-3z\.svg"/);
assert.match(figure, /alt="Three levels show L on top through minus ln 3\.[^"]+bottom level is the zero lattice above 0\."/);
const svg = read("../public/static/figures/hn-threshold-z-plus-3z.svg");
assert.match(svg, /@media \(prefers-color-scheme: dark\)/);
const endpoints = [...svg.matchAll(/<circle class="(open|closed)" cx="(\d+)" cy="(\d+)"/g)];
assert.deepEqual(endpoints.map(([, kind]) => kind), ["closed", "open", "closed", "open"]);
const [[, , leftX, top], [, , leftOpenX, mid], [, , rightX, midEnd], [, , rightOpenX, bottom]] = endpoints;
assert.equal(leftX, leftOpenX);
assert.equal(rightX, rightOpenX);
assert.equal(mid, midEnd);
assert.ok(Number(leftX) < Number(rightX) && Number(top) < Number(mid) && Number(mid) < Number(bottom));
const segments = [...svg.matchAll(/class="segment" d="M(\d+) (\d+)H(\d+)"/g)];
assert.equal(segments.length, 3);
assert.deepEqual(segments.map(([, , y]) => y), [top, mid, bottom]);
assert.deepEqual([segments[0][3], segments[1][1], segments[1][3], segments[2][1]],
  [leftX, leftX, rightX, rightX]);
const [, axisY] = svg.match(/class="axis" d="M\d+ (\d+)H/);
assert.ok(Number(axisY) > Number(bottom));
assert.ok(svg.includes('class="guide" d="M' + leftX + " " + top + "V" + axisY +
  " M" + rightX + " " + mid + "V" + axisY + '"'));
assert.ok(svg.includes('x="' + leftX + '" y="' + (Number(axisY) + 26) + '">−ln 3</text>'));
assert.ok(svg.includes('x="' + rightX + '" y="' + (Number(axisY) + 26) + '">0</text>'));
console.log("PASS: centered figure, alt text, three ordered levels, jump guides and endpoint inclusion");

// Normalize allocated IDs to compare the two orders by permanent result tag.
function content(db) {
  const resultTags = new Map(all(db, "results").map(({ id, tag }) => [id, tag]));
  const proofKeys = new Map(all(db, "proofs").map(({ id, result_id, position }) =>
    [id, resultTags.get(result_id) + ":" + position]));
  const sorted = (rows) => rows.map((row) => JSON.stringify(row)).sort();
  return {
    results: sorted(all(db, "results").map(({ id, ...row }) => row)),
    proofs: sorted(all(db, "proofs").map(({ id, result_id, ...row }) => [resultTags.get(result_id), row])),
    refs: sorted(all(db, "refs").map(({ source_result_id, source_proof_id, target_tag }) =>
      [resultTags.get(source_result_id), proofKeys.get(source_proof_id) ?? null, target_tag])),
    revisions: sorted(all(db, "revisions").map(({ id, entity, entity_key, snapshot_json, ...row }) => {
      const snapshot = JSON.parse(snapshot_json);
      if (entity === "proof" && snapshot.result_id !== undefined) {
        snapshot.result_id = resultTags.get(snapshot.result_id) ?? snapshot.result_id;
      }
      const key = entity === "result" ? resultTags.get(Number(entity_key)) :
        entity === "proof" ? proofKeys.get(Number(entity_key)) : entity_key;
      return [entity, key ?? entity_key, snapshot, row];
    })),
    tags: sorted(all(db, "tags")),
    settings: all(db, "settings"),
  };
}

if (existsSync(new URL("./fix-remarks-D-2026-11-29.sql", import.meta.url))) {
  const cd = restore();
  const dc = restore();
  const partD = script("D");
  apply(cd, sql);
  apply(cd, partD);
  apply(dc, partD);
  apply(dc, sql);
  for (const combined of [cd, dc]) {
    checkIntegrity(combined);
    for (const table of ["ai_remarks", "ai_remark_messages"]) assert.deepEqual(all(combined, table), all(before, table));
  }
  const forward = content(cd);
  const reverse = content(dc);
  for (const [table, rows] of Object.entries(forward)) {
    const other = reverse[table];
    assert.equal(rows.length, other.length, table + " row count");
    const different = rows.findIndex((row, index) => JSON.stringify(row) !== JSON.stringify(other[index]));
    assert.equal(different, -1, table + " mismatch at sorted row " + different +
      (different === -1 ? "" : "\n" + JSON.stringify(rows[different]).slice(0, 500) +
        "\n" + JSON.stringify(other[different]).slice(0, 500)));
  }
  cd.close();
  dc.close();
  console.log("PASS: C then D and D then C produce equivalent tag-based content, references and revision history");
} else {
  assert.ok(!process.argv.includes("--with-d"), "Part D SQL is required for --with-d");
  console.log("SKIP: Part D SQL unavailable for the two-order check");
}

before.close();
after.close();
