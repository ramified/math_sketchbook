import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";

const operation = "fix-remarks-A-2026-12-07b";
const timestamp = "2026-12-07 21:00:00";
const baseline = readFileSync(new URL("../backup-before-fix-remarks-2026-12-07b.sql", import.meta.url), "utf8");
const patch = readFileSync(new URL(`./${operation}.sql`, import.meta.url), "utf8");
const before = restore();
const db = restore();
const sectionId = before.prepare("SELECT id FROM sections WHERE tag = 'S224'").get().id;
const remarkIds = new Set([54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78]);
const tables = before.prepare(`SELECT name FROM sqlite_schema WHERE type = 'table'
  AND name NOT LIKE 'sqlite_%' ORDER BY name`).all().map(({ name }) => name);

function restore() {
  const connection = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  connection.exec(baseline);
  connection.exec("PRAGMA foreign_keys=ON");
  return connection;
}

function apply(connection, sql = patch) {
  connection.exec("BEGIN");
  try {
    connection.exec(sql);
    connection.exec("COMMIT");
  } finally {
    if (connection.isTransaction) connection.exec("ROLLBACK");
  }
}

const rows = (connection, table) => connection.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all();
const setting = (connection, key) => connection.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const sectionResults = (connection) => connection.prepare("SELECT * FROM results WHERE section_id = ? ORDER BY position")
  .all(sectionId);
const result = (tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const plain = (row) => ({ ...row });

apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), before.prepare("PRAGMA foreign_key_check").all());
const ordered = sectionResults(db);
const oldResults = new Map(sectionResults(before).map((r) => [r.tag, r]));
const newResults = ordered.filter((r) => !oldResults.has(r.tag));
const changed = ordered.filter((r) => r.revision !== oldResults.get(r.tag)?.revision);
const changedResultIds = new Set(changed.map(({ id }) => id));
assert.deepEqual(ordered.map(({ position }) => position), ordered.map((_, i) => i + 1));
const position = (tag) => result(tag).position;
for (const [dependency, use] of [
  ["S2B4", "EA24"], ["S2B5", "EA22"], ["EA22", "S2B6"], ["EA25", "EA26"], ["EA26", "S2B6"],
  ["EA27", "S2B7"], ["S2B7", "S2B8"], ["EA28", "S2BB"], ["S2BB", "S2BA"], ["EA29", "S2BC"],
  ["EA2A", "S2BD"], ["EA2B", "S2BE"], ["EA2C", "S2BE"], ["S2BE", "EA2M"], ["EA2M", "EA2F"],
  ["EA2F", "S2BF"], ["EA2H", "EA2J"], ["EA2P", "EA2D"], ["EA2P", "EA2E"], ["EA2E", "S2BH"], ["EA2K", "S2BH"],
]) assert.ok(position(dependency) < position(use), `${dependency} before ${use}`);
assert.deepEqual([result("EA22").type, result("EA22").listed], ["definition", 1]);
assert.deepEqual([result("EA2F").type, result("EA2F").listed], ["example", 1]);
assert.ok(ordered.slice(position("S2BE"), position("EA2F") - 1).every(({ listed }) => listed === 0));
for (const r of newResults) {
  assert.match(r.tag, /^EA[2-9A-HJ-KM-NP-Z]{2}$/);
  assert.deepEqual([r.revision, r.created_at, r.created_by], [1, timestamp, "codex"]);
  assert.equal(db.prepare("SELECT kind FROM tags WHERE tag = ?").get(r.tag).kind, "result");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM aliases WHERE tag = ?").get(r.tag).n, 1);
}
for (const r of changed) {
  assert.deepEqual([r.updated_at, r.updated_by, r.statement_html_cache], [timestamp, "codex", null]);
  const old = oldResults.get(r.tag);
  if (!old) continue;
  assert.equal(r.revision, old.revision + 1);
  const fields = ["position", "title", "statement_tex", "revision", "updated_at", "updated_by", "statement_html_cache"];
  assert.deepEqual(Object.keys(r).filter((key) => old[key] !== r[key] && !fields.includes(key)), [], r.tag);
}

const oldProofs = new Map(rows(before, "proofs").map((p) => [p.id, p]));
const changedProofs = rows(db, "proofs").filter((p) => p.revision !== oldProofs.get(p.id)?.revision);
const changedProofIds = new Set(changedProofs.map(({ id }) => id));
for (const p of changedProofs) {
  assert.ok(ordered.some(({ id }) => id === p.result_id));
  assert.deepEqual([p.updated_at, p.updated_by, p.body_html_cache], [timestamp, "codex", null]);
  const old = oldProofs.get(p.id);
  if (old) {
    assert.equal(p.revision, old.revision + 1);
    const fields = ["body_tex", "revision", "updated_at", "updated_by", "body_html_cache"];
    assert.deepEqual(Object.keys(p).filter((key) => old[key] !== p[key] && !fields.includes(key)), []);
  } else {
    assert.deepEqual([p.position, p.revision, p.created_at, p.created_by, p.generated_by, p.status],
      [1, 1, timestamp, "codex", "gpt", "ai_generated"]);
  }
}
const newTags = new Set(newResults.map(({ tag }) => tag));
const ownRevision = (r) => r.operation_id === operation;
const affectedRef = (r) => r.source_proof_id === null ? changedResultIds.has(r.source_result_id)
  : changedProofIds.has(r.source_proof_id);
const scoped = {
  results: (r) => r.section_id === sectionId,
  proofs: (p) => changedProofIds.has(p.id),
  refs: affectedRef,
  revisions: ownRevision,
  settings: (s) => ["bibliography", "needs_rebuild"].includes(s.key),
  tags: (r) => newTags.has(r.tag),
  aliases: (r) => newTags.has(r.tag),
  ai_remarks: (r) => remarkIds.has(r.id),
  ai_remark_messages: (r) => remarkIds.has(r.remark_id) && r.author === "ai" && r.created_at === timestamp,
};
for (const table of tables) {
  const outOfScope = (row) => !scoped[table]?.(row);
  assert.deepEqual(rows(db, table).filter(outOfScope), rows(before, table).filter(outOfScope), table);
}

for (const id of remarkIds) {
  const lookup = (connection) => connection.prepare("SELECT * FROM ai_remarks WHERE id = ?").get(id);
  const old = lookup(before);
  const updated = lookup(db);
  assert.equal(old.status, "open");
  assert.ok(updated.ai_reply?.trim());
  assert.deepEqual(plain(updated), {
    ...old, status: "done", updated_at: timestamp, updated_by: "codex", ai_reply: updated.ai_reply,
  });
  const addedMessages = db.prepare("SELECT * FROM ai_remark_messages WHERE remark_id = ? AND created_at = ?")
    .all(id, timestamp);
  assert.equal(addedMessages.length, 1, `Remark #${id}`);
  assert.deepEqual([addedMessages[0].author, addedMessages[0].body, addedMessages[0].created_by],
    ["ai", updated.ai_reply, "codex"]);
}
console.log(`PASS: ${newResults.length} new results, ${changed.length - newResults.length} revised results, ${changedProofs.length} proofs, and ${remarkIds.size} replies in scope`);

const allTags = new Set(rows(db, "tags").map(({ tag }) => tag));
const macroSetting = buildMacros(setting(db, "macros").value);
assert.equal(macroSetting.error, undefined);
const bib = setting(db, "bibliography");
const oldBib = setting(before, "bibliography");
assert.equal(bib.revision, oldBib.revision + 1);
assert.ok(bib.value.startsWith(oldBib.value + "\n"));
const bibItems = (source) => [...source.matchAll(/\\bibitem\{([^}]+)\}\s*([^\n]*)/g)];
const bibKeys = bibItems(bib.value).map(([, key]) => key);
assert.equal(new Set(bibKeys).size, bibKeys.length);
const appendedBib = bibItems(bib.value.slice(oldBib.value.length));
assert.deepEqual(appendedBib.map(([, key]) => key), ["NeukirchSchmidtWingberg", "MilneArithmeticDuality"]);
const citations = new Set();
let renderedCount = 0;
function render(label, source) {
  const rendered = renderTex(source, macroSetting.macros);
  assert.deepEqual(rendered.warnings, [], label);
  for (const tag of rendered.refs) assert.ok(allTags.has(tag), label);
  for (const [, keys] of source.matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g)) {
    for (const key of keys.split(",").map((key) => key.trim())) {
      assert.ok(bibKeys.includes(key), `${label} cites ${key}`);
      citations.add(key);
    }
  }
  renderedCount++;
  return rendered;
}

const outgoing = db.prepare(`SELECT target_tag FROM refs
  WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag`);
function checkRefs(label, tex, resultId, proofId) {
  const rendered = render(label, tex);
  assert.deepEqual(outgoing.all(resultId, proofId).map(({ target_tag }) => target_tag), [...rendered.refs].sort(), label);
  return rendered.html;
}
for (const r of changed) {
  render(`${r.tag} title`, r.title);
  const html = checkRefs(`${r.tag} statement`, r.statement_tex, r.id, null);
  if (r.tag === "EA24") {
    assert.equal((html.match(/class="tikzcd-node"/g) ?? []).length, 4);
    assert.equal((html.match(/class="tikzcd-label"/g) ?? []).length, 3);
  }
}
for (const p of changedProofs) checkRefs(`Proof ${p.id}`, p.body_tex, p.result_id, p.id);
for (const [, key, tex] of appendedBib) {
  assert.ok(citations.has(key), key);
  render(key, tex);
}
for (const r of newResults.filter(({ listed }) => !listed)) {
  assert.ok(db.prepare("SELECT 1 FROM refs WHERE target_tag = ?").get(r.tag), `Inbound link to ${r.tag}`);
}
assert.ok(result("EA22").statement_tex.includes(String.raw`H^1(G_{E,S_\ell},M_r)`));
assert.ok(result("EA22").statement_tex.includes(String.raw`\prod_{v\mid\ell}H^1(E_v,M_r)`));
console.log(`PASS: ${renderedCount} TeX blocks with zero warnings, ${rows(db, "refs").filter(affectedRef).length} renderer-matched references, and bibliography keys`);

const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes",
    "position", "understanding"],
  setting: ["key", "value"],
};
const history = (connection, entity, row) => connection.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);
function checkSnapshot(connection, entity, row, author = "codex") {
  const saved = history(connection, entity, row);
  const label = `${entity} ${row.tag ?? row.key ?? row.id} revision ${row.revision}`;
  assert.ok(saved, label);
  const snapshot = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") {
    snapshot.aliases = rows(connection, "aliases").filter(({ tag }) => tag === row.tag)
      .map(({ alias }) => alias).sort();
  }
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, author, timestamp], label);
  assert.deepEqual(JSON.parse(saved.snapshot_json), snapshot, label);
}

const revisions = [
  ...changed.map((r) => ["result", oldResults.get(r.tag), r]),
  ...changedProofs.map((p) => ["proof", oldProofs.get(p.id), p]),
  ["setting", oldBib, bib],
];
let snapshots = 0;
for (const [entity, old, updated] of revisions) {
  checkSnapshot(db, entity, updated);
  snapshots++;
  if (!old) continue;
  const saved = history(before, entity, old);
  if (saved) assert.deepEqual(history(db, entity, old), saved);
  else {
    checkSnapshot(db, entity, old);
    snapshots++;
  }
}
assert.equal(rows(db, "revisions").filter(ownRevision).length, snapshots);
assert.deepEqual(setting(db, "needs_rebuild"), setting(before, "needs_rebuild"));

const fallback = restore();
const oldResult = oldResults.get("S2BA");
const oldProof = [...oldProofs.values()].find((p) => p.result_id === oldResult.id);
for (const [entity, row] of [["result", oldResult], ["proof", oldProof], ["setting", oldBib]]) {
  fallback.prepare("DELETE FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
    .run(entity, row.key ?? String(row.id), row.revision);
}
fallback.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldFlag = setting(fallback, "needs_rebuild");
apply(fallback);
checkSnapshot(fallback, "result", oldResult, oldResult.updated_by);
checkSnapshot(fallback, "proof", oldProof, "(before history)");
checkSnapshot(fallback, "setting", oldBib);
const flag = setting(fallback, "needs_rebuild");
assert.deepEqual(plain(flag), { ...oldFlag, value: "1", revision: oldFlag.revision + 1 });
assert.deepEqual(JSON.parse(history(fallback, "setting", flag).snapshot_json),
  { key: "needs_rebuild", value: "1" });
assert.equal(history(fallback, "setting", flag).operation_id, operation);
console.log(`PASS: ${snapshots} operation snapshots, preserved history, baseline snapshot recovery, and rebuild flag`);

function expectRollback(connection, label, setup = "") {
  const initial = tables.map((table) => rows(connection, table));
  connection.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  try {
    if (setup) connection.exec(setup);
    assert.throws(() => connection.exec(patch), /CHECK constraint failed: ok = 1/, label);
    assert.equal(connection.isTransaction, false, label);
    assert.deepEqual(tables.map((table) => rows(connection, table)), initial, label);
  } finally {
    if (connection.isTransaction) connection.exec("ROLLBACK");
  }
}
const conflicts = [
  ["result revision", "UPDATE results SET revision = revision + 1 WHERE tag = 'S2BA'"],
  ["result position", "UPDATE results SET position = 99 WHERE tag = 'S2B8'"],
  ["proof edit", `UPDATE proofs SET body_tex = 'manual edit' WHERE id = ${oldProof.id}`],
  ["newer history", `INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json)
    VALUES ('result', '${oldResult.id}', ${oldResult.revision + 1}, 'test', '{}')`],
  ["reference drift", "DELETE FROM refs WHERE source_result_id = (SELECT id FROM results WHERE tag = 'S2B6')"],
  ["tag collision", "INSERT INTO tags (tag, kind) VALUES ('EA22', 'result')"],
  ["alias collision", "INSERT INTO aliases (alias, tag) VALUES ('selmer-groups-of-tate-twists', 'S2B6')"],
  ["bibliography edit", "UPDATE settings SET value = value || 'changed' WHERE key = 'bibliography'"],
  ["new editor message", "INSERT INTO ai_remark_messages (remark_id, author, body) VALUES (70, 'editor', 'New edit')"],
];
expectRollback(db, "rerun");
for (const [label, setup] of conflicts) expectRollback(before, label, setup);
console.log(`PASS: Rerun and ${conflicts.length} simulated conflicts rolled back without changing any table`);

const partBUrl = new URL("./fix-remarks-B-2026-12-07b.sql", import.meta.url);
if (existsSync(partBUrl)) {
  const partB = readFileSync(partBUrl, "utf8");
  const aFirst = restore();
  const bFirst = restore();
  apply(aFirst);
  apply(aFirst, partB);
  apply(bFirst, partB);
  apply(bFirst);
  // Physical ids of inserts depend on order. Compare the section by tags and positions.
  const content = (connection) => sectionResults(connection).map((r) => [
    r.tag, r.type, r.title, r.statement_tex, r.position, r.revision,
    connection.prepare("SELECT body_tex FROM proofs WHERE result_id = ? ORDER BY position").all(r.id),
  ]);
  assert.deepEqual(content(aFirst), content(db));
  assert.deepEqual(content(bFirst), content(db));
  assert.deepEqual(aFirst.prepare("PRAGMA foreign_key_check").all(), bFirst.prepare("PRAGMA foreign_key_check").all());
  aFirst.close();
  bFirst.close();
  console.log("PASS: Applied Part A and Part B in both orders");
} else {
  console.log("PASS: Applied Part A alone (no Part B SQL present)");
}

const abs = (n) => n < 0n ? -n : n;
function fraction(n, d) {
  let a = abs(n);
  let b = d;
  while (b !== 0n) [a, b] = [b, a % b];
  return [n / a, d / a];
}
function bernoulliUpTo(limit) {
  const numbers = [[1n, 1n]];
  for (let m = 1n; m <= limit; m++) {
    let [a, b] = [0n, 1n];
    let choose = 1n;
    for (let j = 0n; j < m; j++) {
      const [n, d] = numbers[Number(j)];
      [a, b] = fraction(a * d + b * choose * n, b * d);
      choose = choose * (m + 1n - j) / (j + 1n);
    }
    numbers.push(fraction(-a, b * (m + 1n)));
  }
  return numbers;
}
function valuation(n, p) {
  let count = 0n;
  while (n % p === 0n) {
    n /= p;
    count++;
  }
  return count;
}

const b = bernoulliUpTo(34);
assert.deepEqual(b[4], [-1n, 30n]);
assert.deepEqual(fraction(b[4][0], 4n * b[4][1]), [-1n, 120n]);
assert.match(result("EA2J").statement_tex, /-1\/120\)=-1/);
const irregularIndices = b.flatMap(([n], i) => i >= 2 && i % 2 === 0 && n % 37n === 0n ? [i] : []);
assert.deepEqual(irregularIndices, [32]);
assert.equal(valuation(b[32][0], 37n), 1n);
assert.ok(result("EA2F").statement_tex.includes(`B_{32}=-\\frac{37\\cdot${abs(b[32][0]) / 37n}}{${b[32][1]}}`));
const exponent = (1 - irregularIndices[0] + 36) % 36;
assert.equal(exponent, 5);
assert.ok(result("EA2F").statement_tex.includes(`\\omega^${exponent}`));
for (let k = 1n; k <= 17n; k++) {
  const [n, d] = b[Number(2n * k)];
  const [weibel] = fraction(n, d * 4n * k);
  const [adriazola] = fraction(n, d * 2n * k);
  for (const p of [3n, 5n, 7n, 11n, 23n, 37n, 691n]) {
    assert.equal(valuation(weibel, p), valuation(adriazola, p));
  }
}
assert.deepEqual([2n, 3n, 5n].map((p) => p ** valuation(12n, p)), [4n, 3n, 1n]);

function determinant(matrix) {
  // Bareiss elimination keeps the determinant computation integral.
  const size = matrix.length;
  let sign = 1n;
  let previous = 1n;
  for (let k = 0; k < size - 1; k++) {
    const pivotRow = matrix.findIndex((row, i) => i >= k && row[k] !== 0n);
    if (pivotRow === -1) return 0n;
    if (pivotRow !== k) {
      [matrix[k], matrix[pivotRow]] = [matrix[pivotRow], matrix[k]];
      sign *= -1n;
    }
    const pivot = matrix[k][k];
    for (let i = k + 1; i < size; i++) {
      for (let j = k + 1; j < size; j++) {
        const n = matrix[i][j] * pivot - matrix[i][k] * matrix[k][j];
        assert.equal(n % previous, 0n);
        matrix[i][j] = n / previous;
      }
      matrix[i][k] = 0n;
    }
    previous = pivot;
  }
  return sign * matrix.at(-1).at(-1);
}

function relativeClassNumber(prime, generator) {
  const residues = [1n];
  for (let j = 1n; j < prime - 1n; j++) residues.push(residues.at(-1) * generator % prime);
  assert.equal(BigInt(new Set(residues).size), prime - 1n);
  const half = Number((prime - 1n) / 2n);
  // The odd-character sums are the values of this polynomial at the roots of t^half + 1.
  const coefficients = residues.slice(0, half).map((a, j) => a - residues[j + half]);
  const matrix = coefficients.map((_, i) => coefficients.map((_, j) =>
    i >= j ? coefficients[i - j] : -coefficients[i - j + half]));
  const numerator = abs(determinant(matrix));
  // The relative class number formula is 2p times the product of the odd L(0,chi)/2.
  const denominator = (2n * prime) ** BigInt(half - 1);
  assert.equal(numerator % denominator, 0n);
  return numerator / denominator;
}

// Masley's Table 2 gives the real class numbers for conductor/degree (23,11) and (37,18).
const realClassNumbers = [1n, 1n];
const relativeClassNumbers = [relativeClassNumber(23n, 5n), relativeClassNumber(37n, 2n)];
assert.deepEqual(relativeClassNumbers, [3n, 37n]);
const classNumbers = relativeClassNumbers.map((minus, i) => minus * realClassNumbers[i]);
for (const [i, p] of [23n, 37n].entries()) {
  assert.ok(result("EA2F").statement_tex.includes(`h(\\Q(\\mu_{${p}}))=${classNumbers[i]}`));
}
assert.deepEqual(classNumbers.map((h, i) => [23n, 37n][i] ** valuation(h, [23n, 37n][i])), [1n, 37n]);
console.log("PASS: Exact cyclic tensors, Bernoulli arithmetic, odd-prime normalization, relative class numbers and eigenspace exponent");

for (const connection of [before, db, fallback]) connection.close();
