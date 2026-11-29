// Regenerate the fundamental parallelogram used in KA24.
import { writeFileSync } from "node:fs";

const width = 500;
const height = 236;
const scale = 76;
const one = [1, 0];
const zeta = [-1 / 2, Math.sqrt(3) / 2];
const latticePoint = (a, b) => [a * one[0] + b * zeta[0], a * one[1] + b * zeta[1]];
const toPixel = ([x, y]) => [226 + x * scale, 153 - y * scale];
const position = (point) => toPixel(point).map((coordinate) => coordinate.toFixed(2));
const points = (vertices) => vertices.map((vertex) => position(vertex).join(",")).join(" ");
const origin = latticePoint(0, 0);
const corner = latticePoint(1, 1);
const [ox, oy] = position(origin);

const dots = [];
for (let b = -4; b <= 4; b++) {
  for (let a = -6; a <= 6; a++) {
    const [x, y] = toPixel(latticePoint(a, b));
    if (x < 20 || x > width - 20 || y < 18 || y > height - 18) continue;
    dots.push('    <circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="3.2"/>');
  }
}
const vectors = [one, zeta].map((basis) => {
  const [x, y] = position(basis);
  return '  <line class="vector" x1="' + ox + '" y1="' + oy + '" x2="' + x + '" y2="' + y + '"/>';
});

const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 236" width="500" height="236" role="img" aria-labelledby="title desc">',
  '  <title id="title">Fundamental parallelogram of the Eisenstein lattice</title>',
  '  <desc id="desc">The arrows from zero to 1 and to zeta 3 form an angle of 120 degrees. The shaded cell has area square root of 3 divided by 2.</desc>',
  '  <style>',
  '    .panel { fill: #f7faff; }',
  '    .cell { fill: #d4e5fb; }',
  '    .points { fill: #607186; }',
  '    .edge, .vector { fill: none; stroke: #235692; stroke-width: 2.5; }',
  '    .edge { stroke-dasharray: 5 4; }',
  '    .vector { marker-end: url(#arrow); }',
  '    .ink, .label { fill: #235692; }',
  '    .label { font-family: "Segoe UI", sans-serif; font-size: 22px; }',
  '    @media (prefers-color-scheme: dark) {',
  '      .panel { fill: #192331; }',
  '      .cell { fill: #303f5a; }',
  '      .points { fill: #a3b2c4; }',
  '      .edge, .vector { stroke: #a5cdff; }',
  '      .ink, .label { fill: #a5cdff; }',
  '    }',
  '  </style>',
  '  <defs><marker id="arrow" viewBox="0 0 10 8" markerWidth="10" markerHeight="8" refX="10" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path class="ink" d="M0 0L10 4L0 8Z"/></marker></defs>',
  '  <rect class="panel" width="500" height="236" rx="10"/>',
  '  <polygon class="cell" points="' + points([origin, one, corner, zeta]) + '"/>',
  '  <polyline class="edge" points="' + points([one, corner, zeta]) + '"/>',
  '  <g class="points">',
  ...dots,
  '  </g>',
  ...vectors,
  '  <circle class="ink" cx="' + ox + '" cy="' + oy + '" r="4"/>',
  '  <text class="label" x="219" y="179" text-anchor="end">0</text>',
  '  <text class="label" x="264" y="178" text-anchor="middle">1</text>',
  '  <text class="label" x="197" y="123" text-anchor="end">ζ₃</text>',
  '</svg>',
  '',
];

writeFileSync(new URL("../public/static/figures/hexagonal-lattice-zeta3.svg", import.meta.url), svg.join("\n"));
