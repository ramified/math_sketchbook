import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { RENDER_VERSION } from "../src/book.ts";
import app from "../src/index.ts";
import { UserError, createRemark, deleteRemark, listRemarks, saveResult, updateRemark } from "../src/store.ts";
import type { Env } from "../src/types.ts";

const migrations = new URL("../migrations/", import.meta.url);
const author = "editor@localhost";
const legacyNote = "Private legacy proof note";
const secret = "<strong>Private AI annotation</strong>";

function fixture(t: TestContext) {
  const sql = new DatabaseSync(":memory:");
  t.after(() => sql.close());
  for (const name of readdirSync(migrations).sort().filter((name) => /^000[1-5]_.*\.sql$/.test(name))) {
    sql.exec("BEGIN");
    sql.exec(readFileSync(new URL(name, migrations), "utf8"));
    sql.exec("COMMIT");
  }
  sql.exec(`
    INSERT INTO tags (tag, kind) VALUES ('CH22', 'section'), ('SE22', 'section'), ('CH33', 'section'), ('SE33', 'section'),
      ('AB22', 'result'), ('AB33', 'result');
    INSERT INTO sections (id, tag, kind, parent_id, title, intro_tex, position) VALUES
      (1, 'CH22', 'chapter', NULL, 'First chapter', 'Chapter introduction', 1),
      (2, 'SE22', 'section', 1, 'First section', 'This is the introduction.', 1),
      (3, 'CH33', 'chapter', NULL, 'Second chapter', '', 2),
      (4, 'SE33', 'section', 3, 'Second section', '', 1);
    INSERT INTO results (id, tag, type, statement_tex, section_id, position) VALUES
      (1, 'AB22', 'lemma', 'This is the statement.', 2, 1), (2, 'AB33', 'lemma', 'A second result.', 4, 1);
    INSERT INTO proofs (id, result_id, position, body_tex, review_notes, updated_at, updated_by) VALUES
      (1, 1, 1, 'This is the proof.', '${legacyNote}', '2026-11-25 11:22:33', 'reviewer'),
      (2, 1, 2, 'A second proof.', '', '2026-11-25 11:22:33', NULL),
      (3, 2, 1, 'Another proof.', NULL, '2026-11-25 11:22:33', NULL);
  `);
  sql.prepare("INSERT INTO settings (key, value) VALUES ('render_version', ?)").run(RENDER_VERSION);
  sql.exec(readFileSync(new URL("0006_ai_remarks.sql", migrations), "utf8"));

  // Run the application's prepared SQL and transactions against SQLite in memory.
  const queries: string[] = [];
  function prepare(text: string) {
    queries.push(text);
    const statement = sql.prepare(text);
    const bound = (params: SQLInputValue[]) => ({
      bind: (...values: SQLInputValue[]) => bound(values),
      first: async () => statement.get(...params) ?? null,
      all: async () => ({ results: statement.all(...params) }),
      run: async () => ({ results: [], meta: statement.run(...params) }),
      execute: () => ({ results: statement.all(...params) }),
    });
    return bound([]);
  }
  const db = {
    prepare,
    async batch(statements: { execute: () => unknown }[]) {
      sql.exec("BEGIN");
      try {
        const results = statements.map((statement) => statement.execute());
        sql.exec("COMMIT");
        return results;
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as D1Database;
  return { db, sql, queries };
}

test("migration preserves the legacy proof note and proof saves leave its column alone", async (t) => {
  const { db, sql } = fixture(t);
  const remarks = await listRemarks(db);
  assert.equal(remarks.length, 1);
  assert.deepEqual(remarks[0], {
    id: 1, target_tag: "AB22", field: "proof", proof_id: 1, quote: "", start_off: null, end_off: null,
    note: legacyNote, status: "open", ai_reply: null, source: "This is the proof.", anchor_ok: true,
    created_at: "2026-11-25 11:22:33", updated_at: "2026-11-25 11:22:33", created_by: "reviewer", updated_by: "reviewer",
  });
  const proof = { id: 1, revision: 1, body_tex: "An edited proof.", status: "polishing", generated_by: "human", review_notes: "Ignore this" };
  await saveResult(db, author, "AB22", { revision: 1, type: "lemma", section_id: 2, statement_tex: "Statement.", proofs: [proof, { ...proof, id: null }] });
  assert.equal(sql.prepare("SELECT review_notes FROM proofs WHERE id = 1").get()?.review_notes, legacyNote);
  assert.equal(sql.prepare("SELECT review_notes FROM proofs WHERE id = (SELECT MAX(id) FROM proofs)").get()?.review_notes, null);
  assert.equal((await listRemarks(db))[0].source, "An edited proof.");
});

test("remarks use current field sources and retain lost anchors after edits or proof deletion", async (t) => {
  const { db, sql } = fixture(t);
  const add = (fields: Record<string, unknown>) => createRemark(db, author, { target_tag: "AB22", note: secret, ...fields });
  const statement = await add({ field: "statement", quote: "statement", start_off: 12, end_off: 21 });
  const proof = await add({ field: "proof", proof_id: 1, quote: "proof" });
  const intro = await add({ target_tag: "SE22", field: "intro", quote: "introduction" });
  const general = await add({ target_tag: "CH33", field: "general" });
  assert.deepEqual((await listRemarks(db, { statuses: ["open"], chapterId: 1 })).map((r) => r.id), [intro, proof, statement, 1]);
  assert.deepEqual((await listRemarks(db, { chapterId: 3 })).map((r) => [r.id, r.source, r.anchor_ok]), [[general, "", true]]);
  assert.deepEqual((await listRemarks(db, { tag: "SE22" })).map((r) => [r.source, r.anchor_ok]), [["This is the introduction.", true]]);

  sql.exec("UPDATE results SET statement_tex = 'Revised' WHERE id = 1; DELETE FROM proofs WHERE id = 1;");
  const rows = new Map((await listRemarks(db, { tag: "AB22" })).map((r) => [r.id, r]));
  assert.deepEqual([rows.get(statement)?.source, rows.get(statement)?.anchor_ok], ["Revised", false]);
  assert.deepEqual([rows.get(proof)?.proof_id, rows.get(proof)?.source, rows.get(proof)?.anchor_ok], [null, "", false]);
  assert.equal(rows.get(1)?.anchor_ok, true);
});

test("remark updates validate fields, are partial, and allow editor close and reopen", async (t) => {
  const { db } = fixture(t);
  const original = { target_tag: "AB22", field: "statement", note: "Original", quote: "statement", start_off: 12, end_off: 21 };
  for (const bad of [
    { target_tag: "not-a-tag" }, { target_tag: "AB99" }, { field: "unknown" }, { field: "intro" },
    { note: " " }, { note: "x".repeat(20_001) }, { quote: "x".repeat(200_001) }, { start_off: -1 }, { end_off: 20 },
    { proof_id: 1 }, { field: "proof" }, { field: "proof", proof_id: 3 }, { field: "general" },
  ]) await assert.rejects(createRemark(db, author, { ...original, ...bad }), UserError);

  const id = await createRemark(db, author, original);
  await assert.rejects(updateRemark(db, author, id, { status: "invalid" }), /Invalid remark status/);
  await assert.rejects(updateRemark(db, author, id, { status: "done" }), /require a reply/);
  await assert.rejects(updateRemark(db, author, id, { status: "wontfix", ai_reply: " " }), /require a reply/);
  await assert.rejects(updateRemark(db, author, id, { ai_reply: "x".repeat(20_001) }), /Reply is too long/);
  await assert.rejects(updateRemark(db, author, id, { start_off: 12 }), /Invalid end offset/);

  await updateRemark(db, "AI", id, { status: "done", ai_reply: "Fixed." });
  const [done] = await listRemarks(db, { statuses: ["done"] });
  assert.deepEqual([done.id, done.quote, done.start_off, done.end_off, done.ai_reply, done.updated_by], [id, "statement", 12, 21, "Fixed.", "AI"]);
  await updateRemark(db, author, id, { status: "closed" });
  await updateRemark(db, author, id, { status: "open", quote: "Now missing", note: "Revisit" });
  const [reopened] = await listRemarks(db, { tag: "AB22", statuses: ["open"] });
  assert.deepEqual([reopened.id, reopened.start_off, reopened.end_off, reopened.note, reopened.anchor_ok], [id, null, null, "Revisit", false]);
  await updateRemark(db, author, id, { status: "wontfix", ai_reply: "Already correct." });
  await deleteRemark(db, id);
  await assert.rejects(deleteRemark(db, id), /No such remark/);
  await assert.rejects(updateRemark(db, author, id, { note: "Gone" }), /No such remark/);
});

test("remark routes require editor auth and public readers never query or render remarks", async (t) => {
  const { db, queries } = fixture(t);
  const env = { DB: db, ENVIRONMENT: "development", DEV_EDITOR_EMAIL: author } as Env;
  const prod = { DB: db, ENVIRONMENT: "production", EDITOR_PASSWORD: "test-only-editor-password" } as Env;
  const editorRequest = (path: string, body?: unknown) => app.request(`http://localhost${path}`, body === undefined ? undefined : {
    method: "POST", headers: { Origin: "http://localhost", "Content-Type": "application/json" }, body: JSON.stringify(body),
  }, env);
  assert.equal((await app.request("/api/edit/remarks", undefined, prod)).status, 401);
  assert.equal((await app.request("/edit/remarks", undefined, prod)).status, 303);

  const created = await editorRequest("/api/edit/remarks", { target_tag: "AB22", field: "statement", quote: "statement", note: secret });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const list = await editorRequest("/api/edit/remarks?status=open&tag=AB22");
  assert.equal(list.headers.get("cache-control"), "private, no-store");
  assert.equal((await list.json())[0].note, secret);
  assert.equal((await editorRequest(`/api/edit/remarks/${id}`, { status: "done", ai_reply: "Fixed" })).status, 200);
  for (const [path, expected] of [["/edit/remarks", true], ["/edit/remarks?status=done&chapter=CH22", true],
    ["/edit/remarks?status=open", false], ["/edit/remarks?chapter=CH33", false]] as const) {
    const overview = await editorRequest(path);
    assert.equal(overview.status, 200);
    const page = await overview.text();
    assert.equal(page.includes(`href="/edit/result/AB22#remark-${id}"`), expected);
    assert.equal(page.includes("&lt;strong&gt;Private AI annotation&lt;/strong&gt;"), expected);
    assert.doesNotMatch(page, /<strong>Private AI annotation<\/strong>/);
  }
  const editor = await (await editorRequest("/edit/result/AB22")).text();
  assert.match(editor, /<section id="ai-remarks"[^>]*data-tag="AB22"/);
  assert.doesNotMatch(editor, /name="review_notes"/);

  queries.length = 0;
  for (const path of ["/", "/tag/AB22", "/tag/SE22", "/tag/CH22", "/api/knowl/AB22", "/api/knowl/SE22"]) {
    const response = await app.request(path, undefined, prod);
    assert.equal(response.status, 200, path);
    assert.doesNotMatch(await response.text(), /Private AI annotation|Private legacy proof note|\/edit\/remarks/, path);
  }
  assert.ok(queries.every((query) => !query.includes("ai_remarks")));
  assert.equal((await editorRequest(`/api/edit/remarks/${id}/delete`, {})).status, 200);
});
