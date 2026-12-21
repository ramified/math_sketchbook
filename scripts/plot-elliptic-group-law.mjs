// Draws the chord and tangent constructions on y^2 = x^3 - 4x + 1 for the BSD book (after Figure 1 of the editor's Mordell notes).
// Run: node scripts/plot-elliptic-group-law.mjs
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";

const W = 440, H = 440, S = 70, X = (x) => 184 + S * x, Y = (y) => 220 - S * y;
const f = (x) => x ** 3 - 4 * x + 1;
const n = (v) => v.toFixed(1);
const root = (lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
const [r1, r2, r3] = [root(-3, -1), root(0, 1), root(1, 3)];
const top = root2(3);
function root2(y) { let lo = r3, hi = 5; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < y * y) lo = m; else hi = m; } return lo; }
// x = lo + (hi-lo) sin^2 gives dense points near the vertical tangents.
const branch = (lo, hi, sign, half) => Array.from({ length: 81 }, (_, i) => { const t = half ? (i / 80) ** 2 : Math.sin(Math.PI * i / 160) ** 2; const x = lo + (hi - lo) * t; return [x, sign * Math.sqrt(Math.max(f(x), 0))]; });
const path = (pts, close = "") => "M" + pts.map(([x, y]) => `${n(X(x))} ${n(Y(y))}`).join("L") + close;
const oval = path([...branch(r1, r2, 1), ...branch(r1, r2, -1).reverse()], "Z");
const arm = path([...branch(r3, top, 1, true).reverse(), ...branch(r3, top, -1, true)]);

const style = `<style>
  .axis { stroke: #9aa3ad; stroke-width: 1; }
  .curve { fill: none; stroke: #222b35; stroke-width: 2.6; }
  .line { stroke: #235692; stroke-width: 2; }
  .vert { stroke: #a44a2c; stroke-width: 2; stroke-dasharray: 6 5; }
  .pt { fill: #235692; } .sum { fill: #a44a2c; }
  text { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 19px; fill: #235692; }
  .ts { fill: #a44a2c; } .ta { fill: #687481; font-size: 16px; } i, .it { font-style: italic; }
  @media (prefers-color-scheme: dark) {
    .axis { stroke: #6b7683; } .curve { stroke: #dfe6ee; } .line { stroke: #9ec7fd; } .vert { stroke: #f0a284; }
    .pt { fill: #9ec7fd; } .sum { fill: #f0a284; } text { fill: #9ec7fd; } .ts { fill: #f0a284; } .ta { fill: #9aa7b6; }
  }
</style>`;

function draw(file, title, [x0, y0], slope, points) {
  const line = (x) => y0 + slope * (x - x0);
  const third = points.find((p) => p.role === "third").at, sum = [third[0], -third[1]];
  for (const p of points) { assert.ok(Math.abs(p.at[1] ** 2 - f(p.at[0])) < 1e-9, "on the curve"); assert.ok(Math.abs(p.at[1] - line(p.at[0])) < 1e-9, "on the line"); }
  const dot = ([x, y], c) => `<circle class="${c}" cx="${n(X(x))}" cy="${n(Y(y))}" r="5.5"/>`;
  const text = ([x, y], dx, dy, s, c = "", a = "start") => `<text class="${c}" x="${n(X(x) + dx)}" y="${n(Y(y) + dy)}" text-anchor="${a}">${s}</text>`;
  const sumLabel = points.find((p) => p.role === "third").sum;
  writeFileSync(new URL(`../public/static/figures/${file}`, import.meta.url), [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">`,
    `<title id="t">${title}</title>`, style,
    `<line class="axis" x1="6" y1="${Y(0)}" x2="${W - 6}" y2="${Y(0)}"/><line class="axis" x1="${X(0)}" y1="6" x2="${X(0)}" y2="${H - 6}"/>`,
    `<text class="ta it" x="${W - 18}" y="${Y(0) - 8}">x</text><text class="ta it" x="${X(0) + 8}" y="20">y</text>`,
    `<line class="vert" x1="${n(X(sum[0]))}" y1="8" x2="${n(X(sum[0]))}" y2="${H - 8}"/>`,
    `<path class="curve" d="${oval}"/><path class="curve" d="${arm}"/>`,
    `<line class="line" x1="${n(X(-2.55))}" y1="${n(Y(line(-2.55)))}" x2="${n(X(3.5))}" y2="${n(Y(line(3.5)))}"/>`,
    ...points.map((p) => dot(p.at, "pt") + text(p.at, p.dx, p.dy, p.label, "", p.anchor)),
    dot(sum, "sum") + text(sum, 12, sumLabel.dy, sumLabel.text, "ts"),
    `</svg>`].join("\n") + "\n");
}
const I = (s) => `<tspan class="it">${s}</tspan>`;
draw("elliptic-chord.svg", "The line through P and Q meets the curve again in minus (P+Q), and the vertical line gives P+Q", [-1, 2], -1, [
  { at: [-1, 2], label: I("P"), dx: 6, dy: -12 }, { at: [0, 1], label: I("Q"), dx: 10, dy: -8 },
  { at: [2, -1], role: "third", label: `−(${I("P")}+${I("Q")})`, dx: -12, dy: 20, anchor: "end", sum: { text: `${I("P")}+${I("Q")}`, dy: -8 } }]);
draw("elliptic-tangent.svg", "The tangent at P meets the curve again in minus 2P, and the vertical line gives 2P", [-1, 2], -0.25, [
  { at: [-1, 2], label: I("P"), dx: -4, dy: -12, anchor: "middle" },
  { at: [33 / 16, 79 / 64], role: "third", label: `−2${I("P")}`, dx: 12, dy: -10, sum: { text: `2${I("P")}`, dy: 22 } }]);
console.log("PASS");
