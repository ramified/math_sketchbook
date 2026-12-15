// Writing side: every save is ONE atomic D1 batch (content + positions + reference graph + history).
// Optimistic locking: each save sends the revision it started from; if the row changed meanwhile, the
// write_guard insert fails and the whole batch is rolled back.

import { renderTex, rewriteRefTargets, findRefTargets, type Macros, type RenderOutput, type Warning } from "./latex.ts";
import { isAlias, isTag, randomTag } from "./tags.ts";
import { macrosFor, refInserts, loadSettings, loadBook, type Book, type EquationOwner } from "./book.ts";
import {
  RESULT_TYPES, PROOF_STATUSES, GENERATORS, UNDERSTANDING_LEVELS, type PartRow, type ProofRow, type ResultRow, type SectionRow,
  REMARK_FIELDS, REMARK_STATUSES, type Remark, type RemarkMessage, type RemarkRow, type RemarkStatus,
  type ResultType, type ProofStatus, type Generator, type UnderstandingLevel,
} from "./types.ts";

export class UserError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export class EditLockConflict extends UserError {
  readonly owner: string;
  constructor(owner: string) {
    super(`${owner} 正在编辑这一条，请稍后。 (${owner} is editing this item. Please wait.)`, 409);
    this.owner = owner;
  }
}

const MAX_TEX = 200_000;
const now = () => new Date().toISOString().replace("T", " ").slice(0, 19);
const clockMs = "CAST(ROUND(unixepoch('subsec') * 1000) AS INTEGER)";
const lockDurationMs = 90_000;

export function sectionLockRevision(section: Pick<SectionRow, "revision" | "position">): string {
  return JSON.stringify([section.revision, section.position]);
}

export function resultLockRevision(result: Pick<ResultRow, "revision" | "position">, proofs: Pick<ProofRow, "id" | "revision">[]): string {
  return JSON.stringify([result.revision, result.position, [...proofs].sort((a, b) => a.id - b.id).map((proof) => [proof.id, proof.revision])]);
}

/** Match the revision strings embedded in the forms, including moves and proof-only saves. */
function lockRevisionQuery(target: string): [string, string | number] {
  const [kind, key] = target.split(":");
  if (kind === "setting" && EDITABLE_SETTINGS.some((setting) => setting === key)) {
    // Older books can still create fold_drafts on its first save.
    return key === "fold_drafts"
      ? ["SELECT CAST(COALESCE((SELECT revision FROM settings WHERE key = ?), 1) AS TEXT) AS revision", key]
      : ["SELECT CAST(revision AS TEXT) AS revision FROM settings WHERE key = ?", key];
  }
  const id = Number(key);
  if (Number.isSafeInteger(id) && id > 0) {
    if (kind === "part") return ["SELECT CAST(revision AS TEXT) AS revision FROM parts WHERE id = ?", id];
    if (kind === "section") return ["SELECT json_array(revision, position) AS revision FROM sections WHERE id = ?", id];
    if (kind === "result") {
      return [`SELECT json_array(r.revision, r.position, json((
        SELECT json_group_array(json_array(id, revision))
        FROM (SELECT id, revision FROM proofs WHERE result_id = r.id ORDER BY id)
      ))) AS revision FROM results r WHERE r.id = ?`, id];
    }
  }
  throw new UserError("No such edit target.", 404);
}

export async function editLock(db: D1Database, author: string, body: Record<string, unknown>) {
  const target = body.target;
  if (typeof target !== "string" || !/^(?:(?:result|section|part):[1-9]\d*|setting:[a-z_]+)$/.test(target)) {
    throw new UserError("No such edit target.", 404);
  }
  const [query, key] = lockRevisionQuery(target);
  const token = str(body.token, 128, "Lock token");
  if (!token.trim()) throw new UserError("Missing lock token.");

  const release = body.release === true;
  const write = release
    ? db.prepare("DELETE FROM edit_locks WHERE target = ? AND owner = ? AND token = ?").bind(target, author, token)
    : db.prepare(`INSERT INTO edit_locks (target, owner, token, expires_at)
        SELECT ?, ?, ?, ${clockMs} + ? WHERE EXISTS (${query})
        ON CONFLICT(target) DO UPDATE SET owner = excluded.owner, token = excluded.token, expires_at = excluded.expires_at
        WHERE edit_locks.owner = excluded.owner OR edit_locks.expires_at <= ${clockMs}`)
      .bind(target, author, token, lockDurationMs, key);
  const [, read] = await db.batch<{ revision: string; owner: string | null }>([
    write,
    db.prepare(`SELECT current.revision, lock.owner FROM (${query}) current
      LEFT JOIN edit_locks lock ON lock.target = ? AND lock.owner != ?
        ${release ? `AND lock.expires_at > ${clockMs}` : ""}`)
      .bind(key, target, author),
  ]);
  const row = read.results[0];
  if (!row) throw new UserError("No such edit target.", 404);
  return row.owner === null ? { ok: true, revision: row.revision } : { ok: false, owner: row.owner, revision: row.revision };
}

function lockGuard(db: D1Database, target: string, author: string) {
  return db.prepare(`INSERT INTO edit_lock_guard (owner) SELECT owner FROM edit_locks
    WHERE target = ? AND owner != ? AND expires_at > ${clockMs}`).bind(target, author);
}

function guard(db: D1Database, table: "results" | "proofs" | "sections" | "parts" | "settings", key: string | number, revision: number) {
  const col = table === "settings" ? "key" : "id";
  return db
    .prepare(`INSERT INTO write_guard (ok) SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM ${table} WHERE ${col} = ? AND revision = ?)`)
    .bind(key, revision);
}

function revisionRow(db: D1Database, entity: string, key: string | number, revision: number, op: string, snapshot: unknown, author: string) {
  return db
    .prepare("INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(entity, String(key), revision, op, JSON.stringify(snapshot), author);
}

/**
 * Snapshot of the state BEFORE a save, recorded only if history does not have it yet (e.g. content that came from
 * the seed file or was created outside the editor), so the original version can always be restored.
 */
function baselineRow(db: D1Database, entity: string, key: string | number, revision: number, op: string, snapshot: unknown, author: string | null) {
  return db
    .prepare("INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(entity, String(key), revision, op, JSON.stringify(snapshot), author ?? "(before history)");
}
/** Next id, never reusing an id that still appears in the history (deleted rows keep their history). */
async function nextId(db: D1Database, table: "proofs" | "results" | "sections" | "parts", entity: string): Promise<number> {
  const row = await db
    .prepare(`SELECT MAX(m) AS m FROM (SELECT COALESCE(MAX(id), 0) AS m FROM ${table}
              UNION ALL SELECT COALESCE(MAX(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = ?)`)
    .bind(entity)
    .first<{ m: number }>();
  return (row?.m ?? 0) + 1;
}

function proofSnapshot(p: ProofRow) {
  return {
    result_id: p.result_id, body_tex: p.body_tex, status: p.status, generated_by: p.generated_by, generator_detail: p.generator_detail,
    reviewed_by: p.reviewed_by, review_notes: p.review_notes, position: p.position, understanding: p.understanding,
  };
}

async function runBatch(db: D1Database, stmts: D1PreparedStatement[]) {
  try {
    await db.batch(stmts);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const lockOwner = /edit lock conflict: ("(?:[^"\\]|\\.)*")/.exec(msg);
    if (lockOwner) throw new EditLockConflict(JSON.parse(lockOwner[1]));
    if (/CHECK constraint failed/.test(msg) && /ok = 1|write_guard/.test(msg)) {
      throw new UserError("This was changed (in another tab?) after you opened it. Reload the page and redo your edit.", 409);
    }
    if (/UNIQUE constraint failed: (?:(proofs|sections|results|parts)\.id|tags\.tag)/.test(msg)) {
      throw new UserError("Someone saved at the same moment. Please press Save again.", 409);
    }
    if (/FOREIGN KEY/.test(msg)) throw new UserError("This change would break a link between records (foreign key).", 409);
    throw e;
  }
}

function str(v: unknown, max: number, field: string): string {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw new UserError(`${field} must be text.`);
  if (v.length > max) throw new UserError(`${field} is too long.`);
  return v;
}
function oneOf<T extends string>(v: unknown, allowed: readonly T[], field: string): T {
  if (typeof v !== "string" || !allowed.includes(v as T)) throw new UserError(`Invalid ${field}.`);
  return v as T;
}
function int(v: unknown, field: string): number {
  if (typeof v !== "number" || !Number.isInteger(v)) throw new UserError(`Invalid ${field}.`);
  return v;
}

/** New order of ids in a container after placing `id` according to `placeAfter`. */
function placeInOrder(siblings: number[], id: number, placeAfter: "keep" | "start" | number, error = "The result to place this after is not in the chosen section."): number[] | null {
  if (placeAfter === "keep") return null;
  const rest = siblings.filter((x) => x !== id);
  if (placeAfter === "start") return [id, ...rest];
  const i = rest.indexOf(placeAfter);
  if (i < 0) throw new UserError(error);
  return [...rest.slice(0, i + 1), id, ...rest.slice(i + 1)];
}
function parsePlaceAfter(v: unknown): "keep" | "start" | number {
  if (v === undefined || v === null || v === "keep") return "keep";
  if (v === "start") return "start";
  return int(v, "position");
}

// ---------------------------------------------------------------------------------------------- refs & aliases

export interface AliasContext {
  aliasToTag: Map<string, string>;
  tags: Set<string>;
}
export async function loadAliasContext(db: D1Database): Promise<AliasContext> {
  const [a, t] = await db.batch([db.prepare("SELECT alias, tag FROM aliases"), db.prepare("SELECT tag FROM tags")]);
  return {
    aliasToTag: new Map((a.results as { alias: string; tag: string }[]).map((r) => [r.alias, r.tag])),
    tags: new Set((t.results as { tag: string }[]).map((r) => r.tag)),
  };
}

/** Rewrite \ref{alias} to \ref{TAG}; `extra` holds aliases being added in this same save. */
export function canonicalizeRefs(tex: string, ac: AliasContext, extra?: Map<string, string>): string {
  return rewriteRefTargets(tex, (t) => (isTag(t) ? null : extra?.get(t) ?? ac.aliasToTag.get(t) ?? null));
}

export function unresolvedWarnings(refs: string[], ac: AliasContext, label: string): Warning[] {
  return refs
    .filter((t) => !ac.tags.has(t))
    .map((t) => ({ message: `${label}: \\ref{${t}} does not match any tag or alias yet.` }));
}

/** Render a snippet for the editor's live preview (aliases resolved, warnings included). */
export function previewTex(tex: string, ac: AliasContext, macroSrc: string, book?: Book, owner?: EquationOwner) {
  const canonical = canonicalizeRefs(tex, ac);
  const { macros, error } = macrosFor(macroSrc);
  const out = renderTex(canonical, macros, { editorPreview: true });
  const warnings = [...out.warnings, ...unresolvedWarnings(out.refs, ac, "Reference")];
  if (book) warnings.push(...equationWarnings(book, [{ out, owner }]));
  if (error) warnings.unshift({ message: `Macro file error: ${error}` });
  const isPart = owner && book?.byTag.get(owner.ownerTag)?.kind === "part";
  return { html: out.html, warnings, previewLabels: new Set(isPart ? [] : out.equationLabels.map(({ label }) => label)) };
}

type EquationEdit = { out: RenderOutput; owner?: EquationOwner };

function equationWarnings(book: Book, edits: EquationEdit[], replacedResultTag?: string): Warning[] {
  const warnings: Warning[] = [];
  const incoming = new Set<string>();
  const refs = new Set<string>();
  const replaces = (existing: EquationOwner) => existing.ownerTag === replacedResultTag || edits.some(({ owner }) =>
    owner?.ownerTag === existing.ownerTag && owner.proofId === existing.proofId);
  const remaining = (label: string) => {
    const first = book.equations.get(label);
    return first && [first, ...(first.duplicates ?? [])].find((owner) => !replaces(owner));
  };
  for (const { out, owner } of edits) {
    out.equationRefs.forEach((label) => refs.add(label));
    const labels = new Set(out.equationLabels.map(({ label }) => label));
    if (owner && book.byTag.get(owner.ownerTag)?.kind === "part") {
      if (labels.size) warnings.push({ message: "Equation labels in a book introduction are not numbered." });
      continue;
    }
    for (const label of labels) {
      const other = remaining(label);
      if (other) warnings.push({ message: `Equation label "${label}" already belongs to ${other.ownerTag}${other.proofId === undefined ? "" : " (proof)"}.` });
      else if (incoming.has(label)) warnings.push({ message: `Equation label "${label}" is used in more than one field of this save.` });
      incoming.add(label);
    }
  }
  for (const label of refs) {
    if (!incoming.has(label) && !remaining(label)) warnings.push({ message: `Unknown equation label "${label}" in \\eqref.` });
  }
  return warnings;
}

async function savedEquationWarnings(db: D1Database, edits: EquationEdit[], replacedResultTag?: string) {
  if (!edits.some(({ out }) => out.equationLabels.length || out.equationRefs.length)) return [];
  return equationWarnings(await loadBook(db, true), edits, replacedResultTag);
}

function addTitleEquationRefs(out: RenderOutput, title: string, macros: Macros) {
  if (title.includes("\\eqref")) out.equationRefs.push(...renderTex(title, macros).equationRefs);
}

// ---------------------------------------------------------------------------------------------- AI remarks

export function parseRemarkStatus(status: unknown): RemarkStatus {
  return oneOf(status, REMARK_STATUSES, "remark status");
}

function remarkTag(value: unknown): string {
  const tag = str(value, 4, "Tag");
  if (!isTag(tag)) throw new UserError("Invalid tag.");
  return tag;
}

function remarkNote(value: unknown): string {
  const note = str(value, 20_000, "Note");
  if (!note.trim()) throw new UserError("Enter a remark.");
  return note;
}

function remarkOffsets(start: unknown, end: unknown, quote?: string): [number | null, number | null] {
  if (start == null && end == null) return [null, null];
  const from = int(start, "start offset");
  const to = int(end, "end offset");
  if (from < 0 || to <= from || to > MAX_TEX || (quote !== undefined && to - from !== quote.length)) {
    throw new UserError("Invalid remark offsets.");
  }
  return [from, to];
}

type RemarkQueryRow = RemarkRow & { source: string; messages: string };

interface RemarkFilters {
  id?: number;
  tag?: string;
  statuses?: readonly RemarkStatus[];
  parked?: RemarkRow["parked"];
  chapterId?: number;
  partId?: number;
  sectionId?: number;
  confirmationFirst?: boolean;
}

function remarkFromRow({ messages, ...row }: RemarkQueryRow): Remark {
  return { ...row, anchor_ok: row.source.includes(row.quote), messages: JSON.parse(messages) as RemarkMessage[] };
}

function selectRemarks(db: D1Database, filters: RemarkFilters) {
  const conditions: string[] = [];
  const params: (string | number)[] = [];
  if (filters.id !== undefined) {
    conditions.push("a.id = ?");
    params.push(filters.id);
  }
  if (filters.tag !== undefined) {
    conditions.push("a.target_tag = ?");
    params.push(remarkTag(filters.tag));
  }
  if (filters.statuses?.length) {
    conditions.push(`a.status IN (${filters.statuses.map(() => "?").join(", ")})`);
    params.push(...filters.statuses);
  }
  if (filters.parked !== undefined) {
    conditions.push("a.parked = ?");
    params.push(filters.parked);
  }
  if (filters.chapterId !== undefined) {
    conditions.push("chapter.id = ?");
    params.push(filters.chapterId);
  }
  if (filters.partId !== undefined) {
    conditions.push("chapter.part_id = ?");
    params.push(filters.partId);
  }
  if (filters.sectionId !== undefined) {
    conditions.push("COALESCE(r.section_id, s.id) = ?");
    params.push(filters.sectionId);
  }
  return db.prepare(`
    SELECT a.*, COALESCE(CASE a.field
      WHEN 'statement' THEN r.statement_tex WHEN 'proof' THEN p.body_tex WHEN 'intro' THEN s.intro_tex
    END, '') AS source,
    (SELECT json_group_array(json_object('id', id, 'author', author, 'body', body, 'created_at', created_at, 'created_by', created_by))
      FROM (SELECT id, author, body, created_at, created_by FROM ai_remark_messages WHERE remark_id = a.id ORDER BY id)) AS messages
    FROM ai_remarks a
    LEFT JOIN results r ON r.tag = a.target_tag
    LEFT JOIN proofs p ON p.id = a.proof_id AND p.result_id = r.id
    LEFT JOIN sections s ON s.tag = a.target_tag
    ${filters.chapterId !== undefined || filters.partId !== undefined ? `
      LEFT JOIN sections result_section ON result_section.id = r.section_id
      LEFT JOIN sections chapter ON chapter.id = COALESCE(result_section.parent_id, s.parent_id, s.id)
    ` : ""}
    ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
    ORDER BY ${filters.confirmationFirst ? "CASE WHEN a.parked = 1 THEN 3 WHEN a.status = 'closed' THEN 2 WHEN a.status = 'open' THEN 1 ELSE 0 END, a.updated_at DESC, " : ""}a.id DESC
  `).bind(...params);
}

export async function listRemarks(db: D1Database, filters: RemarkFilters = {}): Promise<Remark[]> {
  const { results } = await selectRemarks(db, filters).all<RemarkQueryRow>();
  return results.map(remarkFromRow);
}

export async function createRemark(db: D1Database, author: string, body: Record<string, unknown>): Promise<number> {
  const tag = remarkTag(body.target_tag);
  const field = oneOf(body.field, REMARK_FIELDS, "remark field");
  const quote = str(body.quote, MAX_TEX, "Quote");
  const note = remarkNote(body.note);
  const [start, end] = remarkOffsets(body.start_off, body.end_off, quote);
  const proofId = body.proof_id == null ? null : int(body.proof_id, "proof id");
  if (field === "proof" ? proofId === null || proofId <= 0 : proofId !== null) throw new UserError("Invalid proof id.");
  if (field === "general" && quote) throw new UserError("General remarks cannot have a quote.");

  // Resolve the target in the INSERT so a deleted proof cannot receive a new remark.
  const row = await db.prepare(`
    INSERT INTO ai_remarks (target_tag, field, proof_id, quote, start_off, end_off, note, created_by, updated_by)
    SELECT t.tag, ?, ?, ?, ?, ?, ?, ?, ? FROM tags t
    LEFT JOIN results r ON r.tag = t.tag
    LEFT JOIN proofs p ON p.id = ? AND p.result_id = r.id
    LEFT JOIN sections s ON s.tag = t.tag
    WHERE t.tag = ? AND CASE ?
      WHEN 'statement' THEN r.id IS NOT NULL WHEN 'proof' THEN p.id IS NOT NULL WHEN 'intro' THEN s.id IS NOT NULL
      ELSE r.id IS NOT NULL OR s.id IS NOT NULL END
    RETURNING id
  `).bind(field, proofId, quote, start, end, note, author, author, proofId, tag, field).first<{ id: number }>();
  if (!row) throw new UserError("No such remark target.", 404);
  return row.id;
}

export async function updateRemark(db: D1Database, author: string, id: number, body: Record<string, unknown>): Promise<Remark> {
  const fields: Partial<Pick<RemarkRow, "note" | "status" | "parked" | "ai_reply" | "quote" | "start_off" | "end_off">> = {};
  if (body.note !== undefined) fields.note = remarkNote(body.note);
  if (body.status !== undefined) fields.status = parseRemarkStatus(body.status);
  if (body.parked !== undefined) {
    if (typeof body.parked !== "boolean") throw new UserError("Parked must be true or false.");
    fields.parked = body.parked ? 1 : 0;
    if (fields.parked === 0) fields.status = "open";
  }
  if (body.ai_reply !== undefined) fields.ai_reply = str(body.ai_reply, 20_000, "Reply").trim() || null;
  if (body.quote !== undefined) fields.quote = str(body.quote, MAX_TEX, "Quote");
  if (fields.quote !== undefined || body.start_off !== undefined || body.end_off !== undefined) {
    [fields.start_off, fields.end_off] = remarkOffsets(body.start_off, body.end_off, fields.quote);
  }
  const entries = Object.entries(fields);
  if (!entries.length) throw new UserError("No remark changes supplied.");

  // Check the effective values inside the write so concurrent partial updates cannot invalidate each other.
  const update = db.prepare(`
    UPDATE ai_remarks SET ${entries.map(([key]) => `${key} = ?`).join(", ")}, updated_at = ?, updated_by = ?
    WHERE id = ? AND (field <> 'general' OR COALESCE(?, quote) = '')
      AND (? IS NULL OR COALESCE(?, quote) <> '')
      ${fields.ai_reply === null ? "AND NULLIF(ai_reply, '') IS NULL" : ""}
      AND (COALESCE(?, status) NOT IN ('done', 'wontfix') OR ${fields.ai_reply === undefined ? "NULLIF(ai_reply, '')" : "?"} IS NOT NULL)
    RETURNING id
  `)
    .bind(...entries.map(([, value]) => value), now(), author, id, fields.quote ?? null,
      fields.start_off ?? null, fields.quote ?? null, fields.status ?? null,
      ...(fields.ai_reply === undefined ? [] : [fields.ai_reply]));
  const [updated, { results: [current] }] = await db.batch<RemarkQueryRow>([update, selectRemarks(db, { id })]);
  if (updated.results.length) return remarkFromRow(current);
  if (!current) throw new UserError("No such remark.", 404);
  if (fields.ai_reply === null && current.ai_reply) throw new UserError("The latest AI reply is part of the thread.");
  throw new UserError("Check the quote and offsets. Done and wontfix remarks require a reply.");
}

export async function appendRemarkMessage(db: D1Database, author: string, id: number, body: Record<string, unknown>): Promise<Remark> {
  const message = remarkNote(body.body);
  const timestamp = now();
  const [, , { results }] = await db.batch<RemarkQueryRow>([
    db.prepare(`INSERT INTO ai_remark_messages (remark_id, author, body, created_at, created_by)
      SELECT id, 'editor', ?, ?, ? FROM ai_remarks WHERE id = ?`).bind(message, timestamp, author, id),
    db.prepare("UPDATE ai_remarks SET status = 'open', parked = 0, updated_at = ?, updated_by = ? WHERE id = ?").bind(timestamp, author, id),
    selectRemarks(db, { id }),
  ]);
  if (!results.length) throw new UserError("No such remark.", 404);
  return remarkFromRow(results[0]);
}

export async function deleteRemark(db: D1Database, id: number): Promise<void> {
  const [, { results }] = await db.batch([
    db.prepare("DELETE FROM ai_remark_messages WHERE remark_id = ?").bind(id),
    db.prepare("DELETE FROM ai_remarks WHERE id = ? RETURNING id").bind(id),
  ]);
  if (!results.length) throw new UserError("No such remark.", 404);
}

// ---------------------------------------------------------------------------------------------- results

export interface ProofInput {
  id?: number;
  revision?: number;
  body_tex: string;
  status: ProofStatus;
  understanding?: UnderstandingLevel;
  generated_by: Generator;
  generator_detail: string;
  reviewed_by: string;
}

export async function saveResult(db: D1Database, author: string, tag: string, body: Record<string, unknown>): Promise<{ warnings: Warning[] }> {
  const existing = await db.prepare("SELECT * FROM results WHERE tag = ?").bind(tag).first<ResultRow>();
  if (!existing) throw new UserError("No such result.", 404);

  const revision = int(body.revision, "revision");
  const type = oneOf<ResultType>(body.type, RESULT_TYPES, "type");
  const title = str(body.title, 300, "Title").trim();
  const sectionId = int(body.section_id, "section");
  // Unlisted results are reachable only through links; omitted = keep the current setting.
  const listed = body.listed === undefined ? existing.listed : body.listed ? 1 : 0;
  const understanding = body.understanding === undefined ? null : oneOf(body.understanding, UNDERSTANDING_LEVELS, "understanding");
  const placeAfter = parsePlaceAfter(body.place_after);
  let statement = str(body.statement_tex, MAX_TEX, "Statement");
  const aliasesIn = Array.isArray(body.aliases) ? body.aliases.map((a) => str(a, 64, "Alias").trim().toLowerCase()).filter(Boolean) : [];
  const proofsIn: ProofInput[] = (Array.isArray(body.proofs) ? body.proofs : []).map((p: Record<string, unknown>) => ({
    id: p.id === undefined || p.id === null ? undefined : int(p.id, "proof id"),
    revision: p.revision === undefined || p.revision === null ? undefined : int(p.revision, "proof revision"),
    body_tex: str(p.body_tex, MAX_TEX, "Proof"),
    status: oneOf<ProofStatus>(p.status, PROOF_STATUSES, "proof status"),
    understanding: p.understanding === undefined ? undefined : oneOf(p.understanding, UNDERSTANDING_LEVELS, "proof understanding"),
    generated_by: oneOf<Generator>(p.generated_by, GENERATORS, "generated_by"),
    generator_detail: str(p.generator_detail, 300, "Generator detail").trim(),
    reviewed_by: str(p.reviewed_by, 200, "Reviewed by").trim(),
  }));
  if (proofsIn.length > 30) throw new UserError("Too many proofs.");

  const section = await db.prepare("SELECT id, kind FROM sections WHERE id = ?").bind(sectionId).first<{ id: number; kind: string }>();
  if (!section || section.kind !== "section") throw new UserError("Results must belong to a section (not a chapter).");

  // Aliases: validate and check they are not used by another tag.
  const ac = await loadAliasContext(db);
  const newAliases = new Map<string, string>();
  for (const a of new Set(aliasesIn)) {
    if (!isAlias(a)) throw new UserError(`Alias "${a}" must start with a lowercase letter and use only a-z, 0-9 and "-".`);
    const owner = ac.aliasToTag.get(a);
    if (owner && owner !== tag) throw new UserError(`Alias "${a}" already belongs to ${owner}.`);
    newAliases.set(a, tag);
  }

  const settings = await loadSettings(db);
  const { macros } = macrosFor(settings.macros ?? "");
  const warnings: Warning[] = [];

  statement = canonicalizeRefs(statement, ac, newAliases);
  const stmtOut = renderTex(statement, macros);
  addTitleEquationRefs(stmtOut, title, macros);
  const equationEdits: EquationEdit[] = [{ out: stmtOut, owner: { ownerTag: tag } }];
  warnings.push(...stmtOut.warnings.map((w) => ({ ...w, message: `Statement: ${w.message}` })));
  warnings.push(...unresolvedWarnings(stmtOut.refs, ac, "Statement"));
  if (stmtOut.refs.includes(tag)) warnings.push({ message: "The statement refers to itself." });

  const existingProofs = (await db.prepare("SELECT * FROM proofs WHERE result_id = ?").bind(existing.id).all<ProofRow>()).results;
  const byId = new Map(existingProofs.map((p) => [p.id, p]));
  const keptIds = new Set<number>();
  let nextProofId = await nextId(db, "proofs", "proof");

  const op = crypto.randomUUID();
  const ts = now();
  const oldAliases = [...ac.aliasToTag].filter(([, t]) => t === tag).map(([a]) => a);
  const [lockQuery, lockKey] = lockRevisionQuery(`result:${existing.id}`);
  const stmts: D1PreparedStatement[] = [
    lockGuard(db, `result:${existing.id}`, author),
    guard(db, "results", existing.id, revision),
    // A proof removed from the form has no submitted proof revision of its own.
    ...(typeof body.lock_revision === "string" ? [
      db.prepare(`INSERT INTO write_guard (ok) SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM (${lockQuery}) WHERE revision = ?)`)
        .bind(lockKey, body.lock_revision),
    ] : []),
    resultRevisionRow(db, existing.id, existing.revision, op, {
      tag, type: existing.type, title: existing.title, statement_tex: existing.statement_tex, section_id: existing.section_id,
      position: existing.position, listed: existing.listed, aliases: oldAliases,
    }, existing.updated_by, true),
    ...existingProofs.map((p) => baselineRow(db, "proof", p.id, p.revision, op, proofSnapshot(p), null)),
  ];
  const proofRefs: { proofId: number; refs: string[] }[] = [];
  const proofWrites: D1PreparedStatement[] = [];

  proofsIn.forEach((p, idx) => {
    const position = idx + 1;
    const bodyTex = canonicalizeRefs(p.body_tex, ac, newAliases);
    const out = renderTex(bodyTex, macros);
    equationEdits.push({ out, owner: { ownerTag: tag, proofId: p.id } });
    warnings.push(...out.warnings.map((w) => ({ ...w, message: `Proof ${position}: ${w.message}` })));
    warnings.push(...unresolvedWarnings(out.refs, ac, `Proof ${position}`));
    const old = p.id === undefined ? undefined : byId.get(p.id);
    const fields = {
      body_tex: bodyTex, status: p.status, generated_by: p.generated_by, generator_detail: p.generator_detail || null,
      reviewed_by: p.reviewed_by || null, position,
      understanding: p.understanding ?? old?.understanding ?? "unclear",
    };
    if (p.id !== undefined) {
      if (!old) throw new UserError("A proof in this form no longer exists. Reload the page.", 409);
      if (p.revision === undefined) throw new UserError("Missing proof revision.");
      keptIds.add(p.id);
      proofRefs.push({ proofId: p.id, refs: out.refs });
      const changed = (Object.keys(fields) as (keyof typeof fields)[]).some((k) => (old as unknown as Record<string, unknown>)[k] !== fields[k]);
      stmts.push(guard(db, "proofs", p.id, p.revision));
      if (changed) {
        proofWrites.push(
          db.prepare(`UPDATE proofs SET body_tex=?, body_html_cache=?, equation_labels=?, equation_labels_tex=?,
                      status=?, generated_by=?, generator_detail=?, reviewed_by=?,
                      position=?, understanding=?, revision=revision+1, updated_at=?, updated_by=? WHERE id=?`)
            .bind(bodyTex, out.html, JSON.stringify(out.equationLabels), bodyTex,
              fields.status, fields.generated_by, fields.generator_detail, fields.reviewed_by,
              position, fields.understanding, ts, author, p.id),
          revisionRow(db, "proof", p.id, p.revision + 1, op, { ...proofSnapshot(old), ...fields }, author),
        );
      }
    } else {
      const id = nextProofId++;
      proofRefs.push({ proofId: id, refs: out.refs });
      proofWrites.push(
        db.prepare(`INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, equation_labels, equation_labels_tex,
                    status, generated_by, generator_detail, reviewed_by, understanding, created_at, updated_at, created_by, updated_by)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
          .bind(id, existing.id, position, bodyTex, out.html, JSON.stringify(out.equationLabels), bodyTex,
            fields.status, fields.generated_by, fields.generator_detail, fields.reviewed_by, fields.understanding, ts, ts, author, author),
        revisionRow(db, "proof", id, 1, op, { result_id: existing.id, ...fields }, author),
      );
    }
  });

  warnings.push(...await savedEquationWarnings(db, equationEdits, tag));

  // Ordering within the (possibly new) section.
  const siblings = (await db.prepare("SELECT id FROM results WHERE section_id = ? ORDER BY position, id").bind(sectionId).all<{ id: number }>()).results.map((r) => r.id);
  let order = placeInOrder(siblings, existing.id, placeAfter);
  if (!order && sectionId !== existing.section_id) order = [...siblings.filter((x) => x !== existing.id), existing.id];
  let newPosition = existing.position;
  if (order) {
    order.forEach((id, i) => {
      if (id === existing.id) newPosition = i + 1;
      // `AND section_id = ?`: never touch a result that another tab moved away meanwhile
      else stmts.push(db.prepare("UPDATE results SET position = ? WHERE id = ? AND section_id = ?").bind(i + 1, id, sectionId));
    });
  }

  // Deleted proofs (removed from the form).
  for (const old of existingProofs) {
    if (keptIds.has(old.id)) continue;
    stmts.push(guard(db, "proofs", old.id, old.revision));
    stmts.push(revisionRow(db, "proof", old.id, old.revision + 1, op, { ...proofSnapshot(old), deleted: true }, author));
  }

  stmts.push(db.prepare("DELETE FROM refs WHERE source_result_id = ?").bind(existing.id));
  for (const old of existingProofs) if (!keptIds.has(old.id)) stmts.push(db.prepare("DELETE FROM proofs WHERE id = ?").bind(old.id));
  stmts.push(
    db.prepare(`UPDATE results SET type=?, title=?, statement_tex=?, statement_html_cache=?, equation_labels=?, equation_labels_tex=?,
                section_id=?, position=?, listed=?,
                understanding=COALESCE(?, understanding), visibility='published', revision=revision+1, updated_at=?, updated_by=? WHERE id=?`)
      .bind(type, title, statement, stmtOut.html, JSON.stringify(stmtOut.equationLabels), statement,
        sectionId, newPosition, listed, understanding, ts, author, existing.id),
    resultRevisionRow(db, existing.id, revision + 1, op, { tag, type, title, statement_tex: statement, section_id: sectionId, position: newPosition, listed, aliases: [...newAliases.keys()] }, author),
  );
  stmts.push(...proofWrites);
  stmts.push(...refInserts(db, existing.id, stmtOut.refs, proofRefs));

  // Aliases: replace this tag's set.
  stmts.push(db.prepare("DELETE FROM aliases WHERE tag = ?").bind(tag));
  for (const a of newAliases.keys()) stmts.push(db.prepare("INSERT INTO aliases (alias, tag) VALUES (?, ?)").bind(a, tag));

  await runBatch(db, stmts);
  return { warnings };
}

// Read the label within the save batch because a dashboard edit can change it without bumping the revision.
function resultRevisionRow(db: D1Database, id: number, revision: number, op: string, snapshot: unknown, author: string | null, baseline = false) {
  return db.prepare(`INSERT ${baseline ? "OR IGNORE " : ""}INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author)
    SELECT 'result', ?, ?, ?, json_set(?, '$.understanding', understanding), ? FROM results WHERE id = ?`)
    .bind(String(id), revision, op, JSON.stringify(snapshot), author ?? "(before history)", id);
}

export async function saveUnderstanding(db: D1Database, body: Record<string, unknown>): Promise<void> {
  const level = oneOf(body.level, UNDERSTANDING_LEVELS, "understanding");
  const tag = str(body.tag, 4, "Tag");
  if (!isTag(tag)) throw new UserError("Invalid tag.");
  const scope = body.scope === undefined ? "result" : oneOf(body.scope, ["result", "container"] as const, "scope");
  if (scope === "result") {
    const updated = await db.prepare("UPDATE results SET understanding = ? WHERE tag = ?").bind(level, tag).run();
    if (!updated.meta.changes) throw new UserError("No such result.", 404);
    return;
  }
  const section = await db.prepare("SELECT id, kind FROM sections WHERE tag = ?").bind(tag).first<Pick<SectionRow, "id" | "kind">>();
  if (!section) throw new UserError("No such chapter or section.", 404);
  const sql = section.kind === "chapter"
    ? "UPDATE results SET understanding = ? WHERE section_id IN (SELECT id FROM sections WHERE kind = 'section' AND parent_id = ?)"
    : "UPDATE results SET understanding = ? WHERE section_id = ?";
  await db.prepare(sql).bind(level, section.id).run();
}

async function freshTag(db: D1Database): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const t = randomTag();
    const hit = await db.prepare("SELECT 1 FROM tags WHERE tag = ?").bind(t).first();
    if (!hit) return t;
  }
  throw new Error("Could not allocate a fresh tag.");
}

export async function createResult(db: D1Database, author: string, body: Record<string, unknown>): Promise<string> {
  const sectionId = int(body.section_id, "section");
  const type = oneOf<ResultType>(body.type, RESULT_TYPES, "type");
  const section = await db.prepare("SELECT id, kind FROM sections WHERE id = ?").bind(sectionId).first<{ kind: string }>();
  if (!section || section.kind !== "section") throw new UserError("Choose a section (not a chapter).");
  const tag = await freshTag(db);
  const pos = ((await db.prepare("SELECT COALESCE(MAX(position), 0) AS m FROM results WHERE section_id = ?").bind(sectionId).first<{ m: number }>())?.m ?? 0) + 1;
  const id = await nextId(db, "results", "result");
  const ts = now();
  await runBatch(db, [
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'result')").bind(tag),
    // Created as a hidden draft; the first "Save & publish" makes it public.
    db.prepare(`INSERT INTO results (id, tag, type, title, statement_tex, section_id, position, visibility, created_at, updated_at, created_by, updated_by)
                VALUES (?, ?, ?, '', '', ?, ?, 'draft', ?, ?, ?, ?)`).bind(id, tag, type, sectionId, pos, ts, ts, author, author),
    resultRevisionRow(db, id, 1, crypto.randomUUID(), { tag, type, title: "", statement_tex: "", section_id: sectionId, position: pos }, author),
  ]);
  return tag;
}

// ---------------------------------------------------------------------------------------------- parts

function partSnapshot(p: PartRow) {
  return {
    tag: p.tag, title: p.title, short_title: p.short_title, description: p.description,
    intro_tex: p.intro_tex, position: p.position,
  };
}

export async function createPart(db: D1Database, author: string, body: Record<string, unknown>): Promise<string> {
  const title = str(body.title, 300, "Title").trim() || "Untitled";
  const tag = await freshTag(db);
  const id = await nextId(db, "parts", "part");
  const op = crypto.randomUUID();
  await runBatch(db, [
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'section')").bind(tag),
    db.prepare(`INSERT INTO parts (id, tag, title, position, updated_by)
      VALUES (?, ?, ?, (SELECT COALESCE(MAX(position), 0) + 1 FROM parts), ?)`).bind(id, tag, title, author),
    db.prepare(`INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author)
      SELECT 'part', CAST(id AS TEXT), revision, ?,
        json_object('tag', tag, 'title', title, 'short_title', short_title, 'description', description, 'intro_tex', intro_tex, 'position', position), ?
      FROM parts WHERE id = ?`).bind(op, author, id),
  ]);
  return tag;
}

export async function savePart(db: D1Database, author: string, tag: string, body: Record<string, unknown>): Promise<{ warnings: Warning[] }> {
  const p = await db.prepare("SELECT * FROM parts WHERE tag = ?").bind(tag).first<PartRow>();
  if (!p) throw new UserError("No such book.", 404);
  const revision = int(body.revision, "revision");
  const title = str(body.title, 300, "Title").trim() || "Untitled";
  const shortTitle = str(body.short_title, 300, "Short title").trim();
  const description = str(body.description, 1000, "Description").trim().replace(/[\r\n]+/g, " ");
  const placeAfter = parsePlaceAfter(body.place_after);
  const ac = await loadAliasContext(db);
  const intro = canonicalizeRefs(str(body.intro_tex, MAX_TEX, "Introduction"), ac);
  const { macros } = macrosFor((await loadSettings(db)).macros ?? "");
  const out = renderTex(intro, macros);
  addTitleEquationRefs(out, title, macros);
  const warnings = [...out.warnings, ...unresolvedWarnings(out.refs, ac, "Introduction")];
  warnings.push(...await savedEquationWarnings(db, [{ out, owner: { ownerTag: tag } }]));
  const op = crypto.randomUUID();
  const ts = now();
  const stmts = [
    lockGuard(db, `part:${p.id}`, author),
    guard(db, "parts", p.id, revision),
    baselineRow(db, "part", p.id, p.revision, op, partSnapshot(p), p.updated_by),
  ];
  let position = p.position;
  if (placeAfter !== "keep") {
    const { results: siblings } = await db.prepare("SELECT * FROM parts ORDER BY position, id").all<PartRow>();
    const byId = new Map(siblings.map((s) => [s.id, s]));
    const order = placeInOrder([...byId.keys()], p.id, placeAfter, "Choose another book for the position.")!;
    // Keep the entire reorder in one operation, with history for every book whose position changes.
    stmts.push(db.prepare(`INSERT INTO write_guard (ok) SELECT 0 WHERE
      (SELECT json_group_array(id) FROM (SELECT id FROM parts ORDER BY position, id)) != ?`).bind(JSON.stringify([...byId.keys()])));
    order.forEach((id, i) => {
      const newPosition = i + 1;
      if (id === p.id) {
        position = newPosition;
        return;
      }
      const sibling = byId.get(id)!;
      stmts.push(guard(db, "parts", id, sibling.revision));
      if (sibling.position === newPosition) return;
      const snapshot = partSnapshot(sibling);
      stmts.push(
        baselineRow(db, "part", id, sibling.revision, op, snapshot, sibling.updated_by),
        db.prepare("UPDATE parts SET position = ?, revision = revision + 1, updated_at = ?, updated_by = ? WHERE id = ?")
          .bind(newPosition, ts, author, id),
        revisionRow(db, "part", id, sibling.revision + 1, op, { ...snapshot, position: newPosition }, author),
      );
    });
  }
  stmts.push(
    db.prepare(`UPDATE parts SET title = ?, short_title = ?, description = ?, intro_tex = ?, intro_html_cache = ?,
      position = ?, revision = revision + 1, updated_at = ?, updated_by = ? WHERE id = ?`)
      .bind(title, shortTitle, description, intro, out.html, position, ts, author, p.id),
    revisionRow(db, "part", p.id, revision + 1, op, { tag, title, short_title: shortTitle, description, intro_tex: intro, position }, author),
  );
  await runBatch(db, stmts);
  return { warnings };
}

// ---------------------------------------------------------------------------------------------- sections

async function chapterPart(db: D1Database, value: unknown): Promise<number | null> {
  if (value == null) return null;
  const id = int(value, "book");
  if (!(await db.prepare("SELECT id FROM parts WHERE id = ?").bind(id).first())) throw new UserError("No such book.");
  return id;
}

function sectionSnapshot(s: SectionRow) {
  return {
    tag: s.tag, kind: s.kind, title: s.title, intro_tex: s.intro_tex, parent_id: s.parent_id,
    part_id: s.part_id, position: s.position, appendix: s.appendix,
  };
}

export async function createSection(db: D1Database, author: string, body: Record<string, unknown>): Promise<string> {
  const kind = oneOf(body.kind, ["chapter", "section"] as const, "kind");
  const title = str(body.title, 300, "Title").trim() || "Untitled";
  let parentId: number | null = null;
  if (kind === "section") {
    parentId = int(body.parent_id, "chapter");
    const p = await db.prepare("SELECT kind FROM sections WHERE id = ?").bind(parentId).first<{ kind: string }>();
    if (!p || p.kind !== "chapter") throw new UserError("A section must belong to a chapter.");
  }
  const partId = kind === "chapter" ? await chapterPart(db, body.part_id) : null;
  const tag = await freshTag(db);
  const id = await nextId(db, "sections", "section");
  const nextPosition = "SELECT COALESCE(MAX(position), 0) + 1 AS position FROM sections WHERE parent_id IS ? AND part_id IS ?";
  const { position } = (await db.prepare(nextPosition).bind(parentId, partId).first<{ position: number }>())!;
  const ts = now();
  await runBatch(db, [
    db.prepare(`INSERT INTO write_guard (ok) SELECT 0 WHERE (${nextPosition}) != ?`).bind(parentId, partId, position),
    db.prepare("INSERT INTO tags (tag, kind) VALUES (?, 'section')").bind(tag),
    db.prepare(`INSERT INTO sections (id, tag, parent_id, kind, title, intro_tex, position, created_at, updated_at, updated_by, part_id)
                VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?)`).bind(id, tag, parentId, kind, title, position, ts, ts, author, partId),
    revisionRow(db, "section", id, 1, crypto.randomUUID(), { tag, kind, title, intro_tex: "", parent_id: parentId, position, appendix: 0, part_id: partId }, author),
  ]);
  return tag;
}

export async function saveSection(db: D1Database, author: string, tag: string, body: Record<string, unknown>): Promise<{ warnings: Warning[] }> {
  const s = await db.prepare("SELECT * FROM sections WHERE tag = ?").bind(tag).first<SectionRow>();
  if (!s) throw new UserError("No such section.", 404);
  const revision = int(body.revision, "revision");
  const title = str(body.title, 300, "Title").trim() || "Untitled";
  const placeAfter = parsePlaceAfter(body.place_after);
  const appendix = s.kind === "chapter" && body.appendix !== undefined ? Number(Boolean(body.appendix)) : s.appendix;
  const partId = s.kind === "chapter" && body.part_id !== undefined ? await chapterPart(db, body.part_id) : s.part_id;
  let parentId = s.parent_id;
  if (s.kind === "section") {
    parentId = int(body.parent_id, "chapter");
    const p = await db.prepare("SELECT kind FROM sections WHERE id = ?").bind(parentId).first<{ kind: string }>();
    if (!p || p.kind !== "chapter") throw new UserError("A section must belong to a chapter.");
  }
  const ac = await loadAliasContext(db);
  const intro = canonicalizeRefs(str(body.intro_tex, MAX_TEX, "Introduction"), ac);
  const { macros } = macrosFor((await loadSettings(db)).macros ?? "");
  const out = renderTex(intro, macros);
  addTitleEquationRefs(out, title, macros);
  const warnings = [...out.warnings, ...unresolvedWarnings(out.refs, ac, "Introduction")];
  warnings.push(...await savedEquationWarnings(db, [{ out, owner: { ownerTag: tag } }]));

  const op = crypto.randomUUID();
  const snapshot = sectionSnapshot(s);
  const stmts: D1PreparedStatement[] = [
    lockGuard(db, `section:${s.id}`, author),
    guard(db, "sections", s.id, revision),
    // A sibling reorder can change the position without changing this section's revision.
    db.prepare("INSERT INTO write_guard (ok) SELECT 0 FROM sections WHERE id = ? AND position != ?").bind(s.id, s.position),
    baselineRow(db, "section", s.id, s.revision, op, snapshot, s.updated_by),
  ];
  let newPosition = s.position;
  if (placeAfter !== "keep" || parentId !== s.parent_id || partId !== s.part_id) {
    const siblingQuery = "SELECT id, position FROM sections WHERE parent_id IS ? AND part_id IS ? ORDER BY position, id";
    const { results: siblings } = await db.prepare(siblingQuery).bind(parentId, partId).all<{ id: number; position: number }>();
    stmts.push(db.prepare(`INSERT INTO write_guard (ok) SELECT 0 WHERE
      (SELECT json_group_array(json_array(id, position)) FROM (${siblingQuery})) != ?`)
      .bind(parentId, partId, JSON.stringify(siblings.map(({ id, position }) => [id, position]))));
    const order = placeInOrder(siblings.map(({ id }) => id), s.id, placeAfter, "Choose a position in the selected book or chapter.");
    if (order) {
      newPosition = order.indexOf(s.id) + 1;
      order.forEach((id, i) => {
        if (id !== s.id) stmts.push(db.prepare("UPDATE sections SET position = ? WHERE id = ?").bind(i + 1, id));
      });
    } else {
      newPosition = (siblings.at(-1)?.position ?? 0) + 1;
    }
  }
  const ts = now();
  stmts.push(
    db.prepare(`UPDATE sections SET title=?, intro_tex=?, intro_html_cache=?, equation_labels=?, equation_labels_tex=?,
                parent_id=?, position=?, appendix=?, part_id=?, revision=revision+1, updated_at=?, updated_by=? WHERE id=?`)
      .bind(title, intro, out.html, JSON.stringify(out.equationLabels), intro, parentId, newPosition, appendix, partId, ts, author, s.id),
    revisionRow(db, "section", s.id, revision + 1, op, { ...snapshot, title, intro_tex: intro, parent_id: parentId, position: newPosition, appendix, part_id: partId }, author),
  );
  await runBatch(db, stmts);
  return { warnings };
}

// Inline editing changes a single TeX field and shares the revision guards and
// history used by the full editor. In particular, editing a draft keeps its visibility.
export async function saveReadingBlock(
  db: D1Database, author: string, tag: string, requestedField: string, body: Record<string, unknown>,
) {
  const field = oneOf(requestedField, ["intro", "statement", "proof"] as const, "block field");
  const label = { intro: "Introduction", statement: "Statement", proof: "Proof" }[field];
  const revision = int(body.revision, "revision");
  if (body.tex == null) throw new UserError(`${label} must be text.`);
  const ac = await loadAliasContext(db);
  const tex = canonicalizeRefs(str(body.tex, MAX_TEX, label), ac);
  const { macros } = macrosFor((await loadSettings(db)).macros ?? "");
  const rendered = renderTex(tex, macros);
  const warnings = [...rendered.warnings, ...unresolvedWarnings(rendered.refs, ac, label)];
  const ts = now();
  const op = crypto.randomUUID();
  const nextRevision = revision + 1;
  const stmts: D1PreparedStatement[] = [];

  if (field === "intro") {
    const s = await db.prepare("SELECT * FROM sections WHERE tag = ?").bind(tag).first<SectionRow>();
    if (!s) throw new UserError("No such section.", 404);
    const snapshot = sectionSnapshot(s);
    stmts.push(
      lockGuard(db, `section:${s.id}`, author),
      guard(db, "sections", s.id, revision),
      baselineRow(db, "section", s.id, s.revision, op, snapshot, s.updated_by),
      db.prepare(`UPDATE sections SET intro_tex = ?, intro_html_cache = ?, equation_labels = ?, equation_labels_tex = ?,
        revision = ?, updated_at = ?, updated_by = ? WHERE id = ?`)
        .bind(tex, rendered.html, JSON.stringify(rendered.equationLabels), tex, nextRevision, ts, author, s.id),
      revisionRow(db, "section", s.id, nextRevision, op, { ...snapshot, intro_tex: tex }, author),
    );
  } else if (field === "statement") {
    const r = await db.prepare("SELECT * FROM results WHERE tag = ?").bind(tag).first<ResultRow>();
    if (!r) throw new UserError("No such result.", 404);
    const aliases = [...ac.aliasToTag].filter(([, target]) => target === tag).map(([alias]) => alias);
    const snapshot = { tag, type: r.type, title: r.title, statement_tex: r.statement_tex, section_id: r.section_id, position: r.position, listed: r.listed, aliases };
    if (rendered.refs.includes(tag)) warnings.push({ message: "The statement refers to itself." });
    stmts.push(
      lockGuard(db, `result:${r.id}`, author),
      guard(db, "results", r.id, revision),
      resultRevisionRow(db, r.id, r.revision, op, snapshot, r.updated_by, true),
      db.prepare(`UPDATE results SET statement_tex = ?, statement_html_cache = ?, equation_labels = ?, equation_labels_tex = ?,
        revision = ?, updated_at = ?, updated_by = ? WHERE id = ?`)
        .bind(tex, rendered.html, JSON.stringify(rendered.equationLabels), tex, nextRevision, ts, author, r.id),
      resultRevisionRow(db, r.id, nextRevision, op, { ...snapshot, statement_tex: tex }, author),
      db.prepare("DELETE FROM refs WHERE source_result_id = ? AND source_proof_id IS NULL").bind(r.id),
      ...refInserts(db, r.id, rendered.refs, []),
    );
  } else {
    const id = int(body.proof_id, "proof id");
    const p = await db.prepare("SELECT p.* FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag = ? AND p.id = ?")
      .bind(tag, id).first<ProofRow>();
    if (!p) throw new UserError("This proof no longer exists here. Reload the page.", 409);
    const snapshot = proofSnapshot(p);
    stmts.push(
      lockGuard(db, `result:${p.result_id}`, author),
      guard(db, "proofs", p.id, revision),
      baselineRow(db, "proof", p.id, p.revision, op, snapshot, null),
      db.prepare(`UPDATE proofs SET body_tex = ?, body_html_cache = ?, equation_labels = ?, equation_labels_tex = ?,
        revision = ?, updated_at = ?, updated_by = ? WHERE id = ?`)
        .bind(tex, rendered.html, JSON.stringify(rendered.equationLabels), tex, nextRevision, ts, author, p.id),
      revisionRow(db, "proof", p.id, nextRevision, op, { ...snapshot, body_tex: tex }, author),
      db.prepare("DELETE FROM refs WHERE source_proof_id = ?").bind(p.id),
      ...refInserts(db, p.result_id, [], [{ proofId: p.id, refs: rendered.refs }]),
    );
  }
  const proofId = field === "proof" ? int(body.proof_id, "proof id") : undefined;
  warnings.push(...await savedEquationWarnings(db, [{ out: rendered, owner: { ownerTag: tag, proofId } }]));
  await runBatch(db, stmts);
  const hasEquations = rendered.equationLabels.length > 0 || rendered.equationRefs.length > 0;
  return { tex, revision: nextRevision, html: rendered.html, warnings, hasEquations };
}

// ---------------------------------------------------------------------------------------------- settings

export const EDITABLE_SETTINGS = ["book_title", "macros", "bibliography", "fold_drafts"] as const;

export async function saveSetting(db: D1Database, author: string, body: Record<string, unknown>): Promise<{ warnings: Warning[] }> {
  const key = oneOf(body.key, EDITABLE_SETTINGS, "setting");
  const value = str(body.value, MAX_TEX, key);
  const revision = int(body.revision, "revision");
  if (key === "macros") {
    const { error } = macrosFor(value);
    if (error) throw new UserError(`The macro file has an error, nothing was saved: ${error}`);
  }
  const old = await db.prepare("SELECT value, revision FROM settings WHERE key = ?").bind(key).first<{ value: string; revision: number }>();
  if (!old && key !== "fold_drafts") throw new UserError(`Setting ${key} is missing; run the seed file first.`, 500);
  const op = crypto.randomUUID();
  const stmts: D1PreparedStatement[] = [
    lockGuard(db, `setting:${key}`, author),
    ...(!old ? [db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('fold_drafts', '0')")] : []),
    guard(db, "settings", key, revision),
    baselineRow(db, "setting", key, old?.revision ?? 1, op, { key, value: old?.value ?? "0" }, null),
    db.prepare("UPDATE settings SET value = ?, revision = revision + 1 WHERE key = ?").bind(value, key),
    revisionRow(db, "setting", key, revision + 1, op, { key, value }, author),
  ];
  if (key === "macros") {
    // Cached HTML has math rendered with the old macros: drop it; pages re-render lazily.
    stmts.push(
      db.prepare("UPDATE results SET statement_html_cache = NULL"),
      db.prepare("UPDATE proofs SET body_html_cache = NULL"),
      db.prepare("UPDATE sections SET intro_html_cache = NULL"),
      db.prepare("UPDATE parts SET intro_html_cache = NULL"),
    );
  }
  await runBatch(db, stmts);
  return { warnings: [] };
}

export { findRefTargets };
