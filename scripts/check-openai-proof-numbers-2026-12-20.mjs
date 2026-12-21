// Numbers used in the chapters on the OpenAI proof (GRH notes, 2026-12-20).
// Usage: node scripts/check-openai-proof-numbers-2026-12-20.mjs
import assert from "node:assert/strict";
const N = 9_000_001, sieve = new Uint8Array(N + 1).fill(1); sieve[0] = sieve[1] = 0;
for (let i = 2; i * i <= N; i++) if (sieve[i]) for (let j = i * i; j <= N; j += i) sieve[j] = 0;
const S = (X, E) => { let t = 0; for (const [a, b] of E) for (let p = Math.floor(a * X) + 1; p <= b * X; p++) if (sieve[p]) t += (p - 1) / p ** 2 * Math.log(p); return t; };
console.log("ln 3", Math.log(3).toFixed(5));
for (const X of [1e2, 1e3, 1e4, 1e5, 1e6]) {
  const a = S(X, [[1, 3]]), b = S(X, [[1, 2], [6, 9]]);
  console.log(X, a.toFixed(5), b.toFixed(5), (a - Math.log(3)).toFixed(5), (b - Math.log(3)).toFixed(5));
}
// Vandermonde determinants of 0..M: prod j!, certified exponents sum floor(j/p) against v_p.
const fact = (n) => n ? BigInt(n) * fact(n - 1) : 1n, v = (n, p) => { let k = 0; while (n % p === 0n) { n /= p; k++; } return k; };
for (let M = 2; M <= 6; M++) {
  let D = 1n; for (let j = 1; j <= M; j++) D *= fact(j);
  console.log("M", M, "D", D, [2, 3, 5].filter((p) => p <= M).map((p) => {
    let c = 0; for (let j = 1; j <= M; j++) c += Math.floor(j / p);
    const e = v(D, BigInt(p)); assert.ok(c <= e); return `p=${p}: ${c}/${e}`; }).join(", "));
}
// Ranks of the label matrices with one extra digit.
for (const [q, m] of [[2, 1], [3, 1], [3, 2], [5, 1]]) for (const kind of ["v", "v-b"]) {
  const A = new Set(), B = new Set(), C = new Set();
  for (let u = 0; u < q ** m; u++) for (let w = 0; w < q; w++) for (let b = 0; b < q; b++) {
    const c = kind === "v" ? w : (w - b + q) % q; A.add(u); B.add(`${u},${c}`); C.add(`${u},${c},${u + q ** m * w}`); }
  assert.deepEqual([A.size, B.size, C.size], [q ** m, q ** (m + 1), q ** (m + (kind === "v" ? 1 : 2))]);
}
// Digits of 57 in base 3 with m = 3, N = 5 and shares 1, 1, 1.
const d3 = (57 - 3) / 27, z3 = 27 * d3 ** 3, d4 = (((57 - 3 - z3) / 81) % 3 + 3) % 3, z4 = 81 * d4 ** 3;
assert.deepEqual([d3, z3, d4, z4, (57 - z3 - z4 - 3) / 243], [2, 216, 1, 81, -1]);
// Widths by numerical integration of the support function against half arc length.
const W = (pts, n = 200000) => { let t = 0; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + .5) / n; t += Math.max(...pts.map(([x, y]) => x * Math.cos(a) + y * Math.sin(a))); } return t * Math.PI / n; };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ${b}`);
near(W([[0, 0], [1, 0]]), 1); near(W([[0, 0], [1, 0], [.5, Math.sqrt(3) / 2]]), 1.5);
near(W([[0, 0], [1, 0], [0, 1]]), 1 + Math.SQRT1_2);
near(W([[0, 0], [-1, 1], [-1, -1]]) - W([[0, 0], [-1, 1]]), 1);
const Delta = .5 * (3 / Math.sqrt(10) - 2 / Math.sqrt(5)); console.log("Delta", Delta, "mirror", (Math.SQRT2 - 1) / 2);
const K = [[0, 0], [2, -1], [-3, 1]].map((p) => p.map((c) => 50 * c));
console.log("copy of one digit, gain/ln q:", W([...K, [.01, 0]], 2e6) - W(K, 2e6), ">=", Delta / 100);
console.log("ln(5/3)", Math.log(5 / 3), "ln sqrt39", Math.log(39) / 2);
// Coefficients of exp(pi(Z-Z^p)), pi^(p-1) = -p: valuations against j(p-1)/p^2. Coefficient of Z^j is pi^(j mod (p-1)) * rational.
for (const p of [2n, 3n, 5n]) {
  const P = Number(p), J = 60; let minSlack = Infinity;
  for (let j = 0; j <= J; j++) { // sum over a + p b = j of pi^(a+b) (-1)^b / (a! b!); a+b = j mod (p-1)
    let num = 0n; const den = fact(j); // common denominator j!
    const r = j % (P - 1 || 1); let min = null;
    for (let b = 0; P * b <= j; b++) { const a = j - P * b, e = (a + b - r) / (P - 1 || 1);
      const bin = den / (fact(a) * fact(b)); num += (b % 2 ? -1n : 1n) * (e % 2 ? -1n : 1n) * p ** BigInt(e) * bin; }
    if (num === 0n) continue;
    const val = r / (P - 1) + v(num < 0n ? -num : num, p) - v(den, p);
    minSlack = Math.min(minSlack, val - j * (P - 1) / P ** 2); if (P === 3 && j === 3) assert.equal(val, 1.5);
  }
  assert.ok(minSlack >= -1e-9); console.log("Dwork p =", P, "min slack", minSlack);
}
console.log("PASS");
