import { html, raw, type SafeHtml } from "../html.ts";
import { type Ctx, type Entry, type PartEntry, bookSections, titleHtml, statementHtml, proofHtml, introHtml, readerHtml, refLabel } from "../book.ts";
import type { PartRow, ProofRow, ResultRow, SectionRow } from "../types.ts";
import { parseBibliography, renderTex, stripDraftNotes } from "../latex.ts";
import { layout } from "./layout.ts";

/** A TeX title as plain text for the browser tab: the PDF branch of \texorpdfstring, dashes, no commands. */
function plainTitle(tex: string): string {
  return stripDraftNotes(tex)
    .replace(/\\texorpdfstring\{(?:[^{}]|\{[^{}]*\})*\}\{([^{}]*)\}/g, "$1")
    .replace(/---/g, "\u2014").replace(/--/g, "\u2013").replace(/\\([_&%#])/g, "$1")
    .replace(/\\[a-zA-Z]+\*?/g, "").replace(/[${}]/g, "").replace(/\s+/g, " ").trim();
}

function page(ctx: Ctx, title: string, body: SafeHtml, editorLoginHref?: string, entry?: Entry): string {
  const bookTitle = ctx.settings.book_title ?? "Notes";
  const part = entry && ctx.book.parts.find((p) => p.id === entry.partId);
  return layout({
    title: title ? `${plainTitle(title)} — ${part && part.title !== bookTitle ? plainTitle(part.title) + " — " : ""}${bookTitle}` : bookTitle, bookTitle, body,
    foldDrafts: ctx.settings.fold_drafts === "1", editorLoginHref,
    sidebar: part && entry ? sideToc(ctx, part, entry) : undefined,
  });
}

export function entryHeading(ctx: Ctx, e: Entry): SafeHtml {
  const t = titleHtml(ctx, e.title, e.partId);
  return html`<span class="result-label">${e.label}</span>${t ? html` <span class="result-title">(${raw(t)})</span>` : ""}`;
}

/** One result with its statement and proofs, in a section, on its own page, or in a knowl. */
export async function resultBlock(
  ctx: Ctx, r: ResultRow, proofs: ProofRow[], place: "section" | "page" | "knowl" = "section",
  editBlock?: (rendered: string, proof?: ProofRow) => SafeHtml,
): Promise<SafeHtml> {
  const e = ctx.book.byTag.get(r.tag);
  if (!e) return html``;
  const statement = await statementHtml(ctx, r, e.partId);
  const fold = ctx.settings.fold_drafts === "1";
  const draft = fold && r.understanding === "unclear";
  const sectionFold = fold && place === "section";
  const proofParts: SafeHtml[] = [];
  let i = 0;
  for (const p of proofs) {
    i++;
    const label = proofs.length > 1 ? `Proof ${i}` : "Proof";
    const body = await proofHtml(ctx, p, e.partId, r.tag);
    const draftProof = fold && p.understanding === "unclear";
    const head = html`<span class="proof-label">${label}${draftProof ? " (draft)" : ""}.</span>`;
    const content = html`<div class="proof-body">${editBlock ? editBlock(body, p) : raw(body)}<span class="qed" aria-label="end of proof">∎</span></div>`;
    proofParts.push(
      draftProof || place !== "page"
        ? html`<details class="proof${draftProof ? " draft-proof" : ""}"><summary>${head}</summary>${content}</details>`
        : html`<section class="proof"><div class="proof-head">${head}</div>${content}</section>`,
    );
  }
  const heading = entryHeading(ctx, e);
  const headingLabel = sectionFold
    ? html`<span class="result-heading">${heading}</span>`
    : place === "knowl" ? heading : html`<a class="result-link" href="${editBlock ? "/edit/result/" : "/tag/"}${r.tag}">${heading}</a>`;
  const headingContent = html`
    ${headingLabel}
    <a class="tag-link" href="/tag/${r.tag}" title="Permanent link">${r.tag}</a>
  `;
  const content = html`<div class="statement">${editBlock ? editBlock(statement) : raw(statement)}</div>${proofParts}`;
  return html`<article class="result type-${r.type}${sectionFold && draft ? " draft-hidden" : ""}"${place === "knowl" ? "" : html` id="${r.tag}"`} data-tag="${r.tag}">
  ${sectionFold
    ? html`<details class="draft-result"><summary class="result-head">${headingContent}${draft ? html`<span class="draft-marker">draft</span>` : ""}</summary>${content}</details>`
    : html`<header class="result-head">${headingContent}</header>
      ${draft ? html`<p class="draft-banner">This is still a rough draft and may not read smoothly.</p>` : ""}
      ${content}`}
</article>`;
}

function toc(ctx: Ctx, chapters: Entry[]): SafeHtml {
  return html`<nav class="toc" aria-label="Table of contents"><ol>${chapters.map(
    (ch) => html`<li class="toc-chapter">
  <a href="/tag/${ch.tag}"><span class="num">${ch.number}</span> ${raw(titleHtml(ctx, ch.title, ch.partId))}</a>
  <ol>${(ctx.book.sectionsOf.get(ch.id) ?? []).map(
    (s) => html`<li class="toc-section"><a href="/tag/${s.tag}"><span class="num">${s.number}</span> ${raw(titleHtml(ctx, s.title, s.partId))}</a></li>`,
  )}</ol></li>`,
  )}</ol></nav>`;
}

export function homePage(ctx: Ctx): string {
  const heading = html`<h1>${ctx.settings.book_title ?? "Notes"}</h1>`;
  if (!ctx.book.parts.length) return page(ctx, "", html`${heading}${toc(ctx, ctx.book.chapters)}`);
  const other = ctx.book.chaptersOf.get(null) ?? [];
  return page(ctx, "", html`${heading}
<ul class="book-cards">${ctx.book.parts.map((part) => {
    const count = ctx.book.chaptersOf.get(part.id)?.length ?? 0;
    return html`<li><h2><a href="/tag/${part.tag}">${raw(titleHtml(ctx, part.title))}</a></h2>
      ${part.description ? html`<p>${raw(titleHtml(ctx, part.description))}</p>` : ""}
      <p class="muted">${count} ${count === 1 ? "chapter" : "chapters"}</p></li>`;
  })}</ul>
${other.length ? html`<h2>Other chapters</h2>${toc(ctx, other)}` : ""}`);
}

export async function partPage(ctx: Ctx, part: PartRow): Promise<string> {
  const e = ctx.book.byTag.get(part.tag)!;
  return page(ctx, part.title, html`${breadcrumb(ctx, e)}
<h1>${raw(titleHtml(ctx, part.title))} <a class="tag-link" href="/tag/${part.tag}">${part.tag}</a></h1>
${pageIntroAndResults(ctx, await introHtml(ctx, part))}
${toc(ctx, ctx.book.chaptersOf.get(part.id) ?? [])}`, `/edit/part/${part.tag}`);
}

function sideToc(ctx: Ctx, part: PartEntry, entry: Entry): SafeHtml {
  const section = entry.kind === "result" ? ctx.book.sectionById.get(entry.parentId!) : entry;
  const chapterId = section?.kind === "chapter" ? section.id : section?.parentId;
  const link = (e: Entry) => html`<a href="/tag/${e.tag}"${e.tag === section?.tag ? raw(' aria-current="true"') : ""}><span class="num">${e.number}</span> ${raw(titleHtml(ctx, e.title, e.partId))}</a>`;
  return html`<nav class="toc book-side-toc" aria-label="Book contents">
  <a class="book-side-title" href="/tag/${part.tag}">${raw(titleHtml(ctx, part.title))}</a>
  <ol>${(ctx.book.chaptersOf.get(part.id) ?? []).map((ch) => html`<li><details${ch.id === chapterId ? raw(" open") : ""}>
    <summary>${link(ch)}</summary>
    <ol>${(ctx.book.sectionsOf.get(ch.id) ?? []).map((s) => html`<li>${link(s)}</li>`)}</ol>
  </details></li>`)}</ol>
</nav>`;
}

function breadcrumb(ctx: Ctx, e: Entry): SafeHtml {
  const parts: SafeHtml[] = [html`<a href="/">Contents</a>`];
  const book = e.kind !== "part" && ctx.book.parts.find((p) => p.id === e.partId);
  if (book) parts.push(html`<a href="/tag/${book.tag}">${raw(titleHtml(ctx, book.title))}</a>`);
  const chain: Entry[] = [];
  let cur: Entry | undefined = e.parentId !== null ? ctx.book.sectionById.get(e.parentId) : undefined;
  while (cur) {
    chain.unshift(cur);
    cur = cur.parentId !== null ? ctx.book.sectionById.get(cur.parentId) : undefined;
  }
  for (const c of chain) parts.push(html`<a href="/tag/${c.tag}">${c.number} ${raw(titleHtml(ctx, c.title, c.partId))}</a>`);
  return html`<nav class="breadcrumb">${parts.map((p, i) => (i ? html` › ${p}` : p))}</nav>`;
}

function pageIntroAndResults(ctx: Ctx, intro: string, results: SafeHtml[] = []): SafeHtml {
  const introBody = html`<div class="intro">${raw(intro)}</div>`;
  const hasIntro = intro.trim() !== "";
  if (ctx.settings.fold_drafts !== "1" || (!hasIntro && !results.length)) {
    return html`${introBody}
${results}`;
  }
  return html`<div id="page-folds">
  <div class="fold-controls">
    <button type="button" data-fold-action="expand">Expand all</button>
    <button type="button" data-fold-action="collapse">Collapse all</button>
  </div>
  ${hasIntro ? html`<details class="intro-fold"><summary>Introduction</summary>${introBody}</details>` : ""}
  ${results}
</div>`;
}

export async function chapterPage(ctx: Ctx, ch: SectionRow): Promise<string> {
  const e = ctx.book.byTag.get(ch.tag)!;
  const intro = await introHtml(ctx, ch);
  const secs = ctx.book.sectionsOf.get(ch.id) ?? [];
  return page(ctx, e.label, html`${breadcrumb(ctx, e)}
<h1><span class="num">${e.label}</span> ${raw(titleHtml(ctx, ch.title, e.partId))} <a class="tag-link" href="/tag/${ch.tag}">${ch.tag}</a></h1>
${pageIntroAndResults(ctx, intro)}
<ol class="section-list">${secs.map((s) => html`<li><a href="/tag/${s.tag}"><span class="num">${s.number}</span> ${raw(titleHtml(ctx, s.title, s.partId))}</a></li>`)}</ol>`, `/edit/section/${ch.tag}`, e);
}

export async function sectionPage(ctx: Ctx, s: SectionRow, results: ResultRow[], proofsBy: Map<number, ProofRow[]>): Promise<string> {
  const e = ctx.book.byTag.get(s.tag)!;
  const intro = await introHtml(ctx, s);
  const blocks: SafeHtml[] = [];
  for (const r of results) if (ctx.book.byTag.has(r.tag)) blocks.push(await resultBlock(ctx, r, proofsBy.get(r.id) ?? []));
  const all = bookSections(ctx.book, e.partId);
  const idx = all.findIndex((x) => x.id === s.id);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  return page(ctx, `${e.number} ${s.title}`, html`${breadcrumb(ctx, e)}
<h1><span class="num">${e.number}</span> ${raw(titleHtml(ctx, s.title, e.partId))} <a class="tag-link" href="/tag/${s.tag}">${s.tag}</a></h1>
${pageIntroAndResults(ctx, intro, blocks)}
<nav class="prevnext">
  ${prev ? html`<a href="/tag/${prev.tag}">← ${prev.number} ${raw(titleHtml(ctx, prev.title, prev.partId))}</a>` : html`<span></span>`}
  ${next ? html`<a href="/tag/${next.tag}">${next.number} ${raw(titleHtml(ctx, next.title, next.partId))} →</a>` : html`<span></span>`}
</nav>`, `/edit/section/${s.tag}/read`, e);
}

export async function resultPage(
  ctx: Ctx, r: ResultRow, proofs: ProofRow[], usesTags: string[], usedByTags: string[], aliases: string[],
): Promise<string> {
  const e = ctx.book.byTag.get(r.tag)!;
  const section = ctx.book.sectionById.get(r.section_id);
  const editorHref = `/edit/result/${r.tag}`;
  const inContext = section && e.listed && !(ctx.settings.fold_drafts === "1" && r.understanding === "unclear");
  const list = (tags: string[]) =>
    tags.length
      ? html`<ul class="dep-list">${tags.map((t) => {
          const d = ctx.book.byTag.get(t);
          return d ? html`<li><a class="ref" href="/tag/${t}" data-tag="${t}">${refLabel(ctx.book, d, e.partId)}</a>${d.title && d.kind !== "part" ? html` (${raw(titleHtml(ctx, d.title, d.partId))})` : ""}</li>` : html`<li class="ref-broken">??${t}</li>`;
        })}</ul>`
      : html`<p class="muted">None.</p>`;
  return page(ctx, e.listed || !e.title ? e.label : `${e.label}: ${e.title}`, html`${breadcrumb(ctx, e)}
${await resultBlock(ctx, r, proofs, "page")}
<div class="result-meta">
  <p>Permanent link: <code>/tag/${r.tag}</code>${aliases.length ? html` · also <code>${aliases.join(", ")}</code>` : ""}
   · ${inContext ? html`<a href="/tag/${section.tag}#${r.tag}">view in context</a> · ` : ""}<a href="${editorHref}">edit</a></p>
  <div class="deps"><div><h2>Uses</h2>${list(usesTags)}</div><div><h2>Used by</h2>${list(usedByTags)}</div></div>
</div>`, editorHref, e);
}

export function retiredPage(ctx: Ctx, r: ResultRow, replacement: string | null): string {
  const section = ctx.book.sectionById.get(r.section_id);
  const e: Entry | undefined = section?.partId != null ? { ...section, tag: r.tag, id: r.id, kind: "result", parentId: section.id } : undefined;
  return page(ctx, r.tag, html`${e ? breadcrumb(ctx, e) : ""}<h1>Tag ${r.tag}</h1><p>This result has been retired.${replacement ? html` It was replaced by <a href="/tag/${replacement}">${replacement}</a>.` : ""}</p>`, `/edit/result/${r.tag}`, e);
}

export function notFoundPage(ctx: Ctx, what: string): string {
  return page(ctx, "Not found", html`<h1>Not found</h1><p>${what}</p><p><a href="/">Back to contents</a></p>`);
}

export function bibliographyPage(ctx: Ctx): string {
  const items = parseBibliography(stripDraftNotes(ctx.settings.bibliography ?? ""));
  return page(ctx, "Bibliography", html`<h1>Bibliography</h1>
<dl class="bibliography">${items.map((it) => html`<dt id="cite-${it.key}">[${it.key}]</dt><dd>${raw(readerHtml(ctx, renderTex(it.tex, ctx.macros).html))}</dd>`)}</dl>`);
}

/** HTML fragment returned to the knowl script. */
export async function knowlResult(ctx: Ctx, r: ResultRow, proofs: ProofRow[]): Promise<string> {
  return (await resultBlock(ctx, r, proofs, "knowl")).value;
}

export function knowlPart(ctx: Ctx, part: PartEntry): string {
  return html`<article class="result" data-tag="${part.tag}">
<header class="result-head"><span class="result-label">${raw(titleHtml(ctx, part.title))}</span></header>
${part.description ? html`<p>${raw(titleHtml(ctx, part.description))}</p>` : ""}
<ul class="dep-list">${(ctx.book.chaptersOf.get(part.id) ?? []).map((ch) =>
    html`<li><a class="ref" href="/tag/${ch.tag}" data-tag="${ch.tag}">${ch.label}</a> ${raw(titleHtml(ctx, ch.title, ch.partId))}</li>`,
  )}</ul>
</article>`.value;
}

export async function knowlSection(ctx: Ctx, s: SectionRow): Promise<string> {
  const e = ctx.book.byTag.get(s.tag)!;
  const intro = await introHtml(ctx, s);
  const children = s.kind === "chapter" ? ctx.book.sectionsOf.get(s.id) ?? [] : ctx.book.resultsOf.get(s.id) ?? [];
  return html`<article class="result" data-tag="${s.tag}">
<header class="result-head"><span class="result-label">${e.label}</span> <span class="result-title">${raw(titleHtml(ctx, s.title, e.partId))}</span></header>
<div class="statement">${raw(intro)}</div>
<ul class="dep-list">${children.map((c) => html`<li><a class="ref" href="/tag/${c.tag}" data-tag="${c.tag}">${c.label}</a>${c.title ? html` ${raw(titleHtml(ctx, c.title, c.partId))}` : ""}</li>`)}</ul>
</article>`.value;
}
