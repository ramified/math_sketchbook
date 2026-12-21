// The BSD book, a second book on the GRH site (editor's request and choice of place, 2026-12-20).
// Usage: node scripts/gen-bsd-book-2026-12-20.mjs <backup-dir>   (backup from scripts/backup-d1.mjs)
// The text is in scripts/bsd-book-part1/part2-2026-12-20.mjs; its numbers are checked by check-bsd-book-numbers-2026-12-20.mjs.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";
import { TAG_ALPHABET } from "../src/tags.ts";
import { part1 } from "./bsd-book-part1-2026-12-20.mjs";
import { bibliography, book, part2 } from "./bsd-book-part2-2026-12-20.mjs";

const chapters = [...part1, ...part2];

const backupDir = process.argv[2];
assert.ok(backupDir, "backup directory argument");
const operation = "bsd-book-2026-12-20";
const timestamp = "2026-12-20 18:00:00";
const PREFIX = "BD";
const sections = chapters.flatMap((c) => c.sections.map((s, i) => Object.assign(s, { chapter: c, position: i + 1 })));

// ---- database work
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
for (const f of ["schema", "data"]) db.exec(readFileSync(`${backupDir}/${f}.sql`, "utf8"));

const snapshots = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix", "part_id"],
  part: ["tag", "title", "short_title", "description", "intro_tex", "position"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes",
    "position", "understanding"],
  setting: ["key", "value"],
};
const sql = (value) => value === null ? "NULL" : typeof value === "number" ? String(value) : `'${value.replaceAll("'", "''")}'`;
const tuple = (values) => `(${values.map(sql).join(", ")})`;
const op = sql(operation);
const ts = sql(timestamp);
const stamp = `${ts}, ${ts}, 'codex'`;

// Tags: PREFIX followed by two alphabet symbols, in order.
assert.equal(db.prepare("SELECT count(*) AS n FROM tags WHERE tag GLOB ?").get(PREFIX + "*").n, 0);
const tagIter = (function* () { for (const a of TAG_ALPHABET) for (const b of TAG_ALPHABET) yield PREFIX + a + b; })();
book.tag = tagIter.next().value;
for (const c of chapters) c.tag = tagIter.next().value;
for (const s of sections) s.tag = tagIter.next().value;
const keyTag = {};
for (const x of [...chapters, ...sections]) if (x.key) keyTag[x.key] = x.tag;
for (const s of sections) for (const r of s.results) { r.tag = tagIter.next().value; assert.ok(!keyTag[r.key], r.key); keyTag[r.key] = r.tag; }
const resolve = (src) => src.replace(/@([a-z0-9]+)/g, (m, k) => { assert.ok(keyTag[k], `unknown key ${k}`); return keyTag[k]; });
for (const x of [book, ...chapters, ...sections]) x.intro = resolve(x.intro);
for (const s of sections) for (const r of s.results) {
  r.statement = resolve(r.statement);
  if (r.proof) r.proof = resolve(r.proof);
}

assert.equal(db.prepare("SELECT count(*) AS n FROM parts").get().n, 0);
chapters.forEach((c, i) => { c.position = i + 1; });
const oldTags = new Set(db.prepare("SELECT tag FROM tags").all().map((t) => t.tag));

const setting = (key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const { macros, error } = buildMacros(setting("macros").value);
assert.equal(error, undefined);
const bibKeys = new Set([...setting("bibliography").value.matchAll(/\\bibitem\{([^}]+)\}/g)].map((m) => m[1]));
const newBib = [...bibliography.matchAll(/\\bibitem\{([^}]+)\}/g)].map((m) => m[1]);
for (const k of newBib) assert.ok(!bibKeys.has(k), `bib key ${k} exists`);
const allBib = new Set([...bibKeys, ...newBib]);

const newTags = new Set([book.tag, ...chapters.map((c) => c.tag), ...sections.map((s) => s.tag), ...Object.values(keyTag)]);
const referenced = new Set();
function render(label, source) {
  const { refs, warnings } = renderTex(source, macros);
  assert.deepEqual(warnings, [], label);
  for (const t of refs) referenced.add(t);
  for (const m of source.matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g)) assert.ok(allBib.has(m[1]), `${label}: cite ${m[1]}`);
  return refs;
}
render("book title", book.title); render("book description", book.description); render("book intro", book.intro);
for (const c of chapters) { render(`${c.tag} title`, c.title); render(`${c.tag} intro`, c.intro); }
for (const s of sections) { render(`${s.tag} title`, s.title); render(`${s.tag} intro`, s.intro); }
const resultId = (tag) => `(SELECT id FROM results WHERE tag = ${sql(tag)})`;
const proofId = (tag) => `(SELECT id FROM proofs WHERE result_id = ${resultId(tag)} AND position = 1)`;
const refRows = [];
const resultRows = sections.flatMap((s) => s.results.map((r, i) => ({ ...r, section: s.tag, position: i + 1 })));
for (const r of resultRows) {
  render(`${r.tag} title`, r.title);
  for (const t of render(`${r.tag} statement`, r.statement)) refRows.push(`(${resultId(r.tag)}, NULL, ${sql(t)})`);
  if (r.proof) for (const t of render(`${r.tag} proof`, r.proof)) refRows.push(`(${resultId(r.tag)}, ${proofId(r.tag)}, ${sql(t)})`);
}
for (const t of referenced) assert.ok(newTags.has(t) || oldTags.has(t), `unknown reference: ${t}`);

function saveHistory(entity, from, baseline = false) {
  const key = entity === "setting" ? "r.key" : "CAST(r.id AS TEXT)";
  const fields = snapshots[entity].map((name) => `${sql(name)}, r.${name}`);
  if (entity === "result") fields.push("'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))");
  return `INSERT${baseline ? " OR IGNORE" : ""} INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT '${entity}', ${key}, r.revision, ${op},
  json_object(${fields.join(", ")}), 'codex', ${ts}
FROM ${from};`;
}

const bib = setting("bibliography");
const rebuild = setting("needs_rebuild");
const guard = `INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags WHERE tag GLOB '${PREFIX}*')
  OR EXISTS (SELECT 1 FROM parts)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'bibliography' AND revision = ${bib.revision})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = 'bibliography' AND revision > ${bib.revision})
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND value IN ('0', '1'))
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${op});`;

const writes = [
  `-- ${operation}. Generated by scripts/gen-bsd-book-2026-12-20.mjs from a fresh backup.`,
  guard,
  saveHistory("setting", "settings r WHERE r.key = 'bibliography'", true),
  `INSERT INTO tags (tag, kind, created_at) VALUES\n  ${[
    tuple([book.tag, "section", timestamp]),
    ...chapters.map(({ tag }) => tuple([tag, "section", timestamp])),
    ...sections.map(({ tag }) => tuple([tag, "section", timestamp])),
    ...resultRows.map(({ tag }) => tuple([tag, "result", timestamp])),
  ].join(",\n  ")};`,
  `INSERT INTO parts (tag, title, short_title, description, intro_tex, position, created_at, updated_at, updated_by)
VALUES ${tuple([book.tag, book.title, book.short, book.description, book.intro, 1, timestamp, timestamp, "codex"])};`,
  `WITH new_chapters(tag, title, intro, position) AS (VALUES\n  ${chapters.map((c) => tuple([c.tag, c.title, c.intro, c.position])).join(",\n  ")}
)
INSERT INTO sections (tag, parent_id, kind, title, intro_tex, position, appendix, created_at, updated_at, updated_by, part_id)
SELECT c.tag, NULL, 'chapter', c.title, c.intro, c.position, 0, ${stamp}, p.id
FROM new_chapters c JOIN parts p ON p.tag = ${sql(book.tag)};`,
  `WITH new_sections(tag, chapter_tag, title, intro, position) AS (VALUES\n  ${sections.map((s) => tuple([s.tag, s.chapter.tag, s.title, s.intro, s.position])).join(",\n  ")}
)
INSERT INTO sections (tag, parent_id, kind, title, intro_tex, position, created_at, updated_at, updated_by)
SELECT s.tag, c.id, 'section', s.title, s.intro, s.position, ${stamp}
FROM new_sections s JOIN sections c ON c.tag = s.chapter_tag;`,
  `WITH new_results(tag, section_tag, position, type, listed, title, statement) AS (VALUES\n  ${resultRows.map((r) =>
    tuple([r.tag, r.section, r.position, r.type, r.unlisted ? 0 : 1, r.title, r.statement])).join(",\n  ")}
)
INSERT INTO results (tag, section_id, position, type, listed, title, statement_tex, created_at, updated_at, updated_by, created_by)
SELECT r.tag, s.id, r.position, r.type, r.listed, r.title, r.statement, ${stamp}, 'codex'
FROM new_results r JOIN sections s ON s.tag = r.section_tag;`,
  `WITH new_proofs(tag, body) AS (VALUES\n  ${resultRows.filter((r) => r.proof).map((r) => tuple([r.tag, r.proof])).join(",\n  ")}
)
INSERT INTO proofs (result_id, position, body_tex, status, generated_by, created_at, updated_at, updated_by, created_by)
SELECT r.id, 1, p.body, 'ai_generated', 'claude', ${stamp}, 'codex'
FROM new_proofs p JOIN results r ON r.tag = p.tag;`,
  `UPDATE settings SET value = value || ${sql(`\n${bibliography}`)}, revision = revision + 1 WHERE key = 'bibliography';`,
  refRows.length ? `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES\n  ${refRows.join(",\n  ")};` : "",
  saveHistory("part", `parts r WHERE r.tag = ${sql(book.tag)}`),
  saveHistory("section", `sections r WHERE r.tag GLOB '${PREFIX}*'`),
  saveHistory("result", `results r WHERE r.tag GLOB '${PREFIX}*'`),
  saveHistory("proof", `proofs r JOIN results p ON p.id = r.result_id WHERE p.tag GLOB '${PREFIX}*'`),
  saveHistory("setting", "settings r WHERE r.key = 'bibliography'"),
  saveHistory("setting", "settings r WHERE r.key = 'needs_rebuild' AND r.value <> '1'", true),
  "UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';",
  saveHistory("setting", "settings r WHERE r.key = 'needs_rebuild' AND changes() = 1"),
].filter(Boolean);
const out = `${writes.join("\n\n")}\n`;

// Test on the in-memory copy, then check that a rerun is refused.
db.exec("PRAGMA foreign_keys = ON");
db.exec("BEGIN;\n" + out + "COMMIT;");
assert.equal(db.prepare("SELECT count(*) n FROM sections WHERE tag GLOB ?").get(PREFIX + "*").n, chapters.length + sections.length);
assert.equal(db.prepare("SELECT count(*) n FROM results WHERE tag GLOB ?").get(PREFIX + "*").n, resultRows.length);
assert.equal(db.prepare("SELECT count(*) n FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag GLOB ?").get(PREFIX + "*").n,
  resultRows.filter((r) => r.proof).length);
assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
assert.ok(setting("bibliography").value.includes("\\bibitem{OpenAIBSD}"));
assert.throws(() => db.exec("BEGIN;\n" + out + "COMMIT;"));
if (db.isTransaction) db.exec("ROLLBACK");

writeFileSync(new URL(`./${operation}.sql`, import.meta.url), out);
// Every unlisted result must be reachable from the text.
const allText = [...resultRows.flatMap((r) => [r.statement, r.proof ?? ""]), ...[book, ...chapters, ...sections].map((x) => x.intro)].join("\n");
for (const r of resultRows) if (r.unlisted) assert.ok(allText.includes(`{${r.tag}}`) || allText.includes(`[${r.tag}]`), `unreachable: ${r.key}`);
console.log("book", book.tag);
console.log(`PASS: ${out.length} bytes; rerun refused.`);
for (const c of chapters) {
  console.log(c.position, c.tag, c.title);
  for (const s of c.sections) console.log("  ", s.tag, s.title, "|", s.results.map((r) => r.tag + ":" + r.key).join(" "));
}
