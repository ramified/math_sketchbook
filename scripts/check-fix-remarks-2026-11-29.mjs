import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fillRefs, loadBook } from "../src/book.ts";
import { buildMacros, renderTex } from "../src/latex.ts";
import { isTag } from "../src/tags.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const backup = read("../backup-before-fix-remarks-2026-11-29-r6.sql");
const patch = read("./fix-remarks-2026-11-29.sql");
const report = read("../implement_plan/tasks/2026-11-29-fix-remarks.md.report.md");
const operation = "fix-remarks-2026-11-29-r6";
const timestamp = "2026-11-29 22:30:00";
const edits = ["TA24", "UA22", "V224", "V225", "UA25", "KF26"];
const additions = new Map([
  ["D222", ["definition", 15]], ["D223", ["definition", 16]],
  ["D224", ["example", -1]], ["D225", ["example", 9]],
  ["D226", ["definition", 17]], ["D227", ["definition", 18]],
  ["D228", ["example", 14]], ["D229", ["example", 12]],
]);
const tags = [...edits, ...additions.keys()];
const section = 130;
const snapshotKeys = {
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  setting: ["key", "value"],
};
const output = [];
function pass(message) {
  const line = "PASS: " + message;
  output.push(line);
  console.log(line);
}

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

const all = (db, table) => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all();
const result = (db, tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const setting = (db) => db.prepare("SELECT * FROM settings WHERE key = 'needs_rebuild'").get();
const history = (db, entity, key, revision) => db.prepare(
  "SELECT * FROM revisions WHERE entity = ? AND entity_key = ? AND revision = ?",
).get(entity, key, revision);
const load = (db, includeHidden) => loadBook({
  prepare: (statement) => db.prepare(statement),
  batch: async (statements) => statements.map((statement) => ({ results: statement.all() })),
}, includeHidden);

function checkGuard(db, label, setup = () => {}) {
  const before = all(db, "write_guard");
  db.exec("BEGIN; INSERT INTO write_guard (ok) VALUES (1)");
  setup();
  assert.throws(() => db.exec(patch), /CHECK constraint failed: ok = 1/, label);
  assert.equal(db.isTransaction, false, label);
  assert.deepEqual(all(db, "write_guard"), before, label);
}

function checkSnapshot(db, entity, row, previouslySaved) {
  const key = row.key ?? String(row.id);
  const label = entity + " " + (row.tag ?? key) + " revision " + row.revision;
  const saved = history(db, entity, key, row.revision);
  assert.ok(saved, label);
  if (previouslySaved) {
    assert.deepEqual(saved, previouslySaved, label);
  } else {
    assert.deepEqual([saved.operation_id, saved.author, saved.created_at], [operation, "codex", timestamp], label);
  }
  const expected = Object.fromEntries(snapshotKeys[entity].map((column) => [column, row[column]]));
  if (entity === "result") {
    expected.aliases = db.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").all(row.tag)
      .map(({ alias }) => alias);
  }
  assert.deepEqual(JSON.parse(saved.snapshot_json), expected, label);
}

const guardDb = restore();
assert.equal(guardDb.prepare("SELECT count(*) AS n FROM tags WHERE tag LIKE 'D%'").get().n, 0);
for (const tag of additions.keys()) {
  assert.ok(tag.startsWith("D") && isTag(tag), tag);
  checkGuard(guardDb, tag + " tag collision", () =>
    guardDb.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").run(tag));
  checkGuard(guardDb, tag + " alias collision", () =>
    guardDb.prepare("INSERT INTO aliases (alias, tag) VALUES (?, 'KF26')").run(tag.toLowerCase()));
}
const otherSection = result(guardDb, "QA23").section_id;
const baselineEdits = edits.map((tag) => result(guardDb, tag));
for (const row of baselineEdits) {
  const changedFields = {
    revision: row.revision + 1, section_id: otherSection, position: row.position + 100,
    listed: 1 - row.listed, state: "retired", visibility: "draft",
  };
  for (const [column, value] of Object.entries(changedFields)) {
    checkGuard(guardDb, row.tag + " changed " + column, () =>
      guardDb.prepare("UPDATE results SET " + column + " = ? WHERE id = ?").run(value, row.id));
  }
  checkGuard(guardDb, row.tag + " newer history", () => guardDb.prepare(
    "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('result', ?, ?, 'test', '{}')",
  ).run(String(row.id), row.revision + 1));
}
for (const position of [-1, 9, 12, 14, 15, 16, 17, 18]) {
  checkGuard(guardDb, "occupied position " + position, () =>
    guardDb.prepare("UPDATE results SET position = ? WHERE tag = 'KF28'").run(position));
}
checkGuard(guardDb, "missing rebuild setting", () => guardDb.exec("DELETE FROM settings WHERE key = 'needs_rebuild'"));
guardDb.exec("UPDATE settings SET value = '0' WHERE key = 'needs_rebuild'");
const oldSetting = setting(guardDb);
checkGuard(guardDb, "stale rebuild setting", () =>
  guardDb.exec("UPDATE settings SET revision = revision + 1 WHERE key = 'needs_rebuild'"));
checkGuard(guardDb, "newer rebuild setting history", () => guardDb.prepare(
  "INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json) VALUES ('setting', 'needs_rebuild', ?, 'test', '{}')",
).run(oldSetting.revision + 1));
for (const row of baselineEdits) {
  guardDb.prepare("DELETE FROM revisions WHERE entity = 'result' AND entity_key = ? AND revision = ?")
    .run(String(row.id), row.revision);
}
guardDb.prepare("DELETE FROM revisions WHERE entity = 'setting' AND entity_key = ? AND revision = ?")
  .run(oldSetting.key, oldSetting.revision);
apply(guardDb);
for (const row of baselineEdits) checkSnapshot(guardDb, "result", row);
checkSnapshot(guardDb, "setting", oldSetting);
assert.deepEqual({ ...setting(guardDb) }, { ...oldSetting, value: "1", revision: oldSetting.revision + 1 });
checkSnapshot(guardDb, "setting", setting(guardDb));
guardDb.close();

const db = restore();
const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all();
const before = new Map(tables.map(({ name }) => [name, all(db, name)]));
const oldBook = await load(db, false);
apply(db);
assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
assert.deepEqual(db.prepare("PRAGMA integrity_check").all().map(({ integrity_check }) => integrity_check), ["ok"]);
checkGuard(db, "rerun");
pass("r6 baseline, SQLite integrity, all row and slot guards, rollback, snapshot fallback, and fresh D tags");

const reader = await load(db, false);
const editor = await load(db, true);
const order = (book) => book.resultsOf.get(section).map(({ tag }) => tag);
const editorOrder = order(editor);
for (const [anchor, next] of [
  ["TA24", "D224"], ["UA22", "D225"], ["UA25", "D229"], ["V224", "V225"], ["V225", "D228"],
]) {
  assert.ok(editorOrder.includes(anchor), anchor);
  assert.equal(editorOrder[editorOrder.indexOf(anchor) + 1], next, anchor);
}
assert.deepEqual(order(reader), order(oldBook));
for (const [tag, entry] of oldBook.byTag) assert.equal(reader.byTag.get(tag).number, entry.number, tag);

const { macros, error } = buildMacros(db.prepare("SELECT value FROM settings WHERE key = 'macros'").get().value);
assert.equal(error, undefined);
const storedRefs = db.prepare(
  "SELECT target_tag FROM refs WHERE source_result_id = ? AND source_proof_id IS NULL ORDER BY target_tag",
);
const reportRows = [...report.matchAll(/^### ([2-9A-HJKMNP-Z]{4})\n\nTitle \x60([^\n]+)\x60\n\n~~~tex\n([\s\S]*?)\n~~~$/gm)]
  .map(([, tag, title, statement]) => [tag, { title, statement }]);
assert.deepEqual(reportRows.map(([tag]) => tag), tags);
const reportTeX = new Map(reportRows);
const replies = [...report.matchAll(/^## Remark #(\d+)\n\n### ai_reply\n\n([^\n]+)$/gm)];
assert.deepEqual(replies.map(([, id]) => Number(id)), [30, 34, 35, 36, 37, 38, 39]);
assert.equal((report.match(/^### ai_reply$/gm) ?? []).length, replies.length);

const oldRows = new Map(baselineEdits.map((row) => [row.tag, row]));
for (const tag of edits) {
  const old = oldRows.get(tag);
  const row = result(db, tag);
  const newTitle = tag === "V225" ? "The orthogonal–symplectic dual pair" : old.title;
  assert.notEqual(row.statement_tex, old.statement_tex, tag);
  assert.deepEqual({ ...row }, { ...old, title: newTitle, position: tag === "V225" ? 14 : old.position,
    statement_tex: row.statement_tex, statement_html_cache: null, revision: old.revision + 1,
    updated_at: timestamp, updated_by: "codex" }, tag);
  const previous = before.get("revisions").find(({ entity, entity_key, revision }) =>
    entity === "result" && entity_key === String(old.id) && revision === old.revision);
  checkSnapshot(db, "result", old, previous);
}
const oldMaxId = Math.max(...before.get("results").map(({ id }) => id),
  ...before.get("revisions").filter(({ entity }) => entity === "result").map(({ entity_key }) => Number(entity_key)));
let nextId = oldMaxId + 1;
for (const [tag, [type, position]] of additions) {
  const row = result(db, tag);
  assert.deepEqual([row.id, row.type, row.position, row.listed, row.section_id, row.state, row.visibility, row.revision],
    [nextId++, type, position, 0, section, "active", "published", 1], tag);
  assert.deepEqual([row.created_at, row.updated_at, row.created_by, row.updated_by, row.statement_html_cache],
    [timestamp, timestamp, "codex", "codex", null], tag);
  assert.deepEqual({ ...db.prepare("SELECT * FROM tags WHERE tag = ?").get(tag) },
    { tag, kind: "result", created_at: timestamp });
  assert.ok(editorOrder.includes(tag));
  assert.ok(reader.byTag.has(tag));
  assert.ok(!reader.byTag.get(tag).number);
}

let refCount = 0;
for (const tag of tags) {
  const row = result(db, tag);
  checkSnapshot(db, "result", row);
  assert.deepEqual(reportTeX.get(tag), { title: row.title, statement: row.statement_tex }, tag + " report TeX");
  assert.deepEqual(renderTex(row.title, macros).warnings, [], tag + " title");
  const { html, warnings, refs } = renderTex(row.statement_tex, macros);
  assert.deepEqual(warnings, [], tag);
  assert.ok(!html.includes("katex-error"), tag);
  assert.deepEqual(storedRefs.all(row.id).map(({ target_tag }) => target_tag), [...refs].sort(), tag);
  const linked = fillRefs(html, reader);
  for (const target of refs) {
    assert.ok(db.prepare("SELECT 1 FROM tags WHERE tag = ?").get(target), target);
    assert.ok(reader.byTag.has(target), target);
    assert.ok(linked.includes('href="/tag/' + target + '"'), tag + " → " + target);
  }
  refCount += refs.length;
}
const statement = (tag) => result(db, tag).statement_tex;
const removed = " See \\ref{KF28} for the coefficient formula in rank two.";
assert.ok(oldRows.get("KF26").statement_tex.endsWith(removed));
assert.equal(statement("KF26"), oldRows.get("KF26").statement_tex.slice(0, -removed.length));
for (const [tag, paragraph] of [["TA24", "A connection"], ["UA22", "In this setting"]]) {
  const prefix = oldRows.get(tag).statement_tex.split("\n\n" + paragraph)[0];
  assert.ok(statement(tag).startsWith(prefix + "\n\n"));
}
assert.equal(statement("UA25").split("\n\n")[1], oldRows.get("UA25").statement_tex.split("\n\n")[1]);
pass(tags.length + " exact report TeX blocks, " + refCount + " renderer-matched refs, 7 replies, and reader/editor placement");

const editedResultIds = new Set(tags.map((tag) => result(db, tag).id));
const keepRef = ({ source_result_id, source_proof_id }) =>
  source_proof_id !== null || !editedResultIds.has(source_result_id);
const keep = {
  results: ({ tag }) => !tags.includes(tag),
  tags: ({ tag }) => !additions.has(tag),
  revisions: ({ operation_id }) => operation_id !== operation,
  refs: keepRef,
};
for (const [table, rows] of before) {
  const retain = keep[table] ?? (() => true);
  assert.deepEqual(all(db, table).filter(retain), rows.filter(retain), table);
}
assert.equal(all(db, "refs").filter((row) => !keepRef(row)).length, refCount);
assert.equal(all(db, "revisions").filter(({ operation_id }) => operation_id === operation).length,
  tags.length + baselineEdits.filter(({ id, revision }) => !before.get("revisions").some((saved) =>
    saved.entity === "result" && saved.entity_key === String(id) && saved.revision === revision)).length);
assert.equal(setting(db).value, "1");
db.close();
pass("pre-edit and new snapshots, exact write scope, and both remark tables unchanged");

// Reduce words in an orthogonal Clifford basis. Coefficients are monomials in the three q(e_i).
function cliffordWord(word) {
  const powers = [0, 0, 0];
  let mask = 0;
  let sign = 1;
  for (const index of word) {
    const bit = 1 << index;
    for (let higher = index + 1; higher < powers.length; higher++) {
      if (mask & (1 << higher)) sign = -sign;
    }
    if (mask & bit) powers[index]++;
    mask ^= bit;
  }
  return { sign, powers, mask };
}
const one = [];
const i = [0, 1];
const j = [1, 2];
const pair13 = [0, 2];
const k = [...i, ...j];
const evenBasis = [one, i, pair13, j];
assert.deepEqual(evenBasis.map((word) => cliffordWord(word).mask), [0, 3, 5, 6]);
assert.deepEqual(cliffordWord([...i, ...i]), { sign: -1, powers: [1, 1, 0], mask: 0 });
assert.deepEqual(cliffordWord([...j, ...j]), { sign: -1, powers: [0, 1, 1], mask: 0 });
assert.deepEqual(cliffordWord(k), { sign: 1, powers: [0, 1, 0], mask: 5 });
assert.deepEqual(cliffordWord([...j, ...i]), { sign: -1, powers: [0, 1, 0], mask: 5 });
const unitProduct = (word) => {
  const { sign, mask } = cliffordWord(word);
  return sign * (evenBasis.findIndex((basis) => cliffordWord(basis).mask === mask) + 1);
};
const lipschitz = [one, i, j, k];
const table = lipschitz.map((left) => lipschitz.map((right) => unitProduct([...left, ...right])));
assert.deepEqual(table, [[1, 2, 4, 3], [2, -1, 3, -4], [4, -3, -1, 2], [3, 4, -2, -1]]);
// For trace-zero i,j,k the reduced norm is minus the square. In the basis aj,k,ci
// its diagonal is abc times (a,b,c), which stays similar after any field extension.
for (const [word, scalePowers, expected] of [
  [j, [2, 0, 0], [2, 1, 1]], [k, [0, 0, 0], [1, 2, 1]], [i, [0, 0, 2], [1, 1, 2]],
]) {
  const { sign, powers, mask } = cliffordWord([...word, ...word]);
  assert.deepEqual([sign, mask, powers.map((value, index) => value + scalePowers[index])],
    [-1, 0, expected]);
}
for (const [u, v] of [[i, j], [i, k], [j, k]]) {
  const uv = cliffordWord([...u, ...v]);
  assert.deepEqual(cliffordWord([...v, ...u]), { ...uv, sign: -uv.sign });
}
pass("rank 3 Clifford basis has 4 terms, i² = −ab, j² = −bc, ij = b e₁e₃ = −ji, and trace-zero norm is similar to q");
pass("Hamilton example has i² = j² = k² = −1, k = e₁e₃, and the Lipschitz basis is closed under multiplication");

const range = (n) => Array.from({ length: n }, (_, index) => index);
const sumSquares = (...values) => values.reduce((sum, value) => sum + value ** 2, 0);
const modulo = (a, n) => ((a % n) + n) % n;
const realCoefficients = [2, 2, 2].map((gramEntry) => gramEntry / 2);
assert.ok(realCoefficients.every((value) => value > 0));
assert.deepEqual(realCoefficients, [1, 1, 1]);
const residuesByParity = [new Set(), new Set(), new Set(), new Set()];
for (const x of range(8)) for (const y of range(8)) for (const z of range(8)) {
  const odd = (x % 2) + (y % 2) + (z % 2);
  residuesByParity[odd].add(sumSquares(x, y, z) % 8);
}
assert.deepEqual(residuesByParity.map((set) => [...set].sort()), [[0, 4], [1, 5], [2, 6], [3]]);
const isPrime = (n) => n >= 2 && !range(Math.floor(Math.sqrt(n)) - 1).some((d) => n % (d + 2) === 0);
const oddPrimes = range(200).filter((p) => p > 2 && isPrime(p));
for (const p of oddPrimes) {
  const roots = new Map(range(p).map((x) => [x * x % p, x]));
  assert.equal(roots.size, (p + 1) / 2);
  const y = range(p).find((value) => roots.has(modulo(-1 - value * value, p)));
  const x = roots.get(modulo(-1 - y * y, p));
  assert.equal(sumSquares(x, y, 1) % p, 0);
  const zLift = range(p).map((t) => 1 + t * p).find((z) => sumSquares(x, y, z) % (p * p) === 0);
  assert.ok(zLift >= 1 && (2 * zLift) % p !== 0);
}
pass("Hamilton ramification {2, ∞}: positive real coefficients, no primitive zero mod 8, and Hensel seeds for "
  + oddPrimes.length + " odd primes through " + oddPrimes.at(-1));

const discriminant = -23;
const properForms = [];
// In a reduced form |b| ≤ a ≤ c, so 3a² ≤ |D|; boundary forms use b ≥ 0.
for (let a = 1; 3 * a * a <= -discriminant; a++) {
  for (let b = -a; b <= a; b++) {
    const c = (b * b - discriminant) / (4 * a);
    if (!Number.isInteger(c) || c < a || ((Math.abs(b) === a || a === c) && b < 0)) continue;
    properForms.push([a, b, c]);
  }
}
const primeDivisors = range(1 - discriminant).filter((p) => isPrime(p) && discriminant % p === 0);
assert.deepEqual(primeDivisors, [23]); // Squarefree here; the forms below are primitive.
assert.equal(modulo(discriminant, 4), 1);
assert.deepEqual(properForms, [[1, 1, 6], [2, -1, 3], [2, 1, 3]]);
const fullClasses = new Map(properForms.map(([a, b, c]) => [[a, Math.abs(b), c].join(","), [a, Math.abs(b), c]]));
assert.equal(fullClasses.size, 2);
assert.equal(2 ** (primeDivisors.length - 1), 1);

function countIsometries([a, b, c]) {
  const q = ([x, y]) => a * x * x + b * x * y + c * y * y;
  // q(x,y) ≥ (min(a,c) − |b|/2)(x²+y²), bounding all possible column images.
  const radius = Math.floor(Math.sqrt(Math.max(a, c) / (Math.min(a, c) - Math.abs(b) / 2)));
  const coords = range(2 * radius + 1).map((index) => index - radius);
  const vectors = coords.flatMap((x) => coords.map((y) => [x, y]));
  let count = 0;
  for (const [x, y] of vectors.filter((v) => q(v) === a)) {
    for (const [u, v] of vectors.filter((w) => q(w) === c)) {
      if (Math.abs(x * v - y * u) === 1 && q([x + u, y + v]) === a + b + c) count++;
    }
  }
  return count;
}
const orders = [...fullClasses.values()].map(countIsometries);
assert.deepEqual(orders, [4, 2]);
const indicators = [[1, 0], [0, 1]];
const inner = (f, g) => f.reduce((sum, value, index) => sum + value * g[index] / orders[index], 0);
assert.deepEqual(indicators.map((f) => indicators.map((g) => inner(f, g))), [[1 / 4, 0], [0, 1 / 2]]);
assert.deepEqual(orders.map((_, index) => indicators[0][index] + indicators[1][index]), [1, 1]);
assert.equal(inner([1, 1], [1, 1]), 3 / 4);
pass("discriminant −23: 3 reduced proper classes, 2 full isometry classes in one genus, |O(L₁)| = 4, |O(L₂)| = 2, and the indicator norms squared are 1/4 and 1/2");

const matrix = (rows, columns, entry) => range(rows).map((r) => range(columns).map((c) => entry(r, c)));
const transpose = (a) => matrix(a[0].length, a.length, (r, c) => a[c][r]);
const multiply = (a, b) => matrix(a.length, b[0].length,
  (r, c) => a[r].reduce((sum, value, index) => sum + value * b[index][c], 0));
const kronecker = (a, b) => matrix(a.length * b.length, a[0].length * b[0].length, (r, c) =>
  a[Math.floor(r / b.length)][Math.floor(c / b[0].length)] * b[r % b.length][c % b[0].length] || 0);
const scale = (a, scalar) => a.map((row) => row.map((value) => scalar * value || 0));
const identity = (n) => matrix(n, n, (r, c) => Number(r === c));
const diagonal = (values) => matrix(values.length, values.length, (r, c) => r === c ? values[r] : 0);
const congruence = (a, form) => multiply(multiply(transpose(a), form), a);

// Rank modulo a prime bounds real rank below. The visibly commuting tensor blocks
// supply the opposite dimension bound, so the certified commutants are exact.
const prime = 101;
function rankModPrime(entries) {
  let rank = 0;
  for (const col of range(entries[0].length)) {
    const pivot = entries.findIndex((row, index) => index >= rank && modulo(row[col], prime) !== 0);
    if (pivot === -1) continue;
    [entries[rank], entries[pivot]] = [entries[pivot], entries[rank]];
    for (let r = rank + 1; r < entries.length; r++) {
      if (!entries[r][col]) continue;
      const factor = entries[r][col];
      for (let c = col; c < entries[r].length; c++) {
        entries[r][c] = modulo(entries[rank][col] * entries[r][c] - factor * entries[rank][c], prime);
      }
    }
    rank++;
  }
  return rank;
}

function commutantUpperBound(actions) {
  const n = actions[0].length;
  const constraints = actions.flatMap((a) => matrix(n * n, n * n, (row, col) => {
    const r = Math.floor(row / n), c = row % n, i = Math.floor(col / n), j = col % n;
    return (r === i ? a[j][c] : 0) - (c === j ? a[r][i] : 0); // XA − AX
  }));
  return n * n - rankModPrime(constraints);
}

const upper = [[1, 1], [0, 1]];
const lower = [[1, 0], [1, 1]];
const alternating = [[0, 1], [-1, 0]];
assert.equal(commutantUpperBound([upper, lower]), 1);
assert.deepEqual(congruence(upper, alternating), alternating);
assert.deepEqual(congruence(lower, alternating), alternating);
for (const a of [upper, lower, [[2, -3], [1, 4]], [[1, 0], [0, -1]], [[1, 2], [2, 4]]]) {
  assert.deepEqual(congruence(a, alternating), scale(alternating, a[0][0] * a[1][1] - a[0][1] * a[1][0]));
}
let signatures = 0;
for (const n of [1, 2, 3, 4]) {
  for (const plus of range(n + 1)) {
    signatures++;
    const signs = range(n).map((r) => r < plus ? 1 : -1);
    const b = diagonal(signs);
    const omega = kronecker(b, alternating);
    assert.equal(rankModPrime(omega.map((row) => [...row])), 2 * n);
    const reflections = [];
    for (const r of range(n)) {
      const change = diagonal(range(n).map((s) => s === r ? -1 : 1));
      assert.deepEqual(congruence(change, b), b);
      reflections.push(change);
      for (let s = r + 1; s < n; s++) {
        const u = range(n).map((t) => t === r ? 1 : t === s ? 2 : 0);
        const norm = signs[r] + 4 * signs[s];
        assert.notEqual(norm, 0);
        const mixed = matrix(n, n, (i, j) => (i === j ? norm : 0) - 2 * u[i] * u[j] * signs[j]);
        assert.deepEqual(congruence(mixed, b), scale(b, norm ** 2));
        assert.ok(mixed[r][s] && mixed[s][r]);
        reflections.push(mixed); // Scaling a reflection leaves its commutation equations unchanged.
      }
    }
    assert.equal(commutantUpperBound(reflections), 1);
    assert.equal(commutantUpperBound(reflections.map((r) => kronecker(r, identity(2)))), 4);
    const shears = [upper, lower].map((a) => kronecker(identity(n), a));
    assert.equal(commutantUpperBound(shears), n * n);
    const signChange = kronecker(reflections[0], identity(2));
    assert.deepEqual(congruence(signChange, omega), omega);
    assert.deepEqual(multiply(signChange, shears[0]), multiply(shears[0], signChange));
  }
}
pass("orthogonal pair: alternating forms, reflection and shear commutants, and commuting actions in "
  + signatures + " signatures in dimensions 1–4");

// For E = Q(i), take h_V(z,z') = z conjugate(z') and h_W = i h_V in dimension one.
// Multiplication by i takes the negative imaginary coefficient to the real coefficient;
// the trace to Q is twice that real coefficient.
const gaussianBasis = identity(2);
const traceForm = gaussianBasis.map(([x, y]) => gaussianBasis.map(([u, v]) => 2 * (x * v - y * u)));
assert.deepEqual(traceForm, scale(alternating, 2));
const rotation = [[0, -1], [1, 0]];
assert.deepEqual(congruence(rotation, traceForm), traceForm);
assert.equal(commutantUpperBound([rotation]), 2);
assert.equal(rankModPrime(traceForm.map((row) => [...row])), 2);
const blockSign = diagonal([-1, -1, 1, 1]);
assert.equal(commutantUpperBound([blockSign]), 8);
assert.equal(commutantUpperBound([blockSign, kronecker(identity(2), rotation)]), 4);
pass("unitary example over Q(i): trace form is symplectic, and the seesaw sign change forces block-diagonal centralizers");

assert.ok(report.endsWith(["~~~text", ...output, "~~~", ""].join("\n")), "report check output");
