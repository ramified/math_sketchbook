// Regenerate the threshold plot used in MA25.
import { writeFileSync } from "node:fs";

const leftJump = 198;
const rightJump = 402;
const axis = 190;
const upper = 54;
const middle = 101;
const lower = 148;

const endpoint = (x, y, closed) =>
  `<circle class="${closed ? "closed" : "open"}" cx="${x}" cy="${y}" r="5"/>`;
const segment = (x1, x2, y) => `<path class="segment" d="M${x1} ${y}H${x2}"/>`;

const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 238" width="600" height="238" role="img" aria-labelledby="title desc">',
  '  <title id="title">Harder–Narasimhan filtration at threshold t</title>',
  '  <desc id="desc">On the top level, L extends through minus ln 3. On the middle level, Z e 1 extends from just above minus ln 3 through 0. The bottom level is the zero lattice above 0. The three levels share a t-axis. Filled circles mark included endpoints.</desc>',
  '  <style>',
  '    .panel, .open { fill: #f7faff; }',
  '    .axis { fill: none; stroke: #34465a; stroke-width: 1.8; }',
  '    .guide { fill: none; stroke: #8293aa; stroke-width: 1.3; stroke-dasharray: 4 4; }',
  '    .segment, .open, .closed { stroke: #235692; stroke-width: 2.4; }',
  '    .closed, .tip { fill: #235692; }',
  '    text { font-family: "Segoe UI", sans-serif; font-size: 18px; fill: #253952; text-anchor: middle; }',
  '    .piece { font-family: Georgia, serif; font-size: 23px; }',
  '    .integer { font-family: "Cambria Math", "Segoe UI Symbol", "DejaVu Sans", serif; }',
  '    @media (prefers-color-scheme: dark) {',
  '      .panel, .open { fill: #192331; }',
  '      .axis { stroke: #c7d4e5; }',
  '      .guide { stroke: #869ab3; }',
  '      .segment, .open, .closed { stroke: #a5cdff; }',
  '      .closed, .tip { fill: #a5cdff; }',
  '      text { fill: #e0ebf8; }',
  '    }',
  '  </style>',
  '  <rect class="panel" width="600" height="238" rx="10"/>',
  `  <path class="guide" d="M${leftJump} ${upper}V${axis} M${rightJump} ${middle}V${axis}"/>`,
  `  <path class="axis" d="M28 ${axis}H572 m-8-5 8 5-8 5 M36 ${axis - 5}l-8 5 8 5 M${leftJump} ${axis - 6}v12 M${rightJump} ${axis - 6}v12"/>`,
  `  <text x="581" y="${axis + 26}">t</text>`,
  `  <text x="${leftJump}" y="${axis + 26}">−ln 3</text>`,
  `  <text x="${rightJump}" y="${axis + 26}">0</text>`,
  `  <text class="piece" x="110" y="${upper - 16}">L</text>`,
  `  <text class="piece" x="300" y="${middle - 16}"><tspan class="integer">ℤ</tspan> e₁</text>`,
  `  <text class="piece" x="490" y="${lower - 16}">{0}</text>`,
  '  ' + segment(36, leftJump, upper),
  '  ' + segment(leftJump, rightJump, middle),
  '  ' + segment(rightJump, 564, lower),
  `  <path class="tip" d="M29 ${upper}l10-5v10Z M571 ${lower}l-10-5v10Z"/>`,
  '  ' + endpoint(leftJump, upper, true),
  '  ' + endpoint(leftJump, middle, false),
  '  ' + endpoint(rightJump, middle, true),
  '  ' + endpoint(rightJump, lower, false),
  '</svg>',
  '',
];

writeFileSync(new URL("../public/static/figures/hn-threshold-z-plus-3z.svg", import.meta.url), svg.join("\n"));
