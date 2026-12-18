import { html, type SafeHtml } from "../html.ts";

export interface LayoutOpts {
  title: string;
  bookTitle: string;
  body: SafeHtml;
  sidebar?: SafeHtml;
  editor?: boolean; // load editor assets
  pinboard?: boolean;
  editorLoginHref?: string;
  foldDrafts?: boolean;
  description?: string;
}

const ASSET_VERSION = "38"; // bump when public/static files change, so browsers fetch the new ones

export function layout(o: LayoutOpts): string {
  const main = html`<main>
${o.body}
</main>`;
  return "<!doctype html>\n" + html`<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${o.title.replace(/\$/g, "")}</title>
${o.description ? html`<meta name="description" content="${o.description}">` : ""}
<link rel="stylesheet" href="/katex/katex.min.css">
<link rel="stylesheet" href="/static/style.css?v=${ASSET_VERSION}">
<link rel="stylesheet" href="/static/tikzcd.css?v=${ASSET_VERSION}">
${o.editor ? html`<link rel="stylesheet" href="/static/editor.css?v=${ASSET_VERSION}">` : ""}
<script src="/static/knowl.js?v=${ASSET_VERSION}" defer></script>
<script src="/static/proofparts.js?v=${ASSET_VERSION}" defer></script>
<script src="/static/tikzcd.js?v=${ASSET_VERSION}" defer></script>
${(o.pinboard ?? !o.editor) ? html`<script type="module" src="/static/pinboard.js?v=${ASSET_VERSION}"></script>` : ""}
${o.editor ? html`<script src="/static/editor.js?v=${ASSET_VERSION}" defer></script>` : ""}
</head>
<body class="${[o.editor ? "editor-mode" : "", o.foldDrafts === false ? "drafts-unfolded" : ""].filter(Boolean).join(" ")}">
<header class="site-header">
  <a class="site-title" href="/">${o.bookTitle}</a>
  <nav>${o.editor ? html`<a href="/edit">Editor home</a> <a href="/edit/remarks">Remarks for AI</a> <a href="/">Public site</a>` : html`<a href="/">Contents</a> <a href="/bibliography">Bibliography</a>`}
    ${o.foldDrafts ? html`<label class="show-drafts-toggle"><input type="checkbox" id="show-drafts"> Show drafts</label>` : ""}
  </nav>
</header>
${o.sidebar ? html`<div class="book-reading">${o.sidebar}${main}</div>` : o.editor ? html`<div class="editor-body">${main}</div>` : main}
<footer class="site-footer">
  ${o.editor ? "" : html`<a href="${o.editorLoginHref ?? "/edit"}">Editor login</a>`}
</footer>
</body>
</html>`.value;
}
