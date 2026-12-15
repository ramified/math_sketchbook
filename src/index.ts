import { Hono, type Context } from "hono";
import type { Env, PartRow, ProofRow, ResultRow, SectionRow, User } from "./types.ts";
import { loadCtx, loadSettings, rebuildAll, fillRefs, readerHtml, type Ctx } from "./book.ts";
import {
  authenticate, canEdit, checkPassword, createSession, sessionCookieHeader, clearSessionCookieHeader, loginConfigurationError,
} from "./auth.ts";
import { isTag } from "./tags.ts";
import * as reader from "./views/reader.ts";
import * as editor from "./views/editor.ts";
import {
  UserError, EditLockConflict, editLock, saveResult, createResult, createSection, saveSection, createPart, savePart, saveSetting, saveUnderstanding, loadAliasContext, previewTex,
  appendRemarkMessage, createRemark, deleteRemark, listRemarks, parseRemarkStatus, saveReadingBlock, updateRemark,
} from "./store.ts";

type AppEnv = { Bindings: Env; Variables: { user: User } };
const app = new Hono<AppEnv>();

const htmlHeaders = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" };
const privateHtmlHeaders = { ...htmlHeaders, "Cache-Control": "private, no-store" };

app.use("*", async (c, next) => {
  if (c.env?.PRIVATE_READ !== "true") return next();
  c.header("X-Robots-Tag", "noindex");

  const { method, path } = c.req;
  if ((path === "/login" && (method === "GET" || method === "POST")) || (path === "/logout" && method === "POST")) {
    return next();
  }
  if ((await authenticate(c.req.raw, c.env)).ok) return next();
  if (path === "/api" || path.startsWith("/api/")) return c.json({ error: "Not logged in." }, 401);
  if (method === "GET") {
    const url = new URL(c.req.url);
    return c.redirect(`/login?next=${encodeURIComponent(url.pathname + url.search)}`, 303);
  }
  return c.text("Not logged in.", 401);
});

// ------------------------------------------------------------------------------------------- public pages

app.get("/", async (c) => {
  const ctx = await loadCtx(c.env, false);
  return c.body(reader.homePage(ctx), 200, htmlHeaders);
});

app.get("/bibliography", async (c) => {
  const ctx = await loadCtx(c.env, false);
  return c.body(reader.bibliographyPage(ctx), 200, htmlHeaders);
});

/** Resolve a tag or alias. Returns a redirect target for aliases. */
async function resolveTag(db: D1Database, key: string): Promise<{ tag?: string; redirect?: string }> {
  if (isTag(key)) return { tag: key };
  const a = await db.prepare("SELECT tag FROM aliases WHERE alias = ?").bind(key.toLowerCase()).first<{ tag: string }>();
  return a ? { redirect: a.tag } : {};
}

/** Proofs of one result, or of every result in one section (fixed number of SQL parameters). */
async function proofsFor(db: D1Database, by: { resultId: number } | { sectionId: number }, includeHidden: boolean): Promise<Map<number, ProofRow[]>> {
  const map = new Map<number, ProofRow[]>();
  const vis = includeHidden ? "" : "AND p.visibility = 'published'";
  const stmt = "resultId" in by
    ? db.prepare(`SELECT p.* FROM proofs p WHERE p.result_id = ? ${vis} ORDER BY p.position, p.id`).bind(by.resultId)
    : db.prepare(`SELECT p.* FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.section_id = ? ${vis} ORDER BY p.position, p.id`).bind(by.sectionId);
  const { results } = await stmt.all<ProofRow>();
  for (const p of results) {
    if (!map.has(p.result_id)) map.set(p.result_id, []);
    map.get(p.result_id)!.push(p);
  }
  return map;
}

app.get("/tag/:key", async (c) => {
  const key = c.req.param("key");
  const { tag, redirect } = await resolveTag(c.env.DB, key);
  if (redirect) return c.redirect(`/tag/${redirect}`, 301);
  const ctx = await loadCtx(c.env, false);
  if (!tag) return c.body(reader.notFoundPage(ctx, `There is no result with tag “${key}”.`), 404, htmlHeaders);

  if (ctx.book.byTag.get(tag)?.kind === "part") {
    const part = await ctx.db.prepare("SELECT * FROM parts WHERE tag = ?").bind(tag).first<PartRow>();
    if (part) return c.body(await reader.partPage(ctx, part), 200, htmlHeaders);
  }
  const section = await c.env.DB.prepare("SELECT * FROM sections WHERE tag = ?").bind(tag).first<SectionRow>();
  if (section) {
    if (section.kind === "chapter") return c.body(await reader.chapterPage(ctx, section), 200, htmlHeaders);
    const { results } = await c.env.DB.prepare(
      "SELECT * FROM results WHERE section_id = ? AND visibility = 'published' AND state = 'active' AND listed = 1 ORDER BY position, id",
    ).bind(section.id).all<ResultRow>();
    const proofs = await proofsFor(c.env.DB, { sectionId: section.id }, false);
    return c.body(await reader.sectionPage(ctx, section, results, proofs), 200, htmlHeaders);
  }

  const r = await c.env.DB.prepare("SELECT * FROM results WHERE tag = ?").bind(tag).first<ResultRow>();
  if (!r || r.visibility !== "published") return c.body(reader.notFoundPage(ctx, `There is no result with tag “${key}”.`), 404, htmlHeaders);
  if (r.state === "retired") {
    const rep = r.replaced_by_id ? await c.env.DB.prepare("SELECT tag FROM results WHERE id = ?").bind(r.replaced_by_id).first<{ tag: string }>() : null;
    return c.body(reader.retiredPage(ctx, r, rep?.tag ?? null), 410, htmlHeaders);
  }
  const [proofs, uses, usedBy, aliases] = await Promise.all([
    proofsFor(c.env.DB, { resultId: r.id }, false),
    c.env.DB.prepare("SELECT DISTINCT target_tag AS t FROM refs WHERE source_result_id = ?").bind(r.id).all<{ t: string }>(),
    c.env.DB.prepare("SELECT DISTINCT r.tag AS t FROM refs JOIN results r ON r.id = refs.source_result_id WHERE refs.target_tag = ? AND r.id != ?").bind(tag, r.id).all<{ t: string }>(),
    c.env.DB.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").bind(tag).all<{ alias: string }>(),
  ]);
  const order = (ts: string[]) => ts.filter((t) => t !== tag).sort((a, b) => sortKey(ctx, a).localeCompare(sortKey(ctx, b), undefined, { numeric: true }));
  return c.body(
    await reader.resultPage(ctx, r, proofs.get(r.id) ?? [], order(uses.results.map((x) => x.t)),
      order(usedBy.results.map((x) => x.t)).filter((t) => ctx.book.byTag.has(t)), aliases.results.map((a) => a.alias)),
    200, htmlHeaders,
  );
});

function sortKey(ctx: Ctx, tag: string): string {
  return ctx.book.byTag.get(tag)?.number ?? "~" + tag;
}

/** HTML fragment for click-to-expand references. */
app.get("/api/knowl/:tag", async (c) => {
  const tag = c.req.param("tag");
  if (!isTag(tag)) return c.text("Unknown reference", 404);
  const ctx = await loadCtx(c.env, false);
  const part = ctx.book.parts.find((p) => p.tag === tag);
  if (part) return c.body(reader.knowlPart(ctx, part), 200, htmlHeaders);
  const section = await c.env.DB.prepare("SELECT * FROM sections WHERE tag = ?").bind(tag).first<SectionRow>();
  if (section) return c.body(await reader.knowlSection(ctx, section), 200, htmlHeaders);
  const r = await c.env.DB.prepare("SELECT * FROM results WHERE tag = ? AND visibility = 'published' AND state = 'active'").bind(tag).first<ResultRow>();
  if (!r) return c.text("Unknown reference", 404);
  const proofs = await proofsFor(c.env.DB, { resultId: r.id }, false);
  return c.body(await reader.knowlResult(ctx, r, proofs.get(r.id) ?? []), 200, htmlHeaders);
});

app.get("/api/macros", async (c) => {
  const settings = await loadSettings(c.env.DB);
  return c.body(settings.macros ?? "", 200, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-cache",
  });
});

// ------------------------------------------------------------------------------------------- login / logout

/** Only same-site paths, so /login?next=… cannot send you to another website. */
function safeNext(v: unknown): string {
  // Browsers can strip control characters before interpreting the redirect URL.
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\")
    && !/[\x00-\x1f\x7f]/.test(v) ? v : "/edit";
}

function sameOrigin(c: Context<AppEnv>): boolean {
  return c.req.header("Origin") === new URL(c.req.url).origin;
}

app.get("/login", async (c) => {
  const next = safeNext(c.req.query("next"));
  if ((await authenticate(c.req.raw, c.env)).ok) return c.redirect(next, 303);
  const ctx = await loadCtx(c.env, false);
  const error = loginConfigurationError(c.env);
  if (error) return c.body(editor.errorPage(ctx, 500, error), 500, htmlHeaders);
  return c.body(editor.loginPage(ctx, next, null, c.env.EDITORS !== undefined), 200, htmlHeaders);
});

app.post("/login", async (c) => {
  if (!sameOrigin(c)) return c.text("Cross-site request refused.", 403);
  const ctx = await loadCtx(c.env, false);
  const error = loginConfigurationError(c.env);
  if (error) return c.body(editor.errorPage(ctx, 500, error), 500, htmlHeaders);
  const individual = c.env.EDITORS !== undefined;
  const form = await c.req.parseBody();
  const next = safeNext(form.next);
  const password = typeof form.password === "string" ? form.password : "";
  const nickname = typeof form.nickname === "string" ? form.nickname : "";
  if (!(await checkPassword(c.env, password, nickname))) {
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    return c.body(editor.loginPage(ctx, next, individual ? "Wrong nickname or password." : "Wrong password.", individual), 401, htmlHeaders);
  }
  c.header("Set-Cookie", sessionCookieHeader(c.env, await createSession(c.env, Date.now(), nickname)));
  return c.redirect(next, 303);
});

app.post("/logout", async (c) => {
  if (!sameOrigin(c)) return c.text("Cross-site request refused.", 403);
  c.header("Set-Cookie", clearSessionCookieHeader(c.env));
  return c.redirect("/", 303);
});

// ------------------------------------------------------------------------------------------- editor (login required)

async function requireEditor(c: Context<AppEnv>, next: () => Promise<void>) {
  const auth = await authenticate(c.req.raw, c.env);
  const isApi = c.req.path.startsWith("/api/");
  if (!auth.ok && auth.status === 401 && !isApi && c.req.method === "GET") {
    const u = new URL(c.req.url);
    return c.redirect(`/login?next=${encodeURIComponent(u.pathname + u.search)}`, 303);
  }
  if (!auth.ok) {
    return isApi ? c.json({ error: auth.message }, auth.status) : c.body(editor.errorPage(null, auth.status, auth.message), auth.status, htmlHeaders);
  }
  if (!canEdit(auth.user)) {
    const msg = "Your account can read the editor pages but not change content.";
    return isApi ? c.json({ error: msg }, 403) : c.body(editor.errorPage(null, 403, msg), 403, htmlHeaders);
  }
  if (c.req.method !== "GET" && c.req.method !== "HEAD") {
    // CSRF protection: same-origin JSON requests only.
    const origin = c.req.header("Origin");
    if (!origin || origin !== new URL(c.req.url).origin) return c.json({ error: "Cross-site request refused." }, 403);
    if (!(c.req.header("Content-Type") ?? "").startsWith("application/json")) return c.json({ error: "Expected JSON." }, 415);
  }
  c.set("user", auth.user);
  await next();
}
app.use("/edit", requireEditor);
app.use("/edit/*", requireEditor);
app.use("/api/edit/*", requireEditor);

app.get("/edit", async (c) => {
  const ctx = await loadCtx(c.env, true, c.get("user"));
  return c.body(editor.dashboardPage(ctx, c.get("user")), 200, htmlHeaders);
});

app.get("/edit/remarks", async (c) => {
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const status = c.req.query("status") || "active";
  const statuses = status === "all" || status === "parked" ? undefined
    : status === "active" ? ["open", "done", "wontfix"] as const
    : status === "review" ? ["done", "wontfix"] as const : [parseRemarkStatus(status)];
  const parked = status === "all" ? undefined : status === "parked" ? 1 : 0;
  const chapterTag = c.req.query("chapter") || "";
  const chapter = ctx.book.chapters.find((ch) => ch.tag === chapterTag);
  if (chapterTag && !chapter) throw new UserError("No such chapter.", 404);
  const partTag = c.req.query("part") || "";
  const part = ctx.book.parts.find((p) => p.tag === partTag);
  if (partTag && !part) throw new UserError("No such book.", 404);
  const remarks = await listRemarks(c.env.DB, { statuses, parked, partId: part?.id, chapterId: chapter?.id, confirmationFirst: true });
  return c.body(editor.remarksPage(ctx, await editor.renderRemarks(ctx, remarks), status, chapterTag, partTag), 200, privateHtmlHeaders);
});

app.get("/edit/result/:tag", async (c) => {
  const tag = c.req.param("tag");
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const r = await c.env.DB.prepare("SELECT * FROM results WHERE tag = ?").bind(tag).first<ResultRow>();
  if (!r) return c.body(editor.errorPage(ctx, 404, "No such result."), 404, htmlHeaders);
  const proofs = (await proofsFor(c.env.DB, { resultId: r.id }, true)).get(r.id) ?? [];
  const aliases = (await c.env.DB.prepare("SELECT alias FROM aliases WHERE tag = ? ORDER BY alias").bind(tag).all<{ alias: string }>()).results.map((a) => a.alias);
  let restore: editor.RestoreInfo | null = null;
  const restoreId = Number(c.req.query("restore"));
  if (Number.isInteger(restoreId) && restoreId > 0) {
    const rev = await c.env.DB.prepare("SELECT * FROM revisions WHERE id = ?").bind(restoreId).first<editor.HistoryItem>();
    if (rev) {
      const snap = JSON.parse(rev.snapshot_json) as Record<string, unknown>;
      if (rev.entity === "result" && rev.entity_key === String(r.id)) {
        restore = { revisionId: rev.id, revision: rev.revision, entity: "result", snapshot: snap };
      } else if (rev.entity === "proof" && snap.result_id === r.id) {
        restore = { revisionId: rev.id, revision: rev.revision, entity: "proof", snapshot: snap, proofId: Number(rev.entity_key) };
      }
    }
  }
  return c.body(editor.resultEditPage(ctx, r, proofs, aliases, restore), 200, htmlHeaders);
});

app.get("/edit/section/:tag", async (c) => {
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const s = await c.env.DB.prepare("SELECT * FROM sections WHERE tag = ?").bind(c.req.param("tag")).first<SectionRow>();
  if (!s) return c.body(editor.errorPage(ctx, 404, "No such section."), 404, htmlHeaders);
  return c.body(editor.sectionEditPage(ctx, s), 200, htmlHeaders);
});

app.get("/edit/part/:tag", async (c) => {
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const part = await ctx.db.prepare("SELECT * FROM parts WHERE tag = ?").bind(c.req.param("tag")).first<PartRow>();
  if (!part) return c.body(editor.errorPage(ctx, 404, "No such book."), 404, privateHtmlHeaders);
  return c.body(editor.partEditPage(ctx, part), 200, privateHtmlHeaders);
});

app.get("/edit/section/:tag/read", async (c) => {
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const s = await ctx.db.prepare("SELECT * FROM sections WHERE tag = ?").bind(c.req.param("tag")).first<SectionRow>();
  if (!s) return c.body(editor.errorPage(ctx, 404, "No such section."), 404, privateHtmlHeaders);
  const [{ results }, proofs] = await Promise.all([
    ctx.db.prepare("SELECT * FROM results WHERE section_id = ? ORDER BY position, id").bind(s.id).all<ResultRow>(),
    proofsFor(ctx.db, { sectionId: s.id }, true),
  ]);
  return c.body(await editor.sectionReadPage(ctx, s, results, proofs), 200, privateHtmlHeaders);
});

app.get("/edit/settings", async (c) => {
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const { results } = await c.env.DB.prepare("SELECT key, value, revision FROM settings").all<{ key: string; value: string; revision: number }>();
  return c.body(editor.settingsPage(ctx, results), 200, htmlHeaders);
});

app.get("/edit/history/:key", async (c) => {
  const key = c.req.param("key");
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const db = c.env.DB;
  if (key.startsWith("setting:")) {
    const k = key.slice("setting:".length);
    const { results } = await db.prepare("SELECT * FROM revisions WHERE entity = 'setting' AND entity_key = ? ORDER BY id DESC LIMIT 200").bind(k).all<editor.HistoryItem>();
    return c.body(editor.historyPage(ctx, `setting “${k}”`, results, null, "/edit/settings"), 200, htmlHeaders);
  }
  const part = ctx.book.parts.find((p) => p.tag === key);
  if (part) {
    const { results } = await db.prepare("SELECT * FROM revisions WHERE entity = 'part' AND entity_key = ? ORDER BY id DESC LIMIT 200").bind(String(part.id)).all<editor.HistoryItem>();
    return c.body(editor.historyPage(ctx, `${part.title} (${part.tag})`, results, null, `/edit/part/${part.tag}`), 200, privateHtmlHeaders);
  }
  const r = await db.prepare("SELECT id, tag FROM results WHERE tag = ?").bind(key).first<{ id: number; tag: string }>();
  if (r) {
    const { results } = await db.prepare(
      `SELECT * FROM revisions WHERE (entity = 'result' AND entity_key = ?)
         OR (entity = 'proof' AND json_extract(snapshot_json, '$.result_id') = ?) ORDER BY id DESC LIMIT 300`,
    ).bind(String(r.id), r.id).all<editor.HistoryItem>();
    const entry = ctx.book.byTag.get(r.tag);
    const label = entry ? editor.editorLabel(ctx, entry) : r.tag;
    return c.body(editor.historyPage(ctx, `${label} (${r.tag})`, results, `/edit/result/${r.tag}`, `/edit/result/${r.tag}`), 200, htmlHeaders);
  }
  const s = await db.prepare("SELECT id, tag FROM sections WHERE tag = ?").bind(key).first<{ id: number; tag: string }>();
  if (s) {
    const { results } = await db.prepare("SELECT * FROM revisions WHERE entity = 'section' AND entity_key = ? ORDER BY id DESC LIMIT 200").bind(String(s.id)).all<editor.HistoryItem>();
    return c.body(editor.historyPage(ctx, s.tag, results, null, `/edit/section/${s.tag}`), 200, htmlHeaders);
  }
  return c.body(editor.errorPage(ctx, 404, "Nothing found."), 404, htmlHeaders);
});

// ---- editor JSON API

async function jsonBody(c: Context<AppEnv>): Promise<Record<string, unknown>> {
  try {
    const b = await c.req.json();
    if (b && typeof b === "object" && !Array.isArray(b)) return b as Record<string, unknown>;
  } catch {
    /* fall through */
  }
  throw new UserError("Invalid JSON body.");
}

function remarkId(value: string): number {
  const id = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) throw new UserError("Invalid remark id.");
  return id;
}

app.get("/api/edit/remarks", async (c) => {
  const status = c.req.query("status");
  const statuses = status === undefined ? undefined : [parseRemarkStatus(status)];
  const section = c.req.query("section");
  const sectionRow = section === undefined ? null :
    await c.env.DB.prepare("SELECT id FROM sections WHERE tag = ?").bind(section).first<{ id: number }>();
  if (section !== undefined && !sectionRow) throw new UserError("No such section.", 404);
  const remarks = await listRemarks(c.env.DB, { tag: c.req.query("tag"), statuses, sectionId: sectionRow?.id });
  return c.json(await editor.renderRemarks(await loadCtx(c.env, true, c.get("user")), remarks), 200, { "Cache-Control": "private, no-store" });
});
app.post("/api/edit/remarks", async (c) => {
  const id = await createRemark(c.env.DB, c.get("user").email, await jsonBody(c));
  return c.json({ ok: true, id }, 201);
});
app.get("/api/edit/remarks/:id", async (c) => {
  const [remark] = await listRemarks(c.env.DB, { id: remarkId(c.req.param("id")) });
  if (!remark) throw new UserError("No such remark.", 404);
  const [rendered] = await editor.renderRemarks(await loadCtx(c.env, true, c.get("user")), [remark]);
  return c.json(rendered, 200, { "Cache-Control": "private, no-store" });
});
app.post("/api/edit/remarks/:id", async (c) => {
  const remark = await updateRemark(c.env.DB, c.get("user").email, remarkId(c.req.param("id")), await jsonBody(c));
  const [rendered] = await editor.renderRemarks(await loadCtx(c.env, true, c.get("user")), [remark]);
  return c.json({ ok: true, remark: rendered }, 200, { "Cache-Control": "private, no-store" });
});
app.post("/api/edit/remarks/:id/messages", async (c) => {
  const remark = await appendRemarkMessage(c.env.DB, c.get("user").email, remarkId(c.req.param("id")), await jsonBody(c));
  const [rendered] = await editor.renderRemarks(await loadCtx(c.env, true, c.get("user")), [remark]);
  return c.json(rendered, 201, { "Cache-Control": "private, no-store" });
});
app.post("/api/edit/remarks/:id/delete", async (c) => {
  await deleteRemark(c.env.DB, remarkId(c.req.param("id")));
  return c.json({ ok: true });
});

app.post("/api/edit/preview", async (c) => {
  const body = await jsonBody(c);
  const tex = typeof body.tex === "string" ? body.tex.slice(0, 200_000) : "";
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const ac = await loadAliasContext(c.env.DB);
  const source = typeof body.tag === "string" ? ctx.book.byTag.get(body.tag) : undefined;
  const proofId = typeof body.proof_id === "number" ? body.proof_id : undefined;
  const owner = source && (body.field !== "proof" || proofId !== undefined) ? { ownerTag: source.tag, proofId } : undefined;
  const { html, warnings, previewLabels } = previewTex(tex, ac, ctx.settings.macros ?? "", ctx.book, owner);
  const partId = body.part_id === null || typeof body.part_id === "number" ? body.part_id : source?.partId;
  return c.json({ html: fillRefs(html, ctx.book, partId, { owner, previewLabels }), warnings });
});

app.post("/api/edit/lock", async (c) => {
  const out = await editLock(c.env.DB, c.get("user").email, await jsonBody(c));
  return c.json(out, 200, { "Cache-Control": "private, no-store" });
});

app.post("/api/edit/result/:tag", async (c) => {
  const out = await saveResult(c.env.DB, c.get("user").email, c.req.param("tag"), await jsonBody(c));
  return c.json({ ok: true, ...out });
});
app.post("/api/edit/block/:tag/:field", async (c) => {
  const ctx = await loadCtx(c.env, true, c.get("user"));
  const tag = c.req.param("tag");
  const field = c.req.param("field");
  const body = await jsonBody(c);
  const { hasEquations, ...out } = await saveReadingBlock(ctx.db, c.get("user").email, tag, field, body);
  const current = hasEquations ? await loadCtx(c.env, true, c.get("user")) : ctx;
  const owner = { ownerTag: tag, proofId: field === "proof" ? Number(body.proof_id) : undefined };
  return c.json({ ...out, html: readerHtml(current, out.html, current.book.byTag.get(tag)?.partId, false, owner) }, 200, { "Cache-Control": "private, no-store" });
});
app.post("/api/edit/understanding", async (c) => {
  await saveUnderstanding(c.env.DB, await jsonBody(c));
  return c.json({ ok: true });
});
app.post("/api/edit/section/:tag", async (c) => {
  const out = await saveSection(c.env.DB, c.get("user").email, c.req.param("tag"), await jsonBody(c));
  return c.json({ ok: true, ...out });
});
app.post("/api/edit/part/:tag", async (c) => {
  const out = await savePart(c.env.DB, c.get("user").email, c.req.param("tag"), await jsonBody(c));
  return c.json({ ok: true, ...out });
});
app.post("/api/edit/new-part", async (c) => {
  const tag = await createPart(c.env.DB, c.get("user").email, await jsonBody(c));
  return c.json({ ok: true, tag, url: `/edit/part/${tag}` });
});
app.post("/api/edit/new-result", async (c) => {
  const tag = await createResult(c.env.DB, c.get("user").email, await jsonBody(c));
  return c.json({ ok: true, tag, url: `/edit/result/${tag}` });
});
app.post("/api/edit/new-section", async (c) => {
  const tag = await createSection(c.env.DB, c.get("user").email, await jsonBody(c));
  return c.json({ ok: true, tag, url: `/edit/section/${tag}` });
});
app.post("/api/edit/setting", async (c) => {
  const out = await saveSetting(c.env.DB, c.get("user").email, await jsonBody(c));
  return c.json({ ok: true, ...out });
});
app.post("/api/edit/rebuild", async (c) => {
  await jsonBody(c);
  const out = await rebuildAll(c.env);
  return c.json({ ok: true, ...out });
});

// ------------------------------------------------------------------------------------------- errors

app.notFound(async (c) => {
  const ctx = await loadCtx(c.env, false).catch(() => null);
  return c.body(ctx ? reader.notFoundPage(ctx, "This page does not exist.") : "Not found", 404, htmlHeaders);
});

app.onError((err, c) => {
  if (err instanceof EditLockConflict) return c.json({ error: err.message, owner: err.owner }, 409);
  if (err instanceof UserError) {
    return c.req.path.startsWith("/api/") ? c.json({ error: err.message }, err.status as 400) : c.text(err.message, err.status as 400);
  }
  console.error(err);
  return c.req.path.startsWith("/api/") ? c.json({ error: "Server error. Nothing was saved." }, 500) : c.text("Server error", 500);
});

export default app;
