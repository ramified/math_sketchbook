// LaTeX snippet -> HTML.
//
// One parser (unified-latex) is used for everything: rendering, live preview, warnings, finding \ref{...}
// (dependency graph) and rewriting readable aliases to tags. Math is rendered with KaTeX on the server.
//
// \ref{TAG} is NOT turned into a final link here: it becomes a placeholder REF_OPEN + TAG + REF_CLOSE, which is
// replaced by "Lemma 1.2.3" when the page is served (see book.ts). That way cached HTML never contains
// numbers that could go stale when results are moved.
// \hyperref[TAG]{text} links its own text instead: REF_OPEN + TAG + REF_SEP + rendered text + REF_CLOSE.
// Equation numbers and \eqref links are filled at serve time for the same reason.

import { getParser } from "@unified-latex/unified-latex-util-parse";
import katex from "katex";
import { renderTikzcd } from "./tikzcd.ts";

export const REF_OPEN = "";
export const REF_CLOSE = "";
export const REF_SEP = "";
export const EQ_OPEN = "";
export const EQ_MATHML_OPEN = "";
export const EQREF_OPEN = "";
export const EQREF_MATHML_OPEN = "";
export const EQ_CLOSE = "";
const PUA_RE =/[-]/g;
const REF_TARGET_RE = /^[A-Za-z0-9][A-Za-z0-9:._-]{0,63}$/;

export interface Warning {
  line?: number;
  message: string;
}

export interface RenderOutput {
  html: string;
  refs: string[]; // distinct \ref targets, in order of appearance
  warnings: Warning[];
  equationLabels: EquationLabel[];
  equationRefs: string[];
}

export interface EquationLabel {
  label: string;
  tag?: string;
}

export type Macros = Record<string, string | object>;

// ---- minimal AST typing (unified-latex) ----
interface Pos {
  start: { offset: number; line: number };
  end: { offset: number };
}
interface Arg {
  type: "argument";
  content: Node[];
  openMark: string;
  closeMark: string;
}
interface Node {
  type: string;
  content?: string | Node[];
  env?: string | Node;
  args?: Arg[];
  position?: Pos;
}

const MATH_ENVS = new Set([
  "equation", "equation*", "align", "align*", "gather", "gather*", "multline", "multline*",
  "alignat", "alignat*", "flalign", "flalign*", "CD", "eqnarray", "eqnarray*", "displaymath", "displaymath*", "math",
]);
// KaTeX parses the math itself. Disable unified-latex's math reparse for these constructs:
// it can rebase descendant positions to the start of the argument or environment.
const parser = getParser({
  environments: {
    ...Object.fromEntries([
      ...MATH_ENVS, "aligned", "split", "subarray", "smallmatrix", "cases", "dcases", "rcases", "drcases",
      ...["matrix", "pmatrix", "bmatrix", "Bmatrix", "vmatrix", "Vmatrix"].flatMap(name => [name, name + "*"]),
    ].map(name => [name, {}])),
    unclear: { signature: "o" },
  },
  macros: {
    sqrt: { signature: "o m" },
    frac: { signature: "m m" },
    ensuremath: { signature: "m" },
    systeme: { signature: "s o o m" },
    hbox: { signature: "m" },
    tag: { signature: "s m" },
    tablenumber: { signature: "m" },
    texorpdfstring: { signature: "m m" },
  },
});
const DIAGRAM_ENVS = new Set(["tikzpicture", "xy"]);
const TIKZCD_WRAPPERS = new Set(["displaymath", "equation", "equation*"]);

const SIMPLE_TEXT_MACROS: Record<string, string> = {
  S: "§", P: "¶", ldots: "…", dots: "…", textellipsis: "…",
  LaTeX: "LaTeX", TeX: "TeX", "%": "%", "&": "&", "#": "#", $: "$", _: "_", "{": "{", "}": "}",
  ",": " ", " ": " ", quad: " ", qquad: "  ", textendash: "–", textemdash: "—",
  "@": "", "/": "", noindent: "", indent: "", label: "", smallskip: "", medskip: "", bigskip: "",
  hfill: "", centering: "", ss: "ß", ae: "æ", oe: "œ", o: "ø", aa: "å", qed: "",
};
const ACCENTS: Record<string, string> = {
  "'": "́", "`": "̀", "^": "̂", '"': "̈", "~": "̃", "=": "̄",
  ".": "̇", u: "̆", v: "̌", H: "̋", c: "̧", k: "̨",
};
const WRAP_MACROS: Record<string, [string, string]> = {
  emph: ["<em>", "</em>"], textit: ["<em>", "</em>"], textsl: ["<em>", "</em>"],
  textbf: ["<strong>", "</strong>"], texttt: ["<code>", "</code>"], underline: ["<u>", "</u>"],
  textsc: ['<span class="smallcaps">', "</span>"], textrm: ["", ""], textup: ["", ""], textnormal: ["", ""],
  text: ["", ""], textsf: ["", ""], mbox: ["", ""],
  footnote: ['<span class="footnote">(', ")</span>"],
};
const REF_MACROS = new Set(["ref", "cref", "Cref", "autoref"]);
const MATH_REF_RE = new RegExp("\\\\(?:" + [...REF_MACROS, "hyperref", "eqref"].join("|") + ")(?![a-zA-Z])");
const MATH_TEXT_MACROS = new Set([
  "text", "textrm", "textit", "textbf", "mbox", "hbox", "textnormal", "textup", "textmd",
  "textsf", "texttt", "emph",
]);
const FIGURE_SRC_RE = /^\/static\/figures\/[A-Za-z0-9_-][A-Za-z0-9._-]*\.(svg|png|jpe?g|webp)$/;
const CITE_MACROS = new Set(["cite", "citep", "citet"]);
const TABLE_ENVS = new Set(["table", "tabular"]);
const TABLE_RULES = new Set(["toprule", "midrule", "bottomrule", "hline"]);

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(u: string): string | null {
  const t = u.trim();
  return /^(https?:\/\/|mailto:|\/)/i.test(t) ? t : null;
}

/** Text of a node list, ignoring markup (used for \ref/\cite/\url arguments). */
function plainText(nodes: Node[] | undefined): string {
  if (!nodes) return "";
  let s = "";
  for (const n of nodes) {
    if (n.type === "string") s += n.content as string;
    else if (n.type === "whitespace") s += " ";
    else if (n.type === "macro" && typeof n.content === "string" && n.content.length === 1 && !/[a-zA-Z]/.test(n.content))
      s += n.content; // escaped chars like \_ or \%
    else if (Array.isArray(n.content)) s += plainText(n.content);
  }
  return s;
}

/** The last non-empty mandatory argument, or the last argument. */
function mainArg(n: Node): Node[] | undefined {
  const args = n.args ?? [];
  for (let i = args.length - 1; i >= 0; i--) if (args[i].openMark === "{") return args[i].content;
  for (let i = args.length - 1; i >= 0; i--) if (args[i].content.length) return args[i].content;
  return undefined;
}
function optArg(n: Node): Node[] | undefined {
  const a = (n.args ?? []).find((a) => a.openMark === "[");
  return a?.content;
}
function accented(name: string, nodes: Node[] | undefined): string {
  const base = nodes?.length === 1 && nodes[0].type === "macro" && nodes[0].content === "i"
    ? "i" : plainText(nodes);
  return escapeHtml((base + ACCENTS[name]).normalize("NFC"));
}
function refTargets(n: Node): string[] {
  return plainText(mainArg(n)).split(",").map(t => t.trim()).filter(Boolean);
}
function hyperrefTarget(n: Node): string {
  return plainText(optArg(n)).trim();
}

/** unified-latex gives positions to argument contents but excludes attached arguments from the macro's end. */
function macroEnd(n: Node, src: string): number {
  let end = n.position!.end.offset;
  for (const arg of n.args ?? []) {
    const last = arg.content.at(-1);
    if (!last && !arg.openMark) continue;
    while (/\s/.test(src[end] ?? "")) end++;
    const delimited = arg.openMark && src.startsWith(arg.openMark, end);
    if (last?.position) {
      end = last.type === "macro" ? macroEnd(last, src) : last.position.end.offset;
    } else if (delimited) {
      end += arg.openMark.length;
    }
    if (delimited) end += arg.closeMark.length;
  }
  return end;
}

function envName(n: Node): string {
  if (typeof n.env === "string") return n.env;
  if (n.env && typeof n.env === "object") return String((n.env as Node).content ?? "");
  return "";
}

const ROW_ENVS = new Set(["align", "gather", "alignat", "flalign", "eqnarray", "multline"]);
const LABELLED_ENV: Record<string, string> = {
  equation: "equation*", align: "align*", gather: "gather*", alignat: "alignat*",
  flalign: "align*", eqnarray: "align*", multline: "gather*",
};

function displayEquationRows(n: Node): { labels: Node[]; tag?: Node }[] {
  const env = envName(n).replace(/\*$/, "");
  if (n.type !== "displaymath" && (!MATH_ENVS.has(env) || env === "math")) return [];
  const rows: { labels: Node[]; tag?: Node }[] = [{ labels: [] }];
  const collect = (child: Node, row: typeof rows[number]) => {
    if (child.type === "macro" && child.position && mainArg(child)) {
      if (child.content === "label") row.labels.push(child);
      if (child.content === "tag") row.tag = child;
    } else if (["group", "environment", "mathenv"].includes(child.type) && Array.isArray(child.content)) {
      if (TABLE_ENVS.has(envName(child))) return;
      // An aligned or split group shares the number of its enclosing displayed row.
      child.content.forEach((node) => collect(node, row));
    }
  };
  for (const child of n.content as Node[] ?? []) {
    if (child.type === "macro" && (child.content === "\\" || child.content === "cr") && ROW_ENVS.has(env)) {
      rows.push({ labels: [] });
    } else {
      collect(child, rows.at(-1)!);
    }
  }
  return rows;
}

function equationTagText(nodes: Node[] = []): string {
  return nodes.map((node) => {
    if (node.type === "macro" && MATH_TEXT_MACROS.has(String(node.content))) return equationTagText(mainArg(node));
    if (node.type === "group") return equationTagText(node.content as Node[]);
    return plainText([node]);
  }).join("");
}

function equationLabel(row: ReturnType<typeof displayEquationRows>[number], src: string): EquationLabel | undefined {
  const label = row.labels
    // Keep this spelling in sync with the D1 source filter in loadBook.
    .filter((node) => src.startsWith("\\label{", node.position!.start.offset))
    .map((node) => plainText(mainArg(node)).trim()).find((label) => REF_TARGET_RE.test(label));
  if (label === undefined) return;
  return { label, tag: row.tag && equationTagText(mainArg(row.tag)) };
}

/** Find the same labelled rows the renderer marks, without asking KaTeX to render the source. */
export function extractEquationLabels(src: string): EquationLabel[] {
  src = stripDraftNotes(src.replace(PUA_RE, ""));
  const { ast } = parseSafe(src);
  const renderer = new Renderer(src, {}, false, true);
  renderer.segs(ast?.content as Node[] | undefined);
  return renderer.equationLabels;
}

function isTikzcdStart(n: Node | undefined, next: Node | undefined): boolean {
  // An unmatched \begin is parsed as a macro followed by a group.
  return n?.type === "macro" && n.content === "begin" &&
    next?.type === "group" && plainText(next.content as Node[]) === "tikzcd";
}

function containsTikzcd(nodes: Node[]): boolean {
  return nodes.some((n, i) => envName(n) === "tikzcd" || isTikzcdStart(n, nodes[i + 1]) ||
    (Array.isArray(n.content) && containsTikzcd(n.content)) ||
    n.args?.some(arg => containsTikzcd(arg.content)));
}

function isDiagramSpace(n: Node): boolean {
  return n.type === "comment" || n.type === "whitespace";
}

function diagramPunctuation(n: Node): string {
  if (n.type !== "string") return "";
  const text = n.content as string;
  return MATH_TRAIL_RE.exec(text)?.[0] === text ? text : "";
}

type TikzcdDisplay = { diagram: Node; punctuation: string } | { problem: string };

function tikzcdDisplay(n: Node): TikzcdDisplay | undefined {
  const env = envName(n);
  if (env === "tikzcd") return { diagram: n, punctuation: "" };
  if (n.type !== "displaymath" && n.type !== "mathenv" && !MATH_ENVS.has(env)) return;
  if (!Array.isArray(n.content) || !containsTikzcd(n.content)) return;
  const [first, ...rest] = n.content.filter(node => !isDiagramSpace(node) && node.type !== "parbreak");
  if (isTikzcdStart(first, rest[0])) return { problem: "Missing \\end{tikzcd}" };
  if (n.type !== "displaymath" && !TIKZCD_WRAPPERS.has(env)) {
    return { problem: `Unsupported tikzcd wrapper ${env}` };
  }
  if (!first || envName(first) !== "tikzcd" || !rest.every(diagramPunctuation)) {
    return { problem: "Other math beside tikzcd is unsupported" };
  }
  return { diagram: first, punctuation: rest.map(diagramPunctuation).join("") };
}

/** Keep notes out of public output even when malformed TeX falls back to displaying source. */
export function stripDraftNotes(src: string): string {
  const startNote = /(?<!\\)(?:\\\\)*\\begin\s*\{\s*unclear\s*\}(\s*(?:%[^\r\n]*(?:\r\n?|\n)\s*)*)\[/g;
  const noteToken = /\\end\s*\{\s*unclear\s*\}|\\[\s\S]|%[^\r\n]*|[{}\]]/g;
  let out = "";
  let cursor = 0;
  for (let begin; (begin = startNote.exec(src));) {
    const start = startNote.lastIndex - 1;
    noteToken.lastIndex = start + 1;
    let depth = 0;
    let closingBracket: number | undefined;
    let environmentEnd = src.length;
    for (let token; (token = noteToken.exec(src));) {
      const part = token[0];
      if (part === "{") depth++;
      else if (part === "}") depth = Math.max(0, depth - 1);
      else if (depth === 0 && part === "]") {
        closingBracket = noteToken.lastIndex;
        break;
      } else if (part.startsWith("\\end")) {
        environmentEnd = Math.min(environmentEnd, token.index);
      }
    }
    const end = closingBracket ?? environmentEnd;
    // Keep an empty argument so a bracket at the start of the body remains part of the body.
    const openerEnd = start - begin[1].length;
    out += src.slice(cursor, openerEnd) + "[]" + src.slice(openerEnd, start) + src.slice(start, end).replace(/[^\r\n]+/g, "");
    cursor = end;
    startNote.lastIndex = end;
  }
  return out + src.slice(cursor);
}

type Seg = { kind: "inline" | "block" | "par"; html: string };

class Renderer {
  refs: string[] = [];
  warnings: Warning[] = [];
  equationLabels: EquationLabel[] = [];
  equationRefs: string[] = [];
  private seenEquationLabels = new Set<string>();
  private tableCount = 0;
  private inTable = false;
  private src: string;
  private macros: Macros;
  private editorPreview: boolean;
  private collectLabels: boolean;
  constructor(src: string, macros: Macros, editorPreview = false, collectLabels = false) {
    this.src = src;
    this.macros = macros;
    this.editorPreview = editorPreview;
    this.collectLabels = collectLabels;
  }

  warn(n: Node | undefined, message: string) {
    if (this.warnings.length < 50) this.warnings.push({ line: n?.position?.start.line, message });
  }

  slice(n: Node): string {
    return n.position ? this.src.slice(n.position.start.offset, n.position.end.offset) : "";
  }

  math(tex: string, display: boolean, n: Node, start = n.position?.start.offset ?? 0, holdTail = false): string {
    const rows = display && !this.inTable && tex.includes("\\label") ? displayEquationRows(n) : [];
    if (this.collectLabels) {
      for (const row of rows) {
        const label = equationLabel(row, this.src);
        if (label) this.equationLabels.push(label);
      }
      return "";
    }
    const edits: { start: number; end: number; value: string }[] = [];
    const sourceEdits: typeof edits = [];
    const slots: { html: string; mathml: string }[] = [];
    const arrayTags: (string | undefined)[] = [];
    let markerPrefix = "";
    const marker = (html: string, mathml: string) => {
      if (!markerPrefix) {
        // Keep markers distinct from literal input and text produced by TeX macros.
        markerPrefix = "Z" + crypto.randomUUID().replaceAll("-", "") + "Z";
        while (tex.includes(markerPrefix)) markerPrefix += "Z";
      }
      const token = markerPrefix + slots.length + "Z";
      slots.push({ html, mathml });
      return token;
    };
    const replaceMacro = (node: Node, value: string, replacements = edits) => {
      replacements.push({ start: node.position!.start.offset - start, end: macroEnd(node, this.src) - start, value });
    };

    let labelled = false;
    if (rows.length) {
      for (const row of rows) {
        const equation = equationLabel(row, this.src);
        for (const node of row.labels) {
          const label = plainText(mainArg(node)).trim();
          if (!this.src.startsWith("\\label{", node.position!.start.offset)) {
            this.warn(node, "Write equation labels as \\label{key}.");
          } else if (!REF_TARGET_RE.test(label)) this.warn(node, `Invalid equation label "${label}".`);
          else if (this.seenEquationLabels.has(label)) this.warn(node, `Duplicate equation label "${label}".`);
          else this.seenEquationLabels.add(label);
        }
        if (row.labels.length > 1) this.warn(row.labels[1], "Only one equation label is allowed per row.");
        let tag = "";
        if (equation) {
          labelled = true;
          this.equationLabels.push(equation);
          const { label } = equation;
          const mathml = EQ_MATHML_OPEN + label + EQ_CLOSE;
          const token = marker(EQ_OPEN + label + EQ_CLOSE, mathml);
          arrayTags.push(mathml);
          tag = `\\tag*{\\text{${token}}}`;
          if (row.tag) replaceMacro(row.tag, "");
        } else if (row.tag) arrayTags.push(undefined);
        row.labels.forEach((node, i) => replaceMacro(node, i === 0 ? tag : ""));
      }
    }
    if (labelled || (display && this.inTable)) {
      const env = envName(n);
      const starred = LABELLED_ENV[env.replace(/\*$/, "")];
      if (starred && starred !== env) {
        const open = /^\\begin\s*\{\s*[^}]+\}/.exec(tex);
        const close = /\\end\s*\{\s*[^}]+\}$/.exec(tex);
        if (open && close) {
          edits.push({ start: 0, end: open[0].length, value: `\\begin{${starred}}` },
            { start: close.index, end: tex.length, value: `\\end{${starred}}` });
        }
      }
    }

    const stripQedHere = display && tex.includes("\\qedhere");
    if (MATH_REF_RE.test(tex) || tex.includes("\\label") || stripQedHere) {
      let outsideText = false;
      const visit = (nodes: Node[], textMode: boolean) => {
        for (const child of nodes) {
          const name = child.type === "macro" ? String(child.content) : "";
          if (stripQedHere && name === "qedhere" && child.position) {
            replaceMacro(child, "", sourceEdits);
            continue;
          }
          if (name === "label" && (textMode || this.inTable) && child.position && mainArg(child)) {
            replaceMacro(child, "");
            continue;
          }
          if (REF_MACROS.has(name) || name === "hyperref" || name === "eqref") {
            if (!textMode) outsideText = true;
            else if (child.position) {
              const from = child.position.start.offset - start;
              if (edits.some((edit) => from >= edit.start && from < edit.end)) continue;
              const html = this.macro(child)[0].html;
              const target = name === "hyperref" ? hyperrefTarget(child)
                : name === "eqref" ? plainText(mainArg(child)).trim() : refTargets(child).join(", ");
              const mathml = name === "eqref" && REF_TARGET_RE.test(target)
                ? EQREF_MATHML_OPEN + target + EQ_CLOSE : escapeHtml(target);
              replaceMacro(child, "{" + marker(html, mathml) + "}");
            }
            continue;
          }
          const nestedMath = child.type === "inlinemath" || child.type === "displaymath" ||
            child.type === "mathenv" || MATH_ENVS.has(envName(child)) || name === "ensuremath";
          const inText = textMode && !nestedMath;
          if (Array.isArray(child.content)) visit(child.content, inText);
          for (const arg of child.args ?? []) visit(arg.content, inText || MATH_TEXT_MACROS.has(name));
        }
      };
      visit((n.content as Node[] | undefined) ?? [], false);
      if (outsideText) this.warn(n, "\\ref inside math works only inside \\text{...}.");
    }
    const applyEdits = (replacements: typeof edits) => {
      const parts: string[] = [];
      let cursor = 0;
      for (const edit of replacements.sort((a, b) => a.start - b.start || b.end - a.end)) {
        if (edit.start < cursor) continue;
        parts.push(tex.slice(cursor, edit.start), edit.value);
        cursor = edit.end;
      }
      return parts.join("") + tex.slice(cursor);
    };
    const annotation = applyEdits(sourceEdits);
    const prepared = edits.length ? applyEdits([...edits, ...sourceEdits]) : annotation;

    try {
      const rendered = katex.renderToString(prepared, {
        displayMode: display,
        throwOnError: true,
        strict: "ignore",
        trust: false,
        macros: { "\\mbox": "\\hbox", ...this.macros },
      });
      const html = holdTail ? holdLastBase(rendered) : rendered;
      if (!edits.length) return html;
      const markers = new RegExp(markerPrefix + "(\\d+)Z", "g");
      const htmlStart = html.indexOf('<span class="katex-html"');
      let tagIndex = 0;
      const mathml = html.slice(0, htmlStart)
        // KaTeX puts empty number cells in the MathML for align, gather and alignat, even for manual tags.
        .replace(/(<mtd class\s*=\s*"mml-eqn-num">)<\/mtd>/g, (match, open: string) => {
          const number = arrayTags[tagIndex++];
          return number ? `${open}<mtext>${number}</mtext></mtd>` : match;
        })
        .replace(markers, (match, index: string) => slots[Number(index)]?.mathml ?? match)
        .replace(/(<annotation encoding="application\/x-tex">)[^<]*/, (_, open: string) => open + escapeHtml(annotation));
      return mathml + html.slice(htmlStart)
        .replace(markers, (match, index: string) => slots[Number(index)]?.html ?? match);
    } catch (e) {
      const msg = slots.length && e instanceof katex.ParseError ? "KaTeX parse error: " + e.rawMessage
        : e instanceof Error ? e.message : String(e);
      this.warn(n, `Math error: ${msg}`);
      const cls = display ? "math-error display" : "math-error";
      return `<span class="${cls}" title="${escapeHtml(msg)}">${escapeHtml(annotation)}</span>`;
    }
  }

  inlineMath(n: Node): string {
    const s = this.slice(n);
    const delimiter = s.startsWith("$") ? 1 : 2;
    const inner = s.slice(delimiter, -delimiter);
    return this.math(inner, false, n, (n.position?.start.offset ?? 0) + delimiter, true);
  }

  diagramSource(n: Node, source: string, warning: string): Seg {
    this.warn(n, warning);
    return { kind: "block", html: `<pre class="tex-diagram">${escapeHtml(source)}</pre>` };
  }

  diagram(n: Node, display: TikzcdDisplay, trailing: string): Seg {
    if (this.collectLabels) return { kind: "block", html: "" };
    if ("problem" in display) {
      return this.diagramSource(n, this.slice(n) + trailing, `${display.problem}: ${this.slice(n)}`);
    }
    const source = this.slice(display.diagram);
    const rendered = renderTikzcd(source, tex => {
      if (!MATH_REF_RE.test(tex)) return this.math(tex, false, display.diagram);
      const { ast } = parseSafe(tex);
      const cell = new Renderer(tex, this.macros, this.editorPreview);
      cell.refs = this.refs;
      cell.equationRefs = this.equationRefs;
      cell.warnings = this.warnings;
      return cell.math(tex, false, { ...display.diagram, content: ast?.content }, 0);
    });
    if (rendered.unsupported.length) {
      return this.diagramSource(display.diagram, this.slice(n) + trailing,
        `Unsupported tikzcd syntax: ${rendered.unsupported.join("; ")}`);
    }
    const punctuation = escapeHtml(display.punctuation + trailing);
    return { kind: "block", html: `<div class="math-display"><div class="tikzcd-line">${rendered.html}` +
      `${punctuation}</div><details class="tikzcd-source" open><summary>Diagram source</summary>` +
      `<pre>${escapeHtml(source)}</pre></details></div>` };
  }

  /** Turn a node list into segments: inline html, block html, and paragraph breaks. */
  segs(nodes: Node[] = []): Seg[] {
    const out: Seg[] = [];
    let text = "";
    // Inline math waits for the text right after it, so it can be glued to the punctuation on both sides.
    let pending: { lead: string; html: string } | null = null;
    const settle = () => {
      if (!pending) return;
      const trail = MATH_TRAIL_RE.exec(text)?.[0] ?? "";
      text = text.slice(trail.length);
      out.push({ kind: "inline", html: glueMath(pending.lead, pending.html, trail) });
      pending = null;
    };
    const flush = () => {
      settle();
      if (text) out.push({ kind: "inline", html: typography(text) });
      text = "";
    };
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (isTikzcdStart(n, nodes[i + 1])) {
        flush();
        const source = this.src.slice(n.position?.start.offset, nodes.at(-1)?.position?.end.offset);
        out.push(this.diagramSource(n, source, `Missing \\end{tikzcd}: ${source}`));
        break;
      }
      const diagram = tikzcdDisplay(n);
      if (diagram) {
        flush();
        let trailing = "";
        for (let j = i + 1; j < nodes.length; j++) {
          if (isDiagramSpace(nodes[j])) continue;
          const punctuation = diagramPunctuation(nodes[j]);
          if (!punctuation) break;
          trailing += punctuation;
          i = j;
        }
        out.push(this.diagram(n, diagram, trailing));
        continue;
      }
      switch (n.type) {
        case "macro": {
          const name = String(n.content);
          if (name === "leavevmode" || name === "qedhere") break;
          if (Object.hasOwn(ACCENTS, name) && !n.args?.length) {
            const j = nodes[i + 1]?.type === "whitespace" ? i + 2 : i + 1;
            const following = nodes[j];
            if (following?.type === "group" || following?.type === "string" ||
                (following?.type === "macro" && following.content === "i")) {
              const word = following.type === "string" ? String(following.content) : "";
              const first = [...word][0];
              const base = following.type === "group" ? following.content as Node[]
                : first ? [{ type: "string", content: first }] : [following];
              flush();
              out.push({ kind: "inline", html: accented(name, base) });
              text = first ? word.slice(first.length) : "";
              i = j;
              break;
            }
          }
          flush();
          out.push(...this.macro(n));
          break;
        }
        case "string":
          text += n.content as string;
          break;
        case "whitespace":
          text += " ";
          break;
        case "comment":
          break;
        case "parbreak":
          flush();
          out.push({ kind: "par", html: "" });
          break;
        case "inlinemath": {
          settle();
          const lead = MATH_LEAD_RE.exec(text)?.[0] ?? "";
          text = text.slice(0, text.length - lead.length);
          flush();
          pending = { lead, html: this.inlineMath(n) };
          break;
        }
        default:
          flush();
          out.push(...this.node(n));
      }
    }
    flush();
    return out;
  }

  inline(nodes: Node[] | undefined): string {
    return assemble(this.segs(nodes), false);
  }

  node(n: Node): Seg[] {
    switch (n.type) {
      case "inlinemath":
        return [{ kind: "inline", html: this.inlineMath(n) }];
      case "displaymath": {
        const s = this.slice(n);
        const inner = s.slice(2, -2);
        const start = (n.position?.start.offset ?? 0) + 2;
        return [{ kind: "block", html: `<div class="math-display">${this.math(inner, true, n, start)}</div>` }];
      }
      case "mathenv":
        return [this.mathEnvironment(n, envName(n))];
      case "environment":
        return this.environment(n);
      case "macro":
        return this.macro(n);
      case "group":
        return [{ kind: "inline", html: this.inline(n.content as Node[]) }];
      case "verbatim":
      case "verb":
        return [{ kind: "inline", html: `<code>${escapeHtml(String(n.content ?? ""))}</code>` }];
      default:
        if (Array.isArray(n.content)) return this.segs(n.content);
        return [];
    }
  }

  macro(n: Node): Seg[] {
    const name = n.content as string;
    if (this.inTable) {
      if (name === "tablenumber") return [];
      if (name === "renewcommand") {
        const command = n.args?.find((arg) => arg.openMark === "{")?.content;
        if (command?.length === 1 && command[0].type === "macro" && command[0].content === "arraystretch") return [];
      }
    }
    if (REF_MACROS.has(name)) {
      const parts: string[] = [];
      for (const t of refTargets(n)) {
        if (!REF_TARGET_RE.test(t)) {
          this.warn(n, `Invalid reference target "${t}".`);
          parts.push(`<span class="ref-broken">??${escapeHtml(t)}</span>`);
          continue;
        }
        if (!this.refs.includes(t)) this.refs.push(t);
        parts.push(REF_OPEN + t + REF_CLOSE);
      }
      return [{ kind: "inline", html: parts.join(", ") }];
    }
    if (name === "hyperref") {
      const t = hyperrefTarget(n);
      const text = this.inline(mainArg(n));
      if (!REF_TARGET_RE.test(t)) {
        this.warn(n, t ? `Invalid reference target "${t}".` : "\\hyperref needs a target: \\hyperref[TAG]{text}.");
        return [{ kind: "inline", html: text }];
      }
      if (!this.refs.includes(t)) this.refs.push(t);
      return [{ kind: "inline", html: REF_OPEN + t + REF_SEP + text + REF_CLOSE }];
    }
    if (name === "eqref") {
      const label = plainText(mainArg(n)).trim();
      if (!REF_TARGET_RE.test(label)) {
        this.warn(n, `Invalid equation reference "${label}".`);
        return [{ kind: "inline", html: `<span class="ref-broken">??${escapeHtml(label)}</span>` }];
      }
      if (!this.equationRefs.includes(label)) this.equationRefs.push(label);
      return [{ kind: "inline", html: EQREF_OPEN + label + EQ_CLOSE }];
    }
    if (name === "texorpdfstring") return this.segs(n.args?.[0]?.content);
    if (CITE_MACROS.has(name)) {
      const keys = plainText(mainArg(n)).split(",").map((k) => k.trim()).filter(Boolean);
      const note = optArg(n);
      const links = keys.map((k) => `<a class="cite" href="/bibliography#cite-${encodeURIComponent(k)}">${escapeHtml(k)}</a>`);
      const noteHtml = note && note.length ? ", " + this.inline(note) : "";
      return [{ kind: "inline", html: `[${links.join(", ")}${noteHtml}]` }];
    }
    // Object.hasOwn, not `in`: a command like \toString or \constructor must not hit Object.prototype.
    if (Object.hasOwn(WRAP_MACROS, name)) {
      const [a, b] = WRAP_MACROS[name];
      return [{ kind: "inline", html: a + this.inline(mainArg(n)) + b }];
    }
    if (Object.hasOwn(ACCENTS, name) && n.args?.length) {
      return [{ kind: "inline", html: accented(name, mainArg(n)) }];
    }
    if (Object.hasOwn(SIMPLE_TEXT_MACROS, name)) return [{ kind: "inline", html: escapeHtml(SIMPLE_TEXT_MACROS[name]) }];
    if (name === "\\" || name === "newline" || name === "linebreak") return [{ kind: "inline", html: "<br>" }];
    if (name === "par") return [{ kind: "par", html: "" }];
    if (name === "url") {
      const u = plainText(mainArg(n));
      const ok = safeUrl(u);
      return [{ kind: "inline", html: ok ? `<a href="${escapeHtml(ok)}">${escapeHtml(u)}</a>` : escapeHtml(u) }];
    }
    if (name === "href") {
      const args = (n.args ?? []).filter((a) => a.openMark === "{");
      const u = plainText(args[0]?.content);
      const ok = safeUrl(u);
      const label = this.inline(args[1]?.content);
      return [{ kind: "inline", html: ok ? `<a href="${escapeHtml(ok)}">${label}</a>` : label }];
    }
    if (name === "includegraphics") return [this.figure(n)];
    if (name === "item") {
      this.warn(n, "\\item outside a list.");
      return this.segs(mainArg(n));
    }
    this.warn(n, `Unsupported command \\${name}.`);
    const inner = (n.args ?? []).map((a) => this.inline(a.content)).join("");
    return [{ kind: "inline", html: `<span class="tex-unknown">\\${escapeHtml(name)}</span>${inner}` }];
  }

  /**
   * \includegraphics[width=0.8\textwidth, alt=Some text]{/static/figures/name.svg}: a centred image. Only files
   * shipped with the site under /static/figures/ are allowed, so content can never embed outside URLs.
   */
  figure(n: Node): Seg {
    const src = plainText(mainArg(n)).trim();
    if (!FIGURE_SRC_RE.test(src)) {
      this.warn(n, `\\includegraphics only accepts files under /static/figures/ (got "${src}").`);
      return { kind: "block", html: `<span class="tex-unknown">\\includegraphics{${escapeHtml(src)}}</span>` };
    }
    const opts = plainText(optArg(n));
    const w = /width\s*=\s*([0-9]*\.?[0-9]+)/.exec(opts);
    const pct = w ? Math.min(100, Math.max(10, Number(w[1]) <= 1 ? Number(w[1]) * 100 : Number(w[1]))) : 100;
    const alt = /alt\s*=\s*([^,]*)/.exec(opts)?.[1].trim() ?? "";
    return {
      kind: "block",
      html: `<figure class="tex-figure"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" style="width:${pct}%" loading="lazy"></figure>`,
    };
  }

  mathEnvironment(n: Node, env: string): Seg {
    const s = this.slice(n);
    const unwrap = env === "displaymath" || env === "displaymath*" || env === "math";
    const prefix = unwrap ? /^\\begin\s*\{\s*\w+\*?\s*\}/.exec(s)?.[0].length ?? 0 : 0;
    const tex = unwrap ? s.slice(prefix).replace(/\\end\s*\{\s*\w+\*?\s*\}$/, "") : s;
    const start = (n.position?.start.offset ?? 0) + prefix;
    const display = env !== "math";
    return { kind: "block", html: `<div class="math-display">${this.math(tex, display, n, start)}</div>` };
  }

  environment(n: Node): Seg[] {
    const env = envName(n);
    const body = n.content as Node[];
    if (TABLE_ENVS.has(env)) {
      if (this.collectLabels) return [];
      const wasInTable = this.inTable;
      this.inTable = true;
      try {
        return [env === "table" ? this.tableFloat(body) : this.tabular(n, body)];
      } finally {
        this.inTable = wasInTable;
      }
    }
    if (env === "unclear") {
      const note = this.editorPreview ? plainText(optArg(n)).trim() : "";
      const heading = "A step here is still a rough draft." + (note ? " " + escapeHtml(note) : "");
      const open = this.editorPreview ? " open" : "";
      const content = assemble(this.segs(body), true);
      return [{ kind: "block", html: `<details class="draft-block"${open}><summary>${heading}</summary><div class="draft-body">${content}</div></details>` }];
    }
    if (MATH_ENVS.has(env)) return [this.mathEnvironment(n, env)];
    if (DIAGRAM_ENVS.has(env)) {
      this.warn(n, `${env} diagrams are not rendered yet; shown as source.`);
      return [{ kind: "block", html: `<pre class="tex-diagram">${escapeHtml(this.slice(n))}</pre>` }];
    }
    if (env === "itemize" || env === "enumerate" || env === "description") return [this.list(env, body)];
    if (env === "quote" || env === "quotation")
      return [{ kind: "block", html: `<blockquote>${assemble(this.segs(body), true)}</blockquote>` }];
    if (env === "center") return [{ kind: "block", html: `<div class="center">${assemble(this.segs(body), true)}</div>` }];
    if (env === "verbatim") return [{ kind: "block", html: `<pre>${escapeHtml(plainText(body))}</pre>` }];
    this.warn(n, `Unsupported environment ${env}; its content is shown as plain text.`);
    return [{ kind: "block", html: `<div class="env-unknown">${assemble(this.segs(body), true)}</div>` }];
  }

  tableFloat(body: Node[]): Seg {
    const count = ++this.tableCount;
    const override = body.find((node) => node.type === "macro" && node.content === "tablenumber");
    const number = (override && plainText(mainArg(override)).trim()) || String(count);
    const segments: Seg[] = [];
    let start = 0;
    for (const [i, node] of body.entries()) {
      if (node.type !== "macro" || node.content !== "caption") continue;
      segments.push(...this.segs(body.slice(start, i)));
      segments.push({
        kind: "block",
        html: `<figcaption>Table ${escapeHtml(number)}. ${this.inline(mainArg(node))}</figcaption>`,
      });
      start = i + 1;
    }
    segments.push(...this.segs(body.slice(start)));
    return { kind: "block", html: `<figure class="tex-table-float">${assemble(segments, true)}</figure>` };
  }

  tabular(n: Node, body: Node[]): Seg {
    // The width and the contents of @{}, >{} and <{} are separate group nodes.
    const columns = plainText(mainArg(n)?.filter((node) => node.type === "string")).match(/[A-Za-z]/g) ?? [];
    const rows: Node[][][] = [];
    const rules = new Set<number>();
    let headerEnd: number | undefined;
    let cells: Node[][] = [[]];
    const finishRow = () => {
      rows.push(cells);
      cells = [[]];
    };
    const finishPendingRow = () => {
      if (cells.length > 1 || cells[0].some((node) => !["whitespace", "comment", "parbreak"].includes(node.type))) {
        finishRow();
      }
    };
    for (const node of body) {
      const name = node.type === "macro" ? String(node.content) : "";
      if (name === "\\") finishRow(); // The parser attaches (and we ignore) any optional row spacing.
      else if (node.type === "string" && node.content === "&") cells.push([]);
      else if (TABLE_RULES.has(name)) {
        finishPendingRow();
        rules.add(rows.length);
        if (name === "midrule") headerEnd ??= rows.length;
      } else if (name !== "label") cells.at(-1)!.push(node);
    }
    finishPendingRow();

    const rendered = rows.map((row, i) => {
      const classes = [];
      if (rules.has(i)) classes.push("tex-table-rule-above");
      if (i === rows.length - 1 && rules.has(rows.length)) classes.push("tex-table-rule-below");
      const tag = i < (headerEnd ?? 0) ? "th" : "td";
      const scope = tag === "th" ? ' scope="col"' : "";
      const contents = row.map((cell, j) => {
        const col = columns[j];
        const alignment = col === "c" || col === "r" || col === "p" ? col : "l";
        return `<${tag} class="tex-table-${alignment}"${scope}>${this.inline(cell)}</${tag}>`;
      });
      return `<tr${classes.length ? ' class="' + classes.join(" ") + '"' : ""}>${contents.join("")}</tr>`;
    });
    const head = headerEnd ? `<thead>${rendered.slice(0, headerEnd).join("")}</thead>` : "";
    const rest = rendered.slice(headerEnd ?? 0).join("");
    const tbody = rest ? `<tbody>${rest}</tbody>` : "";
    return { kind: "block", html: `<div class="tex-table-scroll"><table class="tex-table">${head}${tbody}</table></div>` };
  }

  list(env: string, body: Node[]): Seg {
    type Item = { label?: Node[]; nodes: Node[] };
    const items: Item[] = [];
    for (const n of body ?? []) {
      if (n.type === "macro" && n.content === "item") {
        items.push({ label: optArg(n), nodes: [...(mainArg(n) ?? [])] });
      } else if (items.length) {
        items[items.length - 1].nodes.push(n);
      } else if (n.type !== "whitespace" && n.type !== "parbreak" && n.type !== "comment") {
        this.warn(n, `Text before the first \\item in ${env}.`);
      }
    }
    if (env === "description") {
      const parts = items.map((it) => `<dt>${this.inline(it.label)}</dt><dd>${assemble(this.segs(it.nodes), false)}</dd>`);
      return { kind: "block", html: `<dl>${parts.join("")}</dl>` };
    }
    const tag = env === "enumerate" ? "ol" : "ul";
    const parts = items.map((it) => {
      const content = assemble(this.segs(it.nodes), false);
      return it.label
        ? `<li class="labeled"><span class="item-label">${this.inline(it.label)}</span> ${content}</li>`
        : `<li>${content}</li>`;
    });
    return { kind: "block", html: `<${tag}>${parts.join("")}</${tag}>` };
  }
}

function typography(raw: string): string {
  const t = raw
    .replace(PUA_RE, "")
    .replace(/``/g, "“").replace(/''/g, "”").replace(/`/g, "‘")
    .replace(/---/g, "—").replace(/--/g, "–")
    .replace(/[ \t\r\n]+/g, " ")
    .replace(/~/g, " ");
  return escapeHtml(t);
}

/**
 * Browsers may break a line right after an inline formula, even before "." or ")", because KaTeX builds it from
 * inline-blocks. Chrome takes the rule for that break from the parent of the formula's last piece, so wrap that
 * piece in a no-wrap span (style.css). The formula can still break between its earlier pieces.
 */
function holdLastBase(html: string): string {
  const open = '<span class="katex-base">';
  const close = "</span></span>"; // end of .katex-html and of .katex
  const i = html.lastIndexOf(open);
  if (i < 0 || !html.endsWith(close)) return html;
  const j = html.length - close.length;
  if (html.slice(i, j).includes("katex-newline")) return html;
  return `${html.slice(0, i)}<span class="katex-tail">${html.slice(i, j)}</span>${html.slice(j)}`;
}

/** Opening punctuation right before inline math, and closing punctuation right after it (raw TeX text). */
const MATH_LEAD_RE = /[([`‘“]+$/;
const MATH_TRAIL_RE = /^[.,;:!?)\]'’”]+/;

/**
 * Inline math with the punctuation touching it, such as "(" before or ")." after, in one no-wrap span, so neither
 * "(" ends a line nor "." starts one. style.css lets the formula itself still break inside the span. Words and
 * hyphens ("$L$-functions") are left out: in a no-wrap span they would only lose their own break points.
 */
function glueMath(lead: string, math: string, trail: string): string {
  if (!lead && !trail) return math;
  return `<span class="math-nobr">${typography(lead)}${math}${typography(trail)}</span>`;
}

/**
 * Join segments into HTML. With wrapParas, inline runs become <p> paragraphs. Without it (list items, inline args),
 * a single paragraph is left unwrapped.
 */
function assemble(segs: Seg[], wrapParas: boolean): string {
  const groups: { kind: "p" | "block"; html: string }[] = [];
  let cur = "";
  const close = () => {
    if (cur.trim()) groups.push({ kind: "p", html: cur.trim() });
    cur = "";
  };
  for (const s of segs) {
    if (s.kind === "inline") cur += s.html;
    else if (s.kind === "par") close();
    else {
      close();
      groups.push({ kind: "block", html: s.html });
    }
  }
  close();
  if (!wrapParas && groups.length === 1 && groups[0].kind === "p") return groups[0].html;
  return groups.map((g) => (g.kind === "p" ? `<p>${g.html}</p>` : g.html)).join("\n");
}

function parseSafe(src: string): { ast: Node | null; error?: string } {
  try {
    return { ast: parser.parse(src) as unknown as Node };
  } catch (e) {
    return { ast: null, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Render a LaTeX snippet (block mode: paragraphs, lists, display math). */
export function renderTex(src: string, macros: Macros, { editorPreview = false } = {}): RenderOutput {
  // The private-use characters are reserved for \ref placeholders; they must never come from the source.
  src = src.replace(PUA_RE, "");
  if (!editorPreview) src = stripDraftNotes(src);
  if (!src.trim()) return { html: "", refs: [], warnings: [], equationLabels: [], equationRefs: [] };
  const { ast, error } = parseSafe(src);
  if (!ast) {
    return {
      html: `<pre class="tex-error">${escapeHtml(src)}</pre>`,
      refs: [],
      warnings: [{ message: `Could not parse LaTeX: ${error}` }],
      equationLabels: [],
      equationRefs: [],
    };
  }
  const r = new Renderer(src, macros, editorPreview);
  const html = assemble(r.segs(ast.content as Node[]), true);
  return { html, refs: r.refs, warnings: r.warnings, equationLabels: r.equationLabels, equationRefs: r.equationRefs };
}

/** Render a short inline snippet such as a title (no paragraphs). */
export function renderInlineTex(src: string, macros: Macros): string {
  src = stripDraftNotes(src.replace(PUA_RE, ""));
  if (!src.trim()) return "";
  const { ast } = parseSafe(src);
  if (!ast) return escapeHtml(src);
  try {
    return new Renderer(src, macros).inline(ast.content as Node[]);
  } catch {
    return escapeHtml(src); // a broken title must never take a page down
  }
}

/** Locate every \ref-like target in the source (with offsets), for alias rewriting. */
export function findRefTargets(src: string): { target: string; start: number; end: number }[] {
  const { ast } = parseSafe(src);
  if (!ast) return [];
  const found: { target: string; start: number; end: number }[] = [];
  const visit = (nodes: Node[] | undefined) => {
    for (const n of nodes ?? []) {
      const isHyper = n.type === "macro" && n.content === "hyperref";
      if (n.type === "macro" && (REF_MACROS.has(n.content as string) || isHyper)) {
        const arg = isHyper ? optArg(n) : mainArg(n);
        const first = arg?.find((x) => x.position);
        const last = [...(arg ?? [])].reverse().find((x) => x.position);
        if (first?.position && last?.position) {
          const start = first.position.start.offset;
          const end = last.position.end.offset;
          // a single argument may hold several comma-separated targets
          let offset = start;
          for (const piece of src.slice(start, end).split(",")) {
            const lead = piece.length - piece.trimStart().length;
            const t = piece.trim();
            if (t) found.push({ target: t, start: offset + lead, end: offset + lead + t.length });
            offset += piece.length + 1;
          }
        }
      }
      if (Array.isArray(n.content)) visit(n.content);
      if (envName(n) !== "unclear") for (const a of n.args ?? []) visit(a.content);
    }
  };
  visit(ast.content as Node[]);
  return found;
}

/** Replace \ref targets for which `map` returns a new value (used to turn aliases into tags). */
export function rewriteRefTargets(src: string, map: (target: string) => string | null): string {
  const hits = findRefTargets(src).sort((a, b) => b.start - a.start);
  let out = src;
  for (const h of hits) {
    const rep = map(h.target);
    if (rep && rep !== h.target) out = out.slice(0, h.start) + rep + out.slice(h.end);
  }
  return out;
}

/**
 * Build the KaTeX macro table from the shared macro file (\newcommand, \renewcommand, \def, \DeclareMathOperator).
 */
export function buildMacros(macroSrc: string): { macros: Macros; error?: string } {
  const macros: Macros = {};
  // Normalise everything to \gdef, which (unlike \newcommand/\renewcommand in KaTeX) may redefine built-ins
  // such as \Re.
  const prepared = macroSrc.replace(PUA_RE, "")
    .replace(/\\DeclareMathOperator(\*?)\s*\{?(\\[A-Za-z]+)\}?\s*\{([^{}]*)\}/g,
      (_m, star: string, name: string, body: string) => `\\gdef${name}{\\operatorname${star}{${body}}}`)
    .replace(/\\(?:re|provide)?newcommand\*?\s*\{?(\\[A-Za-z]+)\}?\s*(?:\[(\d)\])?\s*\{/g, (_m, name: string, n?: string) => {
      let params = "";
      for (let i = 1; i <= Number(n ?? 0); i++) params += `#${i}`;
      return `\\gdef${name}${params}{`;
    });
  // Split into top-level definitions (brace-balanced chunks) so one bad definition does not break the others.
  const chunks: { text: string; line: number }[] = [];
  let cur = "";
  let depth = 0;
  let startLine = 1;
  prepared.split(/\r?\n/).forEach((rawLine, i) => {
    const line = rawLine.replace(/(^|[^\\])%.*$/, "$1");
    if (!cur.trim()) startLine = i + 1;
    cur += line + "\n";
    for (let j = 0; j < line.length; j++) {
      if (line[j] === "\\") j++;
      else if (line[j] === "{") depth++;
      else if (line[j] === "}") depth--;
    }
    if (depth <= 0 && cur.trim()) {
      chunks.push({ text: cur, line: startLine });
      cur = "";
      depth = 0;
    }
  });
  if (cur.trim()) chunks.push({ text: cur, line: startLine });

  const errors: string[] = [];
  for (const c of chunks) {
    try {
      katex.renderToString(c.text, { macros, globalGroup: true, throwOnError: true, strict: "ignore" });
    } catch (e) {
      errors.push(`line ${c.line}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return errors.length ? { macros, error: errors.join("; ") } : { macros };
}

/** Parse "\bibitem{key} text" entries. */
export function parseBibliography(src: string): { key: string; tex: string }[] {
  const out: { key: string; tex: string }[] = [];
  const re = /\\bibitem\s*\{([^}]+)\}/g;
  const marks: { key: string; start: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) marks.push({ key: m[1].trim(), start: m.index, end: re.lastIndex });
  marks.forEach((mk, i) => out.push({ key: mk.key, tex: src.slice(mk.end, marks[i + 1]?.start ?? src.length).trim() }));
  return out;
}
