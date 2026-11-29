// Regenerate the comparison of the two lattices displayed in KF28.
import { writeFileSync } from "node:fs";

const width = 660;
const height = 345;
const scale = 29;
const centerY = 170;
const lattices = [
  { label: "L₁", centerX: 164, firstNorm: 2 },
  { label: "L₂", centerX: 496, firstNorm: 4 },
];

function drawPanel({ label, centerX, firstNorm }, index) {
  const u = [Math.sqrt(firstNorm), 0];
  const v = [1 / u[0], Math.sqrt(23) / u[0]];
  const pixel = ([x, y]) => [centerX + scale * x, centerY - scale * y]
    .map((coordinate) => coordinate.toFixed(2));
  const vertex = (point) => pixel(point).join(",");
  const origin = [0, 0];
  const opposite = [u[0] + v[0], v[1]];
  const dots = [];

  for (let b = -2; b <= 2; b++) {
    for (let a = -5; a <= 5; a++) {
      const x = a * u[0] + b * v[0];
      const y = b * v[1];
      if (Math.abs(x) > 4.65 || Math.abs(y) > 4.15 || (a === 0 && b === 0)) continue;
      const [cx, cy] = pixel([x, y]);
      dots.push(`    <circle class="point${index}" cx="${cx}" cy="${cy}" r="3.1" data-a="${a}" data-b="${b}"/>`);
    }
  }

  const arrows = [u, v].map((basis, i) => {
    const [x, y] = pixel(basis);
    return `    <line class="basis stroke${index}" x1="${centerX}" y1="${centerY}" x2="${x}" y2="${y}" marker-end="url(#arrow${index})" data-basis="${i + 1}"/>`;
  });
  const [ux, uy] = pixel([u[0] * .58, -.59]);
  const [vx, vy] = pixel([-.35, v[1] + .16]);
  return [
    `  <g class="lattice lattice${index}">`,
    `    <text class="label heading ink${index}" x="${centerX}" y="30" text-anchor="middle">${label}</text>`,
    `    <path class="axes" d="M${centerX - 139} ${centerY}h278 M${centerX} ${centerY - 123}v246"/>`,
    `    <path class="axes" d="M${centerX - scale} ${centerY - 3}v6 M${centerX + scale} ${centerY - 3}v6 M${centerX - 3} ${centerY - scale}h6 M${centerX - 3} ${centerY + scale}h6"/>`,
    `    <text class="axis-label" x="${centerX + 137}" y="${centerY - 7}" text-anchor="end">x</text>`,
    `    <text class="axis-label" x="${centerX + 7}" y="${centerY - 115}">y</text>`,
    `    <polygon class="cell${index}" points="${[origin, u, opposite, v].map(vertex).join(" ")}" fill-opacity=".8"/>`,
    `    <polyline class="edge stroke${index}" points="${[u, opposite, v].map(vertex).join(" ")}" stroke-dasharray="5 4"/>`,
    ...dots,
    ...arrows,
    `    <circle class="ink${index}" cx="${centerX}" cy="${centerY}" r="4"/>`,
    `    <text class="label ink${index}" x="${centerX - 9}" y="${centerY + 21}" text-anchor="end">0</text>`,
    `    <text class="label ink${index}" x="${ux}" y="${uy}" text-anchor="middle">u</text>`,
    `    <text class="label ink${index}" x="${vx}" y="${vy}" text-anchor="end">v</text>`,
    '  </g>',
  ];
}

const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc">`,
  '  <title id="title">Two lattices of discriminant minus 23 at the same scale</title>',
  '  <desc id="desc">The left lattice has a shorter horizontal basis vector and taller fundamental parallelogram. The right lattice has a longer horizontal basis vector and shorter fundamental parallelogram. Both cells have area square root of 23.</desc>',
  '  <style>',
  '    .panel { fill: #f7faff; }',
  '    .axes { fill: none; stroke: #7b8997; stroke-width: 1; }',
  '    .divider { stroke: #c7d0dc; }',
  '    .axis-label, .caption { fill: #354a5e; font-family: "Segoe UI", sans-serif; font-size: 16px; }',
  '    .basis, .edge { fill: none; stroke-width: 2.4; }',
  '    .stroke0 { stroke: #205692; }',
  '    .stroke1 { stroke: #893d22; }',
  '    .ink0 { fill: #205692; }',
  '    .ink1 { fill: #893d22; }',
  '    .point0 { fill: #54749a; }',
  '    .point1 { fill: #93604e; }',
  '    .cell0 { fill: #d4e5fb; }',
  '    .cell1 { fill: #f6dfd0; }',
  '    .label { font-family: "Segoe UI", sans-serif; font-size: 18px; }',
  '    .heading { font-size: 23px; font-weight: 600; }',
  '    @media (prefers-color-scheme: dark) {',
  '      .panel { fill: #192331; }',
  '      .axes { stroke: #8999aa; }',
  '      .divider { stroke: #465467; }',
  '      .axis-label, .caption { fill: #dae5ef; }',
  '      .stroke0 { stroke: #aed4ff; }',
  '      .stroke1 { stroke: #ffc2a3; }',
  '      .ink0 { fill: #aed4ff; }',
  '      .ink1 { fill: #ffc2a3; }',
  '      .point0 { fill: #97b8dd; }',
  '      .point1 { fill: #d5a78c; }',
  '      .cell0 { fill: #304767; }',
  '      .cell1 { fill: #624033; }',
  '    }',
  '  </style>',
  '  <defs>',
  ...lattices.map((_, index) => `    <marker id="arrow${index}" viewBox="0 0 10 8" markerWidth="10" markerHeight="8" refX="10" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path class="ink${index}" d="M0 0L10 4L0 8Z"/></marker>`),
  '  </defs>',
  `  <rect class="panel" width="${width}" height="${height}" rx="10"/>`,
  '  <path class="divider" d="M330 22v277"/>',
  ...lattices.flatMap(drawPanel),
  '  <text class="caption" x="330" y="324" text-anchor="middle">A unit tick has the same length in both plots.</text>',
  '</svg>',
  '',
];

writeFileSync(new URL("../public/static/figures/genus-discriminant-23.svg", import.meta.url), svg.join("\n"));
