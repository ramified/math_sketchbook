import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import mathjax from "mathjax";

const { startup, tex2svg } = await mathjax.init({
  loader: { load: ["input/tex-base", "output/svg", "[tex]/ams"] },
  tex: {
    packages: ["base", "ams"],
    formatError(_jax, error) { throw error; },
  },
  svg: { fontCache: "none" },
  startup: { typeset: false },
});
const { adaptor } = startup;


const width = 760;
const height = 860;
const tolerance = 1e-9;
const spacing = 62;
const amplitude = 18;
const delta = 26;
const slope = Math.tan(55 * Math.PI / 180);
const strand = (offset) => amplitude * Math.sin(Math.PI * offset / spacing);
const left = 63;
const right = 470;
const top = 185;
const middle = 535;
const bottom = 790;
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
const escapeAttribute = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const tex = String.raw;

function overlaps(box, other) {
  return box.left < other.right - tolerance && other.left < box.right - tolerance &&
    box.top < other.bottom - tolerance && other.top < box.bottom - tolerance;
}

export function buildFigure() {
  const segments = [];
  const dots = [];
  const paths = [];
  const labels = [];
  const boxes = [];

  function path(points, className = "curve") {
    paths.push(`<path class="${className}" d="M${points.map(point).join("L")}"/>`);
    for (let i = 1; i < points.length; i++) {
      segments.push({ endpoints: [points[i - 1], points[i]], className });
    }
  }

  function dot(x, y) {
    const radius = 2.8;
    paths.push(`<circle class="dot" cx="${x}" cy="${y}" r="${radius}"/>`);
    dots.push({ left: x - radius, right: x + radius, top: y - radius, bottom: y + radius });
  }

  function label(name, x, y, { size = 16, align = "center", vertical = "top" } = {}) {
    const svg = adaptor.firstChild(tex2svg(name, { display: false }));
    const viewBox = adaptor.getAttribute(svg, "viewBox");
    const [, , glyphWidth, glyphHeight] = viewBox.split(/\s+/).map(Number);
    assert.ok(glyphWidth > 0 && glyphHeight > 0, `Missing MathJax bounds for ${name}`);

    // The SVG viewBox uses 1,000 units per em. Scale it directly to avoid rounding in the ex attributes.
    const widthPx = glyphWidth * size / 1000;
    const heightPx = glyphHeight * size / 1000;
    const left = align === "left" ? x : x - widthPx / 2;
    const top = y - heightPx * ({ top: 0, middle: 0.5, bottom: 1 })[vertical];
    boxes.push({ name, left, right: left + widthPx, top, bottom: top + heightPx });
    labels.push(`<svg class="label" aria-hidden="true" data-tex="${escapeAttribute(name)}" x="${number(left)}" y="${number(top)}" width="${number(widthPx)}" height="${number(heightPx)}" viewBox="${viewBox}">${adaptor.innerHTML(svg)}</svg>`);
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

  function arrow(from, tip) {
    const dx = tip[0] - from[0];
    const dy = tip[1] - from[1];
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;
    const base = [tip[0] - ux * 9, tip[1] - uy * 9];
    const wings = [-1, 1].map((side) => [base[0] - side * uy * 4.5, base[1] + side * ux * 4.5]);
    path([from, base], "map");
    paths.push(`<path class="tip" d="M${point(tip)}L${wings.map(point).join("L")}Z"/>`);
    for (const endpoints of [[tip, wings[0]], wings, [wings[1], tip]]) {
      segments.push({ endpoints, className: "tip" });
    }
  }

  const leftCentre = (left + position(left, 4)) / 2;
  const rightCentre = (right + position(right, 4)) / 2;
  const rightEnd = right + strandEnd;

  strands(left, top);
  strands(right, top);
  strands(left, middle);
  path([[right + strandStart, middle], [rightEnd, middle]]);
  path([[right + strandStart, bottom], [rightEnd, bottom]]);
  label("C_0", left + strandEnd + 7, top, { align: "left", vertical: "middle" });
  label("C_0'", rightEnd + 7, top, { align: "left", vertical: "middle" });
  label(tex`\widetilde C_0`, rightEnd + 7, middle, { align: "left", vertical: "middle" });

  for (const index of indices) {
    const x = position(left, index);
    const t = position(right, index);
    path([[x, top - 89], [x, top + 39]]);
    dot(x, top);
    dot(x, top - 60);
    label(`l_${index}`, x, top - 96, { vertical: "bottom" });
    label(`s_${index}`, x + 7, top + 22, { align: "left" });
    label(`r_${index}`, x + 7, top - 65, { align: "left" });
    dot(x, middle);
    label(`w_${index}`, x + 6, middle + 21, { align: "left" });
    dot(t, bottom);
    label(`b_${index}`, t, bottom + 12);

    for (const [base, tilde] of [[top, false], [middle, true]]) {
      checkFibre(t, right, tilde);
      const rs = exceptional(t);
      const rr = otherExceptional(t);
      const fibre = strictFibre(t);
      for (const curve of [rs, rr, fibre]) {
        path(curve.map(([u, v]) => [u, base - v]));
      }
      label(tilde ? tex`\widetilde l_${index}` : `l_${index}'`, t + delta, base - fibre[1][1] - 6, { vertical: "bottom" });
      const prefix = tilde ? tex`\widetilde ` : "";
      label(`${prefix}R_{r,${index}}`, rr[1][0] + 4, base - rr[1][1] - 4, { align: "left", vertical: "bottom" });
      label(`${prefix}R_{s,${index}}`, rs[0][0], base - rs[0][1] + 7);
    }
  }

  label("X", leftCentre, top + 72, { size: 20 });
  label("X'", rightCentre, top + 72, { size: 20 });
  label(tex`\widetilde X`, rightCentre, middle + 72, { size: 20 });
  label("E", leftCentre, middle + 52, { size: 20 });
  label(tex`\mathbb P^1`, rightCentre, bottom + 36, { size: 20 });
  label(tex`-K_X\sim 2C_0`, leftCentre, top + 98);
  label(tex`-K_{X'}\sim 2C_0'+\sum_{i=1}^4 R_{s,i}-\sum_{i=1}^4 R_{r,i}`, rightCentre, top + 98);
  label(tex`-K_{\widetilde X}\sim 2\widetilde C_0+\sum_{i=1}^4 \widetilde R_{s,i}`, rightCentre, middle + 100);

  arrow([right + strandStart - 16, top], [left + strandEnd + 42, top]);
  label(tex`\beta`, (right + strandStart + left + strandEnd + 26) / 2, top - 6, { vertical: "bottom" });
  arrow([leftCentre, top + 123], [leftCentre, middle - 42]);
  label(tex`\rho`, leftCentre + 10, (top + middle + 74) / 2, { align: "left", vertical: "middle" });
  arrow([rightCentre, top + 135], [rightCentre, middle - 138]);
  label("f", rightCentre + 10, (top + middle - 10) / 2, { align: "left", vertical: "middle" });
  arrow([rightCentre, middle + 125], [rightCentre, bottom - 16]);
  arrow([leftCentre + 8, middle + 78], [right + strandStart - 16, bottom - 4]);

  for (const [index, box] of boxes.entries()) {
    assert.ok(box.left >= 0 && box.right <= width && box.top >= 0 && box.bottom <= height, `${box.name} outside figure`);
    for (const other of boxes.slice(index + 1)) {
      assert.ok(!overlaps(box, other), `${box.name} overlaps ${other.name}`);
    }
    for (const dotBox of dots) {
      assert.ok(!overlaps(box, dotBox), `${box.name} overlaps a marked point`);
    }
    // Expand by the half-width of the strokes so grazing a curve also fails.
    const padded = { left: box.left - 0.75, right: box.right + 0.75, top: box.top - 0.75, bottom: box.bottom + 0.75 };
    for (const { endpoints, className } of segments) {
      assert.ok(!intersectsBox(endpoints, padded), `${box.name} overlaps a ${className === "curve" ? "curve" : "map arrow"}`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc">
  <title id="title">X, X′ and X̃ over E[2]</title>
  <desc id="desc">The four marked fibres, the exceptional curves on the blow-up and their images in the quotient, with arrows to the bases.</desc>
  <style>
    .bg { fill: #f7faff; } .curve { stroke: #34465a; stroke-width: 1.45; fill: none; }
    .dot { fill: #34465a; } .map { stroke: #174a86; stroke-width: 1.4; fill: none; } .tip { fill: #174a86; }
    .label { color: #14253a; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #192331; } .curve { stroke: #c7d4e5; } .dot { fill: #c7d4e5; }
      .map { stroke: #a5cdff; } .tip { fill: #a5cdff; } .label { color: #e0ebf8; }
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
