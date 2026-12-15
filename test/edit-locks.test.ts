import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { runInNewContext } from "node:vm";
import { createSession, sessionCookieHeader } from "../src/auth.ts";
import { RENDER_VERSION } from "../src/book.ts";
import app from "../src/index.ts";
import { sqliteD1 } from "./fixtures/sqlite-d1.ts";

const origin = "https://sketchbook.test";
const first = 'Example "A"';
const second = "Example B";
const resultTarget = "result:1";
const lockPath = "/api/edit/lock";
const saveResult = { revision: 1, type: "lemma", section_id: 2, statement_tex: "Changed statement." };

async function fixture(t: TestContext) {
  const sql = new DatabaseSync(":memory:");
  t.after(() => sql.close());
  const migrations = new URL("../migrations/", import.meta.url);
  for (const name of readdirSync(migrations).sort()) {
    sql.exec(readFileSync(new URL(name, migrations), "utf8"));
  }
  sql.exec(`
    INSERT INTO tags (tag, kind) VALUES ('BK22', 'section'), ('CH22', 'section'),
      ('SE22', 'section'), ('AB22', 'result'), ('AB33', 'result');
    INSERT INTO parts (id, tag, title, position) VALUES (1, 'BK22', 'Book', 1);
    INSERT INTO sections (id, tag, kind, parent_id, title, position, part_id) VALUES
      (1, 'CH22', 'chapter', NULL, 'Chapter', 1, 1),
      (2, 'SE22', 'section', 1, 'Section', 1, NULL);
    INSERT INTO results (id, tag, type, statement_tex, section_id, position) VALUES
      (1, 'AB22', 'lemma', 'Original statement.', 2, 1),
      (2, 'AB33', 'lemma', 'Sibling.', 2, 2);
    INSERT INTO proofs (id, result_id, position, body_tex) VALUES (3, 1, 1, 'Original proof.');
    INSERT INTO settings (key, value) VALUES ('book_title', 'Example Book');
  `);
  sql.prepare("INSERT INTO settings (key, value) VALUES ('render_version', ?)").run(RENDER_VERSION);
  const env = {
    DB: sqliteD1(sql), ENVIRONMENT: "production",
    EDITORS: JSON.stringify({ [first]: "example-password-for-a", [second]: "example-password-for-b" }),
  };
  const cookies = new Map(await Promise.all([first, second].map(async (name) =>
    [name, sessionCookieHeader(env, await createSession(env, Date.now(), name)).split(";")[0]] as const,
  )));
  function request(name: string | null, path: string, body?: unknown) {
    const headers = new Headers({ Origin: origin });
    if (name) headers.set("Cookie", cookies.get(name)!);
    if (body !== undefined) headers.set("Content-Type", "application/json");
    return app.request(origin + path, { method: body === undefined ? "GET" : "POST", headers, body: JSON.stringify(body) }, env);
  }
  async function lock(name: string, token: string, target = resultTarget, release = false) {
    const response = await request(name, lockPath, { target, token, release });
    assert.equal(response.status, 200);
    return response.json();
  }
  return { sql, request, lock };
}

test("locks require login and reject unknown targets", async (t) => {
  const { request } = await fixture(t);
  assert.equal((await request(null, lockPath, { target: resultTarget, token: "open" })).status, 401);
  for (const target of ["result:99", "section:99", "part:99", "setting:render_version", "proof:3"]) {
    assert.equal((await request(first, lockPath, { target, token: "open" })).status, 404, target);
  }
});

test("two simultaneous acquisitions by different editors have one winner", async (t) => {
  const { lock, sql } = await fixture(t);
  const [a, b] = await Promise.all([lock(first, "one"), lock(second, "two")]);
  assert.notEqual(a.ok, b.ok);
  assert.equal(a.revision, b.revision);
  assert.equal(a.ok ? b.owner : a.owner, a.ok ? first : second);
  assert.equal(sql.prepare("SELECT count(*) AS n FROM edit_locks").get()?.n, 1);
});

test("renewal extends the lease and an expired lease can be taken over", async (t) => {
  const { lock, sql } = await fixture(t);
  const readExpiry = () => Number(sql.prepare("SELECT expires_at FROM edit_locks").get()?.expires_at);
  const clock = () => Number(sql.prepare("SELECT ROUND(unixepoch('subsec') * 1000) AS ms").get()?.ms);
  const started = clock();
  assert.equal((await lock(first, "one")).ok, true);
  assert.ok(readExpiry() >= started + 90_000 && readExpiry() <= clock() + 90_000);
  const shortened = clock() + 60_000;
  sql.prepare("UPDATE edit_locks SET expires_at = ?").run(shortened);
  assert.equal((await lock(first, "one")).ok, true);
  assert.ok(readExpiry() > shortened);
  assert.equal((await lock(second, "two")).owner, first);
  sql.exec("UPDATE edit_locks SET expires_at = 0");
  assert.equal((await lock(second, "two")).ok, true);
  assert.equal((await lock(first, "one")).owner, second);
});

test("same-name takeover invalidates the old token and only the holder can release", async (t) => {
  const { lock } = await fixture(t);
  assert.equal((await lock(first, "one")).ok, true);
  assert.equal((await lock(first, "new-tab")).ok, true);
  await lock(first, "one", resultTarget, true);
  await lock(second, "new-tab", resultTarget, true);
  assert.equal((await lock(second, "two")).owner, first);
  assert.equal((await lock(first, "new-tab", resultTarget, true)).ok, true);
  assert.equal((await lock(second, "two")).ok, true);
});

test("all five save routes reject foreign locks and still save without a lock", async (t) => {
  const { lock, request, sql } = await fixture(t);
  const cases = [
    [resultTarget, "/api/edit/result/AB22", saveResult],
    ["section:2", "/api/edit/section/SE22", { revision: 1, parent_id: 1, title: "Changed section" }],
    ["part:1", "/api/edit/part/BK22", { revision: 1, title: "Changed book" }],
    ["setting:book_title", "/api/edit/setting", { key: "book_title", revision: 1, value: "Changed site" }],
    [resultTarget, "/api/edit/block/AB22/proof", { proof_id: 3, revision: 1, tex: "Changed proof." }],
    [resultTarget, "/api/edit/block/AB22/statement", { revision: 1, tex: "Changed statement." }],
    ["section:2", "/api/edit/block/SE22/intro", { revision: 1, tex: "Changed introduction." }],
  ] as const;
  for (const [target, path, body] of cases) {
    const opened = await lock(first, "one", target);
    assert.deepEqual(await lock(second, "two", target), { ok: false, owner: first, revision: opened.revision });
    const rejected = await request(second, path, body);
    assert.equal(rejected.status, 409, path);
    assert.deepEqual(await rejected.json(), {
      error: `${first} 正在编辑这一条，请稍后。 (${first} is editing this item. Please wait.)`, owner: first,
    });
    await lock(first, "one", target, true);
  }
  assert.equal(sql.prepare("SELECT count(*) AS n FROM revisions").get()?.n, 0);
  for (const index of [4, 5, 6, 0, 1, 2, 3]) {
    const [, path, body] = cases[index];
    const revision = index <= 1 ? 2 : 1;
    const saved = await request(second, path, { ...body, revision });
    assert.equal(saved.status, 200, path);
  }
});

test("a proof-only save changes the result lock revision and guards against stale proof deletion", async (t) => {
  const { lock, request, sql } = await fixture(t);
  const original = await lock(first, "one");
  assert.deepEqual(JSON.parse(original.revision), [1, 1, [[3, 1]]]);
  const page = await (await request(first, "/edit/result/AB22")).text();
  assert.ok(page.includes(`data-lock-target="result:1" data-lock-revision="${original.revision}"`));
  const saved = await request(first, "/api/edit/block/AB22/proof", { proof_id: 3, revision: 1, tex: "New proof." });
  assert.equal(saved.status, 200);
  const blocked = await lock(second, "two");
  assert.deepEqual(JSON.parse(blocked.revision), [1, 1, [[3, 2]]]);
  await lock(first, "one", resultTarget, true);
  assert.deepEqual(await lock(second, "two"), { ok: true, revision: blocked.revision });
  const stale = await request(second, "/api/edit/result/AB22", { ...saveResult, lock_revision: original.revision });
  assert.equal(stale.status, 409);
  assert.equal(sql.prepare("SELECT body_tex FROM proofs WHERE id = 3").get()?.body_tex, "New proof.");
});

test("reordering a result does not require the sibling lock and non-content actions stay available", async (t) => {
  const { lock, request, sql } = await fixture(t);
  await lock(first, "one", "result:2");
  const moved = await request(second, "/api/edit/result/AB22", { ...saveResult, place_after: 2 });
  assert.equal(moved.status, 200);
  assert.equal(sql.prepare("SELECT position FROM results WHERE id = 2").get()?.position, 1);
  for (const [path, body] of [
    ["/api/edit/remarks", { target_tag: "AB33", field: "general", note: "A remark" }],
    ["/api/edit/understanding", { tag: "AB33", level: "clear" }],
    ["/api/edit/preview", { tag: "AB33", tex: "Preview." }],
  ] as const) {
    const response = await request(second, path, body);
    assert.ok(response.ok, path);
  }
  assert.equal((await request(null, "/tag/AB33")).status, 200);
});

test("the browser retries conflicts, pauses while idle, and keeps stale drafts copyable", async () => {
  const responses: (Response | Error)[] = [];
  const requests: { url: string; token?: string; release?: boolean; keepalive?: boolean }[] = [];
  const timers = new Map<number, { at: number; callback: () => void }>();
  const tick = () => new Promise((resolve) => setImmediate(resolve));
  let time = 0;
  let sequence = 0;
  async function advance(ms: number) {
    time += ms;
    for (const [id, timer] of timers) {
      if (timer.at > time) continue;
      timers.delete(id);
      timer.callback();
    }
    await tick();
  }

  const submit = { disabled: false };
  const input = { value: "Original", disabled: false };
  const status = { textContent: "", classList: { remove() {}, toggle() {} } };
  const message = { textContent: "" };
  const copyBox = { value: "", parentElement: { hidden: true } };
  const reload = Object.assign(new EventTarget(), { hidden: true });
  const notice = {
    hidden: true,
    querySelector: (selector: string) => ({ '[role="status"]': message, textarea: copyBox, button: reload })[selector],
  };
  const form = Object.assign(new EventTarget(), {
    dataset: { lockTarget: "setting:book_title", lockRevision: "1", key: "book_title", saveUrl: "/api/edit/setting" },
    closest: () => null,
    querySelector: (selector: string) => ({
      ".save-status": status, '[name="value"]': input, '[name="revision"]': { value: "1" },
      ".edit-lock-notice": notice, '[type="submit"]': submit,
    })[selector],
  });
  const document = Object.assign(new EventTarget(), {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: (selector: string) => selector === "form.setting-form" ? [form] : [],
  });
  const window = new EventTarget();
  const blocked = () => Response.json({ ok: false, owner: first, revision: "1" });
  const free = (revision = "1") => Response.json({ ok: true, revision });
  responses.push(blocked());
  runInNewContext(readFileSync(new URL("../public/static/editor.js", import.meta.url), "utf8"), {
    document, window, AbortSignal, crypto,
    Date: { now: () => time },
    matchMedia: () => ({ matches: false }), navigator: {}, CSS: { supports: () => true },
    setTimeout(callback: () => void, ms: number) {
      timers.set(++sequence, { at: time + ms, callback });
      return sequence;
    },
    clearTimeout(id: number) { timers.delete(id); },
    async fetch(url: string, init: RequestInit) {
      const { token, release } = JSON.parse(String(init.body));
      requests.push({ url, token, release, keepalive: init.keepalive });
      if (release) return free();
      const response = responses.shift();
      if (!response || response instanceof Error) throw response ?? new Error("Unplanned request");
      return response;
    },
  });
  document.dispatchEvent(new Event("DOMContentLoaded"));
  await tick();
  assert.equal(submit.disabled, true);
  assert.ok(message.textContent.includes(first));
  assert.equal(input.disabled, false);
  input.value = "Unsaved text";
  form.dispatchEvent(new Event("input"));

  responses.push(free());
  await advance(15_000);
  assert.equal(submit.disabled, false);
  assert.equal(notice.hidden, true);
  responses.push(Response.json({ owner: first, error: "Locked" }, { status: 409 }));
  form.dispatchEvent(new Event("submit", { cancelable: true }));
  await tick();
  assert.equal(submit.disabled, true);
  assert.ok(message.textContent.includes(first));
  assert.equal(input.value, "Unsaved text");

  responses.push(new Error("Offline"));
  await advance(15_000);
  assert.equal(submit.disabled, false);
  const beforeIdle = requests.length;
  await advance(10 * 60_000);
  assert.equal(requests.length, beforeIdle);
  responses.push(free("2"));
  form.dispatchEvent(new Event("input"));
  await tick();
  assert.equal(submit.disabled, true);
  assert.match(message.textContent, /just been changed/);
  assert.equal(reload.hidden, false);
  assert.equal(copyBox.parentElement.hidden, false);
  assert.equal(copyBox.value, "Unsaved text");
  assert.equal(requests.at(-1)?.url, lockPath);
  assert.equal(requests.at(-1)?.token, requests[0].token);
  assert.equal(requests.at(-1)?.release, true);
  assert.equal(requests.at(-1)?.keepalive, true);
});
