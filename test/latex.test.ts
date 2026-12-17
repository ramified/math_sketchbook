import { test } from "node:test";
import assert from "node:assert/strict";
import katex from "katex";
import {
  renderTex, renderInlineTex, buildMacros, rewriteRefTargets, findRefTargets, REF_OPEN, REF_CLOSE, REF_SEP, parseBibliography,
  EQ_OPEN, EQ_MATHML_OPEN, EQREF_OPEN, EQ_CLOSE, extractEquationLabels,
} from "../src/latex.ts";
import { fillRefs, labelRefs, type Book } from "../src/book.ts";
import { canonicalizeRefs, previewTex } from "../src/store.ts";

const { macros, error } = buildMacros(String.raw`\newcommand{\Q}{\mathbb{Q}}
\newcommand{\abs}[1]{\left|#1\right|}
\DeclareMathOperator{\Li}{Li}
\renewcommand{\Re}{\operatorname{Re}}
\newcommand{\pair}[2]{\langle #1,
  #2 \rangle} % multi-line definition`);

test("text accents, TeX-only strings and qed leave shared math macros available", () => {
  const source = String.raw`R\"ohrle, Poincar\'e, K\"unneth, L\H{o}rincz, \"{o}, \'{\i}. \texorpdfstring{\emph{A}}{B}\qed`;
  const out = renderTex(source, {});
  assert.equal(out.html, "<p>Röhrle, Poincaré, Künneth, Lőrincz, ö, í. <em>A</em></p>");
  assert.deepEqual(out.warnings, []);
  const { macros } = buildMacros(String.raw`\newcommand{\H}{\mathbb{H}}`);
  const math = renderTex(String.raw`$\H$`, macros);
  assert.match(math.html, /mathvariant="double-struck">H</);
  assert.deepEqual(math.warnings, []);
});

test("leavevmode is silent in text", () => {
  const out = renderTex(String.raw`\leavevmode \emph{Proof}.`, {});
  assert.equal(out.html, "<p><em>Proof</em>.</p>");
  assert.deepEqual(out.warnings, []);
});

test("qedhere is silent in text", () => {
  const out = renderTex(String.raw`Done. \qedhere`, {});
  assert.equal(out.html, "<p>Done.</p>");
  assert.deepEqual(out.warnings, []);
});

test("display math omits qedhere before rendering with KaTeX", () => {
  for (const [source, expected] of [
    [String.raw`\[\frac{x\qedhere}{2}\]`, String.raw`\[\frac{x}{2}\]`],
    [String.raw`\begin{equation}x=1\qedhere\end{equation}`, String.raw`\begin{equation}x=1\end{equation}`],
    [String.raw`\begin{align}x&=1\label{eq:first}\qedhere\end{align}`,
      String.raw`\begin{align}x&=1\label{eq:first}\end{align}`],
  ]) {
    const out = renderTex(source, {});
    assert.deepEqual(out.warnings, []);
    assert.deepEqual(out, renderTex(expected, {}));
  }
});

test("unlabelled equation and align preserve KaTeX HTML", () => {
  for (const source of [String.raw`\begin{equation}x=1\end{equation}`, String.raw`\begin{align}x&=1\\y&=2\end{align}`]) {
    const expected = katex.renderToString(source, { displayMode: true, strict: "ignore" });
    assert.equal(renderTex(source, {}).html, `<div class="math-display">${expected}</div>`);
  }
});

test("tabular renders booktabs rules, aligned columns and ordinary TeX in cells", () => {
  const { macros } = buildMacros(String.raw`\newcommand{\sm}[1]{\mathsf{#1}}`);
  const source = String.raw`Before.
\begin{tabular}{@{}|>{\raggedright\arraybackslash}p{.4\textwidth}<{ignored}crX|@{}}
\toprule
Name & Symbol & Value & Other \\[2pt]
Heading & Group & Count & Source \\
\midrule
A \& B & $\sm{G}$ & \ref{LE22} & \cite{Dav} \\
\hline
\emph{Another} & $\begin{array}{cc}x&y\\z&w\end{array}$ & & Last \\
\bottomrule
\end{tabular}
After.`;
  const out = renderTex(source, macros);
  assert.deepEqual(out.warnings, []);
  assert.deepEqual(out.refs, ["LE22"]);
  assert.deepEqual(findRefTargets(source).map(({ target }) => target), out.refs);
  assert.match(out.html, /^<p>Before\.<\/p>\n<div class="tex-table-scroll"><table class="tex-table"><thead>/);
  assert.match(out.html, /<tr class="tex-table-rule-above"><th class="tex-table-p" scope="col">Name<\/th><th class="tex-table-c" scope="col">Symbol<\/th><th class="tex-table-r" scope="col">Value<\/th><th class="tex-table-l" scope="col">Other<\/th><\/tr>/);
  assert.match(out.html, /Source<\/th><\/tr><\/thead><tbody><tr class="tex-table-rule-above"><td class="tex-table-p">A &amp; B<\/td>/);
  assert.match(out.html, /<mi mathvariant="sans-serif">G<\/mi>/);
  assert.ok(out.html.includes('<td class="tex-table-r">' + REF_OPEN + 'LE22' + REF_CLOSE + '</td>'));
  assert.match(out.html, /href="\/bibliography#cite-Dav">Dav<\/a>/);
  assert.match(out.html, /<tr class="tex-table-rule-above tex-table-rule-below"><td class="tex-table-p"><em>Another<\/em><\/td>/);
  assert.match(out.html, /<td class="tex-table-r"><\/td><td class="tex-table-l">Last<\/td><\/tr><\/tbody><\/table><\/div>\n<p>After\.<\/p>$/);
  assert.doesNotMatch(out.html, /2pt|arraystretch|textwidth|ignored/);
});

test("table captions keep their position and use field-local numbers with overrides", () => {
  const source = String.raw`\begin{tabular}{l}Standalone\end{tabular}
\begin{table}[htbp]
\caption[Short]{An \emph{upper} caption}
\label{table:upper}
\centering
\renewcommand{\arraystretch}{1.2}
\begin{tabular}{l}First\end{tabular}
\tablenumber{7.2}
\end{table}
\begin{table}[b]
\begin{tabular}{l}Second\end{tabular}
\caption{A lower caption}
\end{table}`;
  const out = renderTex(source, {});
  assert.deepEqual(out.warnings, []);
  assert.match(out.html, /<figure class="tex-table-float"><figcaption>Table 7\.2\. An <em>upper<\/em> caption<\/figcaption>\n<div class="tex-table-scroll">/);
  assert.match(out.html, /Second<\/td><\/tr><\/tbody><\/table><\/div>\n<figcaption>Table 2\. A lower caption<\/figcaption><\/figure>/);
  assert.doesNotMatch(out.html, /htbp|Short|table:upper|arraystretch|tablenumber|<th\b/);
  assert.match(renderTex(String.raw`\begin{table}\caption{Another field}\end{table}`, {}).html, /<figcaption>Table 1\. Another field<\/figcaption>/);
});

test("equations inside tables render without labels or automatic numbers", () => {
  const source = String.raw`\begin{table}\label{table:one}
\begin{tabular}{l}\begin{equation}x=1\label{real}\end{equation}\end{tabular}
\caption{Values \(\vphantom{y}\label{inline}\)}
\end{table}
\begin{tabular}{l}\[y=2\label{standalone}\]\end{tabular}
\begin{equation}z=3\label{real}\end{equation}`;
  const out = renderTex(source, {});
  assert.deepEqual(out.warnings, []);
  assert.deepEqual(out.equationLabels, [{ label: "real", tag: undefined }]);
  assert.deepEqual(extractEquationLabels(source), out.equationLabels);
  const tables = out.html.slice(0, out.html.lastIndexOf("</table>"));
  assert.match(tables, /<mi>x<\/mi>/);
  assert.match(tables, /<mi>y<\/mi>/);
  assert.doesNotMatch(tables, /katex-tag|class="eqn-num"/);
  assert.ok(!tables.includes(EQ_OPEN));
  assert.ok(out.html.includes(EQ_OPEN + "real" + EQ_CLOSE));
});

test("unrelated unknown environments still warn", () => {
  const out = renderTex(String.raw`\begin{unrecognized}Text\end{unrecognized}`, {});
  assert.deepEqual(out.warnings, [{ line: 1, message: "Unsupported environment unrecognized; its content is shown as plain text." }]);
});

test("labelled align marks both outputs, leaves its plain row unnumbered and preserves the annotation", () => {
  const source = String.raw`\begin{align}
x&=1\label{eq:first}\\[1ex]
y&=2\\
z&=3\tag{X}\label{eq:last}
\end{align}`;
  const out = renderTex(source, {});
  assert.deepEqual(out.warnings, []);
  assert.deepEqual(out.equationLabels, [{ label: "eq:first", tag: undefined }, { label: "eq:last", tag: "X" }]);
  assert.deepEqual(extractEquationLabels(source), out.equationLabels);
  for (const label of ["eq:first", "eq:last"]) {
    assert.ok(out.html.includes(EQ_OPEN + label + EQ_CLOSE));
    assert.ok(out.html.includes(EQ_MATHML_OPEN + label + EQ_CLOSE));
  }
  assert.doesNotMatch(out.html, /class="eqn-num"/);
  assert.doesNotMatch(out.html, /id="eq-/);
  assert.match(out.html, /<annotation[^>]*>\\begin\{align\}[\s\S]+\\tag\{X\}\\label\{eq:last\}[\s\S]+\\end\{align\}<\/annotation>/);
});

test("equation labels ignore comments, verbatim, and labels in text mode", () => {
  const source = String.raw`% \[x\label{comment}\]
\verb|\[x\label{verb}\]|
\begin{verbatim}\[x\label{verbatim}\]\end{verbatim}
\label{text}
$x$ \[\text{\label{math-text}words}x\label{real}\]
\texorpdfstring{A}{\[x\label{pdf}\]}`;
  const out = renderTex(source, {});
  assert.deepEqual(out.warnings, []);
  assert.deepEqual(extractEquationLabels(source), [{ label: "real", tag: undefined }]);
  assert.deepEqual(out.equationLabels, extractEquationLabels(source));
  assert.deepEqual(extractEquationLabels(String.raw`\[\begin{matrix}a\\b\end{matrix}\label{matrix}\]`).map(({ label }) => label), ["matrix"]);
});

test("equation references escape labels and tags, share the MathML number, and never enter refs", () => {
  const source = String.raw`\eqref{made:up} $\text{\eqref{made:up}}$ \eqref{missing} \eqref{<bad>}`;
  const out = renderTex(source, {});
  assert.deepEqual(out.refs, []);
  assert.deepEqual(findRefTargets(source), []);
  assert.deepEqual(out.equationRefs, ["made:up", "missing"]);
  const book = { byTag: new Map(), equations: new Map([["made:up", { ownerTag: "AB22", number: "X<&" }]]) } as unknown as Book;
  const filled = fillRefs(out.html, book);
  const link = '<a class="eqref" href="/tag/AB22#eq-made:up">X&lt;&amp;</a>';
  assert.equal(filled.split(link).length - 1, 2);
  assert.match(filled, /<mtext>X&lt;&amp;<\/mtext>/);
  assert.match(filled, /class="ref-broken" title="Unknown equation missing">\?\?missing/);
  assert.match(filled, /class="ref-broken">\?\?&lt;bad&gt;/);
  assert.doesNotMatch(filled, /data-tag|<bad>/);
  assert.equal(labelRefs(renderInlineTex(String.raw`\eqref{made:up}`, {}), book), "X&lt;&amp;");
  assert.equal(renderTex(EQ_OPEN + "made:up" + EQ_CLOSE + EQREF_OPEN + "made:up" + EQ_CLOSE, {}).html, "<p>made:upmade:up</p>");
});

test("macros: renewcommand of built-ins, multi-line, errors isolated", () => {
  const r = renderTex(String.raw`$\Re s$ $\pair{a}{b}$`, macros);
  assert.deepEqual(r.warnings, []);
  assert.ok(!r.html.includes("ℜ"));
  const bad = buildMacros(String.raw`\newcommand{\A}{\frac{1}
\newcommand{\B}{b}`);
  assert.ok(bad.error);
});

test("macros build", () => {
  assert.equal(error, undefined);
  const r = renderTex(String.raw`$\Q$ and $\abs{x}$ and $\Li(x)$`, macros);
  assert.deepEqual(r.warnings, []);
  assert.match(r.html, /katex/);
});

test("text mode", () => {
  const r = renderTex(String.raw`Hello \emph{world} -- see \ref{4CHK} and \cite[Thm.~1]{Dav}.

\begin{itemize}
\item one
\item[(b)] two
\end{itemize}
<script>`, macros);
  assert.deepEqual(r.refs, ["4CHK"]);
  assert.ok(r.html.includes("<em>world</em>"));
  assert.ok(r.html.includes(REF_OPEN + "4CHK" + REF_CLOSE));
  assert.ok(r.html.includes("<ul><li>one</li>"));
  assert.ok(r.html.includes('class="item-label">(b)</span>'));
  assert.ok(r.html.includes("&lt;script&gt;"));
  assert.ok(r.html.includes("–"));
  assert.match(r.html, /\[<a class="cite" href="\/bibliography#cite-Dav">Dav<\/a>, Thm. 1\]/);
});

test("display math and environments", () => {
  const r = renderTex(String.raw`\[ \sum_n a_n \]
\begin{align} a &= b \\ c &= d \end{align}
\begin{CD} A @>>> B \end{CD}`, macros);
  assert.deepEqual(r.warnings, []);
  assert.equal((r.html.match(/math-display/g) ?? []).length, 3);
});

const diagram = String.raw`\begin{tikzcd} A \ar[r, "f"] & B \end{tikzcd}`;

test("bare tikzcd includes an accessible diagram and leaves its punctuation beside it", () => {
  const r = renderTex(diagram + ", then continue.", macros);
  assert.deepEqual(r.warnings, []);
  assert.match(r.html, /<div class="math-display"><div class="tikzcd-line">/);
  assert.match(r.html, /class="tikzcd" role="img" aria-label="Commutative diagram: \\begin\{tikzcd\}/);
  assert.match(r.html, /<\/div>,<\/div><details class="tikzcd-source" open><summary>Diagram source<\/summary>/);
  assert.match(r.html, /<p>then continue\.<\/p>/);
});

test("tikzcd works in each supported display wrapper", () => {
  for (const [open, close] of [
    [String.raw`\[`, String.raw`\]`], ["$$", "$$"],
    ...["displaymath", "equation", "equation*"].map(env => [`\\begin{${env}}`, `\\end{${env}}`]),
  ]) {
    const r = renderTex(open + diagram + "." + close, macros);
    assert.deepEqual(r.warnings, []);
    assert.match(r.html, /<div class="tikzcd"/);
    assert.match(r.html, /<\/div>\.<\/div><details/);
  }
});

test("tikzcd ignores quiver and inline comments and uses the book macros in nodes and labels", () => {
  const r = renderTex(String.raw`\[
% https://q.uiver.app/#example
\begin{tikzcd}
  \Q \ar[r, "\Q"] & 50\% % ignored \ar[bogus]
\end{tikzcd}
\]`, macros);
  assert.deepEqual(r.warnings, []);
  assert.ok(!r.html.includes("q.uiver.app"));
  assert.match(r.html, /class="tikzcd-node".*?mathvariant="double-struck"/s);
  assert.match(r.html, /class="tikzcd-label".*?mathvariant="double-struck"/s);
  assert.match(r.html, /<annotation[^>]*>50\\%<\/annotation>/);
});

test("tikzcd falls back to escaped source for unsupported options or invalid arrows", () => {
  const cases = [
    [String.raw`\begin{tikzcd}[baseline = {a,b}] A & B \end{tikzcd}`, "baseline = {a,b}"],
    [String.raw`\begin{tikzcd} A \ar[r] \end{tikzcd}`, String.raw`\ar[r]`],
    [String.raw`\begin{tikzcd} A & B \ar[d] \\ C \end{tikzcd}`, String.raw`\ar[d]`],
    [String.raw`\begin{tikzcd} A \ar[r] & {B & C \end{tikzcd}`, "{B & C"],
    [String.raw`\begin{tikzcd} A & B`, String.raw`\end{tikzcd}`],
    [String.raw`\[D = ` + diagram + String.raw`\]`, "D ="],
  ];
  for (const [src, warning] of cases) {
    const r = renderTex(src, macros);
    assert.ok(r.warnings.some(w => w.message.includes(warning)));
    assert.match(r.html, /^<pre class="tex-diagram">/);
    assert.doesNotMatch(r.html, /class="tikzcd"/);
  }
});

test("a tikzcd math error affects only that cell and references keep the usual warning", () => {
  const r = renderTex(String.raw`\begin{tikzcd} \ref{ABCD} \ar[r] & B \end{tikzcd}`, macros);
  assert.deepEqual(r.refs, []);
  assert.ok(r.warnings.some(w => w.message.includes("\\ref inside math")));
  assert.equal(r.warnings.filter(w => w.message.startsWith("Math error:")).length, 1);
  assert.match(r.html, /class="tikzcd-node"><span class="math-error"/);
  assert.match(r.html, /class="tikzcd-node"><span class="katex"/);
});

test("tikzcd escapes HTML in node math, in labels and in the source", () => {
  const r = renderTex(String.raw`\begin{tikzcd}
  \text{<img src=x>} \ar[r, "{\text{<script>}}"] & B
\end{tikzcd}`, macros);
  assert.deepEqual(r.warnings, []);
  assert.match(r.html, /class="tikzcd-node".*?<annotation[^>]*>\\text\{&lt;img src=x&gt;\}/s);
  assert.match(r.html, /class="tikzcd-label".*?<annotation[^>]*>\\scriptstyle \{\\text\{&lt;script&gt;\}\}/s);
  assert.match(r.html, /aria-label="[^"]*&lt;img src=x&gt;[^"]*"/);
  assert.match(r.html, /<pre>[^]*&lt;img src=x&gt;[^]*&lt;script&gt;[^]*<\/pre>/);
  assert.doesNotMatch(r.html, /<(?:img|script)\b/);
});

test("tikzcd rejects hostile colour values", () => {
  for (const option of ['color={red;position:absolute}', '"f"{text={red;position:absolute}}']) {
    const r = renderTex(String.raw`\begin{tikzcd} A \ar[r, ${option}] & B \end{tikzcd}`, macros);
    assert.match(r.html, /<pre class="tex-diagram">/);
    assert.doesNotMatch(r.html, /style=|data-arrows=/);
    assert.ok(r.warnings.some(w => w.message.includes("red;position:absolute")));
  }
});

test("math errors become warnings", () => {
  const r = renderTex(String.raw`$\frac{1}$ and \foo{x}`, macros);
  assert.equal(r.warnings.length, 2);
  assert.match(r.html, /math-error/);
});

test("alias rewriting", () => {
  const src = String.raw`see \ref{dirichlet-char} and \ref{ 4CHK , grh } and $x$`;
  assert.deepEqual(findRefTargets(src).map((t) => t.target), ["dirichlet-char", "4CHK", "grh"]);
  const out = rewriteRefTargets(src, (t) => ({ "dirichlet-char": "4CHK", grh: "6EQS" } as Record<string, string>)[t] ?? null);
  assert.equal(out, String.raw`see \ref{4CHK} and \ref{ 4CHK , 6EQS } and $x$`);
});

test("references in an alignat display leave alignment and the copied source intact", () => {
  const src = String.raw`\begin{alignat*}{2}
2K\cdot\Gamma &= K\cdot f_*\Gamma' &&\qquad\text{by \ref{A234}(iii)}\\
&= f^*K\cdot\Gamma' &&\qquad\text{by the \hyperref[B234]{projection formula}}
\end{alignat*}`;
  const r = renderTex(src, macros);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.refs, ["A234", "B234"]);

  const [mathml, visible] = r.html.split('<span class="katex-html"');
  assert.match(mathml, /columnalign="right left right left" columnspacing="0em"/);
  assert.match(mathml, /<mtext>by\u00a0A234\(iii\)<\/mtext>/);
  assert.match(mathml, /<mtext>by\u00a0the\u00a0B234<\/mtext>/);
  assert.ok(!/[-]/.test(mathml));
  const annotation = /<annotation encoding="application\/x-tex">([^<]*)<\/annotation>/.exec(mathml)?.[1];
  assert.equal(annotation?.replaceAll("&#39;", "'").replaceAll("&amp;", "&"), src);
  assert.deepEqual(visible.match(/col-align-[rl]/g), ["col-align-r", "col-align-l", "col-align-r", "col-align-l"]);
  assert.ok(visible.includes(REF_OPEN + "A234" + REF_CLOSE));
  assert.ok(visible.includes(REF_OPEN + "B234" + REF_SEP + "projection formula" + REF_CLOSE));
  assert.equal(visible.split(REF_OPEN).length - 1, 2);
  assert.equal(rewriteRefTargets(src.replace("A234", "first-step"), tag => tag === "first-step" ? "A234" : null), src);

  const aligned = renderTex(String.raw`\[\begin{aligned}x_i&=y&&\text{by \ref{A234}}\end{aligned}\]`, macros);
  assert.deepEqual(aligned.warnings, []);
  assert.deepEqual(aligned.refs, ["A234"]);
  assert.match(aligned.html, /columnalign="right left right left" columnspacing="0em 1em 0em"/);
  assert.ok(aligned.html.includes(REF_OPEN + "A234" + REF_CLOSE));
});

test("inline math supports refs in text groups and resets mode inside nested math", () => {
  const inline = renderTex(String.raw`$\text{see \ref{T}}$`, macros);
  assert.deepEqual(inline.warnings, []);
  assert.deepEqual(inline.refs, ["T"]);
  assert.ok(inline.html.includes(REF_OPEN + "T" + REF_CLOSE));

  const r = renderTex(String.raw`$\textbf{see {\ref{A,B}} and $x+\textit{\cref{C}}$}\textrm{\Cref{D}}\mbox{\autoref{E}}$`, macros);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.refs, ["A", "B", "C", "D", "E"]);
  assert.ok(r.html.includes('class="mord textbf">' + REF_OPEN + "A" + REF_CLOSE + ", " + REF_OPEN + "B" + REF_CLOSE));
  assert.ok(r.html.includes('class="mord textbf textit">' + REF_OPEN + "C" + REF_CLOSE));

  for (const src of [String.raw`$x=\ref{A}$`, String.raw`$\text{see $x=\ref{A}$}$`]) {
    const outside = renderTex(src, macros);
    assert.equal(outside.warnings[0]?.message, String.raw`\ref inside math works only inside \text{...}.`);
    assert.match(outside.html, /class="math-error"/);
    assert.match(outside.html, /\\ref\{A\}/);
    assert.deepEqual(outside.refs, []);
  }
});

test("hyperref words in math use the normal reference HTML, including inline math", () => {
  const link = String.raw`\hyperref[A234]{the $x+1$ identity}`;
  const r = renderTex("$\\textit{by " + link + "}$", macros);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.refs, ["A234"]);
  const outside = renderInlineTex(link, macros);
  assert.ok(outside.startsWith(REF_OPEN + "A234" + REF_SEP + 'the <span class="katex">'));
  assert.ok(r.html.includes('class="mord textit">' + outside + "</span>"));
  assert.match(r.html, /<mtext mathvariant="italic">A234<\/mtext>/);
});

test("math text refs share save-time alias rewriting, link labels and preview warnings", () => {
  const ac = { aliasToTag: new Map([["first-step", "A234"]]), tags: new Set(["A234"]) };
  const src = String.raw`\begin{align*}x_i&=y&&\text{see \ref{first-step} and \hyperref[B234]{the next step}}\end{align*}`;
  const canonical = canonicalizeRefs(src, ac);
  assert.equal(canonical, src.replace("first-step", "A234"));
  const saved = renderTex(canonical, {});
  const preview = previewTex(src, ac, "");
  const book: Book = {
    chapters: [], sectionsOf: new Map(), resultsOf: new Map(), sectionById: new Map(),
    byTag: new Map([["A234", {
      tag: "A234", id: 1, kind: "result", number: "1.2.3", label: "Lemma 1.2.3",
      title: "", parentId: 1, hidden: false, listed: true,
    }]]),
  };
  const filled = fillRefs(saved.html, book);
  assert.equal(fillRefs(preview.html, book), filled);
  assert.match(filled, /<a class="ref" href="\/tag\/A234" data-tag="A234">Lemma 1\.2\.3<\/a>/);
  assert.match(filled, /<span class="ref-broken" title="Unknown reference B234">the next step<\/span>/);
  const missing = renderTex(String.raw`$\text{\ref{B234}}$`, {});
  assert.match(fillRefs(missing.html, book), /<span class="ref-broken" title="Unknown reference B234">\?\?B234<\/span>/);
  assert.ok(!filled.includes(REF_OPEN));
  assert.deepEqual(saved.refs, ["A234", "B234"]);
  assert.deepEqual(preview.warnings, [{ message: String.raw`Reference: \ref{B234} does not match any tag or alias yet.` }]);

  const invalid = renderTex(String.raw`$\text{\ref{bad!}}$`, macros);
  assert.deepEqual(invalid.refs, []);
  assert.deepEqual(invalid.warnings.map(w => w.message), ['Invalid reference target "bad!".']);
  assert.match(invalid.html, /class="ref-broken">\?\?bad!<\/span>/);
});

test("bibliography", () => {
  assert.deepEqual(parseBibliography(String.raw`\bibitem{A} One. \bibitem{B} Two.`), [
    { key: "A", tex: "One." },
    { key: "B", tex: "Two." },
  ]);
});

test("commands named like Object.prototype members do not crash", () => {
  const r = renderTex(String.raw`\toString{x} \constructor \hasOwnProperty`, macros);
  assert.equal(r.warnings.length, 3);
  assert.equal(renderInlineTex(String.raw`A \toString title`, macros).includes("tex-unknown"), true);
});

test("placeholder characters in the source are stripped", () => {
  const r = renderTex("\\url{\uE000ABCD\uE001} and \uE000ABCD\uE001", macros);
  assert.deepEqual(r.refs, []);
  assert.ok(!/[\uE000\uE001]/.test(r.html));
});

test("javascript urls are not linked", () => {
  const r = renderTex(String.raw`\href{javascript:alert(1)}{x} \url{https://a.b}`, macros);
  assert.ok(!r.html.includes("javascript:"));
  assert.ok(r.html.includes('href="https://a.b"'));
});

test("\hyperref links its own text; aliases in it are rewritten", async () => {
  const { fillRefs } = await import("../src/book.ts");
  const r = renderTex(String.raw`a \hyperref[8JA9]{Dirichlet $\chi$} and \ref{8JC4}; \hyperref{x}`, macros);
  assert.deepEqual(r.refs, ["8JA9", "8JC4"]);
  assert.equal(r.warnings.length, 1); // \hyperref without a target
  const entry = (tag: string, label: string, listed: boolean, refHtml?: string) =>
    [tag, { tag, id: 1, kind: "result", number: "", label, title: "", parentId: 1, hidden: false, listed, refHtml }] as const;
  const book = { chapters: [], sectionsOf: new Map(), resultsOf: new Map(), sectionById: new Map(),
    byTag: new Map([entry("8JA9", "Definition", false, "Dirichlet character"), entry("8JC4", "Definition 1.1.3", true)]) } as never;
  const out = fillRefs(r.html, book);
  assert.match(out, /<a class="ref" href="\/tag\/8JA9" data-tag="8JA9">Dirichlet <span class="katex">/);
  assert.match(out, /data-tag="8JC4">Definition 1\.1\.3<\/a>/);
  // a plain \ref to an unlisted result shows its title
  assert.match(fillRefs(renderTex(String.raw`\ref{8JA9}`, macros).html, book), />Dirichlet character<\/a>/);
  assert.equal(rewriteRefTargets(String.raw`\hyperref[chi]{a} \ref{chi}`, (t) => (t === "chi" ? "8JA9" : null)), String.raw`\hyperref[8JA9]{a} \ref{8JA9}`);
});

test("includegraphics: local figures only, width and alt options", () => {
  const ok = renderTex(String.raw`See:
\includegraphics[width=0.8\textwidth, alt=Graph of G]{/static/figures/g1.svg}`, macros);
  assert.deepEqual(ok.warnings, []);
  assert.match(ok.html, /<figure class="tex-figure"><img src="\/static\/figures\/g1\.svg" alt="Graph of G" style="width:80%" loading="lazy"><\/figure>/);
  for (const bad of ["https://evil.example/x.svg", "/static/figures/../style.css", "/static/x.svg", "javascript:alert(1)"]) {
    const r = renderTex(String.raw`\includegraphics{` + bad + "}", macros);
    assert.equal(r.warnings.length, 1, bad);
    assert.ok(!r.html.includes("<img"), bad);
  }
});

test("inline math keeps touching punctuation on its line", () => {
  // "(" before and ")." after go into one no-wrap span with the formula
  const a = renderTex(String.raw`one ($x = 1$). Next`, macros).html;
  assert.match(a, /^<p>one <span class="math-nobr">\(<span class="katex">/);
  assert.match(a, /<\/span>\)\.<\/span> Next<\/p>$/);
  // spaces on both sides: no wrapper, but the formula's last piece is still held
  const b = renderTex(String.raw`one $x + y$ two`, macros).html;
  assert.ok(!b.includes("math-nobr"));
  assert.equal(b.match(/class="katex-tail"/g)?.length, 1);
  assert.match(b, /<span class="katex-tail"><span class="katex-base">[\s\S]*<\/span><\/span><\/span><\/span> two<\/p>$/);
  // only punctuation is glued (not "-functions"), and typography still applies to it
  const c = renderTex("the $L$-functions and ``$y$''", macros).html;
  assert.equal(c.match(/class="math-nobr"/g)?.length, 1);
  assert.match(c, /<\/span>-functions and <span class="math-nobr">“<span class="katex">/);
  assert.match(c, /<\/span>”<\/span><\/p>$/);
  // display math is untouched
  assert.ok(!renderTex(String.raw`\[ x = 1 \]`, macros).html.includes("katex-tail"));
});
