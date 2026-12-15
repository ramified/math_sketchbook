// Reading side: load the book structure, compute numbers, render cached HTML, fill in \ref placeholders.

import {
  buildMacros, renderTex, renderInlineTex, escapeHtml, extractEquationLabels,
  REF_OPEN, REF_CLOSE, REF_SEP, EQ_OPEN, EQ_MATHML_OPEN, EQREF_OPEN, EQREF_MATHML_OPEN, EQ_CLOSE,
  type EquationLabel, type Macros, type RenderOutput,
} from "./latex.ts";
import type { Env, PartRow, ResultRow, ProofRow, SectionRow, ResultType, UnderstandingLevel, User } from "./types.ts";

export interface Entry {
  tag: string;
  id: number;
  kind: "part" | "chapter" | "section" | "result";
  number: string; // "1.2.3"
  label: string; // "Lemma 1.2.3"
  title: string; // raw TeX title
  type?: ResultType;
  understanding?: UnderstandingLevel;
  parentId: number | null; // chapter id for sections, section id for results
  partId: number | null;
  hidden: boolean; // draft or retired: not numbered on the public site
  listed: boolean; // false: shown only through links (no number, not listed in its section on the public site)
  refHtml?: string; // link text for a plain \ref to an unlisted result (its rendered title)
}

export interface PartEntry extends Entry {
  kind: "part";
  partId: number;
  shortTitle: string;
  description: string;
}

export interface Book {
  parts: PartEntry[];
  chapters: Entry[];
  chaptersOf: Map<number | null, Entry[]>;
  sectionsOf: Map<number, Entry[]>; // chapter id -> sections
  resultsOf: Map<number, Entry[]>; // section id -> results
  byTag: Map<string, Entry>;
  sectionById: Map<number, Entry>;
  equations: Map<string, Equation>;
}

export interface EquationOwner {
  ownerTag: string;
  proofId?: number;
}

export interface Equation extends EquationOwner {
  number: string;
  duplicates?: EquationOwner[];
}

export function bookSections(book: Book, partId?: number | null): Entry[] {
  const chapters = partId === undefined ? book.chapters : book.chaptersOf.get(partId) ?? [];
  return chapters.flatMap((chapter) => book.sectionsOf.get(chapter.id) ?? []);
}

export interface Ctx {
  env: Env;
  db: D1Database;
  settings: Record<string, string>;
  macros: Macros;
  macroError?: string;
  book: Book;
  user?: User;
}

/** Bump when the LaTeX renderer changes: all cached HTML is then re-rendered on the next request. */
export const RENDER_VERSION = "10";

export function typeName(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const macroCache = new Map<string, { macros: Macros; error?: string }>();
export function macrosFor(src: string): { macros: Macros; error?: string } {
  let m = macroCache.get(src);
  if (!m) {
    m = buildMacros(src);
    if (macroCache.size > 20) macroCache.clear();
    macroCache.set(src, m);
  }
  return m;
}

export async function loadSettings(db: D1Database): Promise<Record<string, string>> {
  const { results } = await db.prepare("SELECT key, value FROM settings").all<{ key: string; value: string }>();
  return Object.fromEntries(results.map((r) => [r.key, r.value]));
}

function appendixLetter(index: number): string {
  let letters = "";
  while (index > 0) {
    index--;
    letters = String.fromCharCode(65 + (index % 26)) + letters;
    index = Math.floor(index / 26);
  }
  return letters;
}

const texFields = { sections: "intro", results: "statement", proofs: "body", parts: "intro" } as const;
type TexTable = keyof typeof texFields;
type EquationTable = Exclude<TexTable, "parts">;

export async function loadBook(db: D1Database, includeHidden: boolean): Promise<Book> {
  const [secs, ress, ps, introSources, statementSources, proofSources] = await db.batch([
    db.prepare("SELECT id, tag, parent_id, kind, title, position, appendix, part_id FROM sections ORDER BY position, id"),
    db.prepare("SELECT id, tag, type, title, section_id, position, visibility, state, listed, understanding FROM results ORDER BY position, id"),
    db.prepare("SELECT id, tag, title, short_title, description FROM parts ORDER BY position, id"),
    db.prepare(`SELECT id, intro_tex AS tex, CASE WHEN equation_labels_tex = intro_tex THEN equation_labels END AS labels
      FROM sections WHERE instr(intro_tex, '\\label{') > 0`),
    db.prepare(`SELECT id, statement_tex AS tex, CASE WHEN equation_labels_tex = statement_tex THEN equation_labels END AS labels
      FROM results WHERE visibility = 'published' AND state = 'active' AND instr(statement_tex, '\\label{') > 0`),
    db.prepare(`SELECT id, result_id, body_tex AS tex, CASE WHEN equation_labels_tex = body_tex THEN equation_labels END AS labels
      FROM proofs WHERE visibility = 'published' AND instr(body_tex, '\\label{') > 0 ORDER BY position, id`),
  ]);
  const sections = secs.results as Pick<SectionRow, "id" | "tag" | "parent_id" | "kind" | "title" | "position" | "appendix" | "part_id">[];
  const results = ress.results as Pick<ResultRow, "id" | "tag" | "type" | "title" | "section_id" | "position" | "visibility" | "state" | "listed" | "understanding">[];
  const parts: PartEntry[] = (ps.results as Pick<PartRow, "id" | "tag" | "title" | "short_title" | "description">[]).map((p) => ({
    id: p.id, tag: p.tag, kind: "part", number: "", label: p.title, title: p.title,
    parentId: null, partId: p.id, hidden: false, listed: true, shortTitle: p.short_title, description: p.description,
  }));
  const book: Book = {
    parts, chapters: [], chaptersOf: new Map(), sectionsOf: new Map(), resultsOf: new Map(),
    byTag: new Map(parts.map((p) => [p.tag, p])), sectionById: new Map(), equations: new Map(),
  };

  type TexSource = { id: number; tex: string; labels: string | null };
  const stale: { table: EquationTable; id: number; tex: string; labels: EquationLabel[] }[] = [];
  const intros = new Map((introSources.results as TexSource[]).map((row) => [row.id, row]));
  const statements = new Map((statementSources.results as TexSource[]).map((row) => [row.id, row]));
  const proofs = new Map<number, TexSource[]>();
  for (const row of proofSources.results as (TexSource & { result_id: number })[]) {
    if (!proofs.has(row.result_id)) proofs.set(row.result_id, []);
    proofs.get(row.result_id)!.push(row);
  }

  const chapters = sections.filter((s) => s.kind === "chapter").sort((a, b) => a.appendix - b.appendix);
  for (const partId of [...parts.map((p) => p.id), null]) {
    const group: Entry[] = [];
    book.chaptersOf.set(partId, group);
    let chapterNo = 0;
    let appendixNo = 0;
    for (const ch of chapters.filter((c) => (c.part_id ?? null) === partId)) {
      const number = ch.appendix ? appendixLetter(++appendixNo) : String(++chapterNo);
      const chEntry: Entry = {
        tag: ch.tag, id: ch.id, kind: "chapter", number, label: `${ch.appendix ? "Appendix" : "Chapter"} ${number}`,
        title: ch.title, parentId: null, partId, hidden: false, listed: true,
      };
      book.chapters.push(chEntry);
      group.push(chEntry);
      book.byTag.set(ch.tag, chEntry);
      book.sectionById.set(ch.id, chEntry);
      let equationNo = 0;
      const addEquations = (table: EquationTable, source: TexSource | undefined, owner: EquationOwner) => {
        if (!source?.tex) return;
        const { id, tex, labels } = source;
        const equations: EquationLabel[] = labels === null ? extractEquationLabels(tex) : JSON.parse(labels);
        if (labels === null) stale.push({ table, id, tex, labels: equations });
        for (const { label, tag } of equations) {
          const labelNumber = tag ?? `(${number}.${++equationNo})`;
          const first = book.equations.get(label);
          if (first) (first.duplicates ??= []).push(owner);
          else book.equations.set(label, { ...owner, number: labelNumber });
        }
      };
      addEquations("sections", intros.get(ch.id), { ownerTag: ch.tag });
      const subs: Entry[] = [];
      let secNo = 0;
      for (const s of sections.filter((x) => x.kind === "section" && x.parent_id === ch.id)) {
        secNo++;
        const num = `${number}.${secNo}`;
        const e: Entry = { tag: s.tag, id: s.id, kind: "section", number: num, label: `Section ${num}`, title: s.title, parentId: ch.id, partId, hidden: false, listed: true };
        subs.push(e);
        book.byTag.set(s.tag, e);
        book.sectionById.set(s.id, e);
        addEquations("sections", intros.get(s.id), { ownerTag: s.tag });
        const rs: Entry[] = [];
        let k = 0;
        for (const r of results.filter((x) => x.section_id === s.id)) {
          const hidden = r.visibility !== "published" || r.state !== "active";
          if (hidden && !includeHidden) continue;
          const listed = r.listed !== 0;
          const n = !listed ? "" : hidden ? `${num}.?` : `${num}.${++k}`;
          const re: Entry = {
            tag: r.tag, id: r.id, kind: "result", number: n, label: n ? `${typeName(r.type)} ${n}` : typeName(r.type),
            title: r.title, type: r.type, parentId: s.id, partId, hidden, listed, understanding: r.understanding,
          };
          // Unlisted results stay reachable by tag (links, knowls, their own page) but are only listed in the editor.
          if (listed || includeHidden) rs.push(re);
          book.byTag.set(r.tag, re);
          if (!hidden) {
            addEquations("results", statements.get(r.id), { ownerTag: r.tag });
            for (const proof of proofs.get(r.id) ?? []) addEquations("proofs", proof, { ownerTag: r.tag, proofId: proof.id });
          }
        }
        book.resultsOf.set(s.id, rs);
      }
      book.sectionsOf.set(ch.id, subs);
    }
  }
  if (stale.length) {
    try {
      await db.batch(stale.map(({ table, id, tex, labels }) => db.prepare(
        `UPDATE ${table} SET equation_labels = ?, equation_labels_tex = ? WHERE id = ? AND ${texFields[table]}_tex = ?`,
      ).bind(JSON.stringify(labels), tex, id, tex)));
    } catch {
      // The book already has the labels. A later request can retry the write.
    }
  }
  return book;
}

export async function loadCtx(env: Env, includeHidden: boolean, user?: User): Promise<Ctx> {
  const db = env.DB;
  const settings = await loadSettings(db);
  if (settings.render_version !== RENDER_VERSION) {
    // Renderer changed (new deploy): just drop the caches (cheap SQL); each page re-renders lazily on first view,
    // so no single request has to render the whole book.
    // Keep equation labels because their cache depends on the source TeX.
    await db.batch([
      db.prepare("UPDATE results SET statement_html_cache = NULL"),
      db.prepare("UPDATE proofs SET body_html_cache = NULL"),
      db.prepare("UPDATE sections SET intro_html_cache = NULL"),
      db.prepare("UPDATE parts SET intro_html_cache = NULL"),
      db.prepare("INSERT INTO settings (key, value) VALUES ('render_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(RENDER_VERSION),
    ]);
    settings.render_version = RENDER_VERSION;
  }
  const { macros, error } = macrosFor(settings.macros ?? "");
  const book = await loadBook(db, includeHidden);
  const ctx: Ctx = { env, db, settings, macros, macroError: error, book, user };
  for (const e of book.byTag.values()) {
    if (!e.listed) e.refHtml = e.title ? titleHtml(ctx, e.title, e.partId) : escapeHtml(e.label);
  }
  return ctx;
}

// OPEN tag [SEP text] CLOSE; the text (from \hyperref) is already rendered HTML.
const REF_PLACEHOLDER = new RegExp(`${REF_OPEN}([^${REF_SEP}${REF_CLOSE}]*)(?:${REF_SEP}([^${REF_CLOSE}]*))?${REF_CLOSE}`, "g");
const EQUATION_PLACEHOLDER = new RegExp(`([${EQ_OPEN}${EQ_MATHML_OPEN}${EQREF_OPEN}${EQREF_MATHML_OPEN}])([A-Za-z0-9][A-Za-z0-9:._-]{0,63})${EQ_CLOSE}`, "g");

interface EquationRenderOptions {
  owner?: EquationOwner;
  previewLabels?: ReadonlySet<string>;
}

function fillEquations(cached: string, book: Book, options: EquationRenderOptions, links: boolean): string {
  const anchored = new Set<string>();
  const spoken = new Set<string>();
  const { owner, previewLabels } = options;
  return cached.replace(EQUATION_PLACEHOLDER, (_, kind: string, label: string) => {
    const equation = book.equations.get(label);
    const target = escapeHtml(label);
    if (kind === EQREF_OPEN || kind === EQREF_MATHML_OPEN) {
      if (!equation) {
        if (previewLabels?.has(label)) return target;
        return links && kind === EQREF_OPEN
          ? `<span class="ref-broken" title="Unknown equation ${target}">??${target}</span>` : `??${target}`;
      }
      const number = escapeHtml(equation.number);
      return links && kind === EQREF_OPEN
        ? `<a class="eqref" href="/tag/${escapeHtml(equation.ownerTag)}#eq-${target}">${number}</a>` : number;
    }

    if (!equation || equation.ownerTag !== owner?.ownerTag || equation.proofId !== owner?.proofId) {
      return previewLabels ? target : "";
    }
    const number = escapeHtml(equation.number);
    if (kind === EQ_MATHML_OPEN) {
      if (spoken.has(label)) return "";
      spoken.add(label);
      return number;
    }
    if (!links || previewLabels) return number;
    if (anchored.has(label)) return "";
    anchored.add(label);
    return `<span class="equation-number" id="eq-${target}">${number}</span>`;
  });
}

function refSuffix(book: Book, entry: Entry, fromPartId?: number | null): string {
  const part = entry.partId !== null && entry.partId !== fromPartId && book.parts.find((p) => p.id === entry.partId);
  return part ? ` [${part.shortTitle || part.title}]` : "";
}

export function refLabel(book: Book, entry: Entry, fromPartId?: number | null): string {
  return entry.label + refSuffix(book, entry, fromPartId);
}

/** Replace \ref placeholders by links labelled with the current numbers (or the \hyperref text). */
export function fillRefs(cached: string, book: Book, fromPartId?: number | null, equations: EquationRenderOptions = {}): string {
  const filled = cached.replace(REF_PLACEHOLDER, (_, tag: string, text: string | undefined) => {
    const e = book.byTag.get(tag);
    const t = escapeHtml(tag);
    const label = text === undefined ? undefined : fillEquations(text, book, equations, false);
    if (!e) return `<span class="ref-broken" title="Unknown reference ${t}">${label ?? `??${t}`}</span>`;
    return `<a class="ref" href="/tag/${t}" data-tag="${t}">${label ?? ((e.refHtml ?? escapeHtml(e.label)) + escapeHtml(refSuffix(book, e, fromPartId)))}</a>`;
  });
  return fillEquations(filled, book, equations, true);
}

export function readerHtml(ctx: Ctx, cached: string, fromPartId?: number | null, foldDrafts = ctx.settings.fold_drafts === "1", owner?: EquationOwner): string {
  const filled = fillRefs(cached, ctx.book, fromPartId, { owner });
  return foldDrafts ? filled : filled.replaceAll('<details class="draft-block">', '<details class="draft-block" open>');
}

/** Like fillRefs but plain text (for titles, which are often inside links already). */
export function labelRefs(cached: string, book: Book, fromPartId?: number | null): string {
  const filled = cached.replace(REF_PLACEHOLDER, (_, tag: string, text: string | undefined) => {
    const entry = book.byTag.get(tag);
    return text ?? escapeHtml(entry ? refLabel(book, entry, fromPartId) : `??${tag}`);
  });
  return fillEquations(filled, book, {}, false);
}

const titleCache = new Map<string, string>();
export function titleHtml(ctx: Ctx, title: string, fromPartId?: number | null): string {
  if (!title) return "";
  const key = (ctx.settings.macros ?? "") + "\u0000" + title;
  let h = titleCache.get(key);
  if (h === undefined) {
    // Titles are shown inside links (result headers, contents, breadcrumbs). A nested <a> makes the parser
    // close the outer link early, so links inside a title (citations) become spans.
    h = renderInlineTex(title, ctx.macros)
      .replace(/<a\b[^>]*>/g, (m) => `<span${m.match(/\sclass="[^"]*"/)?.[0] ?? ""}>`)
      .replace(/<\/a>/g, "</span>");
    if (titleCache.size > 2000) titleCache.clear();
    titleCache.set(key, h);
  }
  return labelRefs(h, ctx.book, fromPartId);
}

function renderCacheUpdate(db: D1Database, table: TexTable, id: number, tex: string, out: RenderOutput): D1PreparedStatement {
  const field = texFields[table];
  if (table === "parts") {
    return db.prepare("UPDATE parts SET intro_html_cache = ? WHERE id = ? AND intro_tex = ?").bind(out.html, id, tex);
  }
  return db.prepare(`UPDATE ${table} SET ${field}_html_cache = ?, equation_labels = ?, equation_labels_tex = ?
    WHERE id = ? AND ${field}_tex = ?`).bind(out.html, JSON.stringify(out.equationLabels), tex, id, tex);
}

/** Cached HTML for a result statement / proof / section intro, rendering and storing it if missing. */
export async function statementHtml(ctx: Ctx, r: ResultRow, fromPartId: number | null): Promise<string> {
  let c = r.statement_html_cache;
  if (c === null) {
    const out = renderTex(r.statement_tex, ctx.macros);
    await renderCacheUpdate(ctx.db, "results", r.id, r.statement_tex, out).run();
    c = out.html;
  }
  return readerHtml(ctx, c, fromPartId, undefined, { ownerTag: r.tag });
}
export async function proofHtml(ctx: Ctx, p: ProofRow, fromPartId: number | null, ownerTag: string): Promise<string> {
  let c = p.body_html_cache;
  if (c === null) {
    const out = renderTex(p.body_tex, ctx.macros);
    await renderCacheUpdate(ctx.db, "proofs", p.id, p.body_tex, out).run();
    c = out.html;
  }
  return readerHtml(ctx, c, fromPartId, undefined, { ownerTag, proofId: p.id });
}
export async function introHtml(ctx: Ctx, s: SectionRow | PartRow): Promise<string> {
  let c = s.intro_html_cache;
  if (c === null) {
    const out = renderTex(s.intro_tex, ctx.macros);
    const table = "short_title" in s ? "parts" : "sections";
    await renderCacheUpdate(ctx.db, table, s.id, s.intro_tex, out).run();
    c = out.html;
  }
  return readerHtml(ctx, c, ctx.book.byTag.get(s.tag)?.partId, undefined, { ownerTag: s.tag });
}

/** Statements for building the refs rows of one result (statement + each proof). */
export function refInserts(db: D1Database, resultId: number, stmtRefs: string[], proofRefs: { proofId: number; refs: string[] }[]): D1PreparedStatement[] {
  const out: D1PreparedStatement[] = [];
  for (const t of new Set(stmtRefs)) {
    out.push(db.prepare("INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (?, NULL, ?)").bind(resultId, t));
  }
  for (const p of proofRefs) {
    for (const t of new Set(p.refs)) {
      out.push(db.prepare("INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (?, ?, ?)").bind(resultId, p.proofId, t));
    }
  }
  return out;
}

/** Re-render every cache and rebuild the whole reference graph (after seeding or on request). */
export async function rebuildAll(env: Env): Promise<{ results: number; proofs: number }> {
  const db = env.DB;
  const settings = await loadSettings(db);
  const { macros } = macrosFor(settings.macros ?? "");
  const [rs, ps, ss, parts] = await db.batch([
    db.prepare("SELECT id, statement_tex FROM results"),
    db.prepare("SELECT id, result_id, body_tex FROM proofs"),
    db.prepare("SELECT id, intro_tex FROM sections"),
    db.prepare("SELECT id, intro_tex FROM parts"),
  ]);
  // Every write below only applies if the source text is still what we rendered, so a save that happens while
  // the rebuild runs is never overwritten with older HTML or references.
  const stmts: D1PreparedStatement[] = [];
  const stillR = "EXISTS (SELECT 1 FROM results WHERE id = ? AND statement_tex = ?)";
  const stillP = "EXISTS (SELECT 1 FROM proofs WHERE id = ? AND body_tex = ?)";
  for (const r of rs.results as { id: number; statement_tex: string }[]) {
    const out = renderTex(r.statement_tex, macros);
    const k = [r.id, r.statement_tex];
    stmts.push(renderCacheUpdate(db, "results", r.id, r.statement_tex, out));
    stmts.push(db.prepare(`DELETE FROM refs WHERE source_result_id = ? AND source_proof_id IS NULL AND ${stillR}`).bind(r.id, ...k));
    for (const t of new Set(out.refs)) {
      stmts.push(db.prepare(`INSERT OR IGNORE INTO refs (source_result_id, source_proof_id, target_tag) SELECT ?, NULL, ? WHERE ${stillR}`).bind(r.id, t, ...k));
    }
  }
  for (const p of ps.results as { id: number; result_id: number; body_tex: string }[]) {
    const out = renderTex(p.body_tex, macros);
    const k = [p.id, p.body_tex];
    stmts.push(renderCacheUpdate(db, "proofs", p.id, p.body_tex, out));
    stmts.push(db.prepare(`DELETE FROM refs WHERE source_proof_id = ? AND ${stillP}`).bind(p.id, ...k));
    for (const t of new Set(out.refs)) {
      stmts.push(db.prepare(`INSERT OR IGNORE INTO refs (source_result_id, source_proof_id, target_tag) SELECT ?, ?, ? WHERE ${stillP}`).bind(p.result_id, p.id, t, ...k));
    }
  }
  for (const [table, rows] of [["sections", ss.results], ["parts", parts.results]] as const) {
    for (const s of rows as { id: number; intro_tex: string }[]) {
      stmts.push(renderCacheUpdate(db, table, s.id, s.intro_tex, renderTex(s.intro_tex, macros)));
    }
  }
  if (stmts.length) await db.batch(stmts);
  return { results: rs.results.length, proofs: ps.results.length };
}
