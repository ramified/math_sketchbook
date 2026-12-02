import assert from "node:assert/strict";
import { test } from "node:test";
import { parseTikzcd, renderTikzcd } from "../src/tikzcd.ts";

const tex = String.raw;

test("keeps empty cells and protects TeX delimiters inside groups", () => {
  const parsed = parseTikzcd(tex`\begin{tikzcd}
    \begin{matrix}{a&b\\c&d}\end{matrix} && \text{A \& B} \\
    & {\frac{1}{2}} &
  \end{tikzcd}`);
  assert.deepEqual(parsed.rows, [
    [tex`\begin{matrix}{a&b\\c&d}\end{matrix}`, "", tex`\text{A \& B}`],
    ["", tex`{\frac{1}{2}}`, ""],
  ]);
  assert.deepEqual(parsed.options, { rowSep: 1.8, columnSep: 2.4, rowGaps: [0] });
  assert.deepEqual(parsed.unsupported, []);
});

test("parses named separations, explicit dimensions and positive or negative extra row gaps", () => {
  const parsed = parseTikzcd(tex`\begin{tikzcd}[sep=small, row sep={2em}, column sep=scriptsize]
    A \\[2pt] B \\[-.5em] C
  \end{tikzcd}`);
  assert.deepEqual(parsed.options, { rowSep: 2, columnSep: 0.9, rowGaps: [0.2, -0.5] });
  assert.deepEqual(parsed.unsupported, []);

  const presets = [
    ["tiny", 0.45, 0.6], ["scriptsize", 0.67, 0.9], ["small", 0.9, 1.2],
    ["normal", 1.8, 2.4], ["large", 2.7, 3.6], ["huge", 3.6, 4.8],
  ] as const;
  for (const [name, rowSep, columnSep] of presets) {
    assert.deepEqual(parseTikzcd(tex`\begin{tikzcd}[sep=${name}] A \end{tikzcd}`).options,
      { rowSep, columnSep, rowGaps: [] });
  }
});

test("resolves relative arrows and one-based quiver coordinates in source order", () => {
  const parsed = parseTikzcd(tex`A \ar[drr] & B & C \\
    D & E & F \arrow[ull]
    \arrow[from=1-3, to=2-1]`);
  assert.deepEqual(parsed.rows, [["A", "B", "C"], ["D", "E", "F"]]);
  assert.deepEqual(parsed.arrows.map(({ from, to }) => [from, to]), [
    [[0, 0], [1, 2]], [[1, 2], [0, 0]], [[0, 2], [1, 0]],
  ]);
  assert.deepEqual(parsed.unsupported, []);
});

test("reads quoted labels, apostrophes, braced options and bare options", () => {
  const parsed = parseTikzcd(tex`A \ar[r, "{f[x,y]}'"'{description, pos=.3, blue},
    "\text{a "quoted" word}" near start, "g"{near end, swap, anchor=center, text=red},
    "h" description] & B`);
  assert.deepEqual(parsed.arrows[0].labels, [
    { tex: "{f[x,y]}'", pos: 0.3, swap: true, center: true, description: true, color: "blue" },
    { tex: tex`\text{a "quoted" word}`, pos: 0.25, swap: false, center: false, description: false },
    { tex: "g", pos: 0.75, swap: true, center: true, description: false, color: "red" },
    { tex: "h", pos: 0.5, swap: false, center: true, description: true },
  ]);
  assert.deepEqual(parsed.unsupported, []);
});

test("parses head and tail styles, aliases, and line appearances", () => {
  const { arrows, unsupported } = parseTikzcd(tex`A &
    B \arrow[l, hook, dashed, two heads, red]
      \ar[l, hook', dotted, no head, swap]
      \ar[l, tail, crossing over]
      \ar[l, maps to]
      \ar[l, mapsto]
      \ar[l, equals]
      \ar[l, equal]
      \ar[l, Rightarrow]
      \ar[l, draw=none]`);
  assert.deepEqual(arrows.map(({ head, tail, double, dash, hidden, crossing }) =>
    [head, tail, double, dash, hidden, crossing]), [
    ["two", "hook", false, "dashed", false, false],
    ["none", "hook'", false, "dotted", false, false],
    ["to", "tail", false, undefined, false, true],
    ["to", "bar", false, undefined, false, false],
    ["to", "bar", false, undefined, false, false],
    ["none", "none", true, undefined, false, false],
    ["none", "none", true, undefined, false, false],
    ["implies", "none", true, undefined, false, false],
    ["to", "none", false, undefined, true, false],
  ]);
  assert.equal(arrows[0].color, "red");
  assert.equal(arrows[1].swap, true);
  assert.deepEqual(unsupported, []);
});

test("parses signed shifts, quiver heights and bend angles", () => {
  const { arrows, unsupported } = parseTikzcd(tex`A
    \ar[r, shift left, curve={height=-12pt}]
    \ar[r, shift right=2.5, curve={height=1em, pos=.25}]
    \ar[r, shift right, bend left=15]
    \ar[r, shift left=-2, bend right]
    & B`);
  assert.deepEqual(arrows.map(arrow => arrow.shift), [1, -2.5, -1, -2]);
  assert.deepEqual(arrows.map(arrow => arrow.curve), [
    { height: -12 / 10, pos: 0.35 }, { height: 1, pos: 0.25 }, { angle: -15 }, { angle: 30 },
  ]);
  assert.deepEqual(unsupported, []);
});

test("retains unsupported option text and reports unresolved arrows", () => {
  const parsed = parseTikzcd(tex`\begin{tikzcd}[column sep=bogus, baseline = {x,y}]
    A \ar[r, shorten   >=1pt, "x"{inner sep=0pt, mystery ={a,b}}, curve={height=2pt, strange = 4}]
    &[B] \\[bigger] C \ar[rr, to=0-9]
  \end{tikzcd}`);
  assert.deepEqual(parsed.unsupported, [
    "column sep=bogus", "baseline = {x,y}", "shorten   >=1pt",
    "inner sep=0pt", "mystery ={a,b}", "strange = 4", "bigger", "to=0-9", tex`\ar[rr, to=0-9]`,
  ]);
  assert.equal(parsed.arrows.length, 1);
});

test("renders grid positions, passes script-style math for labels and escapes arrow data", () => {
  const math: string[] = [];
  const { html, unsupported } = renderTikzcd(tex`A \ar[r, "{x<&>}'"] & B \\[2pt] C`, input => {
    math.push(input);
    return "<i></i>";
  });
  assert.deepEqual(math, ["A", "B", "C", tex`\scriptstyle {x<&>}'`]);
  const data = html.match(/data-arrows="([^"]+)"/)?.[1];
  assert.ok(data?.includes("{x&lt;&amp;&gt;}&#39;"));
  assert.equal(html.match(/class="tikzcd-cell(?: tikzcd-occupied)?"/g)?.length, 4);
  assert.equal(html.match(/margin-bottom:0\.2em/g)?.length, 2);
  assert.match(html, /<svg class="tikzcd-arrows"/);
  assert.deepEqual(unsupported, []);
});
