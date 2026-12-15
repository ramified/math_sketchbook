import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const width = 680;
const height = 738;
const tolerance = 1e-9;
const spacing = 62;
const amplitude = 18;
const delta = 26;
const slope = Math.tan(55 * Math.PI / 180);
const strand = (offset) => amplitude * Math.sin(Math.PI * offset / spacing);
const left = 63;
const right = 402;
const top = 185;
const middle = 475;
const bottom = 680;
const indices = [1, 2, 3, 4];
const position = (first, index) => first + (index - 1) * spacing;
const strandStart = -0.55 * spacing;
const strandEnd = 3.55 * spacing;

const exceptional = (t) => [[t - 25, -25 * slope], [t + 33, 33 * slope]];
const otherExceptional = (t) => [[t - 7, 72 - 27 * slope], [t + 36, 72 + 16 * slope]];
const strictFibre = (t) => [[t + delta, 27], [t + delta, 99]];
const direction = ([[x1, y1], [x2, y2]]) => (y2 - y1) / (x2 - x1);
const at = ([[x1, y1], [x2, y2]], x) => y1 + (x - x1) * (y2 - y1) / (x2 - x1);

function checkFibre(t, first, quotient) {
  const rs = exceptional(t);
  const rr = otherExceptional(t);
  const [[x, low], [, high]] = strictFibre(t);
  assert.ok(rs[0][0] < t && t < rs[1][0] && Math.abs(at(rs, t)) <= tolerance, "R_s through crossing");
  for (const curve of [rs, rr]) {
    assert.ok(Math.abs(direction(curve) - slope) <= tolerance, "exceptional curves parallel");
    const y = at(curve, x);
    assert.ok(curve[0][0] + tolerance < x && x < curve[1][0] - tolerance, "intersection in exceptional curve");
    assert.ok(low + tolerance < y && y < high - tolerance, "intersection in strict fibre");
  }
  // The maximum |dy/dt| of either strand is smaller than the slope of R_s.
  assert.ok(slope > amplitude * Math.PI / spacing + tolerance, "unique transverse meeting with the strands");
  if (quotient) assert.ok(low > tolerance, "strict fibre above the section");
  else assert.ok(low - Math.abs(strand(x - first)) >= 8 - tolerance, "strict fibre clears both strands");
  // A bound over the entire interval, including between sampled points.
  assert.ok(rr[0][1] > (quotient ? 0 : amplitude) + tolerance, "R_r above the section");
  assert.ok(at(rr, x) > at(rs, x) + tolerance, "parallel exceptional curves disjoint");
}

const number = (value) => Number(value.toFixed(5));
const point = (coordinates) => coordinates.map(number).join(" ");
const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const glyph = (text, { sub, prime = false, tilde = false, subTilde = false, italic = true } = {}) =>
  ({ text, sub, prime, tilde, subTilde, italic });
const operator = (text) => glyph(text, { italic: false });

export function buildFigure() {
  const geometry = [];
  const paths = [];
  const labels = [];
  const boxes = [];

  function path(points, className = "curve", marker = "") {
    paths.push(`<path class="${className}" d="M${points.map(point).join("L")}"${marker}/>`);
    for (let i = 1; i < points.length; i++) geometry.push([points[i - 1], points[i]]);
  }

  function dot(x, y) {
    paths.push(`<circle class="dot" cx="${x}" cy="${y}" r="2.8"/>`);
    geometry.push([[x - 2.8, y - 2.8], [x + 2.8, y + 2.8]], [[x - 2.8, y + 2.8], [x + 2.8, y - 2.8]]);
  }

  function label(x, y, tokens, size = 15, anchor = "middle") {
    const subSize = 0.72 * size;
    const textWidth = (text, fontSize) => 0.55 * fontSize * [...text].length;
    const widths = tokens.map(({ text, sub, prime }) =>
      textWidth(text, size) + Math.max(textWidth(sub ?? "", subSize), prime ? 0.3 * size : 0));
    const total = widths.reduce((sum, value) => sum + value, 0);
    const start = anchor === "middle" ? x - total / 2 : x;
    const name = tokens.map(({ text, sub, tilde }) => text + (tilde ? "\u0303" : "") + (sub ?? "")).join("");
    boxes.push({ name, left: start - 1, right: start + total + 1,
      top: y - (tokens.some(({ tilde }) => tilde) ? 1.17 : 0.8) * size,
      bottom: y + (tokens.some(({ sub }) => sub) ? 0.3 : 0.18) * size });
    let offset = start;
    const spans = [];
    const accents = [];
    function accent(centre, height, fontSize) {
      const half = 0.19 * fontSize;
      accents.push(`<path class="tilde" d="M${point([centre - half, height])}q${point([half / 2, -2.5])} ${point([half, 0])}t${point([half, 0])}"/>`);
    }
    for (const [i, { text, sub, prime, tilde, subTilde, italic }] of tokens.entries()) {
      const afterGlyph = offset + textWidth(text, size);
      if (text.trim()) {
        spans.push(`<tspan x="${number(offset)}" y="${y}"${italic ? ' class="m"' : ""}>${escape(text)}</tspan>`);
      }
      if (tilde) accent(offset + 0.33 * size, y - 0.89 * size, size);
      if (prime) spans.push(`<tspan x="${number(afterGlyph)}" y="${y}">′</tspan>`);
      if (sub) {
        const subBaseline = y + 0.23 * size;
        spans.push(`<tspan x="${number(afterGlyph)}" y="${number(subBaseline)}" font-size="${number(subSize)}">${escape(sub)}</tspan>`);
        if (subTilde) accent(afterGlyph + 0.33 * subSize, subBaseline - 0.89 * subSize, subSize);
      }
      offset += widths[i];
    }
    labels.push(`<text x="${number(start)}" y="${y}" font-size="${size}">${spans.join("")}</text>${accents.join("")}`);
  }

  function strands(first, base) {
    for (const sign of [-1, 1]) {
      const step = spacing / 40;
      const samples = Array.from({ length: 165 }, (_, i) => {
        const offset = strandStart + i * step;
        return [first + offset, base + sign * strand(offset)];
      });
      assert.ok(Math.abs(samples.at(-1)[0] - first - strandEnd) <= tolerance, "strand endpoint");
      for (const index of indices) {
        const [x, y] = samples[22 + (index - 1) * 40];
        assert.ok(Math.abs(x - position(first, index)) <= tolerance && Math.abs(y - base) <= tolerance, "strand crossing");
      }
      path(samples);
    }
  }

  label(32, 54, [glyph("X")], 26, "start");
  label(368, 54, [glyph("X′")], 26, "start");
  label(32, 432, [glyph("E")], 26, "start");
  label(368, 346, [glyph("X", { tilde: true })], 26, "start");
  label(634, bottom + 7, [operator("ℙ¹")], 25, "start");

  strands(left, top);
  strands(right, top);
  strands(left, middle);
  path([[right + strandStart, middle], [right + strandEnd, middle]]);
  path([[right + strandStart, bottom], [right + strandEnd, bottom]]);
  label(292, top + 1, [glyph("C", { sub: "0" })], 16, "start");
  label(630, top + 1, [glyph("C", { sub: "0", prime: true })], 16, "start");
  label(630, middle + 4, [glyph("C", { sub: "0", tilde: true })], 16, "start");

  for (const index of indices) {
    const x = position(left, index);
    const t = position(right, index);
    path([[x, top - 89], [x, top + 39]]);
    dot(x, top);
    dot(x, top - 60);
    label(x, top - 98, [glyph("l", { sub: String(index) })]);
    label(x + 11, top + 3, [glyph("s", { sub: String(index) })], 14, "start");
    label(x + 10, top - 57, [glyph("r", { sub: String(index) })], 14, "start");
    dot(x, middle);
    label(x + 12, middle + 3, [glyph("w", { sub: String(index) })], 14, "start");
    dot(t, bottom);
    label(t, bottom + 27, [glyph("b", { sub: String(index) })]);

    for (const [base, tilde] of [[top, false], [middle, true]]) {
      checkFibre(t, right, tilde);
      for (const curve of [exceptional(t), otherExceptional(t), strictFibre(t)]) {
        path(curve.map(([u, v]) => [u, base - v]));
      }
      label(t + delta, base - 111, [glyph("l", { sub: String(index), prime: !tilde, tilde })]);
      label(t + 40, base - 96, [glyph("R", { sub: `r,${index}`, tilde })], 14, "start");
      label(t - 24, base + 54, [glyph("R", { sub: `s,${index}`, tilde })], 14);
    }
  }





  function arrow(from, to) {
    path([from, to], "map", ' marker-end="url(#arrow)"');
  }
  arrow([356, 47], [315, 47]);
  label(335, 34, [glyph("β")], 18);
  arrow([156, 299], [156, 385]);
  label(172, 347, [glyph("ρ")], 18);
  arrow([494, 299], [494, 327]);
  label(511, 318, [glyph("f")], 18);
  arrow([494, 587], [494, 647]);
  arrow([285, 512], [393, 647]);

  for (const [index, box] of boxes.entries()) {
    assert.ok(box.left >= 0 && box.right <= width && box.top >= 0 && box.bottom <= height, `${box.name} outside figure`);
    for (const other of boxes.slice(index + 1)) {
      assert.ok(box.right <= other.left + tolerance || other.right <= box.left + tolerance ||
        box.bottom <= other.top + tolerance || other.bottom <= box.top + tolerance, `${box.name} overlaps ${other.name}`);
    }
    for (const segment of geometry) {
      assert.ok(!intersectsBox(segment, box), `${box.name} overlaps a curve or arrow`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc">
  <title id="title">X, X′ and X̃ over E[2]</title>
  <desc id="desc">The four marked fibres, the exceptional curves on the blow-up and their images in the quotient, with arrows to the bases.</desc>
  <defs>
    <marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="strokeWidth">
      <path class="tip" d="M0 0L7 3.5L0 7Z"/>
    </marker>
  </defs>
  <style>
    .bg { fill: #f7faff; } .curve { stroke: #34465a; stroke-width: 1.45; fill: none; }
    .dot { fill: #34465a; } .map, .tilde { stroke: #174a86; stroke-width: 1.4; fill: none; } .tip { fill: #174a86; }
    text { font-family: "Cambria Math", Cambria, Georgia, serif; fill: #14253a; } .m { font-style: italic; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #192331; } .curve { stroke: #c7d4e5; } .dot { fill: #c7d4e5; }
      .map, .tilde { stroke: #a5cdff; } .tip { fill: #a5cdff; } text { fill: #e0ebf8; }
    }
  </style>
  <rect class="bg" width="${width}" height="${height}" rx="10"/>
  ${paths.join("\n  ")}
  ${labels.join("\n  ")}
</svg>
`;
}

// Clip the segment's parameter interval against the horizontal and vertical bounds.
function intersectsBox([from, to], box) {
  let enter = 0;
  let exit = 1;
  for (const [axis, min, max] of [[0, box.left, box.right], [1, box.top, box.bottom]]) {
    const step = to[axis] - from[axis];
    if (Math.abs(step) <= tolerance) {
      if (from[axis] < min || from[axis] > max) return false;
      continue;
    }
    const a = (min - from[axis]) / step;
    const b = (max - from[axis]) / step;
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
  }
  return enter <= exit + tolerance;
}

export const figurePath = new URL("../public/static/figures/treibich-verdier-curves.svg", import.meta.url);
export const figureCheckMessage = "figure checks passed";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(figurePath, buildFigure());
  console.log(figureCheckMessage);
}
