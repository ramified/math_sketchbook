// Checks every number used in the BSD book (scripts/bsd-book-content-2026-12-20.mjs).
// Run: node scripts/check-bsd-book-numbers-2026-12-20.mjs [bound]   (bound 60000 takes about a minute)
import assert from "node:assert/strict";
const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
const X = Number(process.argv[2] ?? 60000);
const primes = []; { const s = new Uint8Array(X + 1); for (let i = 2; i <= X; i++) if (!s[i]) { primes.push(i); for (let j = i * i; j <= X; j += i) s[j] = 1; } }
const mod = (a, p) => ((a % p) + p) % p;
function trace([a1, a2, a3, a4, a6], p) {
  if (p === 2) { let n = 1; for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) if ((y * y + a1 * x * y + a3 * y - (x ** 3 + a2 * x * x + a4 * x + a6)) % 2 === 0) n++; return 3 - n; }
  const b2 = mod(a1 * a1 + 4 * a2, p), b4 = mod(2 * a4 + a1 * a3, p), b6 = mod(a3 * a3 + 4 * a6, p);
  const chi = new Int8Array(p).fill(-1); chi[0] = 0; for (let i = 1; i <= p >> 1; i++) chi[(i * i) % p] = 1;
  let s = 0; for (let x = 0; x < p; x++) s += chi[mod(((((4 * x + b2) % p) * x + 2 * b4) % p) * x + b6, p)];
  return -s;
}
const curves = {
  "y^2=x^3-x": { a: [0, 0, 0, -1, 0], N: 32, r: 0 },
  "y^2+y=x^3-x": { a: [0, 0, 1, -1, 0], N: 37, r: 1 },
  "y^2+y=x^3+x^2-2x": { a: [0, 1, 1, -2, 0], N: 389, r: 2 },
  "y^2+y=x^3-7x+6": { a: [0, 0, 1, -7, 6], N: 5077, r: 3 },
};
const gamma = 0.5772156649015329;
for (const [name, c] of Object.entries(curves)) {
  c.ap = new Map(primes.map((p) => [p, trace(c.a, p)]));
  const rows = [5, 8, 11].filter((T) => Math.exp(T) < X * 1.001).map((T) => {
    let S = 0, prod = 1;
    for (const p of primes) {
      const l = Math.log(p); if (l >= T) break;
      const t = c.ap.get(p), bad = c.N % p === 0; if (!bad) prod *= (p + 1 - t) / p;
      let a0 = 2, a1 = t; for (let j = 1; j * l < T; j++) { S += (T - j * l) * a1 * l / p ** j; const a2 = bad ? a1 * t : t * a1 - p * a0; a0 = a1; a1 = a2; }
    }
    const c0 = Math.log(2 * Math.PI / Math.sqrt(c.N)) + gamma;
    return `T=${T}: T_L=${(-2 * S / T ** 2).toFixed(2)} corrected=${((-S - c0 * T) * 2 / T ** 2).toFixed(2)} product=${prod.toFixed(1)}`;
  });
  console.log(name, "rank", c.r, "a_p", primes.slice(0, 10).map((p) => `${p}:${c.ap.get(p)}`).join(" "), "\n  ", rows.join(" | "));
}
// L-values by the rapidly convergent series, periods by the arithmetic-geometric mean, and the BSD formula.
function coefficients(c, M) { const a = new Float64Array(M + 1); a[1] = 1; const done = [1];
  for (const p of primes) { if (p > M) break; const t = c.ap.get(p), bad = c.N % p === 0; const pw = [1, t]; let q = p * p; while (q <= M) { pw.push(t * pw.at(-1) - (bad ? 0 : p * pw.at(-2))); q *= p; }
    for (const n of [...done]) { let q2 = p; for (let k = 1; k < pw.length && n * q2 <= M; k++, q2 *= p) { a[n * q2] = a[n] * pw[k]; done.push(n * q2); } } }
  return a; }
const E1 = (x) => { if (x < 1.5) { let s = -gamma - Math.log(x), t = 1; for (let k = 1; k < 40; k++) { t *= -x / k; s -= t / k; } return s; } let f = 0; for (let k = 80; k > 0; k--) f = k / (1 + k / (x + f)); return Math.exp(-x) / (x + f); };
const agm = (a, b) => { for (let i = 0; i < 40; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
const L0 = (() => { const c = curves["y^2=x^3-x"], a = coefficients(c, 200); let s = 0; for (let n = 1; n <= 200; n++) s += a[n] / n * Math.exp(-2 * Math.PI * n / Math.sqrt(32)); return 2 * s; })();
const omega32 = 2 * Math.PI / agm(Math.SQRT2, 1); // two components, e = 1,0,-1
near(L0, 0.65551, 1e-5, "L(E,1)"); near(omega32, 5.24412, 1e-5, "Omega 32"); near(omega32 * 2 / 16, L0, 1e-8, "BSD rank 0");
// Rank one: y^2+y=x^3-x, i.e. Y^2=4x^3-4x+1 with Y=2y+1 and dx/(2y+1)=dx/Y.
const L1 = (() => { const c = curves["y^2+y=x^3-x"], a = coefficients(c, 300); let s = 0; for (let n = 1; n <= 300; n++) s += a[n] / n * E1(2 * Math.PI * n / Math.sqrt(37)); return 2 * s; })();
const f = (x) => 4 * x ** 3 - 4 * x + 1; const root = (lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return lo; };
const e1 = root(0.6, 2), e2 = root(0, 0.5), e3 = root(-2, -0.5);
const omega37 = 2 * Math.PI / agm(Math.sqrt(e1 - e3), Math.sqrt(e1 - e2)); // (2 components) * pi/agm, Y^2=4(x-e1)(x-e2)(x-e3)
// multiples of P=(0,0)
const G = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const R = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = G(n, d) || 1n; return [n / g, d / g]; };
const add = (x, y) => R(x[0] * y[1] + y[0] * x[1], x[1] * y[1]), neg = (x) => [-x[0], x[1]], mul = (x, y) => R(x[0] * y[0], x[1] * y[1]), inv = (x) => R(x[1], x[0]), sub = (x, y) => add(x, neg(y));
const I = (n) => [BigInt(n), 1n];
const plus = (P, Q) => { // y^2+y=x^3-x
  const lam = P[0][0] === Q[0][0] && P[0][1] === Q[0][1] ? mul(sub(mul(I(3), mul(P[0], P[0])), I(1)), inv(add(mul(I(2), P[1]), I(1)))) : mul(sub(Q[1], P[1]), inv(sub(Q[0], P[0])));
  const x = sub(sub(mul(lam, lam), P[0]), Q[0]); return [x, sub(neg(add(mul(lam, sub(x, P[0])), P[1])), I(1))]; };
const lnBig = (n) => { n = n < 0n ? -n : n; const s = n.toString(); return s.length < 16 ? Math.log(Number(n)) : Math.log(Number(s.slice(0, 15))) + (s.length - 15) * Math.LN10; };
const h = (P) => Math.max(P[0][0] === 0n ? 0 : lnBig(P[0][0]), lnBig(P[0][1]));
const P1 = [I(0), I(0)]; let Q1 = P1; const list = [];
for (let n = 2; n <= 10; n++) { Q1 = plus(Q1, P1); list.push(`${n}P=(${Q1.map((z) => z[1] === 1n ? z[0] : `${z[0]}/${z[1]}`).join(",")})`); }
console.log(list.join(" "));
let D = P1; const ratios = []; for (let k = 1; k <= 8; k++) { D = plus(D, D); ratios.push((h(D) / 4 ** k).toFixed(4)); }
console.log("h(2^k P)/4^k:", ratios.join(" "));
const reg = h(D) / 4 ** 8;
near(reg, 0.05111, 2e-4, "regulator"); near(L1, 0.30600, 1e-5, "L'(E,1)"); near(omega37, 5.98692, 1e-5, "Omega 37"); near(omega37 * 0.0511114082, L1, 1e-6, "BSD rank 1");
// Congruent numbers: y^2=x^3-n^2x and Tunnell's counts.
const count = (m, t, u) => { let k = 0; const b = Math.ceil(Math.sqrt(m)); for (let x = -b; x <= b; x++) for (let y = -b; y <= b; y++) for (let z = -b; z <= b; z++) if (x * x + t * y * y + u * z * z === m) k++; return k; };
for (const n of [1, 2, 3, 5, 6, 7, 10, 11, 34, 41]) { const [m, t] = n % 2 ? [n, 2] : [n / 2, 4]; const a = count(m, t, 8), b = count(m, t, 32); console.log(`n=${n} R8=${a} R32=${b} ${a === 2 * b ? "congruent" : "not congruent"}`); }
for (const [a, b, c, n] of [[3 / 2, 20 / 3, 41 / 6, 5], [3, 4, 5, 6], [35 / 12, 24 / 5, 337 / 60, 7], [24, 17 / 6, 145 / 6, 34], [40 / 3, 123 / 20, 881 / 60, 41]]) { near(a * a + b * b, c * c, 1e-9, "triangle"); near(a * b / 2, n, 1e-9, "area"); }
assert.equal((-4) ** 3 + 25 * 4, 36); assert.equal((-2) ** 3 + 34 ** 2 * 2, 48 ** 2);
assert.equal(trace([0, 0, 0, -(34 ** 2), 0], 5), -2);
// Simultaneous congruences for {2,3}, b=2: index exponent bound.
{ const S = Math.log(2) / 2 + Math.log(3) / 3, hh = 12, idx = 3 * 9 * Math.log(2) + 4 * 4 * Math.log(3); assert.ok(idx <= 2 * hh * hh * S / 4); }
console.log("PASS");
