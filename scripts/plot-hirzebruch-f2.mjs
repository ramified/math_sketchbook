// Regenerate the Picard lattice picture of the Hirzebruch surface F_2.
import { writeFileSync } from "node:fs";
const u = 50, ox = 190, oy = 210;
const P = (x, y) => `${ox + u * x} ${oy - u * y}`;
const right = 5.6, top = 3.5, bottom = 4.4;
const dots = [];
for (let x = -3; x <= 5; x++) for (let y = -4; y <= 3; y++) dots.push(`<circle class="dot" cx="${ox + u * x}" cy="${oy - u * y}" r="3"/>`);
function arrow(x, y) {
  const len = Math.hypot(x, y), dx = x / len, dy = -y / len, X = ox + u * x, Y = oy - u * y;
  const bx = X - 12 * dx, by = Y - 12 * dy;
  const n = (v) => v.toFixed(1);
  return `<path class="vec" d="M${ox} ${oy}L${n(X - 9 * dx)} ${n(Y - 9 * dy)}"/><path class="tip" d="M${X} ${Y}L${n(bx - 5 * dy)} ${n(by + 5 * dx)}L${n(bx + 5 * dy)} ${n(by - 5 * dx)}Z"/>`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 440" width="680" height="440" role="img" aria-labelledby="title desc">
  <title id="title">Divisor classes on the Hirzebruch surface F2</title>
  <desc id="desc">Lattice points x h + y f. The nef cone is the first quadrant, spanned by h and f. The effective cone is spanned by f and b, where b is at (1,-2). The canonical class is at (-2,0).</desc>
  <defs><pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="stripe" width="5" height="14"/></pattern></defs>
  <style>
    .bg { fill: #f7faff; } .nef { fill: #f3d95b; opacity: .65; } .stripe { fill: #2f8f5b; opacity: .35; }
    .box { fill: none; stroke: #34465a; } .axis { stroke: #34465a; stroke-width: 1.4; fill: none; }
    .guide { stroke: #66788f; stroke-width: 1.4; stroke-dasharray: 5 4; fill: none; }
    .dot { fill: #34465a; } .vec { stroke: #174a86; stroke-width: 3; } .tip { fill: #174a86; }
    text { font-family: "Cambria Math", Cambria, Georgia, serif; font-size: 21px; fill: #14253a; } .m { font-style: italic; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #192331; } .nef { fill: #a88f25; } .stripe { fill: #6fd69d; }
      .box, .axis { stroke: #c7d4e5; } .guide { stroke: #9fb0c6; } .dot { fill: #c7d4e5; }
      .vec { stroke: #a5cdff; } .tip { fill: #a5cdff; } text { fill: #e0ebf8; }
    }
  </style>
  <rect class="bg" width="680" height="440" rx="10"/>
  <path class="nef" d="M${P(0, 0)}L${P(0, top)}L${P(right, top)}L${P(right, 0)}Z"/>
  <path fill="url(#hatch)" d="M${P(0, 0)}L${P(0, top)}L${P(right, top)}L${P(right, -bottom)}L${P(bottom / 2, -bottom)}Z"/>
  <path class="axis" d="M${P(-3.5, 0)}L${P(right, 0)}M${P(0, -bottom)}L${P(0, top)}"/>
  <path class="guide" d="M${P(-2, -bottom)}L${P(-2, top)}"/>
  ${dots.join("")}
  ${arrow(1, 0)}${arrow(0, 1)}${arrow(1, -2)}${arrow(-2, 0)}
  <text class="m" x="${ox + u + 4}" y="${oy + 25}">h</text>
  <text class="m" x="${ox - 20}" y="${oy - u + 6}">f</text>
  <text class="m" x="${ox + u + 14}" y="${oy + 2 * u + 6}">b</text>
  <text class="m" x="${ox - 2 * u - 24}" y="${oy + 25}">K</text>
  <rect class="nef" x="500" y="60" width="44" height="24"/><rect class="box" x="500" y="60" width="44" height="24"/><text x="556" y="79">nef cone</text>
  <rect fill="url(#hatch)" x="500" y="104" width="44" height="24"/><rect class="box" x="500" y="104" width="44" height="24"/><text x="556" y="123">effective</text><text x="556" y="147">cone</text>
  <text x="500" y="200">point (<tspan class="m">x</tspan>, <tspan class="m">y</tspan>):</text><text x="500" y="226"><tspan class="m">x h</tspan> + <tspan class="m">y f</tspan></text>
</svg>
`;
writeFileSync(new URL("../public/static/figures/hirzebruch-f2.svg", import.meta.url), svg);
