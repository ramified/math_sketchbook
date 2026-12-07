# GRH remark #53 — The Selmer bound

## Patch contents

Chapter `S222`, **The Selmer bound**, occupies position 6. Its five sections contain 42 results, including the three listed examples, and eight proofs. `PRB5` moves from position 6 to 7. The `Y22J` statement acquires one final sentence linking the chapter. The patch also appends eleven bibliography entries.

The SQL uses the supplied `backup-before-fix-remarks-2026-12-07.sql` as its baseline. The guard checks the expected row revisions, newer history, chapter positions, the existing `Y22J` reference rows, the fresh `S` prefix, alias collisions and the operation ID. The patch records revision snapshots, invalidates the affected HTML caches, and updates the result and proof references from `renderTex`. The existing rebuild flag is already set in the baseline. The check also exercises the branch that sets it from zero. The operation ID is `fix-remarks-2026-12-07` and the timestamp is `2026-12-07 15:00:00`.

## How the constants match

- **Hypothesis 17.11, `Y22J` and Blueprint Theorem 6.4.** In all three, the integer cutoff is `floor(x^401)`, the range starts at twist 1 and excludes the cutoff, and the bound is `exp(x^ε/2) = sqrt(exp(x^ε))`. The normalization is `x^(2+8ε) ≤ 2^e(x) ≤ 2x^(2+8ε)`, with `0 < ε < 1/52`. The blueprint's `VVle` bounds each finite prime sum, including sums containing 2. Nonnegative terms give the same all-primes estimate by taking the supremum. The weighted sum is the log of a finite group order. Lemma 17.4 and the handbook's local description identify the groups for the choices of places in `8JU8`. The handbook states that it does not unfold all the underlying Lean definitions. [Adriazola, pp. 248, 250–251](../../docs/references/main.pdf), [Lean blueprint, Definitions 6.1–6.3 and Theorem 6.4](../../docs/references/rh-lean-blueprint-2026-11-24.pdf), [Handbook, §§3.1, 3.7 and 3.15](../../docs/references/riemann-handbook-02-proof-0.1.32.pdf)
- **`8JU8` and (D6).** Proposition 18.3 of Adriazola normalizes the degree `c_* 2^e(x)` by writing `x = k y` with `k = c_*^(1/(2+8ε))`. The input window works at `y`. On the downstream window, `y ≥ k^400` gives `x^400 ≤ y^401`. Taking floors preserves the inequality. The input bound `exp(y^ε/2)` is at most `exp(x^ε/2)` since `y ≤ x`. Both the cutoff and the scale variable change in this step. Blueprint Remark 6.5 records the same rescaling and names `error_terms_le_sqrt_exp_rpow`. The paper's proof of Theorem 17.12 uses `K exp(6x^(ε/4))` for its minus-term envelope, while Blueprint Remark 6.5 quotes `K exp(8x^(ε/4))` in its description of the formal estimates. Both are absorbed by the same final square-root bound. [Adriazola, pp. 251 and 271](../../docs/references/main.pdf), [Lean blueprint, Remark 6.5](../../docs/references/rh-lean-blueprint-2026-11-24.pdf)

## Source decisions for review

- **Vandiver comparison.** The proof of Proposition 17.22 uses `T = floor(x^401)` throughout, so the strictly truncated twist sum agrees exactly with the input. This gives `ln ln P(T) ≤ (T+1)^(ε/401)/2` when `P(T) > 1` and hence the stated bound with arbitrarily small exponent along a sequence. Statement (V) is the polynomial bound at a fixed even twist from (CorGK). The chapter distinguishes that exponential-to-polynomial threshold comparison from the window consequence, which improves the exponent in the bound on `ln P(T)`. [Adriazola, §17.4](../../docs/references/main.pdf)
- **Perfect forms.** Adriazola writes `exp(Θ(d² ln d))`. The cited paper supplies the upper bound `exp(O(d² ln d))` and records Bacher's exponential lower bound. The chapter uses those two bounds. The lower bound already shows why an estimate that pays for every perfect form has a superpolynomial cost. [Van Woerden, arXiv:1901.04807](https://arxiv.org/abs/1901.04807)
- **Restriction and parity.** The chapter uses the injection into the invariant part in Proposition 17.7, which is the direction its proof establishes and Proposition 17.22 uses. The proposition in the source also says “onto”, a stronger assertion that would require descent of the local conditions. In the formal guide the names of the plus and minus parts use the twist-dependent signs of Adriazola's Lemma 17.6 and Handbook §3.2, consistent with the character parity in Blueprint Proposition 6.7. Blueprint Proposition 6.6 uses literal signs in its summary. [Adriazola, pp. 249 and 256](../../docs/references/main.pdf), [Lean blueprint, Propositions 6.6–6.7](../../docs/references/rh-lean-blueprint-2026-11-24.pdf), [Handbook, §3.2](../../docs/references/riemann-handbook-02-proof-0.1.32.pdf)
- **Case IV and the formal inputs.** Handbook §3.2 labels the plus cases I–V and Z. The displayed call in §3.5 takes `CountI`, `CountII`, `CountIII`, `CountV` and `CountZ` along with `ThmBab` for the exceptional layers. The written account specifies the generic, rank-four and host counts and describes the exceptional cohomology estimates. These sources give no separate case-IV count in that call. The guide records the visible signature and uses Blueprint Cautions 6.15, 6.17 and 6.27 for the scope of the automorphy and local-compatibility results. The cited materials support the derivation of the bound through library theorems and named inputs. Verification here covers the chapter and the SQL, with the Lean statements and dependencies checked against those documents. [Adriazola, §§17.3–17.4](../../docs/references/main.pdf), [Lean blueprint, §§6–7](../../docs/references/rh-lean-blueprint-2026-11-24.pdf), [Handbook, §§3.2 and 3.5](../../docs/references/riemann-handbook-02-proof-0.1.32.pdf)
- **Bibliography provenance.** Kurihara [37], Soulé [68], de la Torre Durán [22], van Woerden [76] and Weibel [77] follow Adriazola's numbered list. The chapter cites the exact locators in the source for the Bernoulli formula and the minus-part discussion. Adriazola names Mazur–Wiles, Wiles and Ferrero–Washington in §17.3 without reference-list entries. Washington's textbook also has no entry in that list. Their publication details come from the originals or the publisher. The two formal guides use their title-page details. [Adriazola, References](../../docs/references/main.pdf), [Mazur–Wiles](https://doi.org/10.1007/BF01388599), [Wiles](https://annals.math.princeton.edu/1990/131-3/p02), [Ferrero–Washington](https://doi.org/10.2307/1971116), [Washington](https://doi.org/10.1007/978-1-4612-1934-7)

## PRB8 and PRB9 for the editor

- `PRB8` combines the written account's Hypotheses 17.11 and 18.10 as one conjectural assertion. An editorial revision could cite Blueprint Theorem 6.4 for the former and state the chain-record question by itself, retaining the conditions of Hypothesis 18.10 and `Y22K`.
- `PRB9` begins with “Assume \ref{PRB8}” and describes a complete written proof from `C4S2` to `8JUF` as open. An editorial revision could identify the window theorem as a formal input already available for `C4S2`, specify the remaining chain-record assumption of the written argument, and distinguish the outstanding written exposition from the status of the formal Selmer proof. `C4S2` and the opening sentences of `Y22J` and `Y22K` can then be checked for matching terminology. The SQL leaves `PRB8` and `PRB9` intact.

## ai_reply #53

I added Chapter 6, “The Selmer bound.” It explains what the weighted length measures, works out the Bernoulli example at twist 11, and proves the assembly estimate from the plus and minus bounds. It also shows how restriction gives the Vandiver-type consequence and traces the formal proof through the count and automorphy theorems. The chapter explains why the input uses the cutoff \(\lfloor x^{401}\rfloor\) and the admissible data use \(\lfloor x^{400}\rfloor\) after rescaling. `Y22J` links to the chapter.

## Local checks

- `node scripts/gen-fix-remarks-2026-12-07.mjs` generated the SQL from the supplied backup.
- `npm run typecheck` passed.
- `npm test` passed all 81 tests.
- `node scripts/check-fix-remarks-2026-12-07.mjs` passed with the output below. The checker reads the SQL and the baseline directly.


```text
PASS: Local SQLite transaction, integrity, exact write scope, chapter 6, 42 new results, 8 proofs, and preserved remark thread
PASS: 119 TeX blocks render with zero warnings, 76 reference rows match the renderer, and 11 new citations resolve
PASS: 59 operation snapshots, preserved history, missing-baseline snapshot recovery, and rebuild flag
PASS: Guard rolled back rerun and 8 simulated conflicts without changing any table
PASS: Ten Bernoulli rows by exact rational recurrence and factorization, primary-length example, and cyclotomic Minkowski bound 1.699208 < 2
PASS: Size inequalities in logarithmic coordinates (18 parameter sets), exact 400→401 cutoff comparison, and published-threshold table
```

## Full TeX after the patch

### S222 title

~~~tex
The Selmer bound
~~~

### S222 introduction

~~~tex
The inequality in \ref{Y22J} bounds the combined size of Galois cohomology groups over the auxiliary fields. We read the bound as a statement about orders of finite groups, work through its estimates, and follow its proof in the Lean development.
~~~

### S223 title

~~~tex
Motivation
~~~

### S223 introduction

~~~tex
The arithmetic argument needs the error from congruent systems of eigenvalues to be small compared with the contribution of the lifts.
~~~

### S2A2 title

~~~tex
Why the scale of the Selmer bound matters
~~~

### S2A2 statement

~~~tex
The slope argument in \ref{8JV5} compares lattices of lifted forms. At a twisted place, where the lift has a nonstandard local type, the projection onto the desired eigenspaces can enlarge the integral lattice. The length of the quotient by the original lattice in those eigenspaces measures the congruence defect. The local defects enter the heights of the period maps, and those heights enter the error terms of the slope inequality. The sum in \ref{8JU8} controls the Selmer contribution to these defects. See \cite[Section 17, Definition 17.1 and Theorem 17.37]{Adriazola} and \cite[Remark 6.5]{LeanBlueprint}.

Use the admissible windows of \ref{C4S2}. At scale $x$ with real $0<\varepsilon<1/52$, the main term has size about $m\cdot b$, where $m$ is the number of lifts and $b=\exp(x^\varepsilon)$. The error estimate budgets $o(b)$ for each error. The target in \ref{Y22J} gives room for fixed powers of $x$. For every fixed real $a\ge0$,
$$
\frac{x^a\sqrt b}{b}=\exp\bigl(a\ln x-\tfrac12x^\varepsilon\bigr)\longrightarrow 0
\qquad (x\to\infty).
$$
By contrast, the cohomology estimate quoted as \texttt{LemmaK} in \cite[Remark 6.5 and Caution 6.12]{LeanBlueprint} allows
$$
\ln|H^2(G_{L,S_\ell},\Z_\ell(r+1))|\le
\exp\bigl((2rn)^C\ln(2D)\bigr),\qquad n=[L:\Q],\quad D=|\operatorname{disc} L|.
$$
Here $L$ is the totally imaginary field containing the required roots of unity, $r\ge1$ is the twist, and $C>0$ is fixed, as in \cite[Section 17.4.3]{Adriazola}. The second cohomology group is the group used to estimate the Selmer length by duality. Even allowing $C\ge1$ in this coarse estimate, its right-hand side at twists of order $x^{401}$ is much larger than $b$. The window argument must control the actual lengths much more tightly.
~~~

### S224 title

~~~tex
Tate–Shafarevich groups of Tate twists
~~~

### S224 introduction

~~~tex
A class in the group of \ref{8JU8} is a global cohomology class that becomes zero at the designated local places. We unpack the coefficients, then compare these groups with groups over $\Q$.
~~~

### S2B2 title

~~~tex
The cyclotomic character
~~~

### S2B2 statement

~~~tex
Let $E$ be a number field, $G_E=\operatorname{Gal}(\overline E/E)$ its absolute Galois group and $\ell$ a prime. The $\ell$-adic integers are $\Z_\ell=\varprojlim_{j\ge1}\Z/\ell^j\Z$, with fraction field $\Q_\ell$. The cyclotomic character $\chi_\ell\colon G_E\longrightarrow\Z_\ell^\times$ is characterized by
$$
g(\zeta)=\zeta^{\chi_\ell(g)\bmod \ell^j}
\qquad(g\in G_E,\ j\ge1,\ \zeta\in\mu_{\ell^j}(\overline E)).
$$
Here $\mu_{\ell^j}(\overline E)$ is the group of $\ell^j$-th roots of unity.
~~~

### S2B3 title

~~~tex
The negative Tate twist
~~~

### S2B3 statement

~~~tex
Let $E$ be a number field, $\ell$ a prime and $r\ge1$ an integer. The Tate twist $M_r=\Q_\ell/\Z_\ell(-r)$ is the discrete $\Z_\ell$-module $\Q_\ell/\Z_\ell$ with action through the \hyperref[S2B2]{cyclotomic character}
$$
g\cdot u=\chi_\ell(g)^{-r}u\qquad(g\in G_E,\ u\in M_r).
$$
~~~

### S2BK title

~~~tex
Decomposition and inertia at a place
~~~

### S2BK statement

~~~tex
Let $E$ be a number field and let $v$ be a finite place of $E$. Fix a place of $\overline E$ over $v$. The decomposition group $D_v\subset G_E$ fixes that place. Its inertia group $I_v\subset D_v$ is the kernel of the action on the residue field. Write $E_v$ for the completion of $E$ at $v$.
~~~

### S2B4 title

~~~tex
The Galois group with restricted ramification
~~~

### S2B4 statement

~~~tex
Let $E$ be a number field, $\ell$ a prime and $S_\ell$ the set of finite places of $E$ above $\ell$. Let $H$ be the closed normal subgroup of $G_E$ generated by the \hyperref[S2BK]{inertia groups} $I_v$ for all finite places $v\notin S_\ell$. Put
$$
E_{S_\ell}=\overline E^H,\qquad G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E).
$$
The field $E_{S_\ell}$ is the maximal extension unramified at all finite places outside $S_\ell$.
~~~

### S2B5 title

~~~tex
Continuous first cohomology
~~~

### S2B5 statement

~~~tex
Let $G$ be a profinite group and $M$ a discrete $G$-module with continuous action. Its first continuous cohomology group is $H^1(G,M)=Z^1(G,M)/B^1(G,M)$, where
\begin{align*}
Z^1(G,M)&=\left\{a\colon G\longrightarrow M\text{ continuous}\;\middle|\;
a(gh)=a(g)+g\cdot a(h)\text{ for all }g,h\in G\right\},\\
B^1(G,M)&=\left\{g\longmapsto g\cdot u-u\;\middle|\;u\in M\right\}.
\end{align*}
Restriction to a closed subgroup restricts the cocycles. For a field $F$, write $H^1(F,M)=H^1(G_F,M)$ when $G_F$ acts on $M$.
~~~

### S2B6 title

~~~tex
The local conditions in the book and in Adriazola
~~~

### S2B6 statement

~~~tex
Use the group $S_{\ell,r}(E)$ defined in \ref{8JU8}, with the \hyperref[S2B3]{negative Tate twist}, the \hyperref[S2B4]{restricted Galois group} and \hyperref[S2B5]{continuous first cohomology}. For a number field $E$, a prime $\ell$ and an integer $r\ge1$, this is the group $X_\ell(E,r)$ of \cite[Definition 17.2 and Lemma 17.4]{Adriazola}.
~~~

### S2B6 proof 1

~~~tex
The cyclotomic action is unramified off $\ell$. Inflation–restriction for $G_E\to G_{E,S_\ell}$ identifies the inflated classes with the classes whose restrictions to the generating inertia groups away from $\ell$ vanish. Indeed the restriction to their closed normal span is a conjugation-equivariant homomorphism to $M_r$, so vanishing on the generators suffices. Both descriptions then impose restriction zero on every $D_v$ above $\ell$. This is the inflation–restriction argument of \cite[Lemma 17.4]{Adriazola}.
~~~

### S2B7 title

~~~tex
Length over the ℓ-adic integers
~~~

### S2B7 statement

~~~tex
Let $\ell$ be a prime and $A_\ell$ a finite $\Z_\ell$-module. Its length $\operatorname{length}_{\Z_\ell}A_\ell\in\Z_{\ge0}$ is the number of simple factors in a composition series, each isomorphic to $\Z/\ell\Z$. For a finite $\ell$-primary group $A_\ell$ we use its natural $\Z_\ell$-module structure.
~~~

### S2B8 title

~~~tex
The logarithm of one group order
~~~

### S2B8 statement

~~~tex
For a finite abelian group $A=\bigoplus_\ell A_\ell$, with $A_\ell$ its $\ell$-primary subgroup, the \hyperref[S2B7]{length} counts factors of order $\ell$. Thus
$$
\sum_\ell (\ln\ell)\operatorname{length}_{\Z_\ell}A_\ell=\ln|A|.
$$
For a number field $E$, an integer $s\ge2$ and a finite set $P$ of primes with all the indicated Selmer groups finite, apply this to
$$
A_P=\bigoplus_{\ell\in P}\bigoplus_{1\le r<s} S_{\ell,r}(E).
$$
If the logarithms $\ln|A_P|$ are uniformly bounded for all finite $P$, only finitely many of the summands over all primes are nonzero. Each nonzero $\ell$-primary summand contributes at least $\ln 2$. For the full direct sum $A$ over all primes, \ref{Y22J} asks for
$$
\ln|A|\le\sqrt b,\qquad |A|\le\exp(\sqrt b).
$$
~~~

### S2B9 title

~~~tex
Two primes in the weighted sum
~~~

### S2B9 statement

~~~tex
Take $A=\Z/4\Z\oplus\Z/3\Z$. The $2$-primary part has length $2$, from the subgroup of order $2$ and its quotient. The $3$-primary part has length $1$. Their weights give
$$
2\ln 2+\ln 3=\ln(4\cdot3)=\ln 12=\ln|A|.
$$
The same calculation applies when the two primary parts each come from several twists.
~~~

### S2BA title

~~~tex
Restriction from the rational field (Adriazola, Proposition 17.7)
~~~

### S2BA statement

~~~tex
Let $N\ge1$ and $r\ge1$ be integers, $E\subset\Q(\mu_N)$ a subfield and $\ell$ an odd prime with $\ell\nmid N$ and $(\ell-1)\nmid r$. Restriction gives an injection
$$
S_{\ell,r}(\Q)\hookrightarrow S_{\ell,r}(E)^{\operatorname{Gal}(E/\Q)}.
$$
If $E$ is a \hyperref[KD22]{CM field} and $r$ is even, the image lies in the $c=(-1)^r$ eigenspace for \hyperref[KD23]{complex conjugation}.
~~~

### S2BA proof 1

~~~tex
Restriction preserves the decomposition- and inertia-group conditions of \ref{S2B6}. By inflation–restriction for $G_{\Q}/G_E$ the kernel on $H^1$ is $H^1(\operatorname{Gal}(E/\Q),M_r^{G_E})$, and the restriction lands in the invariants. Since $\ell\nmid N$, the Chinese remainder theorem on the cyclotomic levels $N\ell^j$ gives $\chi_\ell(G_E)=\Z_\ell^\times$. The character $u\mapsto u^{-r}$ on $(\Z/\ell\Z)^\times$ is nontrivial, so $M_r[\ell]^{G_E}=0$, and any nonzero invariant of higher order would give a nonzero invariant of order $\ell$. This gives the injection. Invariants are fixed by $c$, and $(-1)^r=1$ for even $r$. See \cite[Proposition 17.7]{Adriazola}.
~~~

### S2BB title

~~~tex
Splitting the length at odd primes (Adriazola, Lemma 17.6)
~~~

### S2BB statement

~~~tex
Let $E/\Q$ be an abelian \hyperref[KD22]{CM field} with complex conjugation $c$, $\ell$ an odd prime and $r\ge1$ an integer. The action of $c$ on $S_{\ell,r}(E)$ gives the decomposition
$$
S_{\ell,r}(E)=S_{\ell,r}(E)^{c=(-1)^r}\oplus S_{\ell,r}(E)^{c=(-1)^{r+1}}.
$$
For finite groups, the $\Z_\ell$-length of the left side is the sum of the two lengths.
~~~

### S2BB proof 1

~~~tex
The action on a cocycle $a$ is induced by $a(g)\mapsto \widetilde c\cdot a(\widetilde c^{-1}g\widetilde c)$ for a lift $\widetilde c\in G_\Q$ of $c$. The action on cohomology is independent of the lift and permutes the local conditions, as in \cite[Lemma 17.6]{Adriazola}. The two projectors are $(1+(-1)^rc)/2$ and $(1-(-1)^rc)/2$, defined over $\Z_\ell$ for odd $\ell$. Additivity of length follows by refining composition series.
~~~

### S2BC title

~~~tex
Character twists over the rational field
~~~

### S2BC statement

~~~tex
Let $N\ge1$ and $r\ge1$ be integers, $\ell$ a prime, $\mathcal O$ the ring of integers of a finite extension of $\Q_\ell$, and $\eta$ a Dirichlet character modulo $N$ with values in $\mathcal O^\times$ on units. View $\eta$ as a character of $G_\Q$ through $\Q(\mu_N)$. On $M=\mathcal O\otimes_{\Z_\ell}M_r$ define the action
$$
g\cdot u=\eta(g)^{-1}\chi_\ell(g)^{-r}u\qquad(g\in G_\Q,\ u\in M).
$$
Write $X_\ell(\Q,r;\eta)\subset H^1(G_\Q,M)$ for the classes restricting to zero on $D_\ell$ and on every finite inertia group $I_v$. Write $e(\mathcal O)$ for the ramification index, the valuation of $\ell$ with a uniformizer of $\mathcal O$ assigned valuation $1$. See \cite[Section 17.4]{Adriazola}.
~~~

### S2BD title

~~~tex
The plus part through characters (Adriazola, Proposition 17.13)
~~~

### S2BD statement

~~~tex
Let $E$ be a CM subfield of $\Q(\mu_N)$ for an integer $N\ge1$, $\Gamma=\operatorname{Gal}(E/\Q)$, $r\ge1$ an integer and $\ell$ an odd prime with $\ell\nmid|\Gamma|$. Take $\mathcal O$ as in \ref{S2BC} containing the values of all characters of $\Gamma$. Let $\mathcal X_r$ be the set of characters $\eta\colon\Gamma\longrightarrow\mathcal O^\times$ with $\eta(c)=(-1)^r$, viewed as Dirichlet characters modulo $N$. The plus part $S_{\ell,r}(E)^{c=(-1)^r}$ is finite exactly when every $X_\ell(\Q,r;\eta)$ for $\eta\in\mathcal X_r$ is finite. In that case
$$
\operatorname{length}_{\Z_\ell} S_{\ell,r}(E)^{c=(-1)^r}
=\sum_{\eta\in\mathcal X_r}
\frac{\operatorname{length}_{\mathcal O}X_\ell(\Q,r;\eta)}{e(\mathcal O)}.
$$
~~~

### S2BD proof 1

~~~tex
Shapiro's lemma identifies cohomology over $E$ with cohomology over $\Q$ of the induced coefficients. Mackey's formula decomposes the restriction of those coefficients to each decomposition or inertia group into inductions from the subgroups over that place. Applying Shapiro there identifies the local restriction kernels as well. See \cite[Proposition 17.13]{Adriazola} for these two applications.

The induced coefficients are the original twisted module tensored with $\mathcal O[\Gamma]$. The idempotents $|\Gamma|^{-1}\sum_{\gamma\in\Gamma}\eta(\gamma)\gamma$ split the latter into character lines with action $\eta^{-1}$. On those lines $c$ acts by $\eta(c)$. Taking the plus part therefore leaves exactly the groups in the sum. Extension of scalars commutes with the kernels by freeness over $\Z_\ell$. It sends the simple factor $\Z/\ell\Z$ to $\mathcal O/\ell\mathcal O$, of length $e(\mathcal O)$, giving the factor in the formula (\cite[Lemma 17.5]{Adriazola}).
~~~

### S2BE title

~~~tex
Cyclotomic class-group eigenspaces
~~~

### S2BE statement

~~~tex
Let $\ell$ be an odd prime, $F_\ell=\Q(\mu_\ell)$ and $\Delta_\ell=\operatorname{Gal}(F_\ell/\Q)$. For any number field $F$, $\operatorname{Cl}(F)$ is its group of nonzero fractional ideals modulo principal ideals. Let $A_\ell=\operatorname{Cl}(F_\ell)\otimes_\Z\Z_\ell$. The Teichmüller character $\omega\colon\Delta_\ell\longrightarrow\Z_\ell^\times$ lifts the action on $\mu_\ell$ to the roots of unity of order dividing $\ell-1$. For any integer $r$, put
$$
A_\ell(\omega^{-r})=\left\{a\in A_\ell\;\middle|\;
\gamma a=\omega(\gamma)^{-r}a\text{ for all }\gamma\in\Delta_\ell\right\}.
$$
On an $\mathbb F_\ell$-module, the same character notation uses its reduction modulo $\ell$.
~~~

### S2BF title

~~~tex
Class groups detect nonzero twists (Adriazola, Proposition 17.8)
~~~

### S2BF statement

~~~tex
Let $\ell$ be an odd prime and $r\ge1$ an integer with $(\ell-1)\nmid r$. With the \hyperref[S2BE]{cyclotomic class group} $A_\ell$ and character $\omega$,
$$
\dim_{\mathbb F_\ell}S_{\ell,r}(\Q)[\ell]
=\dim_{\mathbb F_\ell}(A_\ell/\ell A_\ell)(\omega^{-r}),\qquad
S_{\ell,r}(\Q)=0\ \Longleftrightarrow\ A_\ell(\omega^{-r})=0.
$$
Here $[\ell]$ means the subgroup killed by $\ell$.
~~~

### S2BF proof 1

~~~tex
Use the coefficient sequence $0\to\mathbb F_\ell(-r)\to M_r\xrightarrow{\ell}M_r\to0$. The nontrivial mod-$\ell$ character gives $M_r^{G_\Q}=M_r^{D_\ell}=0$. At inertia away from $\ell$ the action is trivial and $M_r/\ell M_r=0$. The long exact sequences therefore identify $S_{\ell,r}(\Q)[\ell]$ with classes in $H^1(G_\Q,\mathbb F_\ell(-r))$ satisfying the same restrictions.

Inflation–restriction through $F_\ell$ identifies these with equivariant homomorphisms from $G_{F_\ell}$, as $|\Delta_\ell|=\ell-1$ is a unit. The Artin isomorphism of the Hilbert class field identifies the unramified homomorphisms with homomorphisms from the class group. The prime over $\ell$ is principal, so its Frobenius contributes zero and the local condition at $\ell$ holds. These are the local steps of \cite[Proposition 17.8]{Adriazola}. Equivariance keeps precisely the dual of $(A_\ell/\ell A_\ell)(\omega^{-r})$. An $\ell$-primary torsion group vanishes when its $\ell$-torsion vanishes, and a finite $\ell$-primary group vanishes when its reduction modulo $\ell$ vanishes.
~~~

### S2BG title

~~~tex
An even twist and Vandiver's conjecture
~~~

### S2BG statement

~~~tex
For $\ell=5$ the only even nontrivial character of $\Delta_5$ is $\omega^{-2}$. The cyclotomic discriminant formula gives $|\operatorname{disc}\Q(\mu_5)|=5^3$, with degree $4$ and two pairs of complex embeddings. Minkowski's ideal-class bound gives a representative of norm at most
$$
\left(\frac4\pi\right)^2\frac{4!}{4^4}\sqrt{5^3}<2
$$
in every class, so all classes are trivial and $S_{5,2}(\Q)=0$ by \ref{S2BF}. For the cyclotomic and Minkowski formulas see \cite[Chapters 1 and 2]{WashingtonCyclotomic}.

For an arbitrary odd prime $\ell$, Vandiver's conjecture asserts that the $\ell$-primary class group of the maximal real subfield $\Q(\mu_\ell)^+$ vanishes. Extension and norm identify it with the conjugation-invariant part of $A_\ell$, as their compositions on the invariant parts are multiplication by $2$. The trivial $\Delta_\ell$-character contributes zero by the same norm argument to $\Q$ with degree $\ell-1$. Thus the conjecture at $\ell$ says
$$
S_{\ell,r}(\Q)=0\qquad(2\le r\le\ell-3,\ r\text{ even}).
$$
This is the even-parity class-group interpretation in \cite[after Proposition 17.8]{Adriazola}.
~~~

### S2BH title

~~~tex
The odd-twist Bernoulli formula
~~~

### S2BH statement

~~~tex
Let $k\ge1$ be an integer and $r=2k-1$. The Bernoulli numbers $B_j\in\Q$ are defined by
$$
\frac{z}{\exp(z)-1}=\sum_{j\ge0}B_j\frac{z^j}{j!}.
$$
For an odd prime $\ell$, $(\ell-1)\nmid r$. By \cite[Section 17.2 and Remark 17.16]{Adriazola}, Poitou–Tate duality identifies $S_{\ell,r}(\Q)$ with the Pontryagin dual of $H^2(\Z[1/\ell],\Z_\ell(1+r))$. The Quillen–Lichtenbaum comparison identifies this cohomology with $K_{2r}(\Z)\otimes_\Z\Z_\ell$, where $K_i$ denotes the $i$-th algebraic $K$-group. Its odd-primary order comes from the Main Conjecture of \cite{MazurWiles}, as surveyed in \cite{WeibelSurvey}. In particular,
$$
|S_{\ell,2k-1}(\Q)|=\ell^{v_\ell(|\operatorname{num}(B_{2k}/(2k))|)}.
$$
Here $\operatorname{num}$ takes the signed numerator in lowest terms and $v_\ell$ counts the power of $\ell$ in a nonzero integer.
~~~

### S2BJ title

~~~tex
First nonzero odd-prime contributions
~~~

### S2BJ statement

~~~tex
At $r=11$ the Bernoulli calculation gives
$$
B_{12}=-\frac{691}{2730},\qquad
\frac{B_{12}}{12}=-\frac{691}{32760}.
$$
The prime $691$ occurs to the first power, so $S_{691,11}(\Q)$ has order $691$, length $1$, and contributes $\ln691$. Every other odd prime contributes zero at this twist. In the first rows with numerator $\pm1$ the groups at odd primes all vanish.
$$
\begin{array}{c|r|l}
r & \operatorname{num}(B_{r+1}/(r+1)) & \ell\text{ with }S_{\ell,r}(\Q)\ne0\\ \hline
1 & 1 & \varnothing\\
3 & -1 & \varnothing\\
5 & 1 & \varnothing\\
7 & -1 & \varnothing\\
9 & 1 & \varnothing\\
11 & -691 & 691\\
13 & 1 & \varnothing\\
15 & -3617 & 3617\\
17 & 43867 & 43867\\
19 & -174611 & 283,\ 617
\end{array}
$$
The last row comes from the exact factorization $174611=283\cdot617$.
~~~

### S225 title

~~~tex
What the inequality requires
~~~

### S225 introduction

~~~tex
We estimate the contribution of the prime $2$ and the two parities at odd primes. The cutoff is a large power of $x$, while the logarithm of the conductor is small on the scale $x^\varepsilon$.
~~~

### S2C2 title

~~~tex
Window pairs and auxiliary fields
~~~

### S2C2 statement

~~~tex
Let $\psi$ be a primitive Dirichlet character of conductor $N_0$, let $0<\varepsilon<1/52$ and $U\ge2$ be real, and let $e\ge0$ be an integer. A window pair $(q,d)$ at scale $U$ is a pair of primes satisfying
\begin{align*}
q&\equiv3\pmod8, & \tfrac12 U^{\varepsilon/5}&<\ln q\le U^{\varepsilon/5},\\
d&\equiv7\pmod{16}, & \tfrac12 U^{\varepsilon/5}(\ln U)^2&<\ln d\le U^{\varepsilon/5}(\ln U)^2,\\
q&\mid d+1, & p&\mid d+1\quad(p\le U^{\varepsilon/5}\text{ an odd prime}).
\end{align*}
For odd primes $q,d$, put $N=\operatorname{lcm}(2^{e+2},N_0,q,d)$. The field $E(\psi,e,q,d)$ is the subfield of $\Q(\mu_N)$ fixed by classes $a\in(\Z/N\Z)^\times$ satisfying
$$
a\equiv\pm1\pmod{2^{e+2}},\qquad \psi(a)=1,\qquad
\left(\frac a q\right)=\left(\frac a d\right)=1.
$$
The symbols in parentheses are Legendre symbols. For this abelian field, the conductor $f=\operatorname{cond}(E)$ is the least positive integer with $E\subset\Q(\mu_f)$, and $n=[E:\Q]$ is its degree. These are the data of \cite[Definitions 17.9 and 17.10]{Adriazola}.
~~~

### S2C3 title

~~~tex
The scales in the bound
~~~

### S2C3 statement

~~~tex
For real $x\ge2$ and $0<\varepsilon<1/52$, the scales in \ref{Y22J} are
\begin{align*}
b&=\exp(x^\varepsilon), & t&=\lfloor x^{401}\rfloor,\\
x^{2+8\varepsilon}&\le2^{e(x)}\le2x^{2+8\varepsilon}, &
E&=E(\psi,e(x),q,d).
\end{align*}
The integer $t$ is the upper cutoff for the twist $r$, while $e(x)$ controls the $2$-power part of the cyclotomic modulus. The degree and conductor of the \hyperref[S2C2]{auxiliary field} satisfy
$$
n\le\varphi(f)\le f\le N\le 2^{e(x)+2}N_0 qd.
$$
Here $\varphi$ is Euler's totient. The proof of \ref{S2C7} bounds $\ln(ft)$ by $2x^{\varepsilon/4}$, which lets any fixed power of $ft$ fit below the target.
~~~

### S2C4 title

~~~tex
The three partial bounds
~~~

### S2C4 statement

~~~tex
Let $E$ be an abelian CM field with complex conjugation $c$, $t\ge2$ an integer and $B\ge0$ real. Use the parity decomposition of \ref{S2BB}. Write $(P_2)(E,t,B)$ for finiteness of the groups in its sum and the first inequality below, and $(P_\pm)(E,t,B)$ for finiteness of the eigenspaces in its sum and the corresponding second inequality.
\begin{align*}
\sum_{1\le r<t}\operatorname{length}_{\Z_2}S_{2,r}(E)&\le B,\\
\sum_{\ell\text{ odd}}(\ln\ell)\sum_{1\le r<t}
 \operatorname{length}_{\Z_\ell}S_{\ell,r}(E)^{c=\pm(-1)^r}&\le B.
\end{align*}
Each prime sum is bounded when restricted to every finite set of primes.
~~~

### S2C5 title

~~~tex
Input (I) of Theorem 17.12
~~~

### S2C5 statement

~~~tex
Let $\psi$ and $\varepsilon$ be as in \ref{S2C2}. For any integer-valued functions $e(x),t(x)$ on $x\ge2$ satisfying
$$
e(x)\ge2,\qquad 2^{e(x)}\le x^4,\qquad 2\le t(x)\le x^{401},
$$
input (I) of \cite[Theorem 17.12]{Adriazola} supplies real constants $J,C,P,X_1>0$. For every real $X\ge X_1$ and primes $q\equiv3\pmod8$, $d\equiv7\pmod{16}$ prime to $N_0$ with
$$
q,d>\max(P,2X^{401}+1),\qquad \ln(qd)\le X^{\varepsilon/(4J)},
$$
there is $Y\in[X^{1/J},X^{1/2}]$ such that for every $x\in[Y,Y^2]$, with $E=E(\psi,e(x),q,d)$ and $f=\operatorname{cond}(E)$, the \hyperref[S2C4]{partial bounds} hold:
\begin{align*}
(P_2)&\bigl(E,t(x),\exp(x^{4\varepsilon/5})\bigr),\\
(P_+)&\bigl(E,t(x),(ft(x))^C+C\exp(x^{4\varepsilon/5})\bigr).
\end{align*}
~~~

### S2C6 title

~~~tex
Input (II) of Theorem 17.12
~~~

### S2C6 statement

~~~tex
Let $E=E(\psi,e,q,d)$ be a CM field of the family in \ref{S2C5}, $t\ge2$ an integer and $o$ the order of $\psi$. Use the degree $n$ and conductor $f$ of \ref{S2C2}. Input (II) of \cite[Theorem 17.12]{Adriazola} supplies a constant $C_->0$ for the \hyperref[S2C4]{partial bound} $(P_-)(E,t,\beta)$, with
$$
\beta=3nt^2\ln(ft)+C_-\sum_{\substack{\ell\mid o\\\ell\text{ odd prime}}}
 \ell n^2t^2\bigl(\ln(t\ell f)\bigr)^2.
$$
~~~

### S2C7 title

~~~tex
Assembling the three parts (Adriazola, Theorem 17.12)
~~~

### S2C7 statement

~~~tex
Assume input (I) of \ref{S2C5} and input (II) of \ref{S2C6}. Then the window bound of \ref{Y22J} holds, including finiteness at every prime and every integer twist in its range.
~~~

### S2C7 proof 1

~~~tex
\textbf{Idea.} On the window from (I), the prime $2$ and the exceptional-prime error are of size $\exp(x^{4\varepsilon/5})$. The other two terms are polynomial in $ft$, whose logarithm is of order at most $x^{\varepsilon/4}$. Both exponents are below $\varepsilon$.

\emph{(1)} \textbf{The window pair satisfies (I).} Fix $\psi$, $\varepsilon$ and $e(x)$ as in \ref{Y22J}; put $t=\lfloor x^{401}\rfloor$. For $x\ge2$ use $0<\varepsilon<1/52$ to get
\begin{alignat*}{2}
4&\le x^{2+8\varepsilon} &&\le 2^{e(x)},\\
2^{e(x)}&\le 2x^{2+8\varepsilon} &&\le x^4,\\
2&\le t &&\le x^{401}.
\end{alignat*}
Use the constants of (I), increasing $J$ to at least $1$ if necessary. Increasing $J$ strengthens the condition on $\ln(qd)$ and weakens the lower bound on $Y$. Put $U=X^{1/J}$. For a window pair at $U$, for every $x\ge U$ and all sufficiently large $U$,
\begin{alignat*}{2}
\ln(qd)&\le U^{\varepsilon/5}(1+(\ln U)^2) &&\qquad\text{by \ref{S2C2}},\\
&\le U^{\varepsilon/4} &&\qquad\text{by }1+(\ln U)^2=o(U^{\varepsilon/20}),\\
&\le x^{\varepsilon/4} &&\qquad\text{by }x\ge U.
\end{alignat*}
The first two lines give $\ln(qd)\le X^{\varepsilon/(4J)}$. For large $U$, the lower bounds in the same definition give
$$
\min(q,d)>\exp(\tfrac12 U^{\varepsilon/5})
>\max(P,2U^{401J}+1,N_0).
$$
Here $\ln U=o(U^{\varepsilon/5})$. Thus (I) applies at $X=U^J$ and gives $Y$. The field is CM by the fixing condition modulo $q$, as $q\equiv3\pmod8$ makes $-1$ a nonsquare modulo $q$.

\emph{(2)} \textbf{The conductor and cutoff are small on the logarithmic scale.} For $x\in[Y,Y^2]$,
\begin{alignat*}{2}
\ln(ft)&\le (e(x)+2)\ln2+\ln N_0+\ln(qd)+\ln t &&\qquad\text{by \ref{S2C3}},\\
&\le (e(x)+2)\ln2+\ln N_0+x^{\varepsilon/4}+401\ln x &&\qquad\text{by (1)},\\
&\le 2x^{\varepsilon/4} &&\qquad\text{for large }x.
\end{alignat*}
For the last row, $2^{e(x)}\le2x^3$ implies $(e(x)+2)\ln2\le3\ln2+3\ln x$, and $\ln x=o(x^{\varepsilon/4})$.

\emph{(3)} \textbf{Bound each contribution.} Use $n\le f$ and $(\ln u)^2\le u$ for $u\ge1$. For every odd prime $\ell\mid o$,
\begin{alignat*}{2}
3nt^2\ln(ft)&\le3(ft)^3 &&\qquad\text{by }\ln(ft)\le ft,\\
\ell n^2t^2\bigl(\ln(t\ell f)\bigr)^2&\le\ell^2(ft)^3 &&\qquad\text{by }n\le f,\\
&\le o^2(ft)^3 &&\qquad\text{by }\ell\mid o.
\end{alignat*}
There are at most $o$ primes in that sum. Consequently, with $K=3+C_-o^3$,
\begin{alignat*}{2}
\beta &\le K(ft)^3 &&\qquad\text{by the preceding bounds},\\
&\le K\exp(6x^{\varepsilon/4}) &&\qquad\text{by (2)},\\
(ft)^C &\le\exp(2Cx^{\varepsilon/4}) &&\qquad\text{by (2)}.
\end{alignat*}
For fixed $A,D>0$ and $0<a<\varepsilon$, division by $\exp(\tfrac12x^\varepsilon)$ gives the ratio $A\exp(Dx^a-\tfrac12x^\varepsilon)$, which tends to zero. Apply this to get four estimates, simultaneously for large $x$:
\begin{align*}
(\ln 2)\exp(x^{4\varepsilon/5})&\le\tfrac14\exp(\tfrac12x^\varepsilon),\\
K\exp(6x^{\varepsilon/4})&\le\tfrac14\exp(\tfrac12x^\varepsilon),\\
\exp(2Cx^{\varepsilon/4})&\le\tfrac14\exp(\tfrac12x^\varepsilon),\\
C\exp(x^{4\varepsilon/5})&\le\tfrac14\exp(\tfrac12x^\varepsilon).
\end{align*}

\emph{(4)} \textbf{Add on one window.} The conditions in \ref{S2C4} give finiteness at $2$, and give both finite parts at every odd prime. By \ref{S2BB}, after summing over any finite set of primes $P'$,
\begin{align*}
&\sum_{\ell\in P'}(\ln\ell)\sum_{1\le r<t}\operatorname{length}_{\Z_\ell}S_{\ell,r}(E)\\
&\qquad\le(\ln2)\exp(x^{4\varepsilon/5})+\beta+(ft)^C+C\exp(x^{4\varepsilon/5})\\
&\qquad\le\exp(\tfrac12x^\varepsilon).
\end{align*}
Choose $X_0\ge X_1$ so that $X_0^{1/J}$ exceeds all the thresholds used above. Then every $x$ on the window from (I) satisfies them. Take the supremum over finite $P'$ to obtain the sum over all primes, as in \ref{S2B8}.
~~~

### S2C8 title

~~~tex
The minus part and Bernoulli numbers
~~~

### S2C8 statement

~~~tex
In \cite[after Theorem 17.12]{Adriazola}, (II) has the shape of the Iwasawa Main Conjecture, proved for abelian extensions of $\Q$ by Mazur and Wiles and for totally real fields by Wiles, together with the vanishing of the Iwasawa $\mu$-invariant in the abelian setting. See \cite{MazurWiles,Wiles,FerreroWashington}. The Main Conjecture relates the class groups along a cyclotomic tower to an $\ell$-adic $L$-function. Its values at the twists are expressed through generalized Bernoulli numbers, the special values for Dirichlet characters playing the role of the ordinary Bernoulli numbers in \ref{S2BH}. Vanishing of $\mu$ removes the term proportional to the degree of the tower layer in the valuation of its class number. Adriazola describes the formal route for (II) as using Stickelberger's theorem and a Kolyvagin system of Gauss sums. The blueprint traces the minus bound through the cohomological Bernoulli valuation bound of its Proposition 6.7. See \cite[Proposition 6.7]{LeanBlueprint}.
~~~

### S2C9 title

~~~tex
Why the plus part has several cases
~~~

### S2C9 statement

~~~tex
The written account reduces the generic case (I) to a normalized sum over character twists of the form in \ref{S2BD}. In \cite[Proposition 17.14]{Adriazola}, the aggregate estimate groups characters by their kernels. For an integer host level $N$, a cutoff $t$, an integer $1\le r<t$ and a finite set $P$ of primes in that estimate, the bound is of the form
$$
\sum_{\ell\in P}(\ln\ell)\sum_{\eta\in\mathcal X_\ell}
  \frac{\operatorname{length}_{\mathcal O_\ell}X_\ell(\Q,r;\eta)}{e(\mathcal O_\ell)}
\le (Nt)^D
$$
for a fixed exponent $D>0$, with $\mathcal X_\ell$ the characters in generic position there and $\mathcal O_\ell$ their coefficient ring. Cases (II) and (III) use rank-four symplectic representations (\cite[Section 17.4.1]{Adriazola}). Case (V) is at an exceptional prime in twist $1$ and uses an ordinary deformation problem over the host. The account treats $2$ and the remaining bad-prime contributions by duality and cohomological bounds on the selected window (\cite[after Theorem 17.12 and Section 17.4.3]{Adriazola}). The division into five cases is announced there. The description of the formal counts and the additional trivial-character contribution is in \ref{S2E6}.
~~~

### S226 title

~~~tex
Why the bound goes beyond the published Vandiver bounds
~~~

### S226 introduction

~~~tex
Restriction to the host field compares the Selmer lengths over $\Q$ with those on the window. Even twists over $\Q$ measure the class-group eigenspaces in Vandiver's conjecture.
~~~

### S2D2 title

~~~tex
The polynomial target (V)
~~~

### S2D2 statement

~~~tex
Statement (V) of \cite[Section 17.4]{Adriazola} asserts that there are constants $C,A>0$ such that, for every even integer $r\ge2$ and every finite set $P$ of primes $\ell\ge5$ with $(\ell-1)\nmid 2r$, all $S_{\ell,r}(\Q)$ in the sum are finite and
$$
\sum_{\ell\in P}(\ln\ell)\operatorname{length}_{\Z_\ell}S_{\ell,r}(\Q)
\le C(r+1)^A.
$$
The written account derives (V) from the generic estimate (CorGK) in Proposition 17.19. The consequence of the full window bound alone is \ref{S2D7}.
~~~

### S2D3 title

~~~tex
Vanishing above a polynomial threshold (Adriazola, Corollary 17.15)
~~~

### S2D3 statement

~~~tex
Assume (V) from \ref{S2D2} with constants $C,A$. For every even integer $r\ge2$ and prime $\ell\ge5$ with $(\ell-1)\nmid 2r$ and $\ln\ell>C(r+1)^A$, the \hyperref[S2BE]{class-group eigenspace} $A_\ell(\omega^{-r})$ vanishes.
~~~

### S2D3 proof 1

~~~tex
If the eigenspace were nonzero, \ref{S2BF} would give $S_{\ell,r}(\Q)\ne0$. Taking $P=\{\ell\}$ in (V) gives
$$
\ln\ell\le (\ln\ell)\operatorname{length}_{\Z_\ell}S_{\ell,r}(\Q)\le C(r+1)^A,
$$
contrary to the strict inequality in the hypothesis.
~~~

### S2D4 title

~~~tex
Perfect forms and Voronoi cells
~~~

### S2D4 statement

~~~tex
Let $d\ge1$ be an integer. A positive definite quadratic form on $\R^d$ is perfect if its minimum on $\Z^d\setminus\{0\}$ and the vectors attaining that minimum determine the form. Voronoi's decomposition uses the cones generated by the rank-one forms $vv^{\mathsf T}$ on the minimal vectors $v$ of perfect forms, and their faces. Forms are counted up to positive scaling and change of integral basis. See \cite{VanWoerden}.
~~~

### S2D5 title

~~~tex
Published estimates and the scale of (V)
~~~

### S2D5 statement

~~~tex
In the comparison in \cite[Section 17.4]{Adriazola}, the threshold is on $\ln\ell$. The estimates concern even integers $r\ge2$, with the character restrictions in the respective results.
$$
\begin{array}{l|c|l}
\text{Result} & \text{Twist }r & \text{Threshold on }\ln\ell\\ \hline
\text{Kurihara} & 2 & \text{none}\\
\text{Soulé} & \text{even} & \exp(O(r^4\ln r))\\
\text{de la Torre Durán} & \text{even} & \exp(O(r^2\ln r))\\
\text{(V)} & \text{even} & C(r+1)^A
\end{array}
$$
Kurihara obtains the twist $2$ through $K_4(\Z)=0$. Soulé and de la Torre Durán estimate torsion from cells in the \hyperref[S2D4]{Voronoi complex}. See \cite{Kurihara,SouleVandiver,DeLaTorreDuran}.

Let $p_d$ be the number of perfect forms in dimension $d$ up to the equivalence in \ref{S2D4}. The bound cited in the comparison is Van Woerden's upper bound. His paper also records Bacher's exponential lower bound. In asymptotic notation these give
$$
\exp(\Omega(d))\le p_d\le\exp(O(d^2\ln d)).
$$
A uniform estimate that pays for every perfect form already pays a superpolynomial cost, even before accounting for all the faces. The polynomial target in (V) calls for more than counting all those cells. See \cite[Introduction and Section 3]{VanWoerden}.
~~~

### S2D6 title

~~~tex
The rational-field sum and product
~~~

### S2D6 statement

~~~tex
Fix an integer $N_0\ge1$, odd primes $q,d$, and an integer cutoff $T\ge2$. For any integer $r\ge1$, in the range of finiteness put
\begin{align*}
T(r)&=\sum_{\substack{\ell\text{ odd prime}\\(\ell-1)\nmid r}}\ln |S_{\ell,r}(\Q)|,\\
P(T)&=\prod_{1\le r<T}\prod_{\substack{\ell\text{ odd prime},\ \ell\nmid N_0qd\\(\ell-1)\nmid r}} |S_{\ell,r}(\Q)|.
\end{align*}
The notation $T(r)$ is the sum at one twist. The product at cutoff $T$ uses the fixed $N_0$ and the two primes $q,d$ chosen at that cutoff.
~~~

### S2D7 title

~~~tex
A rational-field bound along windows (Adriazola, Proposition 17.22)
~~~

### S2D7 statement

~~~tex
Assume \ref{Y22J} for one primitive character $\psi$ of conductor $N_0$. Assume that for every real $0<\varepsilon<1/52$ and $J\ge1$ there are arbitrarily large real $X$ with a \hyperref[S2C2]{window pair} at scale $X^{1/J}$. Then for every such $\varepsilon$ there are arbitrarily large real $x$ and primes $q_x,d_x$ such that, with $T=\lfloor x^{401}\rfloor$, every finite set $P$ of odd primes $\ell\nmid N_0q_xd_x$ satisfies
$$
\sum_{\ell\in P}\sum_{\substack{1\le r<T\\(\ell-1)\nmid r}}\ln|S_{\ell,r}(\Q)|
\le \exp(\tfrac12x^\varepsilon).
$$
For every real $\delta>0$ there are arbitrarily large integers $T$ at which the \hyperref[S2D6]{product} $P(T)$, with the two primes chosen at $T$, satisfies $\ln\ln P(T)\le T^\delta$ whenever $P(T)>1$.
~~~

### S2D7 proof 1

~~~tex
Take $e(x)=\lceil(2+8\varepsilon)\ln x/\ln2\rceil$ for $x\ge1$ and use the constants $J,X_0$ of \ref{Y22J}. Choose unbounded $X\ge X_0$ with a window pair $(q_x,d_x)$ and take $x$ to be the left endpoint of the window supplied by \ref{Y22J}. Then $x\ge X^{1/J}$ tends to infinity. For $E=E(\psi,e(x),q_x,d_x)$, a prime $\ell$ in the sum is prime to the cyclotomic modulus in \ref{S2C2}. The injection in \ref{S2BA} gives finiteness and
\begin{alignat*}{2}
\ln |S_{\ell,r}(\Q)|&\le\ln|S_{\ell,r}(E)| &&\qquad\text{by restriction},\\
&=(\ln\ell)\operatorname{length}_{\Z_\ell} S_{\ell,r}(E) &&\qquad\text{by \ref{S2B8}}.
\end{alignat*}
The required finite sum is bounded by the full sum in \ref{Y22J}. By the argument in \ref{S2B8}, only finitely many of the factors of $P(T)$ differ from $1$. Thus, for $P(T)>1$,
$$
\ln P(T)\le\exp(\tfrac12x^\varepsilon),\qquad
\ln\ln P(T)\le\tfrac12x^\varepsilon\le\tfrac12(T+1)^{\varepsilon/401}.
$$
For a prescribed $\delta>0$, choose $0<\varepsilon<\min(1/52,401\delta)$. The last bound is at most $T^\delta$ for large $T$.
~~~

### S2D8 title

~~~tex
What the window restriction still forces
~~~

### S2D8 statement

~~~tex
The published estimates in the comparison of \cite[Section 17.4, after Proposition 17.22]{Adriazola} give, at best, the scale
$$
\ln T(r)\ll r^2\ln r,\qquad \ln\ln P(T)\ll T^2\ln T.
$$
The second estimate is the scale obtained by summing the first type of bound on the positive even-twist sums up to $T$. For the odd twists, \cite[Remark 17.16]{Adriazola} gives the classical bound of order $r\ln r$ for the odd-prime sum from the Bernoulli formula of \ref{S2BH}. That polynomial size is the analogue that motivates (V).

On the window sequence, \ref{S2D7} reduces the bound on $\ln P(T)$ from $\exp(O(T^2\ln T))$ to $\exp(T^\delta)$ for any real $\delta>0$. This also bounds each $\ln\ell$ from a nonzero even-twist group included in the product. Thus a proof of \ref{Y22J}, together with existence of window pairs, gives a bound in the direction of Vandiver beyond the published estimates, with an exponential improvement in the bound on the weighted sum along that sequence. The comparison for (V) at a single even twist is exponential versus polynomial. The window conclusion still allows nonzero eigenspaces and the two primes omitted at each cutoff. See \cite[Theorem 3.14 and Caution 6.12]{LeanBlueprint} for the window-pair existence used by the formal argument.
~~~

### S227 title

~~~tex
The proof in the Lean development
~~~

### S227 introduction

~~~tex
The blueprint identifies the theorem giving the bound, the estimates it assembles and the automorphy input used in the generic count.
~~~

### S2E2 title

~~~tex
The formal length and window predicates
~~~

### S2E2 statement

~~~tex
In \cite[Definitions 6.1–6.3]{LeanBlueprint} and \cite[Sections 3.1 and 3.15]{LeanHandbook}, \texttt{shaLen} is the length of the kernel of local restriction in first Galois cohomology. For the local data $D_\ell$ of a number field $E$ at a prime $\ell$, with the choice of places above $\ell$, it reads in the notation of \ref{8JU8} as
$$
\operatorname{shaLen}(D_\ell,r)=\operatorname{length}_{\Z_\ell}S_{\ell,r}(E)
\in\Z_{\ge0}\cup\{\infty\}\qquad(r\ge1\text{ an integer}).
$$
For an integer $t\ge2$ and real $B\ge0$, \texttt{VVle}$(E,t,B)$ asserts that for every algebraic closure and family of local data these lengths are finite for all primes $\ell$ and integers $1\le r<t$, and satisfy
$$
\sum_{\ell\in P}(\ln\ell)\sum_{1\le r<t}\operatorname{shaLen}(D_\ell,r)\le B
\qquad(P\text{ any finite set of primes}).
$$
The blueprint locates \texttt{shaLen} in \texttt{Formalism/GaloisCohomology/Statement.lean}. It locates \texttt{VVle}, \texttt{WinPair} and \texttt{IsChiField} in \texttt{CharacterBoxes/ExistsPageN.lean}. The last two encode the pair conditions and the fixed-field description of \ref{S2C2}.
~~~

### S2E3 title

~~~tex
The window bound in Lean (Blueprint, Theorem 6.4)
~~~

### S2E3 statement

~~~tex
Let $\psi$ be a primitive Dirichlet character, $0<\varepsilon<1/52$ real and $e\colon\R\longrightarrow\Z_{\ge0}$ with
$$
x^{2+8\varepsilon}\le2^{e(x)}\le2x^{2+8\varepsilon}\qquad(x\ge1).
$$
There are real $J\ge1$ and $X_0$ such that for every real $X\ge X_0$ and \hyperref[S2C2]{window pair} $(q,d)$ at scale $X^{1/J}$ there is a real $Y\in[X^{1/J},X^{1/2}]$ such that for every real $x\in[Y,Y^2]$ and every $\chi$-field $E$ for $(\psi,e(x),q,d)$ in \cite[Definition 6.2]{LeanBlueprint},
$$
\operatorname{VVle}\bigl(E,\lfloor x^{401}\rfloor,\sqrt{\exp(x^\varepsilon)}\bigr)
$$
holds, with the predicate of \ref{S2E2}.
~~~

### S2E4 title

~~~tex
The input cutoff and the cutoff used in the book
~~~

### S2E4 statement

~~~tex
In \cite[Theorem 6.4]{LeanBlueprint}, \texttt{UpperTheory.Top.VWin} is the proposition $\forall\psi,\ \operatorname{VWinAt}(\psi,401)$, in \texttt{CharacterBoxes/ExistsPageN.lean}. Specializing its field to the one in \ref{Y22J} and taking increasing finite prime sets gives the bound of Hypothesis 17.11, with the group identification of \ref{S2B6}. The domains of the exponent functions agree by extending $e(x)$ arbitrarily for $x<1$. Both statements and \ref{Y22J} use
$$
t=\lfloor x^{401}\rfloor,\qquad \sqrt{\exp(x^\varepsilon)}=\exp(\tfrac12 x^\varepsilon).
$$
The admissible field in \ref{8JU8} uses the tower normalization in \ref{C4S2}. In \cite[Proposition 18.3]{Adriazola} this has the form $x^\alpha\le c_*2^{e(x)}\le2x^\alpha$ with $\alpha=2+8\varepsilon$ and an integer $c_*\ge1$ fixed for the character. Set $k=c_*^{1/\alpha}$ and $y=x/k$. For sufficiently large $y$,
\begin{alignat*}{2}
y^\alpha&\le2^{e(ky)}\le2y^\alpha &&\qquad\text{by }k^\alpha=c_*,\\
\lfloor x^{400}\rfloor&\le\lfloor y^{401}\rfloor &&\qquad\text{by }k^{400}\le y,\\
\exp(\tfrac12 y^\varepsilon)&\le\exp(\tfrac12 x^\varepsilon) &&\qquad\text{by }y\le x.
\end{alignat*}
If $W_0$ is the input window base, the new base is $Y=kW_0$. On $x\in[Y,Y^{3/2}]$ the scale $x/k$ lies in $[W_0,W_0^2]$ once $W_0\ge k$, since its upper endpoint is $k^{1/2}W_0^{3/2}$. The fixing subgroups defining the fields agree by the square conditions at $q,d$ in Proposition 18.3. Shortening the twist sum and using the last inequality gives the bound of \ref{8JU8} at scale $x$. Remark 6.5 of \cite{LeanBlueprint} describes this use of the extra power in \texttt{WinPairs.lean} and \texttt{TwistForm.lean}. It also identifies \verb|error_terms_le_sqrt_exp_rpow| in \texttt{ErrorTermsLeSqrtExpRpow.lean} as the absorption estimate giving the square-root bound.
~~~

### S2E5 title

~~~tex
From the Galois row to the window theorem
~~~

### S2E5 statement

~~~tex
The proof of Theorem 6.4 in \cite{LeanBlueprint} gives this sequence of applications. The file names for the intermediate steps are also listed in \cite[Section 3.6]{LeanHandbook}.
\begin{enumerate}
\item \verb|vwin_of_row| (\texttt{VwinOfRow.lean}) takes \texttt{Row0b} for the weak local recipe \texttt{IsRecT}, wraps it in \texttt{OpenImageCondition}, and calls \verb|automorphic_window_of_inputs| (\texttt{TopMainZj.lean}) with the row and \texttt{baseChangeN}. The latter is the library's base-change theorem to isobaric sums over the specified CM fields (\cite[Section 3.16]{LeanHandbook}).
\item \texttt{LiteratureAutomorphyHypothesis} has fifteen fields. The blueprint says fourteen are filled by named theorems, including results on cusp-form decay, finiteness, purity, reciprocity and Berger's theorem. The remaining field, \texttt{gal}, carries \texttt{Row0b}, which attaches Galois representations with specified weights and weak local compatibility to regular algebraic polarized cusp forms over CM fields. Theorem 6.18 of the blueprint supplies it as \verb|galoisLocalGlobalStrong_recParameter| (\texttt{RowSrc.lean}), using the theta-lift and geometric construction of Sections 6.3–6.4.
\item \verb|v_window_of_literal_automorphy_n| calls \verb|vwin_of_hypotheses_H_E_alt| (both in \texttt{WindowBoundOfLiteratureLevel.lean}). The latter produces the cohomology bound and the four count inputs discussed in \ref{S2E6}. The handbook inserts \verb|of_four_alt| (\texttt{HVCore.lean}) before \verb|vwin_of_counts| (\texttt{JointWinOfCounts.lean}).
\end{enumerate}
~~~

### S2E6 title

~~~tex
The count inputs by prime and parity
~~~

### S2E6 statement

~~~tex
By \cite[Propositions 6.6–6.11]{LeanBlueprint} and \cite[Sections 3.2 and 3.5]{LeanHandbook}, \verb|vwin_of_counts| combines the prime $2$, the odd-prime minus part and the odd-prime plus part. In the twist-dependent convention of \ref{S2BB}, these last two use the $(-1)^{r+1}$ and $(-1)^r$ eigenspaces. \texttt{ThmBab} selects a window for $2$ and controls exceptional cyclotomic layers, using the finite-cohomology bound and the library's Ferrero–Washington estimate. \texttt{ThmBcFree} controls the minus part via the generalized Bernoulli bound.

For the plus part, let $N$ be the integer host level, $r$ the twist and $\eta$ a character of the host modulus. The handbook's \texttt{Vlen} is the Selmer length for the $\eta^{-1}\chi_\ell^{-r}$ coefficients of \ref{S2BC}. The handbook labels the cases I–V and Z in Section 3.2. Its displayed signature in Section 3.5 gives the explicit inputs below.
\begin{itemize}
\item \texttt{CountI} is the generic case, away from the finite bad-prime set and with $(\ell-1)\nmid 2r$. It bounds the weighted sum over primes and characters polynomially in $Nt$.
\item \texttt{CountII} and \texttt{CountIII} use rank-four symplectic automorphy in the special-prime analysis. The bounds on each normalized weighted length have the shape $(\ell Nr)^C$ for a fixed exponent $C$.
\item \texttt{CountV} gives a rank-three bound of that shape at an exceptional prime in twist $1$, in the range of its host hypotheses. The blueprint puts it in \texttt{SumIn}. Its \texttt{SumOut} uses \texttt{CountI}, \texttt{CountII}, \texttt{CountIII} and \texttt{CountZ}.
\item \texttt{CountZ} uses class-group vanishing for the trivial character in the special-prime range of Proposition 6.10. The displayed call of \verb|vwin_of_counts| carries the five count inputs just named, together with \texttt{ThmBab} for the exceptional layers. The handbook's overview includes case IV but gives no separate case-IV count in that call.
\end{itemize}
The handbook gives the count statements in \texttt{Counts.lean}. It describes the common window for \texttt{ThmBab} and the plus bound \texttt{ThmHV}, followed by addition of the minus bound and the final absorption inequality in \verb|vwin_of_joint| (\texttt{AdmissibleOfPageN.lean}).
~~~

### S2E7 title

~~~tex
Ordinary deformation rings and automorphy
~~~

### S2E7 statement

~~~tex
A Galois representation is a continuous action of a Galois group on a finite-dimensional vector space or on a module over a coefficient ring. A residual representation takes coefficients in the residue field of a local coefficient ring $\mathcal O$. Its ordinary deformation problem specifies lifts to larger local coefficient rings, with a filtration at places above $\ell$ on which the graded pieces have prescribed inertia behaviour. A universal deformation ring represents the functor of lifts with the chosen local conditions. Its characteristic-zero points give lifts over fields of characteristic zero. In the unitary problems here, automorphy means that the representation comes from an automorphic form, with matching Galois and Hecke data at the places specified by the theorem.
~~~

### S2E8 title

~~~tex
From one character to a trace count
~~~

### S2E8 statement

~~~tex
In \cite[Proposition 17.21 and Section 17.4]{Adriazola}, (OneChar) turns one $X_\ell(\Q,r;\eta)$ into an estimate by valuations of trace differences. Here $r$ is a positive integer, $\ell\ge5$ is a prime, and $\eta$ is a character in generic position as in Definition 17.17 there. The ordinary \hyperref[S2E7]{deformation problem} starts at a sum of three characters, the reductions of $\Psi\oplus 1\oplus\Psi^{-1}$ for $\Psi=\chi_\ell^r\eta$. Its distinguished lift with those three constituents is the Eisenstein point. The four inputs have the following roles.
\begin{enumerate}
\item[(G1)] \textbf{Tangent injection.} A Selmer class gives a first-order deformation at the Eisenstein point, of weight $-1$ for the torus grading.
\item[(G2)] \textbf{Intersection bound.} The graded-ring inequality bounds the relevant cotangent length by twice a sum of valuations of trace differences at characteristic-zero points.
\item[(G3)] \textbf{Finiteness and automorphy.} The ordinary deformation problem is finite over the coefficient ring. Each point in the specified irreducible family gives an automorphic representation on restriction to the quadratic field with the indicated twist.
\item[(G4)] \textbf{Rigidity.} Selmer vanishing gives the required tangent-space dimension at the two-signed points and the required vanishing at the reducible fixed points.
\end{enumerate}
For the admissible points $\rho$ and the geometric Frobenius $\sigma$ at a chosen place $w$ off the level and $\ell$, write $z=\eta(Nw)^{-1}$, with $Nw$ the residue-field cardinality. The Eisenstein trace and its difference from the trace at $\rho$ are
$$
t_\eta=(Nw)^{-r}z+1+(Nw)^r z^{-1},\qquad
a_\rho=\operatorname{tr}\rho(\sigma)-t_\eta.
$$
When no admissible representation has trace $t_\eta$, (OneChar) gives finiteness and a finite set of points with
$$
\frac{\operatorname{length}_{\mathcal O}X_\ell(\Q,r;\eta)}{e(\mathcal O)}
\le 2\sum_\rho v_\ell(a_\rho).
$$
Here $\mathcal O$ and $e(\mathcal O)$ are as in \ref{S2BC}, and the valuation is normalized by $v_\ell(\ell)=1$. The global count bounds the product of those differences, yielding the polynomial estimate in \ref{S2C9}. See \cite[Propositions 17.20–17.21 and Remark 17.23]{Adriazola}.

The blueprint's Proposition 6.9 describes the corresponding abstract count and its use of the patching result. Theorem 6.13 supplies finiteness of the indicated weight part and automorphy of every characteristic-zero point of type I for the specified rank-three host data over $\Q(i)$. Its proof uses seeds from Eisenstein congruences, density of arithmetic weights and Taylor–Wiles–Kisin patching along components. The scope of the theorem is the host problem in Caution 6.15. See \cite[Proposition 6.9, Theorem 6.13 and Caution 6.15]{LeanBlueprint}.
~~~

### S2E9 title

~~~tex
What the formal result establishes
~~~

### S2E9 statement

~~~tex
The written account assumes Hypothesis 17.11 and gives the reduction in \ref{S2C7}, leaving (I) and (II) unproved there. The derivation recorded in \cite[Theorems 6.4, 6.13 and 6.18]{LeanBlueprint} obtains the window inequality through the count and automorphy theorems. As a result, the statement used in \ref{Y22J} has a formal proof.

The blueprint distinguishes a carried input of an intermediate theorem from a premise of the final result. \texttt{Row0b} is carried into \verb|vwin_of_row| and supplied by Theorem 6.18. Base change and the fourteen named fields in \ref{S2E5} are supplied by the library. Section 6.5 calls Ferrero–Washington, $p$-adic Hodge theory and étale cohomology outside inputs, and Section 7 describes the input theorems as proved in the development, often in specialized forms. Those inputs have the scope of their formal statements. For example, Cautions 6.17 and 6.27 describe \texttt{Row0b} and \texttt{IsRecT} as using weak local compatibility, and Caution 6.15 restricts the automorphy theorem to its host data. See \cite[Cautions 6.15, 6.17 and 6.27 and Sections 6.5 and 7]{LeanBlueprint}.
~~~

### Y22J statement with the added sentence

~~~tex
This is the first input in \ref{PRB8}. For every primitive $\psi$, every real $0<\varepsilon<1/52$, and every integer-valued $e(x)$ satisfying $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property. For every real $X\ge X_0$ and every window pair $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds. At every real $x$ in the window let $E=E(\psi,e(x),q,d)$ be the fixed field of \cite[Definition 17.10]{Adriazola}, with Galois group $B$ in the notation of \ref{8JVP}, and set $s=\lfloor x^{401}\rfloor$. The groups \hyperref[8JU8]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and
\[
\sum_{\ell}(\ln\ell)\sum_{1\le r<s}
  \operatorname{length}_{\Z_\ell}S_{\ell,r}(E)
\le \exp\bigl(\tfrac12 x^\varepsilon\bigr)=\sqrt b .
\]
Here $b=\exp(x^\varepsilon)$ and window pairs are those in \cite[Definition 17.9]{Adriazola}. See \cite[Hypothesis 17.11 and Lemma 17.4]{Adriazola} for the window bound and the identification of the groups.

\ref{S222} explains this bound and its proof in the Lean development.
~~~

### PRB5 title

~~~tex
Open problems
~~~

### PRB5 introduction

~~~tex
This chapter collects the problems the notes leave open: the inputs that the \hyperref[8JVG]{arithmetic bound} still assumes, and questions about the zeros that the argument does not need.
~~~

### Bibliography additions

~~~tex
\bibitem{Kurihara} Masato Kurihara. \emph{Some remarks on conjectures about cyclotomic fields and K-groups of Z}. Compos. Math., 81, 1992.
\bibitem{SouleVandiver} Christophe Soulé. \emph{Perfect forms and the Vandiver conjecture}. J. Reine Angew. Math., 517, 1999.
\bibitem{DeLaTorreDuran} A. de la Torre Durán. \emph{Perfect forms and torsion bounds in algebraic K-theory over totally real and CM fields}. arXiv:2611.06300, 2026.
\bibitem{VanWoerden} Wessel van Woerden. \emph{An upper bound on the number of perfect quadratic forms}. arXiv:1901.04807, 2019.
\bibitem{WeibelSurvey} Charles Weibel. \emph{Algebraic K-theory of rings of integers in local and global fields}. In Handbook of K-theory. Springer, 2005.
\bibitem{MazurWiles} Barry Mazur and Andrew Wiles. \emph{Class fields of abelian extensions of $\Q$}. Invent. Math., 76:179–330, 1984. \url{https://doi.org/10.1007/BF01388599}
\bibitem{Wiles} Andrew Wiles. \emph{The Iwasawa conjecture for totally real fields}. Ann. of Math., 131:493–540, 1990. \url{https://annals.math.princeton.edu/1990/131-3/p02}
\bibitem{FerreroWashington} Bruce Ferrero and Lawrence C. Washington. \emph{The Iwasawa invariant $\mu_p$ vanishes for abelian number fields}. Ann. of Math., 109:377–395, 1979. \url{https://doi.org/10.2307/1971116}
\bibitem{WashingtonCyclotomic} Lawrence C. Washington. \emph{Introduction to Cyclotomic Fields}. Graduate Texts in Mathematics 83. Springer, 2nd edition, 1997. \url{https://doi.org/10.1007/978-1-4612-1934-7}
\bibitem{LeanBlueprint} \emph{The Riemann Hypothesis in Lean: a human-readable blueprint of Alpöge's proof}. Draft of 24 November 2026.
\bibitem{LeanHandbook} \emph{The Riemann Handbook, Volume 2: The proof}. Edition 0.1.32, 24 November 2026.
~~~
