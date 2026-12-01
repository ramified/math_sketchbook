// Run with node to regenerate public/static/figures/lemniscate-growth.svg.
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function lemniscateDerivatives(maxIndex) {
  const factorials = [1n];
  for (let n = 1; n <= maxIndex; n++) factorials.push(factorials[n - 1] * BigInt(n));

  const derivatives = Array.from({ length: maxIndex + 1 }, (_, n) => n === 1 ? 1n : 0n);
  for (let n = 5; n <= maxIndex; n += 4) {
    const m = n - 2;
    for (let i = 1; i < m; i += 4) {
      for (let j = 1; i + j < m; j += 4) {
        const k = m - i - j;
        const multinomial = factorials[m] / (factorials[i] * factorials[j] * factorials[k]);
        derivatives[n] -= 2n * multinomial * derivatives[i] * derivatives[j] * derivatives[k];
      }
    }
  }
  return { derivatives, factorials };
}

function log10Integer(value) {
  const digits = (value < 0n ? -value : value).toString();
  const leading = digits.slice(0, 15);
  return digits.length - leading.length + Math.log10(Number(leading));
}

export function growthSvg() {
  const maxIndex = 200;
  const { derivatives, factorials } = lemniscateDerivatives(maxIndex);
  const width = 620, height = 320;
  const left = 48, right = 594, top = 14, bottom = 287;
  const yMax = 400;
  const x = (n) => (left + (right - left) * n / maxIndex).toFixed(2);
  const y = (value) => (bottom - (bottom - top) * value / yMax).toFixed(2);
  const points = (values) => values.flatMap((value, n) =>
    value === 0n ? [] : [`${x(n)},${y(log10Integer(value))}`]).join(" ");

  const ticks = [];
  for (let n = 0; n <= maxIndex; n += 40) {
    ticks.push(`<line class="axis" x1="${x(n)}" y1="${bottom}" x2="${x(n)}" y2="${bottom + 5}"/>`);
    ticks.push(`<text x="${x(n)}" y="${bottom + 21}" text-anchor="middle">${n}</text>`);
  }
  for (let value = 0; value <= yMax; value += 100) {
    ticks.push(`<line class="grid" x1="${left}" y1="${y(value)}" x2="${right}" y2="${y(value)}"/>`);
    ticks.push(`<text x="${left - 8}" y="${y(value)}" text-anchor="end" dominant-baseline="middle">${value}</text>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Logarithms of the absolute derivatives (solid) and factorials (dashed) through index 200">
<style>
  text { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 13px; fill: #1f2328; }
  .axis, .grid { fill: none; stroke: #8a8f96; stroke-width: 1; }
  .grid { opacity: 0.3; }
  polyline { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .derivatives { stroke: #2b5d9b; }
  .factorials { stroke: #c0392b; stroke-dasharray: 6 4; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e4e6e9; }
    .axis, .grid { stroke: #9aa0a8; }
    .derivatives { stroke: #7fb0ec; }
    .factorials { stroke: #ef7f72; }
  }
</style>
${ticks.join("\n")}
<path class="axis" d="M${left} ${top}V${bottom}H${right}"/>
<polyline class="factorials" points="${points(factorials)}"/>
<polyline class="derivatives" points="${points(derivatives)}"/>
</svg>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL("../public/static/figures/lemniscate-growth.svg", import.meta.url), growthSvg(), "utf8");
}
