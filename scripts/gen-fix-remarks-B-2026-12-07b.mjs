import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, parseBibliography, renderTex } from "../src/latex.ts";
import { isAlias, isTag } from "../src/tags.ts";

const operation = "fix-remarks-B-2026-12-07b";
const timestamp = "2026-12-07 21:30:00";
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
db.exec(readFileSync(new URL("../backup-before-fix-remarks-2026-12-07b.sql", import.meta.url), "utf8"));
const tex = String.raw;
const section = (tag) => db.prepare("SELECT * FROM sections WHERE tag = ?").get(tag);
const result = (tag) => db.prepare("SELECT * FROM results WHERE tag = ?").get(tag);
const proof = (tag) => {
  const rows = db.prepare("SELECT * FROM proofs WHERE result_id = ?").all(result(tag).id);
  assert.equal(rows.length, 1, tag);
  return rows[0];
};
const edits = { section: new Map(), result: new Map(), proof: new Map() };
const statusChanges = [];

function revise(entity, tag, fields) {
  edits[entity].set(tag, { ...edits[entity].get(tag), ...fields });
}

function replace(entity, tag, field, before, after, status = true) {
  const read = { section, result, proof }[entity];
  const source = edits[entity].get(tag)?.[field] ?? read(tag)[field];
  assert.equal(source.split(before).length, 2, `${tag} ${field} replacement must match once`);
  revise(entity, tag, { [field]: source.replace(before, () => after) });
  if (status) statusChanges.push({ tag, field, before, after });
}

revise("result", "8JU8", { statement_tex: tex`Take a window $[Y,Y^{3/2}]$ of \ref{C4S2}. For every real $x\in[Y,Y^{3/2}]$, use the admissible data chosen there at $x$. Let the auxiliary field be \hyperref[S2C2]{$E=E(\psi,e(x),q,d)$} of \cite[Definition 17.10]{Adriazola}. For a prime $\ell$, let $S_\ell$ be the set of finite places of $E$ above $\ell$, and let $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)$ for the \hyperref[S2B4]{maximal extension $E_{S_\ell}$ of $E$ unramified outside $S_\ell$}. Write $E_v$ for the completion of $E$ at $v\in S_\ell$. For every integer $r\ge1$, the group \hyperref[EA22]{$S_{\ell,r}(E)$} is
$$
S_{\ell,r}(E)=\ker\left(
 H^1(G_{E,S_\ell},\Q_\ell/\Z_\ell(-r))
 \longrightarrow \prod_{v\mid\ell}H^1(E_v,\Q_\ell/\Z_\ell(-r))
\right).
$$
Here $H^1$ is \hyperref[S2B5]{continuous first cohomology}, and $\Q_\ell/\Z_\ell(-r)$ is the \hyperref[S2B3]{negative Tate twist}. Put $s=\lfloor x^{400}\rfloor$ and $b=\exp(x^\varepsilon)$ with $\varepsilon$ as in \ref{C4S2}. For every finite set $P$ of primes the groups in the sum are finite and satisfy
$$
\sum_{\ell\in P}(\ln\ell)\sum_{1\le r<s}
 \operatorname{length}_{\Z_\ell} S_{\ell,r}(E)\le\sqrt b.
$$` });
replace("proof", "8JU8", "body_tex",
  tex`Admissibility directly supplies finiteness and the bound by $\sqrt b$ at the stated cutoff. The theorems outlined in \cite[Sections 3--5 and Appendix A]{Outline} concern the cohomological input used to obtain these admissible windows.`,
  tex`Admissibility supplies finiteness and the bound by $\sqrt b$ at the stated cutoff. In the construction of the window in \ref{C4S2}, the bound comes from \ref{Y22J} by the rescaling in \ref{S2E4}.`);

const additions = [
  {
    tag: "EC22", alias: "legendre-symbol", section: "S225", before: "S2C2", listed: 0,
    type: "definition", title: "The Legendre symbol",
    statement_tex: tex`Let $q$ be an odd prime. The Legendre symbol $\left(\frac{\cdot}{q}\right)\colon\Z\longrightarrow\{0,1,-1\}$ is given, for $a\in\Z$, by
\begin{align*}
\left(\frac aq\right)&=0 && q\mid a,\\
\left(\frac aq\right)&=1 && q\nmid a\text{ and }b^2\equiv a\pmod q\text{ for some }b\in\Z,\\
\left(\frac aq\right)&=-1 && q\nmid a\text{ and }b^2\not\equiv a\pmod q\text{ for every }b\in\Z.
\end{align*}`,
  },
  {
    tag: "EC2C", alias: "kronecker-weber-theorem", section: "S225", before: "S2C2", listed: 0,
    type: "theorem", title: "The Kronecker–Weber theorem",
    statement_tex: tex`Let $E/\Q$ be a finite abelian extension in $\C$. There is an integer $m\ge1$ with
$$
E\subseteq\Q(\mu_m),\qquad \mu_m=\left\{z\in\C\;\middle|\;z^m=1\right\}.
$$
See \cite[Chapter 14]{WashingtonCyclotomic}.`,
  },
  {
    tag: "EC23", alias: "abelian-field-conductor", section: "S225", before: "S2C2", listed: 0,
    type: "definition", title: "The conductor of an abelian field",
    statement_tex: tex`For a finite abelian extension $E/\Q$ in $\C$, use the cyclotomic fields of the \hyperref[EC2C]{Kronecker--Weber theorem}. The conductor is
$$
\operatorname{cond}(E)=\min\left\{m\in\Z_{\ge1}\;\middle|\;E\subseteq\Q(\mu_m)\right\}.
$$`,
  },
  {
    tag: "EC24", alias: "legendre-symbol-and-conductor-example", section: "S225", before: "S2C3",
    type: "example", title: "The quadratic character modulo three",
    statement_tex: tex`Modulo $3$, both units have square $1$. Thus the \hyperref[EC22]{Legendre symbol} has values
$$
\left(\frac{0}{3}\right)=0,\qquad
\left(\frac{1}{3}\right)=1,\qquad
\left(\frac{2}{3}\right)=-1.
$$
The kernel of the symbol on $(\Z/3\Z)^\times$ is $\{1\}$. Its fixed field in $\Q(\mu_3)$ is the full quadratic field $\Q(\mu_3)$, with \hyperref[EC23]{conductor} $3$ because $\Q(\mu_1)=\Q(\mu_2)=\Q$.`,
  },
  {
    tag: "EC25", alias: "generalized-bernoulli-numbers", section: "S225", before: "S2C8", listed: 0,
    type: "definition", title: "Generalized Bernoulli numbers",
    statement_tex: tex`Let $K$ be a field of characteristic zero, $f\ge1$ an integer and $\chi\colon(\Z/f\Z)^\times\longrightarrow K^\times$ a Dirichlet character modulo $f$, extended periodically to $\Z$ and by zero on nonunits. For integers $n\ge0$, the generalized Bernoulli numbers $B_{n,\chi}\in K$ are given by the formal power series
$$
\sum_{a=1}^{f}\chi(a)\frac{te^{at}}{e^{ft}-1}
=\sum_{n\ge0}B_{n,\chi}\frac{t^n}{n!}.
$$
For each integer $j\ge1$ the ordinary even Bernoulli number is $B_{2j}=B_{2j,\mathbf{1}}$, with $\mathbf{1}$ the trivial character modulo $1$. See \cite[Chapters 4 and 5]{WashingtonCyclotomic}.`,
  },
  {
    tag: "EC2B", alias: "bernoulli-number-modulo-three-example", section: "S225", before: "S2C8", listed: 0,
    type: "example", title: "A Bernoulli number for the character modulo three",
    statement_tex: tex`For $\chi(a)=\left(\frac a3\right)$ of \ref{EC24}, the series defining the \hyperref[EC25]{generalized Bernoulli numbers} starts with
$$
\frac{t(e^t-e^{2t})}{e^{3t}-1}=-\tfrac13 t+O(t^2),
\qquad B_{0,\chi}=0,\quad B_{1,\chi}=-\tfrac13.
$$`,
  },
  {
    tag: "EC26", alias: "stickelberger-annihilation", section: "S225", before: "S2C8",
    type: "theorem", title: "Stickelberger's theorem",
    statement_tex: tex`Let $m\ge2$ be an integer, $F=\Q(\mu_m)$ and $G=\operatorname{Gal}(F/\Q)$. For integers $a$ prime to $m$ let $\sigma_a\in G$ act by $\sigma_a(\zeta)=\zeta^a$ on $\mu_m$. Define the Stickelberger element $\theta_m$ and the Stickelberger ideal $I_m$ by
\begin{align*}
\theta_m&=\frac1m\sum_{\substack{1\le a\le m\\(a,m)=1}}a\,\sigma_a^{-1}\in\Q[G],\\
I_m&=\Z[G]\cap\theta_m\Z[G].
\end{align*}
For the \hyperref[S2BE]{ideal class group} $\operatorname{Cl}(F)$, Stickelberger's theorem gives
$$
I_m\cdot\operatorname{Cl}(F)=0.
$$
See \cite[Chapters 6 and 15]{WashingtonCyclotomic}.`,
  },
  {
    tag: "EC27", alias: "cyclotomic-main-conjecture-finite-level", section: "S225", before: "S2C8",
    type: "theorem", title: "Finite-level consequence of the cyclotomic Main Conjecture",
    statement_tex: tex`Let $\ell$ be an odd prime and $k$ an even integer with $2\le k\le\ell-3$. Use the eigenspaces of \ref{S2BE}, so $\sigma_a$ acts on $A_\ell(\omega^{1-k})$ by $\omega(a)^{1-k}$. Use the \hyperref[EC25]{generalized Bernoulli number} of the inverse character $\omega^{k-1}$ modulo $\ell$, with values in $\Q_\ell$. The finite-level formula from the Main Conjecture of \cite{MazurWiles} is
$$
|A_\ell(\omega^{1-k})|=|B_{1,\omega^{k-1}}|_\ell^{-1},
$$
where $|\ell|_\ell=\ell^{-1}$. With the ordinary even Bernoulli number $B_k$ of \ref{EC25}, one has
$$
B_{1,\omega^{k-1}}\equiv\frac{B_k}{k}\pmod{\ell\Z_\ell}.
$$
In particular $A_\ell(\omega^{1-k})\ne0$ if and only if $B_k/k\in\ell\Z_\ell$. See \cite[Chapters 6, 13 and 15]{WashingtonCyclotomic}.`,
  },
  {
    tag: "EC28", alias: "kolyvagin-gauss-sums", section: "S225", before: "S2C8",
    type: "remark", title: "Euler systems and Kolyvagin's Gauss sums",
    statement_tex: tex`A Gauss sum over a finite field $\mathbb F$ has the form
$$
\tau(\lambda,\rho)=\sum_{u\in\mathbb F^\times}\lambda(u)\rho(u),
\qquad
\lambda\colon\mathbb F^\times\longrightarrow\C^\times,\quad
\rho\colon(\mathbb F,+)\longrightarrow\C^\times,
$$
with multiplicative character $\lambda$ and additive character $\rho$. For the character modulo $3$ of \ref{EC24} and $\rho(u)=\exp(2\pi i u/3)$ on $\Z/3\Z$, the sum is $\exp(2\pi i/3)-\exp(4\pi i/3)$.

An Euler system uses classes over varying fields linked by norm relations. For the cyclotomic elements $u_n=1-\zeta_n$, take an integer $n\ge3$, a prime $p\nmid n$ and primitive roots with $\zeta_{np}^{p}=\zeta_n$. An example of a norm relation is
$$
\operatorname{N}_{\Q(\mu_{np})/\Q(\mu_n)}(u_{np})
=\frac{u_n}{\sigma_p^{-1}(u_n)},
$$
where $\sigma_p$ acts by $\zeta_n\mapsto\zeta_n^p$. Kolyvagin derives relations on ideal classes from such systems. Washington presents Rubin's proof of the cyclotomic Main Conjecture using cyclotomic units \cite[Chapter 15]{WashingtonCyclotomic}. For the minus bound of \ref{S2C6}, the route described in \cite[after Theorem 17.12]{Adriazola} uses Kolyvagin's system built from Gauss sums together with \ref{EC26}.`,
  },
  {
    tag: "EC29", alias: "perfect-and-nonperfect-binary-forms", section: "S226", before: "S2D5",
    type: "example", title: "A perfect form and a non-perfect form in dimension two",
    statement_tex: tex`In the notation of \ref{S2D4}, for $Q(x,y)=x^2+xy+y^2$ we have
$$
\min Q=1,\qquad S(Q)=\{\pm(1,0),\,\pm(0,1),\,\pm(1,-1)\}.
$$
The equations for $Q'(x,y)=ax^2+bxy+cy^2$ on $S(Q)$ are
$$
a=1,\qquad c=1,\qquad a-b+c=1.
$$
They give $b=1$, so $Q$ is perfect.

For $Q_0(x,y)=x^2+y^2$ we have $\min Q_0=1$ and $S(Q_0)=\{\pm(1,0),\,\pm(0,1)\}$. The equations are $a=c=1$. Every form $x^2+bxy+y^2$ with $|b|<1$ has minimum $1$ and these same minimal vectors. Indeed, for nonzero integers $x,y$ its value is at least $(1-|b|/2)(x^2+y^2)>1$. Thus $Q_0$ is not perfect.`,
  },
  {
    tag: "EC2A", alias: "voronoi-cells-of-perfect-forms", section: "S226", before: "S2D5", listed: 0,
    type: "definition", title: "Voronoi cells and equivalence of forms",
    statement_tex: tex`Let $d\ge1$ be an integer and $Q$ a \hyperref[S2D4]{perfect form} on $\R^d$. The cone of $Q$ in Voronoi's decomposition is
$$
\left\{\sum_{v\in S(Q)}t_v vv^{\mathsf T}\;\middle|\;t_v\in\R_{\ge0}\text{ for }v\in S(Q)\right\}.
$$
The cones and their faces give the Voronoi cells up to positive scaling. For counting perfect forms, two forms $Q,Q'$ are equivalent if
$$
Q'(x)=uQ(Ax)\quad(x\in\R^d)
\qquad\text{for some }u\in\R_{>0},\ A\in\operatorname{GL}_d(\Z).
$$
See \cite{VanWoerden}.`,
  },
];

replace("result", "S2C2", "statement_tex",
  tex`The field $E(\psi,e,q,d)$ is the subfield of $\Q(\mu_N)$ fixed by classes $a\in(\Z/N\Z)^\times$ satisfying`,
  tex`Let $\left(\frac aq\right)$ and $\left(\frac ad\right)$ be the \hyperref[EC22]{Legendre symbols} at $q$ and $d$. The field $E(\psi,e,q,d)$ is the subfield of $\Q(\mu_N)$ fixed by classes $a\in(\Z/N\Z)^\times$ satisfying`, false);
replace("result", "S2C2", "statement_tex",
  tex`The symbols in parentheses are Legendre symbols. For this abelian field, the conductor $f=\operatorname{cond}(E)$ is the least positive integer with $E\subset\Q(\mu_f)$, and $n=[E:\Q]$ is its degree.`,
  tex`For $E=E(\psi,e,q,d)$, write $f=\operatorname{cond}(E)$ for its \hyperref[EC23]{conductor} and $n=[E:\Q]$ for its degree.`, false);
revise("result", "S2C8", { statement_tex: tex`For the minus part in \ref{S2C6}, \ref{EC26} gives annihilation relations on cyclotomic ideal classes. The finite-level Main Conjecture in \ref{EC27} illustrates how the order of an odd class-group eigenspace is measured by a \hyperref[EC25]{generalized Bernoulli number}. For an explicit coefficient of the defining series, see \ref{EC2B}.

In the cyclotomic tower the Main Conjecture relates the class groups to an $\ell$-adic $L$-function. The vanishing of the Iwasawa $\mu$-invariant removes the term proportional to the layer degree in the valuation of the class number \cite[Chapter 13]{WashingtonCyclotomic}. See also \cite{MazurWiles,Wiles,FerreroWashington} for the general results discussed in \cite[after Theorem 17.12]{Adriazola}. Adriazola describes the use of the \hyperref[EC28]{Gauss-sum system} in the minus bound. The blueprint states the resulting cohomological bound in terms of Bernoulli valuations in \cite[Proposition 6.7]{LeanBlueprint}.` });
revise("result", "S2D4", { title: "Perfect forms", statement_tex: tex`Let $d\ge1$ be an integer and $Q$ a positive definite quadratic form on $\R^d$. Its lattice minimum and set of minimal vectors are
$$
\min Q=\min_{v\in\Z^d\setminus\{0\}}Q(v),\qquad
S(Q)=\left\{v\in\Z^d\setminus\{0\}\;\middle|\;Q(v)=\min Q\right\}.
$$
The form $Q$ is perfect if every positive definite quadratic form $Q'$ on $\R^d$ satisfies
$$
\left[\min Q'=\min Q\text{ and }Q'(v)=\min Q\text{ for every }v\in S(Q)\right]
\ \Longrightarrow\ Q'=Q.
$$
See \cite{VanWoerden}.` });
replace("result", "S2D5", "statement_tex", tex`\hyperref[S2D4]{Voronoi complex}`, tex`\hyperref[EC2A]{Voronoi complex}`, false);
replace("result", "S2D5", "statement_tex", tex`up to the equivalence in \ref{S2D4}`, tex`up to the equivalence in \ref{EC2A}`, false);

replace("result", "Y22J", "title", "The Selmer-bound input", "The Selmer bound");
revise("result", "Y22J", { type: "theorem" });
statusChanges.push({ tag: "Y22J", field: "type", before: "conjecture", after: "theorem" });
replace("result", "Y22J", "statement_tex", tex`This is the first input in \ref{PRB8}. `, "");
replace("result", "Y22J", "statement_tex", tex`For every primitive $\psi$, every real $0<\varepsilon<1/52$, and every integer-valued $e(x)$ satisfying $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property.`,
  tex`For every primitive Dirichlet character $\psi$, every real $0<\varepsilon<1/52$, and every function $e\colon[1,\infty)\longrightarrow\Z_{\ge0}$ with $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property.`);
replace("result", "Y22J", "statement_tex", tex`For every real $X\ge X_0$ and every window pair $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds.`,
  tex`For every real $X\ge X_0$ and every \hyperref[S2C2]{window pair} $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds.`);
replace("result", "Y22J", "statement_tex", tex`The groups \hyperref[8JU8]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and`,
  tex`The groups \hyperref[EA22]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and`);
replace("result", "Y22J", "statement_tex", tex`Here $b=\exp(x^\varepsilon)$ and window pairs are those in \cite[Definition 17.9]{Adriazola}. See \cite[Hypothesis 17.11 and Lemma 17.4]{Adriazola} for the window bound and the identification of the groups.

\ref{S222} explains this bound and its proof in the Lean development.`,
  tex`Here $b=\exp(x^\varepsilon)$. The formal result is \cite[Theorem 6.4]{LeanBlueprint}. The written form of the bound is \cite[Hypothesis 17.11]{Adriazola}.`);
const newProof = tex`The proof is the formal proof of \cite[Theorem 6.4]{LeanBlueprint}. Chapter 6, \ref{S227}, traces the proof in Lean and explains the identification with the displayed bound in \ref{S2E4}.`;
statusChanges.push({ tag: "Y22J", field: "body_tex", before: "", after: newProof });
replace("result", "Y22K", "title", "The chain-record input", "The chain-record hypothesis");
replace("result", "Y22K", "statement_tex", tex`This is the second input in \ref{PRB8}. `, "");
replace("result", "PRB8", "title", "Field existence and chain records", "The chain-record hypothesis");
replace("result", "PRB8", "statement_tex", tex`The field-existence hypothesis and the chain-record hypothesis of \cite[Hypotheses 17.11 and 18.10]{Adriazola} hold.`,
  tex`The \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola} holds.`);
replace("result", "PRB9", "title", "What the hypotheses give", "What the chain-record hypothesis gives");
replace("result", "PRB9", "statement_tex",
  tex`Assume \ref{PRB8}. Then \ref{C4S2} supplies windows with admissible chains, \ref{8JV5} outlines the \hyperref[8JVG]{arithmetic bound}, \ref{8JVJ} turns it into the \hyperref[8JK2]{interval estimate}, and \ref{8JR6} gives GRH.`,
  tex`The Selmer bound is \ref{Y22J}. Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Then \ref{C4S2} supplies windows with admissible chains, \ref{8JV5} outlines the \hyperref[8JVG]{arithmetic bound}, \ref{8JVJ} turns it into the \hyperref[8JK2]{interval estimate}, and \ref{8JR6} gives GRH.`);
replace("result", "PRB9", "statement_tex",
  tex`The arithmetic chapter follows \cite{Outline} and \cite{Adriazola}; a complete written proof of its steps, from \ref{C4S2} to \ref{8JUF}, is also open.`,
  tex`The arithmetic chapter follows \cite{Outline} and \cite{Adriazola}; a complete written proof of its steps, from \ref{C4S2} to \ref{8JUF}, is also open.`);
replace("result", "C4S2", "statement_tex",
  tex`Assume the \hyperref[Y22J]{field-existence input} and the \hyperref[Y22K]{chain-record input} of \ref{PRB8}.`,
  tex`Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.`);
replace("result", "C4S2", "statement_tex",
  tex`They give the cohomological bound of \ref{8JU8} and admit chain records with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}.`,
  tex`The cohomological bound for these data is \ref{8JU8}. The data admit \hyperref[Y22K]{chain records} with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}.`);
replace("proof", "C4S2", "body_tex",
  tex`The field-existence and weighted cohomological bounds are the inputs of \cite[Hypothesis 17.11 and Propositions 18.3--18.4]{Adriazola}.`,
  tex`Apply the Selmer bound \ref{Y22J} in the construction of admissible fields in \cite[Propositions 18.3--18.4]{Adriazola}.`);
replace("section", "8JU3", "intro_tex",
  tex`The field-existence step in \ref{C4S2} gives admissible data on a common window. The cohomological lengths in \ref{8JU8} control the loss in divisibility. The chain records supply the error exponents of \ref{8JV2} for the lattice comparison.`,
  tex`The Selmer bound \ref{Y22J} gives the cohomological estimate for admissible data on the common window of \ref{C4S2}. The cohomological lengths in \ref{8JU8} control the loss in divisibility. The \hyperref[Y22K]{chain-record hypothesis} supplies the error exponents of \ref{8JV2} for the lattice comparison.`);
replace("section", "8JV5", "intro_tex",
  tex`The field-existence and chain-record inputs in \ref{C4S2} supply data at each point of a common window.`,
  tex`The Selmer bound \ref{Y22J} and the \hyperref[Y22K]{chain-record hypothesis} give the data at each point of the common window in \ref{C4S2}.`);
replace("section", "8JV5", "intro_tex",
  tex`The outlines use the cohomological and chain-record hypotheses in \cite[Hypotheses 17.11 and 18.10]{Adriazola}. The window, the chain and the bound in this chapter are conditional on those inputs.`,
  tex`The arithmetic bound outlined here is conditional on the \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola}.`);
replace("section", "PRB6", "intro_tex",
  tex`\ref{Y225} derives that estimate from the \hyperref[8JVG]{arithmetic bound}, and \ref{8JV5} outlines the arithmetic bound under two hypotheses of \cite{Adriazola}.`,
  tex`\ref{Y225} derives that estimate from the \hyperref[8JVG]{arithmetic bound}, and \ref{8JV5} outlines the arithmetic bound using the Selmer bound \ref{Y22J} under the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.`);
replace("result", "Y22M", "statement_tex", tex`The bound in \ref{8JUA} is an outline conditional on the two hypotheses in \ref{PRB8}.`,
  tex`The bound in \ref{8JUA} is an outline conditional on the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.`);
replace("result", "Q7MP", "statement_tex",
  tex`Assume the inputs of \ref{C4S2}, and use the data and notation of \ref{Q7MN} at any point $x\ge x_{\rm div}(\psi,\varepsilon)$ of an admissible window, with $x_{\rm div}$ from \ref{8JUA}.`,
  tex`Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Use the data and notation of \ref{Q7MN} at any point $x\ge x_{\rm div}(\psi,\varepsilon)$ of an admissible window, with $x_{\rm div}$ from \ref{8JUA}.`);
replace("proof", "Q7MP", "body_tex",
  tex`These are the two finite-place estimates in \ref{8JV2}, supplied by \cite[Definition 18.9(K1) and Hypotheses 17.11 and 18.10]{Adriazola} through \ref{C4S2}. The cohomological input is recorded in \ref{8JU8}, and \ref{8JUA} uses the estimates in the comparison.`,
  tex`The \hyperref[Y22K]{chain-record hypothesis} and \ref{C4S2} supply the record satisfying the two finite-place estimates of \cite[Definition 18.9(K1)]{Adriazola} in \ref{8JV2}. The bound \ref{8JU8} follows from the Selmer theorem \ref{Y22J}. The comparison in \ref{8JUA} uses these estimates.`);
replace("proof", "Q7MQ", "body_tex",
  tex`The size input of \ref{8JV2} is \cite[Definition 18.9(K4)]{Adriazola} for the record supplied by \ref{C4S2} under \cite[Hypotheses 17.11 and 18.10]{Adriazola}.`,
  tex`The size inequality in \ref{8JV2} is \cite[Definition 18.9(K4)]{Adriazola} for the record supplied by \ref{C4S2} under the \hyperref[Y22K]{chain-record hypothesis}.`);
replace("proof", "8JVG", "body_tex",
  tex`The arithmetic argument is outlined in \ref{8JV5} under the inputs of \ref{C4S2}, which also specifies $\varepsilon_0(\psi)$.`,
  tex`The arithmetic argument is outlined in \ref{8JV5} under the \hyperref[Y22K]{chain-record hypothesis}, with $\varepsilon_0(\psi)$ as in \ref{C4S2}.`);
replace("result", "Y22Q", "statement_tex",
  tex`The \hyperref[8JU8]{cohomological length bound} is a local divisibility input upstream of the record (see \cite[Section 4]{Outline}).`,
  tex`The local divisibility argument uses the \hyperref[8JU8]{cohomological length bound} from \ref{Y22J}. See \cite[Section 4]{Outline}.`);
replace("result", "S2D7", "statement_tex",
  tex`Assume \ref{Y22J} for one primitive character $\psi$ of conductor $N_0$. Assume that for every real $0<\varepsilon<1/52$ and $J\ge1$ there are arbitrarily large real $X$ with a \hyperref[S2C2]{window pair} at scale $X^{1/J}$. Then for every such $\varepsilon$ there are`,
  tex`Fix a primitive Dirichlet character $\psi$ of conductor $N_0$. For every real $0<\varepsilon<1/52$ there are`);
replace("proof", "S2D7", "body_tex",
  tex`Choose unbounded $X\ge X_0$ with a window pair $(q_x,d_x)$ and take $x$ to be the left endpoint of the window supplied by \ref{Y22J}.`,
  tex`The prime choices in the proof of \cite[Proposition 18.4]{Adriazola} give a \hyperref[S2C2]{window pair} at every sufficiently large scale $X^{1/J}$. For each such real $X\ge X_0$, take $x$ to be the left endpoint of the window supplied by \ref{Y22J} and denote the pair by $(q_x,d_x)$.`);
replace("result", "S2E4", "title", "The input cutoff and the cutoff used in the book", "The two cutoffs in the Selmer bound");
replace("result", "S2E4", "statement_tex",
  tex`Specializing its field to the one in \ref{Y22J} and taking increasing finite prime sets gives the bound of Hypothesis 17.11, with the group identification of \ref{S2B6}.`,
  tex`Specializing to the field of \ref{Y22J} and taking increasing finite prime sets gives the theorem in its written form \cite[Hypothesis 17.11]{Adriazola}, with the group identification of \ref{S2B6}.`);
replace("result", "S2E4", "statement_tex",
  tex`If $W_0$ is the input window base, the new base is $Y=kW_0$.`,
  tex`For a window $[W_0,W_0^2]$ of \ref{Y22J}, the new base is $Y=kW_0$.`);
replace("result", "S2E9", "statement_tex",
  tex`The written account assumes Hypothesis 17.11 and gives the reduction in \ref{S2C7}, leaving (I) and (II) unproved there. The derivation recorded in \cite[Theorems 6.4, 6.13 and 6.18]{LeanBlueprint} obtains the window inequality through the count and automorphy theorems. As a result, the statement used in \ref{Y22J} has a formal proof.`,
  tex`The Selmer bound \ref{Y22J} is proved in the Lean development. The proof in \cite[Theorem 6.4]{LeanBlueprint} obtains the window inequality using the count and automorphy theorems. The written account formulates the inequality as \cite[Hypothesis 17.11]{Adriazola} and gives the reduction to (I) and (II) in \ref{S2C7}.`);

// Position by the current reader order, including unlisted results.
const layouts = new Map();
for (const tag of new Set(additions.map((row) => row.section))) {
  const siblings = db.prepare("SELECT * FROM results WHERE section_id = ? ORDER BY position, id").all(section(tag).id);
  layouts.set(tag, siblings);
  let position = 0;
  for (const sibling of siblings) {
    for (const addition of additions.filter((row) => row.section === tag && row.before === sibling.tag)) {
      addition.position = ++position;
    }
    position++;
    if (sibling.position !== position) revise("result", sibling.tag, { position });
  }
}
assert.ok(additions.every(({ tag, alias, position }) => tag.startsWith("EC") && isTag(tag) && isAlias(alias) && position));
assert.equal(db.prepare("SELECT value FROM settings WHERE key = 'needs_rebuild'").get().value, "1");
assert.equal(db.prepare("SELECT count(*) AS n FROM proofs WHERE result_id = ?").get(result("Y22J").id).n, 0);

const tables = { section: "sections", result: "results", proof: "proofs" };
const lookups = { section, result, proof };
const snapshotKeys = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes",
    "position", "understanding"],
};
const cacheFields = { section: "intro_html_cache", result: "statement_html_cache", proof: "body_html_cache" };
const edited = Object.entries(edits).flatMap(([entity, rows]) => [...rows].map(([tag, fields]) => ({
  entity, tag, fields, old: lookups[entity](tag),
})));
const partASection = section("S224").id;
assert.ok(edited.every(({ entity, tag }) => entity === "section" ? tag !== "S224" : result(tag).section_id !== partASection));

const setting = (key) => db.prepare("SELECT value FROM settings WHERE key = ?").get(key).value;
const { macros, error } = buildMacros(setting("macros"));
assert.equal(error, undefined);
const bib = new Set(parseBibliography(setting("bibliography")).map(({ key }) => key));
const referenced = new Set();
function render(label, source) {
  const { html, refs, warnings } = renderTex(source, macros);
  assert.deepEqual(warnings, [], label);
  for (const [, citation] of html.matchAll(/href="\/bibliography#cite-([^"]+)"/g)) {
    assert.ok(bib.has(decodeURIComponent(citation)), `${label}: ${citation}`);
  }
  for (const tag of refs) referenced.add(tag);
  return refs;
}

const sql = (value) => value === null ? "NULL" : typeof value === "number" ? String(value) : `'${value.replaceAll("'", "''")}'`;
const list = (values) => values.map(sql).join(", ");
const tuple = (values) => `(${list(values)})`;
const op = sql(operation);
const ts = sql(timestamp);
const resultId = (tag) => `(SELECT id FROM results WHERE tag = ${sql(tag)})`;
const proofId = `(SELECT id FROM proofs WHERE result_id = ${resultId("Y22J")} AND position = 1)`;
const refSources = [];
for (const { entity, tag, fields, old } of edited) {
  if ("title" in fields) render(`${tag} title`, fields.title);
  if ("intro_tex" in fields) render(`${tag} introduction`, fields.intro_tex);
  if ("statement_tex" in fields) {
    refSources.push({ resultId: old.id, proofId: "NULL", targets: render(`${tag} statement`, fields.statement_tex), existing: true });
  }
  if ("body_tex" in fields) {
    refSources.push({ resultId: old.result_id, proofId: old.id, targets: render(`${tag} proof`, fields.body_tex), existing: true });
  }
}
for (const addition of additions) {
  render(`${addition.tag} title`, addition.title);
  refSources.push({ resultId: resultId(addition.tag), proofId: "NULL", targets: render(addition.tag, addition.statement_tex) });
}
refSources.push({ resultId: resultId("Y22J"), proofId, targets: render("Y22J new proof", newProof) });

// The other part may already have revised S224. Check existence there and leave its revision checks to Part A.
const expectations = new Map(edited.map(({ entity, old }) => [`${entity}:${old.id}`, [entity, old]]));
for (const tag of new Set([...referenced, ...layouts.keys()])) {
  if (tag === "EA22" || additions.some((row) => row.tag === tag)) continue;
  const s = section(tag);
  const row = s ?? result(tag);
  const entity = s ? "section" : "result";
  assert.ok(row, `Missing target ${tag}`);
  if (tag === "S224" || row.section_id === partASection) {
    expectations.set(`${entity}:${row.id}`, [entity, { ...row, revision: null }]);
  } else {
    expectations.set(`${entity}:${row.id}`, [entity, row]);
  }
}
const expected = [...expectations.values()].map(([entity, row]) => tuple([entity, row.id, row.tag ?? null, row.revision]));
const entityGuards = Object.entries(tables).map(([entity, table]) =>
  `(e.entity = '${entity}' AND NOT EXISTS (
        SELECT 1 FROM ${table} r WHERE r.id = e.id AND (e.revision IS NULL OR r.revision = e.revision)${entity === "proof" ? "" : " AND r.tag = e.tag"}${entity === "result" ? " AND r.state = 'active'" : ""}
      ))`);
const layoutRows = [...layouts.values()].flat().map(({ section_id, id, revision, position }) => tuple([section_id, id, revision, position]));
const existingRefs = refSources.filter(({ existing }) => existing);
const fromRef = ({ resultId, proofId }) => `(source_result_id = ${resultId} AND source_proof_id IS ${proofId})`;
const sourceRefs = existingRefs.map(fromRef).join(" OR ");
const priorRefs = db.prepare(`SELECT source_result_id, source_proof_id, target_tag FROM refs WHERE ${sourceRefs}`).all()
  .map(({ source_result_id, source_proof_id, target_tag }) => tuple([source_result_id, source_proof_id, target_tag]));
const newTags = additions.map(({ tag }) => tag);
const guard = `INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected(entity, id, tag, revision) AS (VALUES
  ${expected.join(",\n  ")}
), expected_layout(section_id, id, revision, position) AS (VALUES
  ${layoutRows.join(",\n  ")}
), current_layout AS (
  SELECT section_id, id, revision, position FROM results WHERE section_id IN (${[...layouts.keys()].map((tag) => section(tag).id).join(", ")})
), expected_refs(source_result_id, source_proof_id, target_tag) AS (VALUES
  ${priorRefs.join(",\n  ")}
), current_refs AS (
  SELECT source_result_id, source_proof_id, target_tag FROM refs WHERE ${sourceRefs}
)
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags WHERE tag IN (${list(newTags)}))
  OR EXISTS (SELECT 1 FROM aliases WHERE alias IN (${list(additions.map(({ alias }) => alias))}))
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${op})
  OR EXISTS (SELECT 1 FROM proofs WHERE result_id = ${resultId("Y22J")})
  OR EXISTS (
    SELECT 1 FROM expected e WHERE
      ${entityGuards.join(" OR ")}
      OR EXISTS (
        SELECT 1 FROM revisions h WHERE h.entity = e.entity
          AND h.entity_key = CAST(e.id AS TEXT) AND h.revision > e.revision
      )
  )
  OR EXISTS (SELECT * FROM current_layout EXCEPT SELECT * FROM expected_layout)
  OR EXISTS (SELECT * FROM expected_layout EXCEPT SELECT * FROM current_layout)
  OR EXISTS (SELECT * FROM current_refs EXCEPT SELECT * FROM expected_refs)
  OR EXISTS (SELECT * FROM expected_refs EXCEPT SELECT * FROM current_refs);`;

function history(entity, where, baseline = false) {
  const fields = snapshotKeys[entity].map((name) => `${sql(name)}, r.${name}`);
  if (entity === "result") {
    fields.push("'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))");
  }
  return `INSERT${baseline ? " OR IGNORE" : ""} INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT '${entity}', CAST(r.id AS TEXT), r.revision, ${op},
  json_object(${fields.join(", ")}), 'codex', ${ts}
FROM ${tables[entity]} r WHERE ${where};`;
}

const editedPredicates = Object.entries(edits).map(([entity, rows]) =>
  [entity, `r.id IN (${[...rows.keys()].map((tag) => lookups[entity](tag).id).join(", ")})`]);
const lastId = (entity) => `SELECT MAX(last_id) FROM (
    SELECT COALESCE(MAX(id), 0) AS last_id FROM ${tables[entity]}
    UNION ALL SELECT COALESCE(MAX(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = '${entity}'
  )`;
const refRows = refSources.flatMap(({ resultId, proofId, targets }) =>
  targets.map((target) => `(${resultId}, ${proofId}, ${sql(target)})`));
const statements = [
  "-- GRH round 2, Part B. Generated from the supplied local baseline.",
  "-- Apply in one transaction. A failed guard rolls it back.",
  "-- The baseline already has needs_rebuild = 1. This patch leaves settings untouched.",
  guard,
  ...editedPredicates.map(([entity, where]) => history(entity, where, true)),
  ...edited.map(({ entity, fields, old }) => {
    const values = Object.entries(fields).map(([name, value]) => `${name} = ${sql(value)}`);
    return `UPDATE ${tables[entity]} SET ${values.join(", ")},\n  ${cacheFields[entity]} = NULL, revision = revision + 1, updated_at = ${ts}, updated_by = 'codex'\nWHERE id = ${old.id};`;
  }),
  `INSERT INTO tags (tag, kind, created_at) VALUES\n  ${newTags.map((tag) => tuple([tag, "result", timestamp])).join(",\n  ")};`,
  `INSERT INTO aliases (alias, tag, created_at) VALUES\n  ${additions.map(({ alias, tag }) => tuple([alias, tag, timestamp])).join(",\n  ")};`,
  `WITH new_results (tag, section_id, position, type, listed, title, statement_tex) AS (VALUES
  ${additions.map((row) => tuple([row.tag, section(row.section).id, row.position, row.type, row.listed ?? 1, row.title, row.statement_tex])).join(",\n  ")}
)
INSERT INTO results (id, tag, section_id, position, type, listed, title, statement_tex, statement_html_cache,
  created_at, updated_at, created_by, updated_by)
SELECT (${lastId("result")}) + ROW_NUMBER() OVER (ORDER BY section_id, position),
  tag, section_id, position, type, listed, title, statement_tex, NULL, ${ts}, ${ts}, 'codex', 'codex'
FROM new_results;`,
  `INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by,
  created_at, updated_at, created_by, updated_by)
VALUES ((${lastId("proof")}) + 1, ${resultId("Y22J")}, 1, ${sql(newProof)}, NULL, 'ai_generated', 'gpt',
  ${ts}, ${ts}, 'codex', 'codex');`,
  `DELETE FROM refs WHERE ${sourceRefs};`,
  `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES\n  ${refRows.join(",\n  ")};`,
  ...editedPredicates.map(([entity, where]) => history(entity, where)),
  history("result", `r.tag IN (${list(newTags)})`),
  history("proof", `r.id = ${proofId}`),
];
writeFileSync(new URL(`./${operation}.sql`, import.meta.url), `${statements.join("\n\n")}\n`);

const replies = [
  [64, "I named the extension as the maximal extension E_{S_ℓ} of E unramified outside S_ℓ and linked it to S2B4."],
  [65, "The auxiliary field is E(ψ,e(x),q,d), the fixed field in Adriazola’s Definition 17.10. I linked its construction in S2C2."],
  [66, "Yes, every real x in the window [Y,Y^{3/2}] of C4S2, using the admissible data chosen there at x."],
  [79, "I named (a/q) and (a/d) as Legendre symbols before the display and linked the three-case definition in EC22."],
  [80, "The word conductor now links to EC23, which gives the least positive cyclotomic level containing E."],
  [81, "Generalized Bernoulli numbers, Stickelberger’s theorem, the finite-level Main Conjecture, and the Gauss-sum method now have separate entries. The exact order uses the generalized Bernoulli value. The ordinary Bernoulli quotient tests divisibility by ℓ."],
  [82, "S2D4 now gives the minimum, minimal vectors, and uniqueness condition in formulas. The next example compares the three coefficient equations for the hexagonal form with the two for the square form."],
];
const fence = (source, language = "tex") => `\`\`\`${language}\n${source}\n\`\`\``;
const report = [
  "# GRH remarks, 7 December 2026, Part B",
  "Operation `fix-remarks-B-2026-12-07b`, timestamp `2026-12-07 21:30:00`. The migration uses the supplied baseline, whose rebuild flag is already set. All writes are confined to the Part B rows, reference graph, and history. The guard checks the baseline revisions, new tags and aliases, affected section order, and existing reference sets. The EA22 links resolve after Part A is applied.",
  "## Source and mathematical checks",
  "The finite-level order formula uses the generalized value `B_{1,ω^{k−1}}`. The ordinary quotient `B_k/k` gives the same reduction modulo ℓ and hence the same nonvanishing test for the eigenspace. The inverse character in the Bernoulli value follows from the `σ_a^{-1}` convention. The exact formula can be checked in Greither’s treatment of the Mazur–Wiles result. [Greither, Class groups of abelian fields, and the main conjecture](https://aif.centre-mersenne.org/item/10.5802/aif.1299.pdf)",
  "The integral Stickelberger ideal acts on the class group. Washington’s proof via Rubin uses cyclotomic units. Rubin separately developed the Gauss-sum system that Adriazola mentions after Theorem 17.12. [Washington, Chapter 15](https://link.springer.com/chapter/10.1007/978-1-4612-1934-7_15) · [Rubin, Kolyvagin’s System of Gauss Sums](https://doi.org/10.1007/978-1-4612-0457-2_14) · [Gauss-sum proof of the Main Conjecture](https://www.sciencedirect.com/science/article/pii/S0022314X0192637X)",
  "The report covers the seven numbered Part B threads actually listed in the spec and the separate status decision. The chain-record hypothesis remains open in the notebook.",
  "## Draft ai_reply messages",
  ...replies.map(([number, reply]) => `- #${number} · ${reply}`),
  "## Selmer status before and after",
  ...statusChanges.map(({ tag, field, before, after }) => `### ${tag} · ${field}\n\nBefore\n\n${fence(before.trimEnd() || "(absent)")}\n\nAfter\n\n${fence(after || "(removed)")}`),
  "## Full new and revised TeX",
  ...additions.map(({ tag, title, section, listed, statement_tex }) =>
    `### ${tag} · ${title}\n\nSection ${section}. ${listed === 0 ? "Unlisted." : "Listed."}\n\n${fence(statement_tex)}`),
  ...edited.flatMap(({ entity, tag, fields }) => Object.entries(fields)
    .filter(([name]) => ["title", "statement_tex", "intro_tex", "body_tex"].includes(name))
    .map(([name, source]) => `### ${tag} · ${entity} ${name}\n\n${fence(source)}`)),
  `### Y22J · new proof\n\n${fence(newProof)}`,
];
writeFileSync(new URL("../implement_plan/tasks/2026-12-07-fix-remarks-round2-B.details.md", import.meta.url),
  `${report.join("\n\n")}\n`);
db.close();
console.log(`Generated ${operation}.sql and the detailed report (${additions.length} new results, ${edited.length} edited rows, ${refRows.length} rebuilt references).`);
