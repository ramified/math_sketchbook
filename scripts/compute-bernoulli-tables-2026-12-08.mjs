// Exact values for remarks #81, #87, #89 (GRH): Bernoulli numbers, generalized Bernoulli numbers
// for the characters modulo 3 and 5, and the 5-adic digits of the Teichmüller lift of 2.
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q {
  constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); }
  div(o) { return new Q(this.n * o.d, this.d * o.n); }
  isZero() { return this.n === 0n; }
  tex() { return this.d === 1n ? `${this.n}` : `${this.n < 0n ? "-" : ""}\\tfrac{${this.n < 0n ? -this.n : this.n}}{${this.d}}`; }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
}
// Gaussian rationals a + b i.
class G {
  constructor(a, b = new Q(0n)) { this.a = a; this.b = b; }
  add(o) { return new G(this.a.add(o.a), this.b.add(o.b)); }
  mul(o) { return new G(this.a.mul(o.a).sub(this.b.mul(o.b)), this.a.mul(o.b).add(this.b.mul(o.a))); }
  scale(q) { return new G(this.a.mul(q), this.b.mul(q)); }
  tex() {
    if (this.b.isZero()) return this.a.tex();
    const im = this.b.d === 1n && (this.b.n === 1n || this.b.n === -1n) ? (this.b.n === 1n ? "i" : "-i") : `${this.b.tex()}\\,i`;
    if (this.a.isZero()) return im;
    return `${this.a.tex()}${im.startsWith("-") ? "" : "+"}${im}`;
  }
  tableTex() {
    if (this.a.isZero() || this.b.isZero()) return this.tex();
    const denominator = this.a.d * this.b.d / gcd(this.a.d, this.b.d);
    if (denominator === 1n) return this.tex();
    const sign = this.a.n < 0n ? -1n : 1n;
    const numerator = new G(
      new Q(sign * this.a.n * (denominator / this.a.d)),
      new Q(sign * this.b.n * (denominator / this.b.d)),
    );
    return `${sign < 0n ? "-" : ""}\\tfrac{${numerator.tex()}}{${denominator}}`;
  }
}
const binom = (n, k) => { let r = 1n; for (let i = 0n; i < BigInt(k); i++) r = r * (BigInt(n) - i) / (i + 1n); return r; };
// Bernoulli numbers with z/(e^z-1): sum_{k<m} C(m+1,k) B_k = -(m+1) B_m.
const B = [new Q(1n)];
for (let m = 1; m <= 16; m++) {
  let s = new Q(0n);
  for (let k = 0; k < m; k++) s = s.add(new Q(binom(m + 1, k)).mul(B[k]));
  B.push(s.div(new Q(BigInt(-(m + 1)))));
}
// Bernoulli polynomial B_n(x) = sum_k C(n,k) B_k x^{n-k}.
const Bpoly = (n, x) => { let s = new Q(0n); for (let k = 0; k <= n; k++) { let p = new Q(1n); for (let j = 0; j < n - k; j++) p = p.mul(x); s = s.add(new Q(binom(n, k)).mul(B[k]).mul(p)); } return s; };
// B_{n,chi} = f^{n-1} sum_{a=1}^f chi(a) B_n(a/f).
function genB(n, f, chi) {
  let s = new G(new Q(0n));
  for (let a = 1; a <= f; a++) s = s.add(chi(a).scale(Bpoly(n, new Q(BigInt(a), BigInt(f)))));
  return s.scale(new Q(BigInt(f) ** BigInt(n - 1 < 0 ? 0 : n - 1), n === 0 ? BigInt(f) : 1n));
}
const one = new G(new Q(1n)), mone = new G(new Q(-1n)), zero = new G(new Q(0n)), I = new G(new Q(0n), new Q(1n)), mI = new G(new Q(0n), new Q(-1n));
const chi3 = (a) => [zero, one, mone][a % 3];
const chi5 = (a) => [zero, one, mone, mone, one][a % 5];          // quadratic, even
const psi5 = (a) => [zero, one, I, mI, mone][a % 5];              // quartic with psi(2)=i, odd
const psi5bar = (a) => [zero, one, mI, I, mone][a % 5];

// Expand EC25's series using the Bernoulli-polynomial identity above.
const chi1 = () => one;
export function bernoulliCharacterTables() {
  const families = [
    { modulus: 3, generator: chi3, labels: ["\\chi_3^0", "\\chi_3"] },
    { modulus: 5, generator: psi5, labels: ["\\psi^0", "\\psi", "\\psi^2", "\\psi^3"] },
  ];
  const characters = [];
  const numbers = [];
  for (const { modulus, generator, labels } of families) {
    for (const [exponent, label] of labels.entries()) {
      const chi = (a) => {
        if (a % modulus === 0) return zero;
        let value = one;
        for (let j = 0; j < exponent; j++) value = value.mul(generator(a));
        return value;
      };
      characters.push([
        `${label}(a)`, String(modulus),
        ...[1, 2, 3, 4].map((a) => a % modulus === 0 ? "" : chi(a).tex()),
        chi(modulus - 1).tex(),
      ]);
      if (exponent > 0) numbers.push(bernoulliRow(label, modulus, chi));
    }
  }
  numbers.unshift(bernoulliRow("\\mathbf 1", 1, chi1));
  return { characters, numbers };
}

function bernoulliRow(label, conductor, chi) {
  return [
    `B_{n,${label}}`,
    ...Array.from({ length: 7 }, (_, j) => genB(j + 1, conductor, chi).tableTex()),
  ];
}

if (import.meta.main) {
console.log("Bernoulli B_0..B_16:", B.map(String).join(", "));
for (const [name, f, chi] of [["chi_3", 3, chi3], ["chi_5", 5, chi5], ["psi_5", 5, psi5], ["psi_5bar", 5, psi5bar]]) {
  console.log(name, Array.from({ length: 8 }, (_, n) => `n=${n}: ${genB(n, f, chi).tex()}`).join("; "));
}
// Check: B_{1,chi3} = -1/3.
console.log("check B_{1,chi_3} =", genB(1, 3, chi3).tex());

// Teichmüller lift of 2 in Z_5: the root of x^4=1 with x = 2 mod 5, by Hensel (x <- x - (x^4-1)/(4x^3)) mod 5^k.
const P = 5n, K = 8n, MOD = P ** K;
const inv = (a, m) => { let [r0, r1, s0, s1] = [a % m, m, 1n, 0n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return ((s0 % m) + m) % m; };
let x = 2n;
for (let i = 0; i < 10; i++) x = ((x - (x ** 4n - 1n) * inv((4n * x ** 3n) % MOD, MOD)) % MOD + MOD) % MOD;
const digits = []; let y = x; for (let i = 0n; i < K; i++) { digits.push(y % P); y /= P; }
console.log("omega(2) mod 5^8 =", x, "digits (5^0..):", digits.join(" "), "check x^4 mod 5^8:", x ** 4n % MOD, "x^2 = -1:", (x * x + 1n) % MOD === 0n);
}
