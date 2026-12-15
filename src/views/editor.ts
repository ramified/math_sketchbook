import { html, raw, type SafeHtml } from "../html.ts";
import { type Ctx, type Entry, bookSections, fillRefs, introHtml, refLabel, titleHtml, typeName } from "../book.ts";
import { escapeHtml, renderTex } from "../latex.ts";
import { loadAliasContext, resultLockRevision, sectionLockRevision } from "../store.ts";
import { isTag } from "../tags.ts";
import {
  RESULT_TYPES, PROOF_STATUSES, GENERATORS, STATUS_BADGES, UNDERSTANDING_LEVELS, UNDERSTANDING_LABELS,
  REMARK_STATUSES, REMARK_STATUS_LABELS, type PartRow, type ProofRow, type Remark, type RemarkField, type RenderedRemark, type ResultRow, type SectionRow,
  type UnderstandingLevel, type User,
} from "../types.ts";
import { layout } from "./layout.ts";
import { entryHeading, resultBlock } from "./reader.ts";

const resultTypeOptions = RESULT_TYPES.map((type) => ({ value: type, label: typeName(type) }));
const understandingOptions = UNDERSTANDING_LEVELS.map((value) => ({ value, label: UNDERSTANDING_LABELS[value] }));

function page(ctx: Ctx, title: string, body: SafeHtml, opts?: { foldDrafts?: boolean; pinboard?: boolean }): string {
  if (ctx.user && title !== "Editor") body = html`<p class="muted">Logged in as <strong>${ctx.user.email}</strong>.</p>${body}`;
  return layout({ title: `${title} — editor`, bookTitle: ctx.settings.book_title ?? "Notes", body, editor: true, ...opts });
}

/** Embed data for editor.js safely inside a <script type="application/json">. */
function jsonScript(id: string, data: unknown): SafeHtml {
  const s = JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  return raw(`<script type="application/json" id="${id}">${s}</script>`);
}

const lockNotice = html`<div class="edit-lock-notice notice" hidden>
  <div role="status"></div>
  <label hidden>Unsaved text
    <textarea readonly rows="4" spellcheck="false"></textarea>
  </label>
  <button type="button" class="edit-lock-reload" hidden>Reload</button>
</div>`;

function options<T extends string | number>(items: readonly { value: T; label: string; partId?: number | null }[], selected: T | undefined): SafeHtml[] {
  return items.map((i) => html`<option value="${i.value}"${i.value === selected ? raw(" selected") : ""}${i.partId === undefined ? "" : html` data-part-id="${i.partId ?? ""}"`}>${i.label}</option>`);
}

function partOptions(ctx: Ctx, selected: number | null): SafeHtml[] {
  return options([
    ...ctx.book.parts.map((p) => ({ value: String(p.id), label: p.title, partId: p.id })),
    { value: "", label: "No book", partId: null },
  ], selected === null ? "" : String(selected));
}

export function editorLabel(ctx: Ctx, entry: Entry, label = entry.label): string {
  if (!ctx.book.parts.length || entry.kind === "part") return label;
  const part = ctx.book.parts.find((p) => p.id === entry.partId);
  return `${part ? part.shortTitle || part.title : "Other chapters"} · ${label}`;
}

function texPair(name: string, value: string, rows = 8, label = "", anchor?: string): SafeHtml {
  return html`<div class="tex-pair"${anchor ? html` id="${anchor}"` : ""}>
  <label class="tex-label">${label}</label>
  <div class="tex-source">
    <textarea name="${name}" aria-label="${label}" rows="${rows}" spellcheck="false" data-preview>
${value}</textarea>
    <button type="button" class="tex-resize" aria-label="Resize source box with the up and down arrow keys" title="Resize source box" hidden></button>
    <button type="button" class="remark-selection" hidden>+ Remark for AI</button>
  </div>
  <div class="preview" aria-live="polite"></div>
  <ul class="preview-warnings"></ul>
</div>`;
}

function editorNavigation(ctx: Ctx, entries: Entry[], tag: string, url: (entry: Entry) => string, unit = ""): SafeHtml {
  const index = entries.findIndex((entry) => entry.tag === tag);
  if (index < 0 || entries.length < 2) return html``;
  const link = (entry: Entry | undefined, direction: "prev" | "next") => {
    if (!entry) return html`<span></span>`;
    const label = editorLabel(ctx, entry, entry.kind === "result" ? entry.label : entry.number);
    return html`<a href="${url(entry)}" data-edit-direction="${direction}">${direction === "prev" ? "← Previous" : "Next"}${unit ? " " + unit : ""}: ${label}${entry.title ? html` ${raw(titleHtml(ctx, entry.title, entry.partId))}` : ""}${direction === "next" ? " →" : ""}</a>`;
  };
  return html`<nav class="prevnext editor-prevnext" aria-label="Editor navigation">${link(entries[index - 1], "prev")}${link(entries[index + 1], "next")}</nav>`;
}

function sectionNavigation(ctx: Ctx, s: SectionRow, read = false): SafeHtml {
  const partId = ctx.book.byTag.get(s.tag)?.partId ?? null;
  const entries = s.kind === "chapter" ? ctx.book.chaptersOf.get(partId) ?? [] : bookSections(ctx.book, partId);
  return editorNavigation(ctx, entries, s.tag,
    (entry) => `/edit/section/${entry.tag}${read ? "/read" : ""}`, s.kind);
}

function readSectionLink(tag: string, resultTag?: string): SafeHtml {
  return html`<a class="edit-link" href="/edit/section/${tag}/read${resultTag ? "#" + resultTag : ""}">Read whole section</a>`;
}

const remarksHeading = "Remarks for AI (private)";
const remarkStatusLabels = { ...REMARK_STATUS_LABELS, parked: "Parked — for later" };

function remarkAnchor(tag: string, field: RemarkField, proofId: number | null = null): string {
  if (field === "general") return tag;
  if (field === "intro") return "section-intro";
  return `${tag}-${field}${proofId === null ? "" : "-" + proofId}`;
}

// Recognize math before words and references so a tag inside math stays part of the formula.
const remarkTokens = new RegExp([
  /(?<display>\$\$(?:\\[\s\S]|[^\\])*?\$\$|\\\[(?:\\[\s\S]|[^\\])*?\\\])/,
  /(?<inline>\$(?!\$)(?:\\[\s\S]|[^\\$])*\$|\\\((?:\\[\s\S]|[^\\])*?\\\))/,
  /\\ref\{(?<ref>[^{}\r\n]*)\}/,
  /(?<eqref>\\eqref\{[^{}\r\n]*\})/,
  /\\hyperref\[(?<target>[^\]\r\n]*)\]\{(?<words>(?:[^{}]|\{[^{}]*\})*)\}/,
  /\\[$\\]|\$\$?(?:(?!\\[[(])[^$\r\n])*/,
  /(?<word>[\p{L}\p{N}\p{M}_]+)/u,
].map((pattern) => pattern.source).join("|"), "gu");

function renderRemarkBody(ctx: Ctx, source: string, aliases: ReadonlyMap<string, string>, partId?: number | null): string {
  let end = 0;
  let out = "";
  for (const match of source.matchAll(remarkTokens)) {
    const [token] = match;
    const { display, inline, ref, eqref, target, words, word } = match.groups!;
    out += escapeHtml(source.slice(end, match.index));
    end = match.index + token.length;
    if (eqref) {
      out += fillRefs(renderTex(eqref, ctx.macros).html.slice(3, -4), ctx.book, partId);
      continue;
    }
    if (display || inline) {
      const rendered = renderTex(token, ctx.macros, { editorPreview: true });
      if (!rendered.warnings.length) {
        const math = fillRefs(rendered.html, ctx.book, partId);
        if (display && rendered.html.startsWith('<div class="math-display"><span class="katex-display">')) {
          out += math;
          continue;
        }
        if (inline && rendered.html.startsWith('<p><span class="katex">') && rendered.html.endsWith("</p>")) {
          out += math.slice(3, -4);
          continue;
        }
      }
    } else {
      const reference = ref ?? target;
      const key = reference ?? (word && isTag(word) ? word : "");
      const entry = ctx.book.byTag.get(reference === undefined ? key : aliases.get(key) ?? key);
      if (entry) {
        const label = refLabel(ctx.book, entry, partId);
        const tooltip = entry.title && entry.kind !== "part" ? `${label} — ${entry.title}` : label;
        out += html`<a href="/tag/${entry.tag}" target="_blank" rel="noopener" title="${tooltip}">${words ?? (ref === undefined ? token : label)}</a>`.value;
        continue;
      }
    }
    out += escapeHtml(token);
  }
  return out + escapeHtml(source.slice(end));
}

export async function renderRemarks(ctx: Ctx, remarks: Remark[]): Promise<RenderedRemark[]> {
  if (!remarks.length) return [];
  const { aliasToTag } = await loadAliasContext(ctx.db);
  return remarks.map((remark) => {
    const tag = remark.target_tag;
    const entry = ctx.book.byTag.get(tag);
    const kind = entry?.kind === "result" ? "result" : "section";
    const field = remark.field === "general" && kind === "section" ? "intro" : remark.field;
    return {
      ...remark,
      target_label: entry ? `${editorLabel(ctx, entry)} — ${tag}` : tag,
      target_href: `/edit/${kind}/${tag}#remark-${remark.id}`,
      target_anchor: remarkAnchor(tag, field, remark.proof_id),
      messages: remark.messages.map((message) => ({ ...message, body_html: renderRemarkBody(ctx, message.body, aliasToTag, entry?.partId) })),
    };
  });
}

function remarkActions(remark?: Remark): SafeHtml {
  const awaiting = !remark?.parked && (remark?.status === "done" || remark?.status === "wontfix");
  const buttonClass = awaiting ? raw(' class="primary"') : "";
  return html`<div class="remark-actions">
    <button type="button" data-remark-action="close"${buttonClass}${!remark || remark.parked || remark.status === "closed" ? raw(" hidden") : ""}>${awaiting ? "Satisfied, close" : "Close"}</button>
    <button type="button" data-remark-action="continue"${buttonClass}>Reply</button>
    <details class="remark-more">
      <summary>More ▾</summary>
      <div class="remark-more-items">
        <button type="button" class="remark-park" data-remark-action="${remark?.parked ? "unpark" : "park"}">${remark?.parked ? "Send to AI" : "Park for later"}</button>
        <button type="button" data-remark-action="correct">Correct original note</button>
        <button type="button" data-remark-action="delete" class="danger">Delete</button>
      </div>
    </details>
    <span class="remark-status" role="status"></span>
  </div>`;
}

function remarkTemplates(): SafeHtml {
  return html`${jsonScript("remark-status-labels", remarkStatusLabels)}
  <template class="remark-form-template">
    <div class="remark-form">
      <label><span class="remark-form-label"></span> <textarea class="remark-note-input" rows="3" maxlength="20000"></textarea></label>
      <div class="remark-actions">
        <button type="button" data-remark-action="save">Save</button>
        <button type="button" data-remark-action="cancel">Cancel</button>
        <span class="remark-status" role="status"></span>
      </div>
    </div>
  </template>
  <template class="remark-message-template">${remarkMessage()}</template>`;
}

function remarkMessage(message?: RenderedRemark["messages"][number]): SafeHtml {
  const author = message?.author === "ai" ? "AI" : message?.created_by && message.created_by !== "admin" ? message.created_by : "Editor";
  return html`<li class="remark-message" data-author="${message?.author ?? ""}">
    <div class="remark-meta"><span class="remark-author">${message ? author : ""}</span>
      <time datetime="${message ? message.created_at.replace(" ", "T") + "Z" : ""}">${message ? message.created_at + " UTC" : ""}</time></div>
    <div class="remark-message-body">${message ? raw(message.body_html) : ""}</div>
  </li>`;
}

function remarksPanel(tag: string, kind: "result" | "section" | "read"): SafeHtml {
  const target = kind === "read" ? html`data-section="${tag}"` : html`data-tag="${tag}"`;
  return html`<section id="ai-remarks" class="remarks-panel" data-kind="${kind}" ${target}>
  <h2>${remarksHeading}</h2>
  <p class="remark-status" role="status"></p>
  <ul class="remarks-list"></ul>
  <form class="general-remark">
    <label>General remark <textarea name="note" rows="3" maxlength="20000" required></textarea></label>
    <button type="submit">Add remark</button>
    <span class="remark-status" role="status"></span>
  </form>
  <template class="remark-row-template"><li class="remark-row">
    <div class="remark-meta"><span class="remark-field"></span> <span class="remark-badge"></span> <span class="remark-lost" hidden>Anchor lost</span></div>
    <pre class="remark-quote" hidden></pre>
    <ol class="remark-thread"></ol>
    ${remarkActions()}
  </li></template>
  ${remarkTemplates()}
</section>`;
}

export function remarksPage(ctx: Ctx, remarks: RenderedRemark[], status: string, chapter: string, part: string): string {
  const chapterOptions = (chapters: Entry[]) => options(chapters.map((ch) => ({ value: ch.tag, label: `${ch.number} ${ch.title}` })), chapter);
  const group = (id: number | null, label: string) => {
    const chapters = ctx.book.chaptersOf.get(id) ?? [];
    return chapters.length ? html`<optgroup label="${label}">${chapterOptions(chapters)}</optgroup>` : "";
  };
  return page(ctx, "Remarks for AI", html`<h1>${remarksHeading}</h1>
<form class="remark-filters" method="get" action="/edit/remarks">
  <label>Status <select name="status">${options([
    { value: "active", label: "Waiting or ready for review" }, { value: "review", label: "Ready for review" },
    { value: "all", label: "All statuses" },
    ...REMARK_STATUSES.map((value) => ({ value, label: REMARK_STATUS_LABELS[value] })),
    { value: "parked", label: "Parked" },
  ], status)}</select></label>
  ${ctx.book.parts.length ? html`<label>Book <select name="part">${options([
    { value: "", label: "All books" }, ...ctx.book.parts.map((p) => ({ value: p.tag, label: p.title })),
  ], part)}</select></label>` : ""}
  <label>Chapter <select name="chapter">${options([{ value: "", label: "All chapters" }], chapter)}
    ${ctx.book.parts.length ? html`${ctx.book.parts.map((p) => group(p.id, p.title))}${group(null, "Other chapters")}` : chapterOptions(ctx.book.chapters)}
  </select></label>
  <button type="submit">Filter</button>
</form>
<section id="remarks-overview" data-status="${status}">
<p class="muted remark-empty"${remarks.length ? raw(" hidden") : ""}>No remarks match these filters.</p>
<ul class="remarks-list">${remarks.map((remark) => {
    const entry = ctx.book.byTag.get(remark.target_tag);
    const badge = remark.parked ? "parked" : remark.status;
    return html`<li class="remark-row${remark.parked ? " parked" : ""}" id="remark-${remark.id}" data-id="${remark.id}">
  <div class="remark-meta">
    <a href="${remark.target_href}">${remark.target_label}</a> · ${remark.field}${remark.proof_id === null ? "" : ` #${remark.proof_id}`}
    ${entry?.title ? html` · ${raw(titleHtml(ctx, entry.title, entry.partId))}` : ""}
    <span class="remark-badge" data-status="${badge}">${remarkStatusLabels[badge]}</span>
    ${remark.anchor_ok ? "" : html`<span class="remark-lost">Anchor lost</span>`}
  </div>
  ${remark.quote ? html`<pre class="remark-quote">${remark.quote}</pre>` : ""}
  <ol class="remark-thread">${remarkMessage(remark.messages.at(-1))}</ol>
  ${remarkActions(remark)}
</li>`;
  })}</ul>
${remarkTemplates()}
</section>`);
}

function markAll(tag: string, kind: "chapter" | "section"): SafeHtml {
  return html`<select class="mark-understanding" data-container="${tag}" data-kind="${kind}" aria-label="Mark all results in this ${kind}">
    <option value="">Mark all…</option>${options(understandingOptions, undefined)}
  </select>`;
}

export function dashboardPage(ctx: Ctx, user: User): string {
  const typeOpts = options(resultTypeOptions, "lemma");
  const chapters = (entries: Entry[]) => entries.map((ch) => {
    const sections = ctx.book.sectionsOf.get(ch.id) ?? [];
    const counts = { clear: 0, partial: 0, unclear: 0 };
    for (const s of sections) {
      for (const r of ctx.book.resultsOf.get(s.id) ?? []) counts[r.understanding ?? "unclear"]++;
    }
    return html`<li class="toc-chapter">
  <span class="num">${ch.number}</span> ${raw(titleHtml(ctx, ch.title, ch.partId))} <a class="edit-link" href="/edit/section/${ch.tag}">edit</a>
  <div class="understanding-controls">
    <span class="understanding-counts">understood <span data-count="clear">${counts.clear}</span> · partly <span data-count="partial">${counts.partial}</span> · not yet <span data-count="unclear">${counts.unclear}</span></span>
    ${markAll(ch.tag, "chapter")}
    <span class="understanding-status" role="status"></span>
  </div>
  <ol>${sections.map(
    (s) => html`<li class="toc-section"><div class="toc-section-head"><span class="row-main"><span class="num">${s.number}</span> ${raw(titleHtml(ctx, s.title, s.partId))} <a class="edit-link" href="/edit/section/${s.tag}">edit</a> ${readSectionLink(s.tag)}</span>
    ${markAll(s.tag, "section")}</div>
    <ul class="toc-results">${(ctx.book.resultsOf.get(s.id) ?? []).map(
      (r) => html`<li><button type="button" class="u-dot" data-level="${r.understanding ?? "unclear"}" title="${UNDERSTANDING_LABELS[r.understanding ?? "unclear"]} (click to change)" aria-label="Change understanding of ${r.label} (${r.tag}): ${UNDERSTANDING_LABELS[r.understanding ?? "unclear"]}"></button><span class="row-main"><a href="/edit/result/${r.tag}">${r.label}${r.title ? html` (${raw(titleHtml(ctx, r.title, r.partId))})` : ""}</a> <code>${r.tag}</code>${r.hidden ? html` <em>(hidden)</em>` : ""}${r.listed ? "" : html` <em>(unlisted)</em>`}</span>
        <select class="mark-understanding" data-result="${r.tag}" data-saved="${r.understanding ?? "unclear"}" aria-label="Understanding for ${r.label} (${r.tag})">${options(understandingOptions, r.understanding ?? "unclear")}</select></li>`,
    )}</ul>
    <form class="inline-form" data-create="/api/edit/new-result">
      <input type="hidden" name="section_id" value="${s.id}">
      <select name="type" aria-label="type">${typeOpts}</select> <button type="submit">+ New result here</button>
    </form></li>`,
  )}</ol>
  <form class="inline-form" data-create="/api/edit/new-section">
    <input type="hidden" name="kind" value="section"><input type="hidden" name="parent_id" value="${ch.id}">
    <input name="title" placeholder="New section title" aria-label="New section title"> <button type="submit">+ New section</button>
  </form></li>`;
  });
  const other = ctx.book.chaptersOf.get(null) ?? [];
  return page(ctx, "Editor", html`<h1>Editor</h1>
<p>Logged in as <strong>${user.email}</strong> (${user.role}). Content saves publish immediately and appear in the history.</p>
<form method="post" action="/logout" class="inline-form"><button type="submit">Log out</button></form>
<p><a href="/edit/settings">Book settings</a></p>
${ctx.macroError ? html`<p class="warning">Macro file error: ${ctx.macroError}</p>` : ""}
<button type="button" class="understanding-toggle" aria-controls="edit-toc" aria-pressed="false">Change understanding</button>
<nav class="toc edit-toc" id="edit-toc">${ctx.book.parts.length ? html`
  ${ctx.book.parts.map((p) => html`<h2><a href="/edit/part/${p.tag}">${p.title}</a></h2><ol>${chapters(ctx.book.chaptersOf.get(p.id) ?? [])}</ol>`)}
  ${other.length ? html`<h2>Other chapters</h2><ol>${chapters(other)}</ol>` : ""}
` : html`<ol>${chapters(ctx.book.chapters)}</ol>`}</nav>
<form class="inline-form" data-create="/api/edit/new-part">
  <input name="title" placeholder="New book title" aria-label="New book title"> <button type="submit">+ New book</button>
</form>
<form class="inline-form" data-create="/api/edit/new-section">
  <input type="hidden" name="kind" value="chapter">
  <label>Book <select name="part_id">${partOptions(ctx, ctx.book.parts[0]?.id ?? null)}</select></label>
  <input name="title" placeholder="New chapter title" aria-label="New chapter title"> <button type="submit">+ New chapter</button>
</form>`);
}

export interface RestoreInfo {
  revisionId: number;
  revision: number;
  entity: "result" | "proof";
  snapshot: Record<string, unknown>;
  proofId?: number;
}

export function resultEditPage(ctx: Ctx, r: ResultRow, proofs: ProofRow[], aliases: string[], restore: RestoreInfo | null): string {
  const e = ctx.book.byTag.get(r.tag);
  // restore = pre-fill the form from an old revision (nothing is saved until you press Save)
  let type = r.type, title = r.title, statement = r.statement_tex;
  let restoredUnderstanding: UnderstandingLevel | undefined;
  const proofForms: { p: Partial<ProofRow>; restored?: boolean }[] = proofs.map((p) => ({ p }));
  if (restore?.entity === "result") {
    const s = restore.snapshot;
    type = (s.type as ResultRow["type"]) ?? type;
    title = (s.title as string) ?? title;
    statement = (s.statement_tex as string) ?? statement;
    restoredUnderstanding = s.understanding as UnderstandingLevel | undefined;
  } else if (restore?.entity === "proof") {
    const s = restore.snapshot as Partial<ProofRow>;
    const restored = {
      body_tex: s.body_tex ?? "", status: s.status ?? "polishing", generated_by: s.generated_by ?? "human",
      generator_detail: s.generator_detail ?? null, reviewed_by: s.reviewed_by ?? null,
      ...(s.understanding === undefined ? {} : { understanding: s.understanding }),
    };
    const i = proofForms.findIndex((f) => f.p.id === restore.proofId);
    if (i >= 0) proofForms[i] = { p: { ...proofForms[i].p, ...restored }, restored: true };
    else proofForms.push({ p: restored, restored: true });
  }

  const orderedSections = bookSections(ctx.book);
  const sections = orderedSections.map((s) => ({
    id: s.id,
    label: editorLabel(ctx, s, `${s.number} ${s.title}`),
    partId: s.partId,
    entries: (ctx.book.resultsOf.get(s.id) ?? []).map((x) => ({ id: x.id, label: x.label + (x.title ? ` (${x.title})` : "") })),
  }));
  const orderedResults = orderedSections.flatMap((s) => ctx.book.resultsOf.get(s.id) ?? []);
  const nav = editorNavigation(ctx, orderedResults, r.tag, (entry) => `/edit/result/${entry.tag}`);
  const parent = ctx.book.sectionById.get(r.section_id);

  return page(ctx, `Edit ${r.tag}`, html`
<p class="breadcrumb"><a href="/edit">Editor</a> › <span data-pin-label>${e ? editorLabel(ctx, e) : r.tag}</span> <span class="pin-tagwrap" data-pin-result="${r.tag}"><code>${r.tag}</code></span>
 · <a href="/tag/${r.tag}" target="_blank" rel="noopener">public page ↗</a> · <a href="/edit/history/${r.tag}">history</a>
 ${parent ? html` · ${readSectionLink(parent.tag, r.tag)}` : ""}</p>
${nav}
${restore ? html`<p class="notice">Form pre-filled from revision ${restore.revision} (${restore.entity}). Review it, then press <strong>Save &amp; publish</strong> to restore — or <a href="/edit/result/${r.tag}">discard</a>.</p>` : ""}
${jsonScript("position-data", sections)}
<form id="edit-form" data-save-url="/api/edit/result/${r.tag}" data-public-url="/tag/${r.tag}" data-preview-tag="${r.tag}"
  data-lock-target="result:${r.id}" data-lock-revision="${resultLockRevision(r, proofs)}"${restore ? raw(" data-restored") : ""}>
  <input type="hidden" name="revision" value="${r.revision}">
  <div class="meta-grid">
    <label>Type <select name="type">${options(resultTypeOptions, type)}</select></label>
    <label>Title <input name="title" value="${title}" placeholder="optional, LaTeX allowed"></label>
    <label>Section <select name="section_id" data-position-container data-current="${r.section_id}" data-unit="section">${options(sections.map((s) => ({ value: s.id, label: s.label, partId: s.partId })), r.section_id)}</select></label>
    <label>Position <select name="place_after" data-self="${r.id}"><option value="keep">(keep current position)</option></select></label>
    <label class="checkbox"><input type="checkbox" name="listed"${r.listed ? raw(" checked") : ""}> Listed in its section and numbered
      <small>Untick for a small definition that readers reach only by clicking a link, e.g. <code>\\hyperref[TAG]{Dirichlet character}</code>.</small></label>
    <label>Understanding <select name="understanding" data-current="${r.understanding}"${restoredUnderstanding ? raw(" data-restore") : ""}>${options(understandingOptions, restoredUnderstanding ?? r.understanding)}</select></label>
    <label class="span2">Readable aliases <input name="aliases" value="${aliases.join(", ")}" placeholder="e.g. dirichlet-orthogonality (comma separated)">
      <small>Write <code>\\ref{alias}</code> anywhere; on save it is replaced by <code>\\ref{TAG}</code>. To link your own words, write <code>\\hyperref[alias]{words}</code>.</small></label>
  </div>
  ${texPair("statement_tex", statement, 8, "Statement", remarkAnchor(r.tag, "statement"))}
  <h2>Proofs</h2>
  <div id="proofs">${proofForms.map((f) => proofFieldset(r.tag, f.p, f.restored))}</div>
  <button type="button" id="add-proof">+ Add proof</button>
  <template id="proof-template">${proofFieldset(r.tag, { status: "polishing", generated_by: "human" })}</template>
  <div class="save-bar">
    ${lockNotice}
    <button type="submit" class="primary">Save &amp; publish</button> <span id="save-status" role="status"></span>
    <small>Ctrl+S also saves.</small>
  </div>
  <ul id="save-warnings" class="warnings"></ul>
</form>
${remarksPanel(r.tag, "result")}
${nav}`, { pinboard: true });
}

function proofFieldset(tag: string, p: Partial<ProofRow>, restored = false): SafeHtml {
  return html`<fieldset class="proof-edit${restored ? " restored" : ""}"${p.id ? html` id="${remarkAnchor(tag, "proof", p.id)}" data-id="${p.id}" data-revision="${p.revision}"` : ""}>
  <legend>Proof ${p.id ? html`<small>#${p.id}</small>` : html`<small>(new)</small>`}</legend>
  <div class="meta-grid">
    <label>Status <select name="status">${options(PROOF_STATUSES.map((s) => ({ value: s, label: STATUS_BADGES[s] })), p.status)}</select></label>
    <label>Understanding <select name="understanding">${options(understandingOptions, p.understanding ?? "unclear")}</select></label>
    <label>Written by <select name="generated_by">${options(GENERATORS.map((g) => ({ value: g, label: g })), p.generated_by)}</select></label>
    <label>Generator detail <input name="generator_detail" value="${p.generator_detail ?? ""}" placeholder="e.g. model name"></label>
    <label>Reviewed by <input name="reviewed_by" value="${p.reviewed_by ?? ""}"></label>
  </div>
  ${texPair("body_tex", p.body_tex ?? "", 10, "Proof")}
  <div class="proof-actions">
    <button type="button" data-move="-1">↑</button> <button type="button" data-move="1">↓</button>
    <button type="button" class="danger" data-remove>Remove this proof</button>
  </div>
</fieldset>`;
}

export function sectionEditPage(ctx: Ctx, s: SectionRow): string {
  const chapters = ctx.book.chapters;
  const chapter = s.kind === "chapter";
  const positionEntry = (entry: Entry) => ({ id: entry.id, label: `${entry.number} ${entry.title}` });
  const groups = chapter
    ? [...ctx.book.chaptersOf].map(([id, entries]) => ({ id, entries: entries.map(positionEntry) }))
    : chapters.map(({ id }) => ({ id, entries: (ctx.book.sectionsOf.get(id) ?? []).map(positionEntry) }));
  const e = ctx.book.byTag.get(s.tag);
  const nav = sectionNavigation(ctx, s);
  return page(ctx, `Edit ${s.tag}`, html`
<p class="breadcrumb"><a href="/edit">Editor</a> › <span data-pin-label>${e ? editorLabel(ctx, e) : s.tag}</span> <code>${s.tag}</code> · <a href="/tag/${s.tag}" target="_blank" rel="noopener">public page ↗</a> · ${readSectionLink(s.tag)}</p>
${nav}
${jsonScript("position-data", groups)}
<form id="edit-form" data-save-url="/api/edit/section/${s.tag}" data-public-url="/tag/${s.tag}" data-preview-tag="${s.tag}"
  data-lock-target="section:${s.id}" data-lock-revision="${sectionLockRevision(s)}">
  <input type="hidden" name="revision" value="${s.revision}">
  <div class="meta-grid">
    <label class="span2">Title <input name="title" value="${s.title}"></label>
    ${chapter
      ? html`<label>Book <select name="part_id" data-position-container data-current="${s.part_id ?? ""}" data-unit="book">${partOptions(ctx, s.part_id)}</select></label>
      <label class="checkbox"><input type="checkbox" name="appendix"${s.appendix ? raw(" checked") : ""}> Appendix (numbered A, B, …)</label>`
      : html`<label>Chapter <select name="parent_id" data-position-container data-current="${s.parent_id}" data-unit="chapter">${options(chapters.map((c) => ({
          value: c.id, label: editorLabel(ctx, c, `${c.number} ${c.title}`), partId: c.partId,
        })), s.parent_id ?? undefined)}</select></label>`}
    <label>Position <select name="place_after" data-self="${s.id}"><option value="keep">(keep current position)</option></select></label>
  </div>
  ${texPair("intro_tex", s.intro_tex, 6, "Introduction", remarkAnchor(s.tag, "intro"))}
  <div class="save-bar">${lockNotice}<button type="submit" class="primary">Save &amp; publish</button> <span id="save-status" role="status"></span></div>
  <ul id="save-warnings" class="warnings"></ul>
</form>
${remarksPanel(s.tag, "section")}
${nav}`, { pinboard: true });
}

export function partEditPage(ctx: Ctx, part: PartRow): string {
  return page(ctx, `Edit ${part.title}`, html`
<p class="breadcrumb"><a href="/edit">Editor</a> › ${part.title} <code>${part.tag}</code>
 · <a href="/tag/${part.tag}" target="_blank" rel="noopener">public page ↗</a> · <a href="/edit/history/${part.tag}">history</a></p>
<h1>Edit book</h1>
<form id="edit-form" data-save-url="/api/edit/part/${part.tag}" data-public-url="/tag/${part.tag}" data-preview-tag="${part.tag}"
  data-lock-target="part:${part.id}" data-lock-revision="${part.revision}">
  <input type="hidden" name="revision" value="${part.revision}">
  <div class="meta-grid">
    <label>Title <input name="title" value="${part.title}"></label>
    <label>Short title <input name="short_title" value="${part.short_title}"></label>
    <label class="span2">Description <input name="description" value="${part.description}"></label>
    <label>Position <select name="place_after">
      <option value="keep">(keep current position)</option><option value="start">At the beginning</option>
      ${ctx.book.parts.filter((p) => p.id !== part.id).map((p) => html`<option value="${p.id}">After ${p.title}</option>`)}
    </select></label>
  </div>
  ${texPair("intro_tex", part.intro_tex, 6, "Introduction")}
  <div class="save-bar">${lockNotice}<button type="submit" class="primary">Save &amp; publish</button> <span id="save-status" role="status"></span></div>
  <ul id="save-warnings" class="warnings"></ul>
</form>`);
}

function readingBlock(tag: string, field: "intro" | "statement" | "proof", tex: string, revision: number, rendered: string, lockTarget: string, proofId: number | null = null): SafeHtml {
  const label = { intro: "Introduction", statement: "Statement", proof: "Proof" }[field];
  return html`<div class="reading-block" data-block="${field}" data-pin-tag="${tag}"${field === "intro" ? "" : html` id="${remarkAnchor(tag, field, proofId)}"`}>
  <div class="reading-view">
    <div class="reading-controls">
      <button type="button" class="reading-edit" aria-label="Edit ${label}">Edit</button>
      <button type="button" class="remark-selection" hidden>+ Remark for AI</button>
    </div>
    <div class="reading-rendered">${rendered ? raw(rendered) : html`<p class="muted">(empty)</p>`}</div>
  </div>
  <p class="reading-status" role="status"></p>
  <ul class="reading-warnings warnings"></ul>
  ${jsonScript(`block-${tag}-${field}${proofId === null ? "" : "-" + proofId}`, { tex, revision, target_tag: tag, field, proof_id: proofId, label, lockTarget })}
</div>`;
}

export async function sectionReadPage(ctx: Ctx, s: SectionRow, results: ResultRow[], proofsBy: Map<number, ProofRow[]>): Promise<string> {
  const e = ctx.book.byTag.get(s.tag);
  const unfolded = { ...ctx, settings: { ...ctx.settings, fold_drafts: "0" } };
  const nav = sectionNavigation(ctx, s, true);
  const blocks = [];
  const revisions = { [`section:${s.id}`]: sectionLockRevision(s) };
  for (const r of results) {
    const lockTarget = `result:${r.id}`;
    const proofs = proofsBy.get(r.id) ?? [];
    revisions[lockTarget] = resultLockRevision(r, proofs);
    blocks.push(await resultBlock(unfolded, r, proofs, "page", (rendered, proof) =>
      proof
        ? readingBlock(r.tag, "proof", proof.body_tex, proof.revision, rendered, lockTarget, proof.id)
        : readingBlock(r.tag, "statement", r.statement_tex, r.revision, rendered, lockTarget),
    ));
  }
  const children = ctx.book.sectionsOf.get(s.id) ?? [];
  const entries = ctx.book.resultsOf.get(s.id) ?? [];
  const label = e ? editorLabel(ctx, e) : s.tag;
  return page(ctx, `Read ${label}`, html`
<p class="breadcrumb"><a href="/edit">Editor</a> › <a href="/edit/section/${s.tag}">Edit ${label}</a> <code>${s.tag}</code></p>
<h1><span class="num">${e?.number ?? ""}</span> ${raw(titleHtml(ctx, s.title, e?.partId))}</h1>
${nav}
<nav class="reading-toc" aria-label="Section contents">
  <ul>
    <li><a href="#section-intro">Introduction</a></li>
    ${children.map((section) => html`<li><a href="/edit/section/${section.tag}/read">${section.number} ${raw(titleHtml(ctx, section.title, section.partId))}</a></li>`)}
    ${entries.map((entry) => html`<li><a href="#${entry.tag}">${entryHeading(ctx, entry)}</a></li>`)}
    <li><a href="#ai-remarks">Remarks for AI</a></li>
  </ul>
</nav>
<div class="whole-section">
  <div class="intro" id="section-intro">${readingBlock(s.tag, "intro", s.intro_tex, s.revision, await introHtml(unfolded, s), `section:${s.id}`)}</div>
  ${blocks}
</div>
${jsonScript("reading-lock-revisions", revisions)}
<template id="reading-edit-template">
  <form class="reading-form">
    ${texPair("tex", "")}
    ${lockNotice}
    <button type="submit" class="primary">Save</button>
    <button type="button" class="reading-cancel">Cancel</button>
    <span class="save-status" role="status"></span>
  </form>
</template>
${remarksPanel(s.tag, "read")}
${nav}`, { foldDrafts: false, pinboard: true });
}

export function settingsPage(ctx: Ctx, rows: { key: string; value: string; revision: number }[]): string {
  const get = (k: string) => rows.find((r) => r.key === k) ?? { key: k, value: "", revision: 1 };
  const form = (key: string, label: string, field: SafeHtml, help: SafeHtml | string = "") => html`
<form class="setting-form" data-save-url="/api/edit/setting" data-key="${key}" data-lock-target="setting:${key}" data-lock-revision="${get(key).revision}">
  <input type="hidden" name="revision" value="${get(key).revision}">
  <h2>${label}</h2>${help ? html`<p class="muted">${help}</p>` : ""}
  ${field}
  <div class="save-bar">${lockNotice}<button type="submit" class="primary">Save</button> <span class="save-status" role="status"></span> <a href="/edit/history/setting:${key}">history</a></div>
</form>`;
  return page(ctx, "Settings", html`<p class="breadcrumb"><a href="/edit">Editor</a> › Settings</p>
${form("book_title", "Book title", html`<input name="value" value="${get("book_title").value}">`)}
${form("fold_drafts", "Draft folding", html`<label><span><input type="checkbox" name="value"${get("fold_drafts").value === "1" ? raw(" checked") : ""}> Fold rough drafts for readers</span></label>`)}
${form("macros", "Shared macros", html`<textarea name="value" rows="12" spellcheck="false">${get("macros").value}</textarea>`,
    html`One per line: <code>\\newcommand</code>, <code>\\renewcommand</code>, <code>\\def</code>, <code>\\DeclareMathOperator</code>. Used in all math (KaTeX).`)}
${form("bibliography", "Bibliography", html`<textarea name="value" rows="10" spellcheck="false">${get("bibliography").value}</textarea>`,
    html`Entries like <code>\\bibitem{Davenport} H. Davenport, \\emph{Multiplicative Number Theory}.</code> Cite with <code>\\cite{Davenport}</code> or <code>\\cite[Thm.~2]{Davenport}</code>.`)}
<h2>Maintenance</h2>
<p><button type="button" id="rebuild">Re-render everything and rebuild the reference graph</button> <span id="rebuild-status"></span></p>`);
}

export interface HistoryItem {
  id: number;
  entity: string;
  entity_key: string;
  revision: number;
  operation_id: string;
  snapshot_json: string;
  author: string | null;
  created_at: string;
}

export function historyPage(ctx: Ctx, heading: string, items: HistoryItem[], restoreBase: string | null, backUrl: string): string {
  return page(ctx, "History", html`<p class="breadcrumb"><a href="/edit">Editor</a> › <a href="${backUrl}">${heading}</a> › history</p>
<h1>History: ${heading}</h1>
<p class="muted">Newest first.${restoreBase ? " “Load into editor” pre-fills the form with that version; nothing changes until you save." : ""}</p>
<ol class="history">${items.map((it) => {
    const snap = JSON.parse(it.snapshot_json) as Record<string, unknown>;
    const tex = (snap.statement_tex ?? snap.body_tex ?? snap.intro_tex ?? snap.value ?? "") as string;
    const what = it.entity === "proof" ? `proof #${it.entity_key}${snap.deleted ? " (deleted)" : ""}` : it.entity;
    return html`<li><strong>${it.created_at}</strong> · ${what} · revision ${it.revision} · ${it.author ?? "?"}
      ${snap.status ? html` · ${STATUS_BADGES[snap.status as keyof typeof STATUS_BADGES] ?? ""}` : ""}
      ${restoreBase && (it.entity === "result" || it.entity === "proof") ? html` · <a href="${restoreBase}?restore=${it.id}">Load into editor</a>` : ""}
      ${it.entity === "part" ? html`<dl><dt>Title</dt><dd>${snap.title}</dd><dt>Short title</dt><dd>${snap.short_title}</dd>
        <dt>Description</dt><dd>${snap.description}</dd><dt>Position</dt><dd>${snap.position}</dd></dl>` : ""}
      <details><summary>Show source</summary><pre>${tex}</pre></details></li>`;
  })}</ol>`);
}

export function loginPage(ctx: Ctx | null, next: string, error: string | null, individual = false): string {
  return layout({
    title: "Editor login", bookTitle: ctx?.settings.book_title ?? "Notes", pinboard: false,
    body: html`<h1>Editor login</h1>
${error ? html`<p class="warning">${error}</p>` : ""}
<form method="post" action="/login" class="login-form">
  <input type="hidden" name="next" value="${next}">
  ${individual ? html`<label>Nickname <input name="nickname" autocomplete="username" required autofocus></label>
  ` : ""}<label>Password <input type="password" name="password" autocomplete="current-password" required${individual ? "" : " autofocus"}></label>
  <button type="submit">Log in</button>
</form>`,
  });
}

export function errorPage(ctx: Ctx | null, status: number, message: string): string {
  return layout({
    title: "Error", bookTitle: ctx?.settings.book_title ?? "Notes", pinboard: false,
    body: html`<h1>${status === 403 ? "Not allowed" : status === 401 ? "Please log in" : "Error"}</h1><p>${message}</p>`,
  });
}
