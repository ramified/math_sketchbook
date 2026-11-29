// Regenerate the squared-norm shells of the Eisenstein lattice for KE28.
import { writeFileSync } from "node:fs";

const width = 500;
const height = 392;
const scale = 46;
const center = [width / 2, height / 2];
const shells = [1, 3, 4, 7, 9];
const counts = new Map(shells.map((m) => [m, 0]));
const dots = [];

for (let b = -5; b <= 5; b++) {
  for (let a = -7; a <= 7; a++) {
    const x = center[0] + scale * (a - b / 2);
    const y = center[1] - scale * Math.sqrt(3) * b / 2;
    if (x < 14 || x > width - 14 || y < 23 || y > height - 23) continue;
    const m = a * a - a * b + b * b;
    if (m === 0) continue;
    const highlighted = counts.has(m);
    if (highlighted) counts.set(m, counts.get(m) + 1);
    dots.push(`    <circle class="${highlighted ? "hit" : "point"}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${highlighted ? 4 : 2.4}" data-norm-squared="${m}"/>`);
  }
}

const rings = shells.map((m) =>
  `  <circle class="ring" cx="${center[0]}" cy="${center[1]}" r="${(scale * Math.sqrt(m)).toFixed(2)}" data-shell="${m}" stroke-linecap="round" stroke-dasharray="1,5"/>`
);
const countLabel = shells.map((m) => `${m} → ${counts.get(m)}`).join("       ");
const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc">`,
  '  <title id="title">Squared-norm shells of the Eisenstein lattice</title>',
  '  <desc id="desc">Five dotted circles about the central origin have squared radii 1, 3, 4, 7 and 9. They contain 6, 6, 6, 12 and 6 lattice points, respectively.</desc>',
  '  <style>',
  '    .panel { fill: #f7faff; }',
  '    .point { fill: #9ba7b7; }',
  '    .hit, .origin { fill: #144d86; }',
  '    .ring { fill: none; stroke: #356e9e; stroke-width: 1.75; }',
  '    .label { fill: #173754; font-family: "Segoe UI", sans-serif; font-size: 17px; }',
  '    @media (prefers-color-scheme: dark) {',
  '      .panel { fill: #192331; }',
  '      .point { fill: #687b91; }',
  '      .hit, .origin { fill: #c3e0ff; }',
  '      .ring { stroke: #8dbce7; }',
  '      .label { fill: #e0edf9; }',
  '    }',
  '  </style>',
  `  <rect class="panel" width="${width}" height="${height}" rx="10"/>`,
  '  <text class="label" x="250" y="28" text-anchor="middle">Squared radius → number of points</text>',
  ...rings,
  '  <g>',
  ...dots,
  '  </g>',
  `  <circle class="origin" cx="${center[0]}" cy="${center[1]}" r="4.5"/>`,
  '  <text class="label" x="260" y="219">0</text>',
  `  <text class="label" x="250" y="373" text-anchor="middle" xml:space="preserve">${countLabel}</text>`,
  '</svg>',
  '',
];

writeFileSync(new URL("../public/static/figures/hexagonal-lattice-zeta3-shells.svg", import.meta.url), svg.join("\n"));
