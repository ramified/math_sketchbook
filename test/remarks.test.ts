import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { runInNewContext } from "node:vm";
import { runExport } from "../scripts/export-remarks.mjs";
import { loadBook, RENDER_VERSION } from "../src/book.ts";
import app from "../src/index.ts";
import { UserError, appendRemarkMessage, createRemark, deleteRemark, listRemarks, saveResult, updateRemark } from "../src/store.ts";
import type { Env } from "../src/types.ts";
import { sqliteD1 } from "./fixtures/sqlite-d1.ts";

const migrations = new URL("../migrations/", import.meta.url);
const author = "editor@localhost";
const legacyNote = "Private legacy proof note";
const secret = "<strong>Private AI annotation</strong>";
const privateFollowUp = "Private follow-up in the thread";

function editorRequest(db: D1Database, path: string, body?: unknown) {
  const env = { DB: db, ENVIRONMENT: "development", DEV_EDITOR_EMAIL: author } as Env;
  return app.request(`http://localhost${path}`, body === undefined ? undefined : {
    method: "POST", headers: { Origin: "http://localhost", "Content-Type": "application/json" }, body: JSON.stringify(body),
  }, env);
}

function fixture(t: TestContext, beforeThreads?: (sql: DatabaseSync) => void) {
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
  beforeThreads?.(sql);
  sql.exec(readFileSync(new URL("0007_remark_threads.sql", migrations), "utf8"));
  sql.exec(readFileSync(new URL("0008_parked_remarks.sql", migrations), "utf8"));
  sql.exec(readFileSync(new URL("0009_parts.sql", migrations), "utf8"));
  sql.exec(readFileSync(new URL("0010_edit_locks.sql", migrations), "utf8"));
  sql.exec(readFileSync(new URL("0011_equation_labels.sql", migrations), "utf8"));

  const queries: string[] = [];
  return { db: sqliteD1(sql, queries), sql, queries };
}

test("migration preserves the legacy proof note and proof saves leave its column alone", async (t) => {
  const { db, sql } = fixture(t);
  const remarks = await listRemarks(db);
  assert.equal(remarks.length, 1);
  assert.deepEqual(remarks[0], {
    id: 1, target_tag: "AB22", field: "proof", proof_id: 1, quote: "", start_off: null, end_off: null,
    note: legacyNote, status: "open", parked: 0, ai_reply: null, source: "This is the proof.", anchor_ok: true,
    created_at: "2026-11-25 11:22:33", updated_at: "2026-11-25 11:22:33", created_by: "reviewer", updated_by: "reviewer",
    messages: [{ id: 1, author: "editor", body: legacyNote, created_at: "2026-11-25 11:22:33", created_by: "reviewer" }],
  });
  const proof = { id: 1, revision: 1, body_tex: "An edited proof.", status: "polishing", generated_by: "human", review_notes: "Ignore this" };
  await saveResult(db, author, "AB22", { revision: 1, type: "lemma", section_id: 2, statement_tex: "Statement.", proofs: [proof, { ...proof, id: null }] });
  assert.equal(sql.prepare("SELECT review_notes FROM proofs WHERE id = 1").get()?.review_notes, legacyNote);
  assert.equal(sql.prepare("SELECT review_notes FROM proofs WHERE id = (SELECT MAX(id) FROM proofs)").get()?.review_notes, null);
  assert.equal((await listRemarks(db))[0].source, "An edited proof.");
});

test("thread migration backfills first notes and non-empty replies with their original timestamps", async (t) => {
  const { db } = fixture(t, (sql) => sql.exec(`
    UPDATE ai_remarks SET ai_reply = 'Earlier AI reply', status = 'done', updated_at = '2026-11-26 00:00:00';
    INSERT INTO ai_remarks (target_tag, field, note, ai_reply) VALUES ('SE22', 'intro', 'No reply yet', '');
  `));
  const [unanswered, replied] = await listRemarks(db);
  assert.deepEqual(unanswered.messages.map(({ author, body }) => [author, body]), [["editor", "No reply yet"]]);
  assert.deepEqual(replied.messages.map(({ author, body, created_at }) => [author, body, created_at]), [
    ["editor", legacyNote, "2026-11-25 11:22:33"],
    ["ai", "Earlier AI reply", "2026-11-26 00:00:00"],
  ]);
});

test("appending reopens done and closed remarks and deletion removes messages with foreign keys disabled", async (t) => {
  const { db, sql } = fixture(t);
  const id = await createRemark(db, author, { target_tag: "SE22", field: "general", note: "Original" });
  await updateRemark(db, "AI", id, { status: "done", ai_reply: "First response" });
  const fromDone = await appendRemarkMessage(db, author, id, { body: "More context" });
  assert.equal(fromDone.status, "open");
  await updateRemark(db, "AI", id, { status: "wontfix", ai_reply: "Latest response" });
  await updateRemark(db, author, id, { status: "closed" });
  await updateRemark(db, author, id, { note: "Corrected" });
  const fromClosed = await appendRemarkMessage(db, author, id, { body: "Another detail" });
  assert.equal(fromClosed.status, "open");
  assert.equal(fromClosed.note, "Corrected");
  assert.equal(fromClosed.ai_reply, "Latest response");
  assert.deepEqual(fromClosed.messages.map(({ author, body }) => [author, body]), [
    ["editor", "Corrected"], ["ai", "First response"], ["editor", "More context"],
    ["ai", "Latest response"], ["editor", "Another detail"],
  ]);
  await assert.rejects(appendRemarkMessage(db, author, id, { body: " " }), UserError);
  sql.exec("PRAGMA foreign_keys = OFF");
  await deleteRemark(db, id);
  assert.equal(sql.prepare("SELECT count(*) AS n FROM ai_remark_messages WHERE remark_id = ?").get(id)?.n, 0);
  await assert.rejects(appendRemarkMessage(db, author, id, { body: "Gone" }), /No such remark/);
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
  const prod = { DB: db, ENVIRONMENT: "production", EDITOR_PASSWORD: "test-only-editor-password" } as Env;
  const request = (path: string, body?: unknown) => editorRequest(db, path, body);
  assert.equal((await app.request("/api/edit/remarks", undefined, prod)).status, 401);
  assert.equal((await app.request("/api/edit/remarks/1", undefined, prod)).status, 401);
  assert.equal((await app.request("/api/edit/remarks/1", { method: "POST" }, prod)).status, 401);
  assert.equal((await app.request("/api/edit/remarks/1/messages", { method: "POST" }, prod)).status, 401);
  assert.equal((await app.request("/edit/remarks", undefined, prod)).status, 303);

  const created = await request("/api/edit/remarks", { target_tag: "AB22", field: "statement", quote: "statement", note: secret });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const list = await request("/api/edit/remarks?status=open&tag=AB22");
  assert.equal(list.headers.get("cache-control"), "private, no-store");
  assert.equal((await list.json())[0].note, secret);
  const openOverview = await (await request("/edit/remarks")).text();
  assert.match(openOverview, /&lt;strong&gt;Private AI annotation&lt;\/strong&gt;/);
  assert.equal((await request(`/api/edit/remarks/${id}`, { status: "done", ai_reply: "Fixed" })).status, 200);
  for (const [path, expected] of [["/edit/remarks", true], ["/edit/remarks?status=done&chapter=CH22", true],
    ["/edit/remarks?status=open", false], ["/edit/remarks?chapter=CH33", false]] as const) {
    const overview = await request(path);
    assert.equal(overview.status, 200);
    const page = await overview.text();
    assert.equal(page.includes(`href="/edit/result/AB22#remark-${id}"`), expected);
    assert.equal(page.includes('<div class="remark-message-body">Fixed</div>'), expected);
    assert.doesNotMatch(page, /<strong>Private AI annotation<\/strong>/);
  }
  const editor = await (await request("/edit/result/AB22")).text();
  assert.match(editor, /<section id="ai-remarks"[^>]*data-tag="AB22"/);
  assert.doesNotMatch(editor, /name="review_notes"/);

  const appended = await request(`/api/edit/remarks/${id}/messages`, { body: privateFollowUp });
  assert.equal(appended.status, 201);
  const thread = await appended.json();
  assert.equal(thread.status, "open");
  assert.deepEqual(thread.messages.map(({ body }: { body: string }) => body), [secret, "Fixed", privateFollowUp]);
  assert.equal((await (await request("/api/edit/remarks?status=open&tag=AB22")).json())[0].messages.at(-1).body, privateFollowUp);
  assert.equal((await request(`/api/edit/remarks/${id}`, { parked: true })).status, 200);

  queries.length = 0;
  for (const path of ["/", "/tag/AB22", "/tag/SE22", "/tag/CH22", "/api/knowl/AB22", "/api/knowl/SE22"]) {
    const response = await app.request(path, undefined, prod);
    assert.equal(response.status, 200, path);
    assert.doesNotMatch(await response.text(), /Private AI annotation|Private legacy proof note|Private follow-up in the thread|Parked — for later|\/edit\/remarks/, path);
  }
  assert.ok(queries.every((query) => !/ai_remarks|ai_remark_messages/.test(query)));
  assert.equal((await request(`/api/edit/remarks/${id}/delete`, {})).status, 200);
});

test("remark messages link known targets and render only delimited math", async (t) => {
  const { db, sql } = fixture(t);
  sql.exec(String.raw`
    INSERT INTO aliases (alias, tag) VALUES ('fixture-lemma', 'AB22');
    UPDATE results SET title = 'A "quoted" title' WHERE tag = 'AB22';
    INSERT INTO settings (key, value) VALUES ('macros', '\newcommand{\fixture}{z}')
    ON CONFLICT(key) DO UPDATE SET value = excluded.value;
  `);
  const note = String.raw`<script> & AB22, AB77, ab22, AB22extra, éAB22, fixture-lemma.
$AB22$ \(\fixture\) \[x^2\] $$y^2$$
\ref{fixture-lemma} \hyperref[AB22]{<em>here</em>} \ref{AB77} \hyperref[AB77]{AB22}
$\badcommand{AB22}$
An unmatched $AB22`;
  const id = await createRemark(db, author, { target_tag: "AB22", field: "statement", quote: "statement", note });
  const list = await (await editorRequest(db, "/api/edit/remarks?tag=AB22")).json();
  const remark = list.find((entry: { id: number }) => entry.id === id);
  const body: string = remark.messages[0].body_html;
  assert.equal(remark.note, note);
  assert.equal(remark.messages[0].body, note);
  assert.equal(remark.target_label, "Lemma 1.1.1 — AB22");
  assert.equal(remark.target_href, `/edit/result/AB22#remark-${id}`);
  assert.equal(remark.target_anchor, "AB22-statement");
  assert.match(body, /^&lt;script&gt; &amp; /);
  assert.doesNotMatch(body, /<script>|<em>/);
  assert.equal([...body.matchAll(/<a href="\/tag\/AB22" target="_blank" rel="noopener" title="Lemma 1\.1\.1 — A &quot;quoted&quot; title">/g)].length, 3);
  assert.match(body, /AB77, ab22, AB22extra, éAB22, fixture-lemma\.\n/);
  assert.match(body, /application\/x-tex">AB22<\/annotation>/);
  assert.match(body, /application\/x-tex">\\fixture<\/annotation>/);
  assert.equal([...body.matchAll(/class="katex"/g)].length, 4);
  assert.equal([...body.matchAll(/class="katex-display"/g)].length, 2);
  assert.match(body, />&lt;em&gt;here&lt;\/em&gt;<\/a> \\ref\{AB77\} \\hyperref\[AB77\]\{AB22\}\n\$\\badcommand\{AB22\}\$\nAn unmatched \$AB22$/);

  const overview = await (await editorRequest(db, "/edit/remarks")).text();
  assert.ok(overview.includes(`<div class="remark-message-body">${body}</div>`));
  assert.ok(overview.includes(`<a href="${remark.target_href}">Lemma 1.1.1 — AB22</a>`));
  const reply = "Compare AB22 with $x$.";
  await updateRemark(db, "AI", id, { status: "done", ai_reply: reply });
  const thread = await (await editorRequest(db, `/api/edit/remarks/${id}`)).json();
  assert.equal(thread.messages.at(-1).body, reply);
  assert.match(thread.messages.at(-1).body_html, /<a href="\/tag\/AB22"/);
  assert.ok((await (await editorRequest(db, "/edit/remarks")).text()).includes(thread.messages.at(-1).body_html));
});

test("remark targets have stable anchors on edit and whole-section pages", async (t) => {
  const { db } = fixture(t);
  await createRemark(db, author, { target_tag: "AB22", field: "general", note: "General note" });
  await createRemark(db, author, { target_tag: "AB22", field: "statement", note: "Statement note" });
  await createRemark(db, author, { target_tag: "SE22", field: "intro", note: "Intro note" });
  const read = await (await editorRequest(db, "/edit/section/SE22/read")).text();
  const resultEdit = await (await editorRequest(db, "/edit/result/AB22")).text();
  const sectionEdit = await (await editorRequest(db, "/edit/section/SE22")).text();
  const remarks = await (await editorRequest(db, "/api/edit/remarks?section=SE22")).json();
  for (const [field, anchor, edit] of [
    ["general", "AB22", null], ["statement", "AB22-statement", resultEdit],
    ["proof", "AB22-proof-1", resultEdit], ["intro", "section-intro", sectionEdit],
  ] as const) {
    const remark = remarks.find((entry: { field: string }) => entry.field === field);
    assert.equal(remark.target_anchor, anchor);
    assert.ok(read.includes(` id="${anchor}"`));
    if (edit) assert.ok(edit.includes(` id="${anchor}"`));
  }
});

test("the pinboard loads on reader pages and only the three content editor views", async (t) => {
  const { db } = fixture(t);
  for (const [path, enabled] of [
    ["/", true], ["/bibliography", true], ["/tag/AB22", true], ["/tag/SE22", true], ["/tag/CH22", true],
    ["/edit/result/AB22", true], ["/edit/section/SE22", true], ["/edit/section/CH22", true],
    ["/edit/section/SE22/read", true],
    ["/edit", false], ["/edit/settings", false], ["/edit/history/AB22", false], ["/edit/remarks", false], ["/login", false],
  ] as const) {
    const response = await (path === "/login" ? loginRequest(db, path) : editorRequest(db, path));
    assert.equal(response.status, 200, path);
    const page = await response.text();
    assert.equal(page.includes('src="/static/pinboard.js?v='), enabled, path);
  }
});

test("parking preserves status and thread, while sending and replying reopen parked remarks", async (t) => {
  const { db, sql } = fixture(t);
  const id = await createRemark(db, author, { target_tag: "AB22", field: "statement", quote: "statement", note: "Read later" });
  const path = `/api/edit/remarks/${id}`;
  const read = async () => {
    const response = await editorRequest(db, path);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    return response.json();
  };
  const update = (body: unknown) => editorRequest(db, path, body);
  assert.equal((await read()).parked, 0);
  assert.equal((await update({ parked: 1 })).status, 400);
  assert.throws(() => sql.prepare("UPDATE ai_remarks SET parked = 2 WHERE id = ?").run(id), /CHECK constraint failed/);

  await updateRemark(db, "AI", id, { status: "done", ai_reply: "Fixed." });
  const { messages } = await read();
  const park = await update({ parked: true });
  assert.equal(park.status, 200);
  const parked = await read();
  assert.deepEqual(await park.json(), { ok: true, remark: parked });
  assert.deepEqual([parked.parked, parked.status, parked.messages], [1, "done", messages]);

  assert.equal((await update({ parked: false })).status, 200);
  const sent = await read();
  assert.deepEqual([sent.parked, sent.status, sent.messages], [0, "open", messages]);

  await updateRemark(db, author, id, { status: "closed" });
  await updateRemark(db, author, id, { parked: true });
  const response = await editorRequest(db, path + "/messages", { body: "Take another look" });
  assert.equal(response.status, 201);
  const reply = await response.json();
  assert.deepEqual([reply.parked, reply.status], [0, "open"]);
  assert.deepEqual(reply.messages.slice(0, -1), messages);
  assert.equal(reply.messages.at(-1).body, "Take another look");
});

test("overview filters parked remarks and shows their collapsed action menu", async (t) => {
  const { db } = fixture(t);
  const id = await createRemark(db, author, { target_tag: "SE22", field: "intro", quote: "introduction", note: "For later" });
  await updateRemark(db, "AI", id, { status: "done", ai_reply: "Earlier answer" });
  await updateRemark(db, author, id, { parked: true });
  for (const [filter, showParked, showActive] of [
    ["", false, true], ["?status=done", false, false], ["?status=parked", true, false], ["?status=all", true, true],
    ["?status=parked&chapter=CH33", false, false],
  ] as const) {
    const response = await editorRequest(db, "/edit/remarks" + filter);
    assert.equal(response.status, 200);
    const page = await response.text();
    assert.equal(page.includes(`id="remark-${id}"`), showParked, filter);
    assert.equal(page.includes('id="remark-1"'), showActive, filter);
    assert.match(page, /<option value="parked"(?: selected)?>Parked<\/option>/);
    if (showParked) {
      const row = page.match(/<li class="remark-row parked"[\s\S]*?<\/details>/)?.[0];
      assert.ok(row);
      assert.match(row, /data-status="parked">Parked — for later/);
      assert.match(row, /data-remark-action="close" hidden/);
      assert.match(row, /data-remark-action="continue">Reply/);
      assert.match(row, /<details class="remark-more">\s*<summary>More ▾<\/summary>/);
      assert.match(row, /data-remark-action="unpark">Send to AI/);
      assert.match(row, /data-remark-action="correct">Correct original note/);
      assert.match(row, /data-remark-action="delete" class="danger">Delete/);
    }
    if (showActive) assert.match(page, /data-remark-action="park">Park for later/);
  }
  const sectionRemarks = await (await editorRequest(db, "/api/edit/remarks?section=SE22")).json();
  assert.equal(sectionRemarks.find((remark: { id: number }) => remark.id === id)?.parked, 1);
});

test("export excludes parked remarks and both outcome commands leave parked threads alone", async (t) => {
  const { db, sql } = fixture(t);
  const id = await createRemark(db, author, { target_tag: "AB22", field: "general", note: "Private parked export test" });
  await updateRemark(db, author, id, { parked: true });
  const [before] = await listRemarks(db, { id });
  const execute = (query: string, remote?: boolean) => {
    assert.equal(remote, undefined);
    return sql.prepare(query).all();
  };
  let markdown = "";
  assert.match(runExport([], { execute, write: (_path: string, text: string) => { markdown = text; } }), /Exported 1 open remark/);
  assert.match(markdown, /Private legacy proof note/);
  assert.doesNotMatch(markdown, /Private parked export test/);
  for (const flag of ["--mark-done", "--mark-wontfix"]) {
    assert.throws(() => runExport([flag, String(id), "--reply", "A reply"], { execute }), /whether it is parked/);
  }
  assert.deepEqual(await listRemarks(db, { id }), [before]);
  await updateRemark(db, author, id, { parked: false });
  assert.match(runExport(["--mark-done", String(id), "--reply", "A reply"], { execute }), /marked done/);
  const [after] = await listRemarks(db, { id });
  assert.deepEqual([after.status, after.messages.at(-1)?.body], ["done", "A reply"]);
});

test("overview prioritizes both AI outcomes and shows only the latest message, with follow-up actions", async (t) => {
  const { db } = fixture(t);
  const add = (note: string) => createRemark(db, author, { target_tag: "SE22", field: "general", note });
  const done = await add("Older note for done");
  const wontfix = await add("Older note for wontfix");
  await updateRemark(db, "AI", done, { status: "done", ai_reply: "Done reply" });
  await updateRemark(db, "AI", wontfix, { status: "wontfix", ai_reply: "Wontfix reply" });
  const waiting = await add("Incoming note");
  const closed = await add("Closed note");
  await updateRemark(db, author, closed, { status: "closed" });
  const page = await (await editorRequest(db, "/edit/remarks")).text();
  const index = (id: number) => page.indexOf(`id="remark-${id}"`);
  assert.ok(index(done) >= 0 && index(done) < index(waiting));
  assert.ok(index(wontfix) >= 0 && index(wontfix) < index(waiting));
  assert.equal(index(closed), -1);
  assert.match(page, /Wontfix reply/);
  assert.match(page, /data-status="open">Waiting for AI</);
  assert.match(page, /data-status="done">AI fixed — please review</);
  assert.match(page, /data-status="wontfix">AI suggests no change</);
  assert.match(page, /<option value="closed">Closed<\/option>/);
  assert.match(page, /data-remark-action="close" class="primary">Satisfied, close</);
  assert.match(page, /data-remark-action="continue" class="primary">Reply</);
  assert.doesNotMatch(page, /Older note for/);
});

const editorLoginLink = /<footer class="site-footer">\s*<a href="([^"]+)">Editor login<\/a>/;
const loginOrigin = "https://sketchbook.test";
const loginPassword = "test-only-editor-password";

function loginRequest(db: D1Database, path: string, init?: RequestInit) {
  const env = { DB: db, ENVIRONMENT: "production", EDITOR_PASSWORD: loginPassword } as Env;
  return app.request(loginOrigin + path, init, env);
}

function submitLogin(db: D1Database, next: string) {
  return loginRequest(db, "/login", {
    method: "POST",
    headers: { Origin: loginOrigin },
    body: new URLSearchParams({ next, password: loginPassword }),
  });
}

test("public footer links to the matching editor for result, section and chapter tags", async (t) => {
  const { db, sql } = fixture(t);
  sql.exec("UPDATE results SET state = 'retired' WHERE tag = 'AB33'");
  for (const [path, status, target] of [
    ["/", 200, "/edit"],
    ["/bibliography", 200, "/edit"],
    ["/tag/AB22", 200, "/edit/result/AB22"],
    ["/tag/AB33", 410, "/edit/result/AB33"],
    ["/tag/SE22", 200, "/edit/section/SE22/read"],
    ["/tag/CH22", 200, "/edit/section/CH22"],
    ["/tag/AB44", 404, "/edit"],
  ] as const) {
    const page = await loginRequest(db, path);
    assert.equal(page.status, status, path);
    assert.equal((await page.text()).match(editorLoginLink)?.[1], target, path);
  }
});

test("contextual editor links keep their destinations through login", async (t) => {
  const { db } = fixture(t);
  for (const [path, editorContent] of [
    ["/tag/AB22", /data-save-url="\/api\/edit\/result\/AB22"/],
    ["/tag/SE22", /id="block-SE22-intro"/],
    ["/tag/CH22", /data-save-url="\/api\/edit\/section\/CH22"/],
  ] as const) {
    const publicPage = await (await loginRequest(db, path)).text();
    const target = publicPage.match(editorLoginLink)?.[1];
    assert.ok(target, path);
    const protectedPage = await loginRequest(db, target);
    assert.equal(protectedPage.status, 303);
    const loginUrl = protectedPage.headers.get("location");
    assert.equal(loginUrl, "/login?next=" + encodeURIComponent(target));
    const login = await loginRequest(db, loginUrl!);
    assert.equal(login.status, 200);
    const next = (await login.text()).match(/<input type="hidden" name="next" value="([^"]+)">/)?.[1];
    assert.equal(next, target);
    const signedIn = await submitLogin(db, next!);
    assert.equal(signedIn.status, 303);
    const destination = signedIn.headers.get("location");
    assert.equal(destination, target);
    const cookie = signedIn.headers.get("set-cookie")?.split(";")[0];
    assert.ok(cookie);
    const editorPage = await loginRequest(db, destination!, { headers: { Cookie: cookie } });
    assert.equal(editorPage.status, 200);
    assert.match(await editorPage.text(), editorContent);
  }
});

test("login restricts next destinations to same-site paths", async (t) => {
  const { db } = fixture(t);
  const editorPath = "/edit/result/AB22?restore=1";
  const protectedPage = await loginRequest(db, editorPath);
  assert.equal(protectedPage.headers.get("location"), "/login?next=" + encodeURIComponent(editorPath));
  assert.equal((await submitLogin(db, editorPath)).headers.get("location"), editorPath);

  for (const next of ["https://outside.test/", "//outside.test/", "/\\outside.test/", "/\t/outside.test/"]) {
    const login = await loginRequest(db, "/login?next=" + encodeURIComponent(next));
    assert.match(await login.text(), /name="next" value="\/edit"/);
    const signedIn = await submitLogin(db, next);
    assert.equal(signedIn.status, 303);
    assert.equal(signedIn.headers.get("location"), "/edit");
  }
});

test("editor navigation includes unlisted results and crosses chapter boundaries", async (t) => {
  const { db, sql } = fixture(t);
  sql.exec(`
    INSERT INTO tags (tag, kind) VALUES ('AB44', 'result');
    INSERT INTO results (tag, type, title, statement_tex, section_id, position, listed)
    VALUES ('AB44', 'definition', 'Unlisted', 'A small definition.', 2, 2, 0);
  `);
  const first = await (await editorRequest(db, "/edit/result/AB22")).text();
  assert.equal([...first.matchAll(/href="\/edit\/result\/AB44" data-edit-direction="next">Next: Definition Unlisted →/g)].length, 2);
  const middle = await (await editorRequest(db, "/edit/result/AB44")).text();
  assert.match(middle, /href="\/edit\/result\/AB22" data-edit-direction="prev">← Previous: Lemma 1\.1\.1/);
  assert.match(middle, /href="\/edit\/result\/AB33" data-edit-direction="next">Next: Lemma 2\.1\.1/);
  assert.match(middle, /href="\/edit\/section\/SE22\/read#AB44">Read whole section</);
  const section = await (await editorRequest(db, "/edit/section/SE22")).text();
  assert.match(section, /href="\/edit\/section\/SE33" data-edit-direction="next">Next section/);
  assert.match(section, /href="\/edit\/section\/SE22\/read"/);
  assert.match(await (await editorRequest(db, "/edit")).text(), /href="\/edit\/section\/SE22\/read"/);
});

test("whole-section view renders drafts, KaTeX and editor blocks behind authentication", async (t) => {
  const { db, sql } = fixture(t);
  sql.exec(String.raw`
    INSERT INTO settings (key, value) VALUES ('fold_drafts', '1') ON CONFLICT(key) DO UPDATE SET value = '1';
    UPDATE results SET statement_tex = 'Draft statement with $$x^2$$.', visibility = 'draft', listed = 0 WHERE tag = 'AB22';
    UPDATE proofs SET body_tex = '\begin{unclear}An unfolded proof.\end{unclear}', visibility = 'draft' WHERE id = 1;
  `);
  const sectionRemark = await createRemark(db, author, { target_tag: "SE22", field: "intro", quote: "introduction", note: "Section remark" });
  const outsideRemark = await createRemark(db, author, { target_tag: "AB33", field: "statement", quote: "second", note: "Outside remark" });
  const prod = { DB: db, ENVIRONMENT: "production", EDITOR_PASSWORD: "test-only-editor-password" } as Env;
  assert.equal((await app.request("/edit/section/SE22/read", undefined, prod)).status, 303);
  assert.equal((await app.request("/api/edit/block/SE22/intro", { method: "POST" }, prod)).status, 401);
  const response = await editorRequest(db, "/edit/section/SE22/read");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  const page = await response.text();
  assert.match(page, /href="\/edit\/section\/SE33\/read" data-edit-direction="next"/);
  assert.match(page, /href="#AB22"/);
  assert.match(page, /class="katex-display"/);
  assert.match(page, /<details class="draft-block" open>/);
  assert.match(page, /An unfolded proof/);
  assert.match(page, /id="block-AB22-proof-1">[^<]*"target_tag":"AB22","field":"proof","proof_id":1/);
  assert.match(page, /id="block-SE22-intro"/);
  assert.match(page, /id="reading-edit-template"/);
  assert.match(page, /class="reading-edit" aria-label="Edit Introduction">Edit</);
  assert.match(page, /class="remark-selection" hidden>\+ Remark for AI</);
  assert.match(page, /<h2>Remarks for AI \(private\)<\/h2>/);
  assert.match(page, /class="remark-lost" hidden>Anchor lost</);
  assert.match(page, /<summary>More ▾<\/summary>/);
  assert.match(page, /data-remark-action="correct">Correct original note</);
  assert.match(page, /data-remark-action="delete" class="danger">Delete</);
  const remarks = await (await editorRequest(db, "/api/edit/remarks?section=SE22")).json();
  assert.ok(remarks.some((remark: { id: number }) => remark.id === sectionRemark));
  assert.ok(remarks.some((remark: { id: number }) => remark.id === 1));
  assert.ok(remarks.every((remark: { id: number }) => remark.id !== outsideRemark));
});

test("inline saves update only the selected TeX, refresh rendering and reject stale revisions", async (t) => {
  const { db, sql } = fixture(t);
  sql.exec(`
    INSERT INTO aliases (alias, tag) VALUES ('fixture-lemma', 'AB22');
    UPDATE results SET title = 'Keep title', type = 'theorem', visibility = 'draft' WHERE id = 1;
    INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (1, 2, 'SE22');
  `);
  const save = (tag: string, field: string, tex: string, revision = 1, proof_id?: number) =>
    editorRequest(db, `/api/edit/block/${tag}/${field}`, { tex, revision, proof_id });
  assert.equal((await editorRequest(db, "/api/edit/block/AB22/statement", { revision: 1 })).status, 400);
  const statement = await save("AB22", "statement", String.raw`See \ref{AB33} and $$y^2$$.`);
  assert.equal(statement.status, 200);
  const saved = await statement.json();
  assert.equal(saved.revision, 2);
  assert.match(saved.html, /href="\/tag\/AB33"/);
  assert.match(saved.html, /class="katex-display"/);
  const result = sql.prepare("SELECT * FROM results WHERE id = 1").get();
  assert.deepEqual([result?.title, result?.type, result?.visibility], ["Keep title", "theorem", "draft"]);
  assert.equal(sql.prepare("SELECT tag FROM aliases WHERE alias = 'fixture-lemma'").get()?.tag, "AB22");
  assert.equal(sql.prepare("SELECT body_tex FROM proofs WHERE id = 1").get()?.body_tex, "This is the proof.");
  assert.equal((await save("AB22", "statement", "Stale statement")).status, 409);
  assert.equal(sql.prepare("SELECT statement_tex FROM results WHERE id = 1").get()?.statement_tex, saved.tex);
  assert.equal((await save("AB22", "statement", saved.tex, saved.revision)).status, 200);

  const proof = await save("AB22", "proof", String.raw`See \ref{CH22}.`, 1, 1);
  assert.equal(proof.status, 200);
  assert.equal((await proof.json()).revision, 2);
  assert.equal((await save("AB22", "proof", "Stale proof", 1, 1)).status, 409);
  assert.equal((await save("AB22", "proof", "Wrong result", 1, 3)).status, 409);
  assert.equal(sql.prepare("SELECT review_notes FROM proofs WHERE id = 1").get()?.review_notes, legacyNote);
  assert.equal(sql.prepare("SELECT body_tex FROM proofs WHERE id = 2").get()?.body_tex, "A second proof.");
  assert.deepEqual(sql.prepare("SELECT target_tag FROM refs WHERE source_result_id = 1 ORDER BY source_proof_id").all().map((row) => row.target_tag),
    ["AB33", "CH22", "SE22"]);

  const intro = await save("SE22", "intro", "Updated introduction.");
  assert.equal(intro.status, 200);
  assert.equal((await intro.json()).revision, 2);
  assert.equal((await save("SE22", "intro", "Stale intro")).status, 409);
  assert.equal(sql.prepare("SELECT title FROM sections WHERE tag = 'SE22'").get()?.title, "First section");
  assert.equal(sql.prepare("SELECT count(*) AS n FROM revisions").get()?.n, 7);
});

test("individual login records the configured spelling in saves and escapes remark authors", async (t) => {
  const { db, sql } = fixture(t);
  const origin = "https://notes.example";
  const password = "alice-password-123";
  const nickname = "Alice<&";
  const env = { DB: db, ENVIRONMENT: "production", EDITORS: JSON.stringify({ [nickname]: password }) } as Env;
  const login = await app.request(origin + "/login", {
    method: "POST", headers: { Origin: origin }, body: new URLSearchParams({ nickname: " alice<& ", password }),
  }, env);
  assert.equal(login.status, 303);
  const Cookie = login.headers.get("Set-Cookie")!.split(";")[0];
  const request = (path: string, body?: unknown) => app.request(origin + path, body === undefined ? { headers: { Cookie } } : {
    method: "POST", headers: { Cookie, Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body),
  }, env);
  const saved = await request("/api/edit/result/AB22", { revision: 1, type: "lemma", section_id: 2, statement_tex: "A statement." });
  assert.equal(saved.status, 200);
  assert.equal(sql.prepare("SELECT updated_by FROM results WHERE id = 1").get()?.updated_by, nickname);
  assert.equal(sql.prepare("SELECT author FROM revisions WHERE entity = 'result' AND revision = 2").get()?.author, nickname);
  assert.match(await (await request("/edit/result/AB22")).text(), /Logged in as <strong>Alice&lt;&amp;<\/strong>/);
  const { id } = await (await request("/api/edit/remarks", { target_tag: "AB22", field: "general", note: "A note" })).json();
  const reply = await request(`/api/edit/remarks/${id}/messages`, { body: "A reply" });
  assert.equal(reply.status, 201);
  assert.equal((await reply.json()).messages.at(-1).created_by, nickname);
  const page = await (await request("/edit/remarks")).text();
  assert.match(page, /class="remark-author">Alice&lt;&amp;<\/span>/);
});

const labelledStatement = String.raw`\[x=1\label{real}\]`;
const storedLabels = JSON.stringify([{ label: "stored" }]);

test("loadBook uses stored equation labels when the TeX matches", async (t) => {
  const { db, sql, queries } = fixture(t);
  sql.prepare("UPDATE results SET statement_tex = ?, equation_labels = ?, equation_labels_tex = ? WHERE id = 1")
    .run(labelledStatement, storedLabels, labelledStatement);

  const { equations } = await loadBook(db, false);
  assert.deepEqual(equations.get("stored"), { ownerTag: "AB22", number: "(1.1)" });
  assert.equal(equations.has("real"), false);
  assert.equal(queries.some((query) => query.startsWith("UPDATE")), false);
});

test("loadBook extracts stale equation labels and saves them with the current TeX", async (t) => {
  const { db, sql, queries } = fixture(t);
  sql.prepare("UPDATE results SET statement_tex = ?, equation_labels = ?, equation_labels_tex = ? WHERE id = 1")
    .run(labelledStatement, storedLabels, String.raw`\[x=0\label{stored}\]`);

  const { equations } = await loadBook(db, false);
  assert.deepEqual(equations.get("real"), { ownerTag: "AB22", number: "(1.1)" });
  assert.equal(equations.has("stored"), false);
  const row = sql.prepare("SELECT equation_labels, equation_labels_tex FROM results WHERE id = 1").get();
  assert.equal(row?.equation_labels, JSON.stringify([{ label: "real" }]));
  assert.equal(row?.equation_labels_tex, labelledStatement);

  queries.length = 0;
  assert.deepEqual((await loadBook(db, false)).equations, equations);
  assert.equal(queries.some((query) => query.startsWith("UPDATE")), false);
});

test("loadBook keeps the extracted labels when the cache write fails", async (t) => {
  const { db, sql } = fixture(t);
  sql.prepare("UPDATE results SET statement_tex = ? WHERE id = 1").run(labelledStatement);
  sql.exec(`CREATE TRIGGER reject_label_cache BEFORE UPDATE OF equation_labels ON results BEGIN
    SELECT RAISE(ABORT, 'cache write failed');
  END;`);

  assert.deepEqual((await loadBook(db, false)).equations.get("real"), { ownerTag: "AB22", number: "(1.1)" });
  assert.equal(sql.prepare("SELECT equation_labels FROM results WHERE id = 1").get()?.equation_labels, null);
});

test("saving a result stores equation labels for its statement and edited and new proofs", async (t) => {
  const { db, sql } = fixture(t);
  const statement = String.raw`\[x=1\label{first}\] \[x=2\tag{X}\label{second}\]`;
  const editedProof = String.raw`\[y=1\label{edited-proof}\]`;
  const newProof = String.raw`\[z=1\label{new-proof}\]`;
  const proofFields = { status: "polishing", generated_by: "human" };
  const saved = await editorRequest(db, "/api/edit/result/AB22", {
    revision: 1, type: "lemma", section_id: 2, statement_tex: statement,
    proofs: [{ ...proofFields, id: 1, revision: 1, body_tex: editedProof }, { ...proofFields, body_tex: newProof }],
  });
  assert.equal(saved.status, 200, await saved.text());
  const row = sql.prepare("SELECT equation_labels, equation_labels_tex FROM results WHERE id = 1").get();
  assert.equal(row?.equation_labels, JSON.stringify([{ label: "first" }, { label: "second", tag: "X" }]));
  assert.equal(row?.equation_labels_tex, statement);
  const proofs = sql.prepare("SELECT equation_labels, equation_labels_tex FROM proofs WHERE result_id = 1 ORDER BY position").all();
  assert.deepEqual(proofs.map((p) => [p.equation_labels, p.equation_labels_tex]), [
    [JSON.stringify([{ label: "edited-proof" }]), editedProof], [JSON.stringify([{ label: "new-proof" }]), newProof],
  ]);
});

test("equation numbers follow book order and section moves reuse the cached HTML", async (t) => {
  const { db, sql } = fixture(t);
  sql.exec(String.raw`
    UPDATE settings SET value = '1' WHERE key = 'fold_drafts';
    INSERT INTO tags (tag, kind) VALUES ('AP22', 'section'), ('AB44', 'result'), ('AB55', 'result'), ('AB66', 'result');
    INSERT INTO sections (id, tag, kind, appendix, title, intro_tex, position)
    VALUES (5, 'AP22', 'chapter', 1, 'An appendix', '\[t=1\label{appendix}\]', 1);
    INSERT INTO results (id, tag, type, listed, statement_tex, section_id, position, visibility, state)
    VALUES (4, 'AB44', 'lemma', 0, '\[u=1\label{unlisted}\]', 2, 0, 'published', 'active'),
           (5, 'AB55', 'lemma', 1, '\[v=1\label{draft}\]', 2, 0, 'draft', 'active'),
           (6, 'AB66', 'lemma', 1, '\[w=1\label{retired}\]', 2, 0, 'published', 'retired');
    UPDATE sections SET intro_tex = '\[a=1\label{chapter}\] \eqref{proof}' WHERE id = 1;
    UPDATE sections SET intro_tex = '\[b=1\label{section}\]' WHERE id = 2;
    UPDATE sections SET intro_tex = '\[a=2\label{second-chapter}\]' WHERE id = 3;
    UPDATE results SET statement_tex = '\begin{align}x&=1\label{main}\\ y&=2\\ z&=3\tag{X<&}\label{manual}\end{align}
      \eqref{proof} $\text{\eqref{manual}}$ \eqref{missing}' WHERE id = 1;
    UPDATE results SET statement_tex = '\[x=9\label{main}\] \[y=9\label{second-result}\]' WHERE id = 2;
    UPDATE proofs SET body_tex = '\begin{unclear}\[p=1\label{proof}\]\end{unclear}' WHERE id = 1;
    UPDATE proofs SET body_tex = '\[q=1\label{draft-proof}\]', visibility = 'draft' WHERE id = 2;
    INSERT INTO proofs (id, result_id, position, body_tex) VALUES (4, 1, 3, '\[r=1\label{next-proof}\]');
    INSERT INTO aliases (alias, tag) VALUES ('fixture-lemma', 'AB22');
  `);
  const book = await loadBook(db, true);
  assert.deepEqual([...book.equations].map(([label, equation]) => [label, equation.number]), [
    ["chapter", "(1.1)"], ["section", "(1.2)"], ["unlisted", "(1.3)"], ["main", "(1.4)"],
    ["manual", "X<&"], ["proof", "(1.5)"], ["next-proof", "(1.6)"], ["second-chapter", "(2.1)"],
    ["second-result", "(2.3)"], ["appendix", "(A.1)"],
  ]);
  const env = { DB: db, ENVIRONMENT: "production" } as Env;
  const page = await (await app.request("/tag/AB22", {}, env)).text();
  assert.match(page, /id="eq-main">\(1\.4\)/);
  assert.match(page, /<details class="proof draft-proof">[\s\S]*<details class="draft-block">[\s\S]*id="eq-proof">\(1\.5\)/);
  assert.match(page, /class="eqref" href="\/tag\/AB22#eq-proof">\(1\.5\)/);
  assert.match(page, /class="eqref" href="\/tag\/AB22#eq-manual">X&lt;&amp;/);
  assert.match(page, /class="ref-broken" title="Unknown equation missing"/);
  const duplicate = await (await app.request("/tag/AB33", {}, env)).text();
  assert.doesNotMatch(duplicate, /id="eq-main"/);
  assert.match(duplicate, /id="eq-second-result">\(2\.3\)/);
  const redirect = await app.request("/tag/fixture-lemma", {}, env);
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get("Location"), "/tag/AB22");
  assert.match(await (await app.request("/tag/AB44", {}, env)).text(), /id="eq-unlisted">\(1\.3\)/);
  const cache = () => sql.prepare("SELECT statement_html_cache AS html FROM results WHERE id = 1").get()?.html as string;
  const before = cache();
  assert.ok(before);
  assert.doesNotMatch(before, /\(1\.4\)|\(1\.5\)|id="eq-main"/);
  const moved = await editorRequest(db, "/api/edit/section/SE22", {
    revision: 1, title: "First section", intro_tex: String.raw`\[b=1\label{section}\]`, parent_id: 3, place_after: "start",
  });
  assert.equal(moved.status, 200);
  const after = await (await app.request("/tag/AB22", {}, env)).text();
  assert.match(after, /id="eq-main">\(2\.4\)/);
  assert.match(after, /class="eqref" href="\/tag\/AB22#eq-proof">\(2\.5\)/);
  assert.equal(cache(), before);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM refs").get()?.n, 0);
});

test("equation warnings are shown in preview and on save without blocking the edit", async (t) => {
  const { db, sql } = fixture(t);
  sql.exec(String.raw`
    UPDATE results SET statement_tex = '\[x=1\label{taken}\]' WHERE id = 2;
    INSERT INTO tags (tag, kind) VALUES ('BK22', 'section');
    INSERT INTO parts (tag, title, position) VALUES ('BK22', 'Another book', 1);
  `);
  const tex = String.raw`\[a=1\label{taken}\] \[b=1\label{new}\] \[c=1\label{new}\] \eqref{new} \eqref{missing}`;
  const preview = await (await editorRequest(db, "/api/edit/preview", { tex, tag: "AB22", field: "statement" })).json();
  assert.match(preview.html, /<mtext>new<\/mtext>/);
  assert.doesNotMatch(preview.html, /Unknown equation new/);
  for (const warning of [/Duplicate equation label "new"/, /"taken" already belongs to AB33/, /Unknown equation label "missing"/]) {
    assert.match(preview.warnings.map(({ message }) => message).join("\n"), warning);
  }
  const saved = await editorRequest(db, "/api/edit/result/AB22", {
    revision: 1, type: "lemma", section_id: 2, statement_tex: tex,
  });
  assert.equal(saved.status, 200);
  const warnings = (await saved.json()).warnings.map(({ message }) => message).join("\n");
  assert.match(warnings, /Duplicate equation label "new"/);
  assert.match(warnings, /"taken" already belongs to AB33/);
  assert.match(warnings, /Unknown equation label "missing"/);
  assert.match((await (await editorRequest(db, "/api/edit/preview", {
    tex: String.raw`\[x=1\label{book-intro}\]`, tag: "BK22", field: "intro",
  })).json()).warnings[0].message, /book introduction/);
  const part = await editorRequest(db, "/api/edit/part/BK22", {
    revision: 1, title: "Another book", intro_tex: String.raw`\[a=1\label{book-intro}\]`,
  });
  assert.equal(part.status, 200);
  assert.match((await part.json()).warnings[0].message, /book introduction/);
  assert.equal((await loadBook(db, false)).equations.has("book-intro"), false);
});

test("the equation fragment opens nested folds and survives the private login form", () => {
  const handlers = new Map<string, () => void>();
  const listen = (event: string, handler: () => void) => handlers.set(event, handler);
  const location = { hash: "#eq-proof" };
  const outer = { open: false, parentElement: null, matches: (selector: string) => selector === "details" };
  const inner = { ...outer, parentElement: outer };
  let scrolled = 0;
  const target = { parentElement: inner, scrollIntoView: () => { scrolled++; } };
  let login: { value: string } | null = null;
  runInNewContext(readFileSync(new URL("../public/static/proofparts.js", import.meta.url), "utf8"), {
    location,
    document: {
      addEventListener: listen,
      querySelectorAll: () => [],
      querySelector: (selector: string) => selector.startsWith(".login-form") ? login
        : selector.includes('id="eq-proof"') && !login ? target : null,
    },
    window: { addEventListener: listen },
    requestAnimationFrame: (cb: () => void) => cb(),
    MutationObserver: class { observe() {} },
  });
  handlers.get("DOMContentLoaded")!();
  assert.equal(outer.open, true);
  assert.equal(inner.open, true);
  assert.equal(scrolled, 1);
  inner.open = false;
  handlers.get("hashchange")!();
  assert.equal(inner.open, true);
  assert.equal(scrolled, 2);
  login = { value: "/tag/AB22" };
  handlers.get("DOMContentLoaded")!();
  assert.equal(login.value, "/tag/AB22#eq-proof");
});
