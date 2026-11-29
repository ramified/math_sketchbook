// Draws the fundamental parallelogram of the hexagonal lattice in KA24.
// Run: node scripts/plot-hexagonal-lattice.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const W = 500, H = 252, SCALE = 62, MARGIN = 10;
const X = (x) => 184 + x * SCALE;
const Y = (y) => 164 - y * SCALE;
const f = (value) => value.toFixed(2);
const point = ([x, y]) => [f(X(x)), f(Y(y))];

const e1 = [Math.SQRT2, 0];
const e2 = [1 / Math.SQRT2, Math.sqrt(3 / 2)];
const latticePoint = (a, b) => [a * e1[0] + b * e2[0], b * e2[1]];
const origin = latticePoint(0, 0);
const corner = latticePoint(1, 1);
const cell = [origin, e1, corner, e2];
const points = (vertices) => vertices.map((vertex) => point(vertex).join(",")).join(" ");

const style = `<style>
  .cell { fill: #dceafd; }
  .point { fill: #687481; }
  .excluded { fill: none; stroke: #235692; stroke-width: 2; stroke-dasharray: 5 4; }
  .vector { fill: none; stroke: #235692; stroke-width: 2.5; marker-end: url(#arrow); }
  .arrow, .origin, .label { fill: #235692; }
  .label { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 21px; }
  .basis { font-style: italic; }
  @media (prefers-color-scheme: dark) {
    .cell { fill: #263b54; }
    .point { fill: #9aa7b6; }
    .excluded, .vector { stroke: #9ec7fd; }
    .arrow, .origin, .label { fill: #9ec7fd; }
  }
</style>`;

const out = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="title">`,
  '<title id="title">Hexagonal lattice with the fundamental parallelogram shaded and the excluded edges dashed</title>',
  style,
  '<defs><marker id="arrow" viewBox="0 0 10 8" markerWidth="10" markerHeight="8" refX="10" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path class="arrow" d="M0 0L10 4L0 8Z"/></marker></defs>',
  `<polygon class="cell" points="${points(cell)}"/>`,
  `<polyline class="excluded" points="${points([e1, corner, e2])}"/>`,
  '<g class="point">',
];

for (let b = -4; b <= 4; b++) {
  for (let a = -6; a <= 6; a++) {
    const [x, y] = latticePoint(a, b);
    const cx = X(x), cy = Y(y);
    if (cx < MARGIN || cx > W - MARGIN || cy < MARGIN || cy > H - MARGIN) continue;
    out.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="3.4"/>`);
  }
}
out.push('</g>');

const [ox, oy] = point(origin);
for (const basis of [e1, e2]) {
  const [x, y] = point(basis);
  out.push(`<line class="vector" x1="${ox}" y1="${oy}" x2="${x}" y2="${y}"/>`);
}
out.push(
  `<circle class="origin" cx="${ox}" cy="${oy}" r="4"/>`,
  `<text class="label" x="${f(X(0) - 9)}" y="${f(Y(0) + 22)}" text-anchor="end">0</text>`,
  `<text class="label basis" x="${f(X(e1[0] / 2))}" y="${f(Y(0) + 24)}" text-anchor="middle">e₁</text>`,
  `<text class="label basis" x="${f(X(e2[0] / 2) - 11)}" y="${f(Y(e2[1] / 2) - 3)}" text-anchor="end">e₂</text>`,
  '</svg>',
  '',
);

const figures = new URL("../public/static/figures/", import.meta.url);
mkdirSync(figures, { recursive: true });
writeFileSync(new URL("hexagonal-lattice-a2.svg", figures), out.join("\n"), "utf8");
