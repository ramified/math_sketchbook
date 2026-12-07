import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, parseBibliography, renderTex } from "../src/latex.ts";
import { TAG_ALPHABET } from "../src/tags.ts";

const operation = "fix-remarks-2026-12-07";
const timestamp = "2026-12-07 15:00:00";
const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const backup = read(`../backup-before-${operation}.sql`);
const patch = read(`./${operation}.sql`);
const rows = (connection, table) => connection.prepare(`SELECT * FROM "${table}" ORDER BY rowid`).all();
const byTag = (connection, table, tag) => connection.prepare(`SELECT * FROM ${table} WHERE tag = ?`).get(tag);
const setting = (connection, key) => connection.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const same = (actual, expected, message) => assert.deepEqual({ ...actual }, { ...expected }, message);

function restore() {
  const connection = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
  connection.exec(backup);
  connection.exec("PRAGMA foreign_keys = ON");
  return connection;
}

function apply(connection) {
  connection.exec("BEGIN");
  try {
    connection.exec(patch);
    connection.exec("COMMIT");
  } catch (error) {
    if (connection.isTransaction) connection.exec("ROLLBACK");
    throw error;
  }
}

const before = restore();
const db = restore();
apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
assert.deepEqual(rows(db, "sqlite_schema"), rows(before, "sqlite_schema"));

const book = await loadBook({
  prepare: (sql) => db.prepare(sql),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, false);
assert.deepEqual(book.chapters.slice(5, 7).map(({ tag, number }) => [tag, number]), [["S222", "6"], ["PRB5", "7"]]);
const chapter = byTag(db, "sections", "S222");
const children = db.prepare("SELECT * FROM sections WHERE parent_id = ? ORDER BY position").all(chapter.id);
assert.deepEqual(children.map(({ tag, position, title }) => [tag, position, title]), [
  ["S223", 1, "Motivation"],
  ["S224", 2, "Tate–Shafarevich groups of Tate twists"],
  ["S225", 3, "What the inequality requires"],
  ["S226", 4, "Why the bound goes beyond the published Vandiver bounds"],
  ["S227", 5, "The proof in the Lean development"],
]);
const newSections = [chapter, ...children];
const resultsIn = db.prepare("SELECT * FROM results WHERE section_id = ? ORDER BY position");
const newResults = children.flatMap(({ id }) => resultsIn.all(id));
const newProofs = db.prepare("SELECT p.* FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag GLOB 'S*' ORDER BY p.id").all();
const firstResult = newResults[0];
assert.deepEqual([firstResult.tag, firstResult.type, firstResult.position, firstResult.listed], ["S2A2", "motivation", 1, 1]);
for (const [resultTag, exampleTag] of [["S2B8", "S2B9"], ["S2BF", "S2BG"], ["S2BH", "S2BJ"]]) {
  const result = byTag(db, "results", resultTag);
  const example = byTag(db, "results", exampleTag);
  assert.deepEqual([example.section_id, example.position, example.type, example.listed],
    [result.section_id, result.position + 1, "example", 1]);
}
const hidden = newResults.filter(({ listed }) => !listed);
assert.ok(hidden.length > 0);
assert.ok(hidden.every(({ tag, type }) => type === "definition" && !book.byTag.get(tag).listed));

const oldY22J = byTag(before, "results", "Y22J");
const y22j = byTag(db, "results", "Y22J");
const oldProblems = byTag(before, "sections", "PRB5");
const openProblems = byTag(db, "sections", "PRB5");
const stamp = { updated_at: timestamp, updated_by: "codex" };
const backlink = "\n\n\\ref{S222} explains this bound and its proof in the Lean development.";
same(y22j, {
  ...oldY22J, ...stamp, statement_tex: oldY22J.statement_tex + backlink, statement_html_cache: null,
  revision: oldY22J.revision + 1,
}, "Y22J changes by one sentence and edit metadata");
same(openProblems, {
  ...oldProblems, ...stamp, position: 7, intro_html_cache: null, revision: oldProblems.revision + 1,
}, "Open problems moves from position 6 to 7");

const newTags = [...newSections, ...newResults].map(({ tag }) => tag).sort();
const newTagSet = new Set(newTags);
const beforeTags = rows(before, "tags");
const allTags = rows(db, "tags");
assert.ok(beforeTags.every(({ tag }) => !tag.startsWith("S")));
assert.deepEqual(allTags.filter(({ tag }) => !newTagSet.has(tag)), beforeTags);
assert.deepEqual(allTags.filter(({ tag }) => newTagSet.has(tag)).map(({ tag }) => tag).sort(), newTags);
for (const row of allTags.filter(({ tag }) => newTagSet.has(tag))) {
  assert.ok(row.tag.startsWith("S") && row.tag.length === 4 && [...row.tag].every((c) => TAG_ALPHABET.includes(c)));
  assert.equal(row.created_at, timestamp);
  assert.equal(row.kind, newResults.some(({ tag }) => tag === row.tag) ? "result" : "section");
}
const allAliases = rows(db, "aliases");
const newAliases = allAliases.filter(({ tag }) => newTagSet.has(tag));
assert.deepEqual(allAliases.filter(({ tag }) => !newTagSet.has(tag)), rows(before, "aliases"));
assert.ok(newAliases.length > 0 && newAliases.every(({ tag, created_at }) => book.byTag.get(tag).kind === "result" && created_at === timestamp));

const unchangedRows = {
  sections: ({ tag }) => tag !== "PRB5" && !newTagSet.has(tag),
  results: ({ tag }) => tag !== "Y22J" && !newTagSet.has(tag),
  proofs: ({ id }) => !newProofs.some((proof) => proof.id === id),
  settings: ({ key }) => key !== "bibliography",
};
for (const [table, keep] of Object.entries(unchangedRows)) {
  assert.deepEqual(rows(db, table).filter(keep), rows(before, table).filter(keep), table);
}
const mutableTables = new Set([...Object.keys(unchangedRows), "refs", "revisions", "tags", "aliases"]);
const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all().map(({ name }) => name);
for (const table of tables.filter((name) => !mutableTables.has(name))) {
  assert.deepEqual(rows(db, table), rows(before, table), table);
}
for (const tag of ["8JU8", "C4S2", "PRB8", "PRB9"]) same(byTag(db, "results", tag), byTag(before, "results", tag), tag);
console.log(`PASS: Local SQLite transaction, integrity, exact write scope, chapter 6, ${newResults.length} new results, ${newProofs.length} proofs, and preserved remark thread`);

const { macros, error } = buildMacros(setting(db, "macros").value);
assert.equal(error, undefined);
const oldBib = setting(before, "bibliography");
const newBib = setting(db, "bibliography");
assert.equal(newBib.revision, oldBib.revision + 1);
assert.ok(newBib.value.startsWith(`${oldBib.value}\n`));
const bibliography = parseBibliography(newBib.value);
const bibKeys = new Set(bibliography.map(({ key }) => key));
assert.equal(bibKeys.size, bibliography.length);
const appendedBib = parseBibliography(newBib.value.slice(oldBib.value.length));
const cited = new Set();
let renderedCount = 0;
function checkRender(label, source) {
  const { html, warnings, refs } = renderTex(source, macros);
  assert.deepEqual(warnings, [], label);
  const filled = fillRefs(html, book);
  assert.ok(!filled.includes("ref-broken"), label);
  for (const tag of refs) {
    assert.ok(book.byTag.has(tag) && filled.includes(`href="/tag/${tag}"`), `${label} → ${tag}`);
  }
  for (const [, citation] of filled.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    const key = decodeURIComponent(citation);
    assert.ok(bibKeys.has(key), `${label} → ${key}`);
    cited.add(key);
  }
  renderedCount++;
  return [...refs].sort();
}
const refsFor = db.prepare("SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS ? ORDER BY target_tag");
const targetTags = (source, proof) => refsFor.all(source, proof).map(({ target_tag }) => target_tag);
const changedIds = new Set([y22j.id, ...newResults.map(({ id }) => id)]);
const affectedRef = ({ source_result_id, source_proof_id }) =>
  (source_proof_id === null && changedIds.has(source_result_id)) || newProofs.some(({ id }) => source_proof_id === id);
assert.deepEqual(rows(db, "refs").filter((row) => !affectedRef(row)), rows(before, "refs").filter((row) => !affectedRef(row)));
for (const s of newSections) {
  assert.ok(s.intro_tex && s.intro_html_cache === null);
  checkRender(`${s.tag} title`, s.title);
  checkRender(`${s.tag} intro`, s.intro_tex);
}
checkRender("PRB5 title", openProblems.title);
checkRender("PRB5 intro", openProblems.intro_tex);
for (const r of [...newResults, y22j]) {
  assert.equal(r.statement_html_cache, null);
  checkRender(`${r.tag} title`, r.title);
  assert.deepEqual(targetTags(r.id, null), checkRender(`${r.tag} statement`, r.statement_tex));
}
for (const p of newProofs) {
  assert.equal(p.body_html_cache, null);
  assert.deepEqual(targetTags(p.result_id, p.id), checkRender(`proof ${p.id}`, p.body_tex));
}
for (const { key, tex } of appendedBib) {
  assert.ok(cited.has(key), `Bibliography item ${key} is cited`);
  checkRender(`bibliography ${key}`, tex);
}
for (const { tag } of hidden) assert.ok(rows(db, "refs").some(({ target_tag }) => target_tag === tag), `${tag} linked`);
console.log(`PASS: ${renderedCount} TeX blocks render with zero warnings, ${rows(db, "refs").filter(affectedRef).length} reference rows match the renderer, and ${appendedBib.length} new citations resolve`);

const snapshotKeys = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes", "position", "understanding"],
  setting: ["key", "value"],
};
const history = (connection, entity, row) => connection.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, row.key ?? String(row.id), row.revision);
function checkSnapshot(connection, entity, row) {
  const saved = history(connection, entity, row);
  const label = `${entity} ${row.tag ?? row.key ?? row.id} revision ${row.revision}`;
  assert.ok(saved, label);
  const snapshot = Object.fromEntries(snapshotKeys[entity].map((key) => [key, row[key]]));
  if (entity === "result") snapshot.aliases = connection.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias")
    .all(row.tag).map(({ alias }) => alias);
  assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp], label);
  assert.deepEqual(JSON.parse(saved.snapshot_json), snapshot, label);
}
const edited = [
  ["section", oldProblems, openProblems],
  ["result", oldY22J, y22j],
  ["setting", oldBib, newBib],
];
for (const [entity, old, updated] of edited) {
  const previous = history(before, entity, old);
  if (previous) assert.deepEqual(history(db, entity, old), previous);
  else checkSnapshot(db, entity, old);
  checkSnapshot(db, entity, updated);
}
for (const [entity, additions] of [["section", newSections], ["result", newResults], ["proof", newProofs]]) {
  for (const row of additions) {
    assert.deepEqual([row.created_at, row.updated_at, row.updated_by, row.revision], [timestamp, timestamp, "codex", 1]);
    if (entity !== "section") assert.equal(row.created_by, "codex");
    checkSnapshot(db, entity, row);
  }
}
const revisions = rows(db, "revisions");
assert.deepEqual(revisions.filter(({ operation_id }) => operation_id !== operation), rows(before, "revisions"));
const operationSize = revisions.filter(({ operation_id }) => operation_id === operation).length;
assert.equal(operationSize, newSections.length + newResults.length + newProofs.length + edited.length
  + edited.filter(([entity, row]) => !history(before, entity, row)).length);
assert.equal(setting(db, "needs_rebuild").value, "1");

const fallback = restore();
for (const [entity, old] of edited) {
  fallback.prepare("DELETE FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?")
    .run(entity, old.key ?? String(old.id), old.revision);
}
fallback.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldFlag = setting(fallback, "needs_rebuild");
apply(fallback);
for (const [entity, old, updated] of edited) {
  checkSnapshot(fallback, entity, old);
  checkSnapshot(fallback, entity, updated);
}
const newFlag = setting(fallback, "needs_rebuild");
same(newFlag, { ...oldFlag, value: "1", revision: oldFlag.revision + 1 });
checkSnapshot(fallback, "setting", oldFlag);
checkSnapshot(fallback, "setting", newFlag);
console.log(`PASS: ${operationSize} operation snapshots, preserved history, missing-baseline snapshot recovery, and rebuild flag`);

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

expectRollback(db, "rerun");
const drift = [
  ["chapter placement", "UPDATE sections SET position = 7 WHERE tag = 'PRB5'"],
  ["result revision", "UPDATE results SET revision = revision + 1 WHERE tag = 'Y22J'"],
  ["bibliography revision", "UPDATE settings SET revision = revision + 1 WHERE key = 'bibliography'"],
  ["referenced revision", "UPDATE results SET revision = revision + 1 WHERE tag = '8JU8'"],
  ["newer history", `INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json)
    VALUES ('result', '${oldY22J.id}', ${oldY22J.revision + 1}, 'test', '{}')`],
  ["reference drift", `DELETE FROM refs WHERE source_result_id = ${oldY22J.id} AND target_tag = '8JU8'`],
  ["prefix collision", "INSERT INTO tags (tag, kind) VALUES ('S999', 'result')"],
  ["alias collision", "INSERT INTO aliases (alias, tag) VALUES ('selmer-window-lean', 'Y22J')"],
];
for (const [label, setup] of drift) expectRollback(before, label, setup);
console.log(`PASS: Guard rolled back rerun and ${drift.length} simulated conflicts without changing any table`);

const abs = (n) => n < 0n ? -n : n;
function gcd(a, b) {
  while (b !== 0n) [a, b] = [b, a % b];
  return abs(a);
}
function fraction(n, d) {
  const divisor = gcd(n, d);
  return [n / divisor, d / divisor];
}
function choose(n, k) {
  let coefficient = 1n;
  for (let j = 1n; j <= k; j++) coefficient = coefficient * (n + 1n - j) / j;
  return coefficient;
}
function bernoulliUpTo(limit) {
  const numbers = [[1n, 1n]];
  // Sum binomial(m+1,j) B_j = 0, including the final term (m+1) B_m.
  for (let m = 1; m <= limit; m++) {
    let [a, b] = [0n, 1n];
    for (let j = 0; j < m; j++) {
      const [n, d] = numbers[j];
      [a, b] = fraction(a * d + b * choose(BigInt(m + 1), BigInt(j)) * n, b * d);
    }
    numbers.push(fraction(-a, b * BigInt(m + 1)));
  }
  return numbers;
}
function factor(n) {
  const factors = [];
  let remaining = abs(n);
  for (let p = 2n; p * p <= remaining; p++) {
    while (remaining % p === 0n) {
      factors.push(p);
      remaining /= p;
    }
  }
  if (remaining > 1n) factors.push(remaining);
  return factors;
}

const numbers = bernoulliUpTo(20);
const oddExample = byTag(db, "results", "S2BJ").statement_tex;
const observedRows = Array.from(oddExample.matchAll(/^([0-9]+) & (-?[0-9]+) & (.+?)(?:\\\\)?$/gm),
  ([, twist, numerator, primes]) => [Number(twist), numerator, primes]);
const calculatedRows = [];
for (let k = 1; k <= 10; k++) {
  const [n, d] = numbers[2 * k];
  const [numerator, denominator] = fraction(n, d * BigInt(2 * k));
  const primes = [...new Set(factor(numerator))].filter((p) => p > 2n);
  calculatedRows.push([2 * k - 1, String(numerator), primes.length ? primes.join(",\\ ") : "\\varnothing"]);
  if (k === 6) {
    assert.ok(oddExample.includes(`B_{12}=-\\frac{${abs(n)}}{${d}}`));
    assert.ok(oddExample.includes(`-\\frac{${abs(numerator)}}{${denominator}}`));
    assert.deepEqual(factor(numerator), [691n]);
    assert.ok(oddExample.includes("contributes $\\ln691$"));
  }
  if (k === 10) assert.ok(oddExample.includes(`${abs(numerator)}=${factor(numerator).join("\\cdot")}`));
}
assert.deepEqual(observedRows, calculatedRows);
const toy = byTag(db, "results", "S2B9").statement_tex;
const primaryOrders = [4n, 3n];
const lengths = primaryOrders.map((order) => factor(order).length);
const toyOrder = primaryOrders.reduce((product, order) => product * order, 1n);
assert.ok(toy.includes(`${lengths[0]}\\ln 2+\\ln 3=\\ln(${primaryOrders[0]}\\cdot${primaryOrders[1]})=\\ln ${toyOrder}`));
const even = byTag(db, "results", "S2BG").statement_tex;
const ell = 5;
const degree = ell - 1;
const pairs = degree / 2;
const discriminant = ell ** (ell - 2);
const factorial = Array.from({ length: degree }, (_, j) => j + 1).reduce((a, b) => a * b, 1);
const minkowski = (4 / Math.PI) ** pairs * factorial / degree ** degree * Math.sqrt(discriminant);
assert.ok(minkowski < 2 && even.includes(`\\left(\\frac4\\pi\\right)^${pairs}\\frac{${degree}!}{${degree}^${degree}}\\sqrt{${ell}^${ell - 2}}<2`));
assert.deepEqual(Array.from({ length: degree - 1 }, (_, j) => j + 1).filter((r) => r % 2 === 0), [2]);
console.log(`PASS: Ten Bernoulli rows by exact rational recurrence and factorization, primary-length example, and cyclotomic Minkowski bound ${minkowski.toFixed(6)} < 2`);

// Numerical witnesses in logarithmic coordinates. The proof supplies the uniform
// asymptotic inequalities. Using logs avoids overflow for the window scales.
const ln2 = Math.log(2);
const ln10 = Math.log(10);
let estimatesChecked = 0;
for (const epsilon of [1 / 53, 1 / 80, 1 / 200]) {
  for (const scaledLog of [560, 600]) {
    const logU = scaledLog / epsilon;
    const logx = 1.1 * logU;
    const e = Math.ceil((2 + 8 * epsilon) * logx / ln2);
    const lowerLogQ = 0.5 * Math.exp(epsilon * logU / 5);
    const upperLogQD = 2 * lowerLogQ * (1 + logU ** 2);
    const logN0 = 8 * ln10;
    const logt = 401 * logx;
    assert.ok((2 + 8 * epsilon) * logx <= e * ln2);
    assert.ok(e * ln2 <= (2 + 8 * epsilon) * logx + ln2 && e * ln2 <= 4 * logx);
    for (const J of [2, 100000]) {
      assert.ok(lowerLogQ > Math.max(12 * ln10, Math.log(3) + 401 * J * logU, logN0));
    }
    assert.ok(upperLogQD <= Math.exp(epsilon * logU / 4));
    const quarter = Math.exp(epsilon * logx / 4);
    const logf = (e + 2) * ln2 + logN0 + upperLogQD;
    const logft = logf + logt;
    assert.ok(logft <= 2 * quarter);
    for (const [C, Cminus, order] of [[1, 1, 1], [17, 8, 105], [1000, 100, 210]]) {
      const primes = [...new Set(factor(BigInt(order)))].map(Number).filter((p) => p > 2);
      const K = 3 + Cminus * order ** 3;
      const logOddTerms = primes.map((p) => Math.log(Cminus * p) + 2 * logft + 2 * Math.log(logft + Math.log(p)));
      const logTerms = [Math.log(3) + logf + 2 * logt + Math.log(logft), ...logOddTerms];
      const peak = Math.max(...logTerms);
      const logBeta = peak + Math.log(logTerms.reduce((sum, term) => sum + Math.exp(term - peak), 0));
      assert.ok(logBeta <= Math.log(K) + 3 * logft);
      assert.ok(C * logft <= 2 * C * quarter);
      const exceptional = Math.exp(4 * epsilon * logx / 5);
      const limit = 0.5 * Math.exp(epsilon * logx);
      const logSummands = [Math.log(ln2) + exceptional, Math.log(K) + 6 * quarter, 2 * C * quarter, Math.log(C) + exceptional];
      assert.ok([limit, ...logSummands].every(Number.isFinite));
      assert.ok(logSummands.every((value) => value <= limit - Math.log(4)));
      assert.ok(logSummands.reduce((sum, value) => sum + Math.exp(value - limit), 0) <= 1);
      assert.ok(12 * logx - limit < 0); // Sample polynomial multiple of sqrt(b)/b.
      assert.ok(logt + Math.log(ln2) > epsilon * logx); // Coarse H² envelope for C >= 1 grows past b.
      assert.ok(Math.log(0.5) + epsilon * logx <= (epsilon / 401) * Math.log(2) + (epsilon / 401) * logt);
      estimatesChecked++;
    }
  }
}

for (const k of [1n, 2n, 3n]) {
  const boundary = k ** 400n;
  assert.equal((k * boundary) ** 400n, boundary ** 401n);
  const y = boundary + 1n;
  const x = k * y;
  assert.ok(x ** 400n <= y ** 401n);
  if (k > 1n) assert.ok(x ** 400n > y ** 400n);
  const logk = Math.log(Number(k));
  const logY = Math.log(Number(y));
  assert.ok(0.5 * logk + 1.5 * logY <= 2 * logY);
  assert.ok(0.5 * Math.exp(logY / 53) <= 0.5 * Math.exp((logk + logY) / 53));
}
const assembly = newProofs.find(({ result_id }) => result_id === byTag(db, "results", "S2C7").id).body_tex;
assert.match(assembly, /2x\^\{\\varepsilon\/4\}/);
assert.match(assembly, /K\\exp\(6x\^\{\\varepsilon\/4\}\)/);
assert.equal((assembly.match(/\\le\\tfrac14\\exp\(\\tfrac12x\^\\varepsilon\)/g) ?? []).length, 4);
const rescaling = byTag(db, "results", "S2E4").statement_tex;
assert.ok(rescaling.includes("\\lfloor x^{400}\\rfloor&\\le\\lfloor y^{401}\\rfloor"));
const comparison = byTag(db, "results", "S2D5").statement_tex;
for (const row of ["\\text{Kurihara} & 2 & \\text{none}", "\\exp(O(r^4\\ln r))", "\\exp(O(r^2\\ln r))", "C(r+1)^A"]) {
  assert.ok(comparison.includes(row));
}
console.log(`PASS: Size inequalities in logarithmic coordinates (${estimatesChecked} parameter sets), exact 400→401 cutoff comparison, and published-threshold table`);

for (const connection of [before, db, fallback]) connection.close();
