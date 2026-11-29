# Part A report — remarks #6–#11

SQL operation `fix-remarks-A-2026-11-29` against `backup-before-remark-threads-2026-11-29.sql`. All application and verification ran on scratch in-memory SQLite copies.

## #6 — Saturation and torsion

**New tags.** `MA22` (unlisted lemma with one proof). `KA28` uses its existing unlisted example environment.

**References checked and changed.** Checked all incoming uses of `KA25` in `KA27` (statement and proof 165), `KA28`, `KB25`, `KB28` proof 169, and `KC28` proof 175. `KA25` still links “saturated” to `KA28` and now links the torsion-free equivalence to `MA22`. Both `KA28` and `MA22` link back to `KA25`.

### KA25

**Title TeX**

```tex
Sublattices and quotient lattices
```

**Statement TeX**

```tex
Let $L$ be a Euclidean lattice as in \ref{KA22}. A sublattice $L'\subset L$ is a subgroup with the restricted inner product on $L'_\R$. It is \hyperref[KA28]{saturated} if $L'=L\cap L'_\R$. Equivalently, \hyperref[MA22]{$L/L'$ is torsion-free}.

For any saturated sublattice $L'$, the quotient lattice $L/L'$ has the inner product induced by orthogonal projection
$$
\pi\colon L_\R\longrightarrow (L'_\R)^\perp,\qquad x\longmapsto\pi(x).
$$
For any $x\in L$, the quotient norm $|x+L'|=|\pi(x)|$ is the distance from $x$ to $L'_\R$.
```

### KA28

**Title TeX**

```tex
Saturation in $\Z$
```

**Statement TeX**

```tex
Equip $\Z\subset\R$ with the standard inner product. The rank-one sublattice $2\Z$ has real span $\R$. The integer $1$ lies in $\Z\cap\R$ and outside $2\Z$, so $2\Z$ fails the saturation condition of \ref{KA25}. The class of $1$ in $\Z/2\Z$ has order $2$.
```

### MA22

**Title TeX**

```tex
Saturation and torsion
```

**Statement TeX**

```tex
Let $L'$ be any sublattice of a Euclidean lattice $L$. Then $L'$ is saturated in the sense of \ref{KA25} if and only if the abelian group $L/L'$ is torsion-free.
```

**Proof TeX**

```tex
For any $x\in L$, its class in $L/L'$ is killed by a positive integer exactly when $x$ is in the rational span of $L'$, by clearing denominators. The rational and real spans of $L'$ meet $L$ in the same set: extend a basis of the rational span to a basis of $L\otimes_\Z\Q$ and check that the added coordinates of $x$ are zero. Thus the torsion subgroup of $L/L'$ is $(L\cap L'_\R)/L'$.
```

**`ai_reply`**

```text
Yes. A sublattice L′ is saturated exactly when L/L′ is torsion-free. KA28 is now a standalone example linked from “saturated” and uses 2ℤ ⊂ ℤ, where the class of 1 has order 2. The linked lemma MA22 proves the equivalence by clearing denominators in the rational span of L′.
```

## #7 — The hexagonal lattice

**New tags.** None.

**References checked and changed.** Checked `KA22`, `KA27`, `KB2E`, and both `KE28` citations of `KA24`. `KA24` cites the index, product, and dual formulas of `KA27(i)`, `(ii)`, and `(iii)`. The incoming references to `KB2E` from `KB27` and to `KE28` from `KE25` and `KE27` still resolve. `KE28` gives the series for the unit lattice and explains how scaling by $\sqrt2$ recovers the even-lattice series in $q$.

`scripts/plot-hexagonal-lattice-zeta3.mjs` generates `public/static/figures/hexagonal-lattice-zeta3.svg`. The earlier generator and SVG remain available for the remarks #1–#5 SQL and its checker.

### KA24

**Title TeX**

```tex
The hexagonal lattice $\Z[\zeta_3]$
```

**Statement TeX**

```tex
Take $\Lambda=\Z[\zeta_3]=\Z\cdot1\oplus\Z\cdot\zeta_3$, with $\zeta_3=-\tfrac12+i\tfrac{\sqrt3}{2}$. Equip $\C=\R^2$ with the standard real inner product $\langle z,w\rangle=\Re(z\overline w)$. The basis vectors have norm $1$, and $\langle 1,\zeta_3\rangle=-\tfrac12$.

\begin{center}
A fundamental parallelogram of $\Lambda$ with area $\sqrt3/2$
\end{center}
\includegraphics[width=1, alt=Hexagonal lattice points with arrows for 1 and zeta 3 and the fundamental parallelogram shaded]{/static/figures/hexagonal-lattice-zeta3.svg}

The Gram matrices of the basis and its dual basis are
$$
G=\begin{pmatrix}1&-\tfrac12\\-\tfrac12&1\end{pmatrix},\qquad
G^{-1}=\frac43\begin{pmatrix}1&\tfrac12\\\tfrac12&1\end{pmatrix}.
$$
The covolume is $(\det G)^{1/2}=\sqrt3/2$, also the height of the shaded parallelogram with base $1$. By \ref{KA27}(iii) the dual $\Lambda^\vee$ has covolume $2/\sqrt3$. The sublattice $2\Lambda$ has index $4$ and covolume $2\sqrt3$ by \ref{KA27}(i).

The sublattice $\Z\cdot1$ is saturated and has covolume $1$. The class of $\zeta_3$ generates the quotient, and its norm is the distance $\sqrt3/2$ from $\zeta_3$ to the real axis. The product of the two covolumes is $1\cdot\sqrt3/2=\sqrt3/2$, as in \ref{KA27}(ii).
```

### KB2E

**Title TeX**

```tex
Two orthogonal vectors and the hexagonal lattice
```

**Statement TeX**

```tex
Let $L=\Z e_1\oplus\Z e_2$ with $e_1,e_2$ orthogonal and lengths $0<a=|e_1|\le b=|e_2|$. Its slope is $\mu(L)=-\tfrac12\ln(ab)$. Any primitive vector $xe_1+ye_2$ with integers $x,y$ and $y\ne0$ has norm at least $b$. For $a<b$ this makes $\Z e_1$ the first nonzero piece of the filtration in \ref{KB27}. The two slopes are $-\ln a>-\ln b$, with $\mu_{\max}(L)=-\ln a$ and $\mu_{\min}(L)=-\ln b$. For $a=b$, the lattice is semistable.

The lattice $\Lambda=\Z[\zeta_3]$ of \ref{KA24} has slope $\mu(\Lambda)=-\tfrac12\ln(\sqrt3/2)>0$. For any integers $x,y$ with $(x,y)\ne(0,0)$, the squared norm of $x+y\zeta_3$ is the positive integer $x^2-xy+y^2$. Every nonzero vector therefore has norm at least $1$, and every rank-one sublattice has slope at most $0$. Thus $\Lambda$ is semistable.
```

### KE28

**Title TeX**

```tex
Theta series of $\Z^n$ and the hexagonal lattice
```

**Statement TeX**

```tex
For the standard lattice $\Z$, put $\theta(\tau)=\theta_\Z(\tau)=\sum_{k\in\Z}e^{\pi i k^2\tau}$. Its dual is itself and its covolume is one, so \ref{KE27} gives $\theta(-1/\tau)=(\tau/i)^{1/2}\theta(\tau)$. For any integer $n\ge1$, $\theta_{\Z^n}=\theta^n$. The coefficient of $t^m$ for $t=e^{\pi i\tau}$ and integer $m\ge0$ counts representations of $m$ as a sum of $n$ squares. For $n=2$ the coefficients from $m=0$ to $m=9$ are $1,4,4,0,4,8,0,0,4,4$.

For the lattice $\Lambda=\Z[\zeta_3]$ of \ref{KA24}, the vector $a+b\zeta_3$ for integers $a,b$ has squared norm $a^2-ab+b^2$. This gives
$$
\theta_\Lambda(\tau)=1+6t+6t^3+6t^4+12t^7+6t^9+O(t^{10}).
$$
Scaling by $\sqrt2$ doubles the squared norms, so the even lattice $\sqrt2\Lambda$ has the same expansion in $q=e^{2\pi i\tau}$ instead of $t$.

Using the covolume $\sqrt3/2$ of \ref{KA24} in \ref{KE27} gives
$$
\theta_\Lambda(-1/\tau)=(\tau/i)\,\frac{2}{\sqrt3}\,\theta_{\Lambda^\vee}(\tau).
$$
```

**`ai_reply`**

```text
KA24 now uses ℤ[ζ₃] with basis 1, ζ₃ and the standard real inner product on ℂ. The new figure shows a cell of area √3/2. I recomputed the dual, the doubled lattice, and the saturated rank-one sublattice and quotient, and updated the slope and theta computations that cite KA24.
```

## #8 — Maximal sublattices and minimal quotients

**New tags.** `MA23` (unlisted example).

**References checked and changed.** Checked `KB27`’s statement and all three calls in proof 171 to `KB29`. `KB29` now links “unique saturated sublattice” to `MA23`, which uses `KB29`, the minimum definition in `KB25`, and the quotient covolume formula `KA27(ii)`.

### KB29

**Title TeX**

```tex
The maximal destabilizing sublattice
```

**Statement TeX**

```tex
Let $L$ be a Euclidean lattice of rank $n\ge1$, with maximal slope as in \ref{KB25}. There is a \hyperref[MA23]{unique saturated sublattice} $L_{\rm des}$ of slope $\mu_{\max}(L)$ that contains every saturated sublattice of this slope.
```

### MA23

**Title TeX**

```tex
Maximal sublattices and minimal quotients
```

**Statement TeX**

```tex
Let $e_1,e_2$ be the standard orthonormal basis of $\R^2$ and take $L=\Z e_1\oplus\Z(3e_2)$. The saturated line $\Z e_1$ has slope $0$. Any other saturated line has a generator with nonzero second coordinate and norm at least $3$, so its slope is at most $-\ln3$. The whole lattice has slope $-\tfrac12\ln3$. Hence $L_{\rm des}=\Z e_1$ in \ref{KB29}.

Simply minimizing the slopes of sublattices gives no minimum even in this $L$. For each integer $m\ge1$, the vector $m e_1+3e_2$ extends to a basis with $e_1$. Its saturated line has slope $-\tfrac12\ln(m^2+9)$, which tends to $-\infty$.

The minimum in \ref{KB25} is taken over quotients. In the standard square lattice $S=\Z e_1\oplus\Z e_2$, both coordinate lines are kernels of rank-one quotients of minimal slope $0$. Indeed, for any saturated line $\Z v\subset S$, the quotient has covolume $1/|v|\le1$ by \ref{KA27}(ii), so its slope is $\ln|v|\ge0$, and $S$ itself also has slope $0$. No proper kernel contains both coordinate lines. Thus there need not be a largest kernel among the quotients of minimal slope, and even among the rank-one quotients the minimum can be attained by distinct kernels.
```

**`ai_reply`**

```text
In ℤe₁ ⊕ ℤ(3e₂), the unique largest sublattice of maximal slope is ℤe₁. The slopes of saturated lines are unbounded below. The minimal slope defined in KB25 is a minimum over quotients. In the square lattice the two coordinate lines are distinct minimizing kernels, and no minimizing kernel contains both.
```

## #9 — The Harder–Narasimhan filtration

**New tags.** `MA24` (unlisted example).

**References checked and changed.** Checked the `harder-narasimhan` alias and incoming references in `KB2C`, `KB2E`, `KB2D` proof 172 (`KB27(ii)–(iii)`, twice), and `KC28` proof 175 (`KB27(ii)`, twice). The part labels and bibliography keys are preserved. `KB27` links “Harder–Narasimhan filtration” to `MA24`, which uses `MA23` and `KB27`.

The literal converse of all the conditions in (i) holds. Given such a chain, filter any saturated sublattice by its intersections with the terms. Each resulting quotient injects into the corresponding graded piece with operator norm at most one by the quotient distance formula. Saturating the image and applying degree additivity bounds the sublattice slope by the weighted mean of the slopes of those graded pieces. Strict decrease forces equality at the first slope to occur only for sublattices contained in the first term. Recursion on the quotient identifies the chain. The example gives counterexamples to sufficiency of each condition on the graded quotients individually.

### KB27

**Title TeX**

```tex
The Harder–Narasimhan filtration
```

**Statement TeX**

```tex
Let $L$ be a Euclidean lattice of rank $n\ge1$. Put $L_0=0$. For each integer $i\ge0$ with $L_i\ne L$, let $L_{i+1}$ be the preimage in $L$ of $(L/L_i)_{\rm des}$ from \ref{KB29}. Write $k$ for the terminal index.
\begin{enumerate}
\item[(i)] The chain $0=L_0\subsetneq\cdots\subsetneq L_k=L$ consists of saturated sublattices. The successive quotients are semistable and
$$
\mu(L_1/L_0)>\cdots>\mu(L_k/L_{k-1}).
$$
\item[(ii)] The extremal slopes are $\mu_{\max}(L)=\mu(L_1)$ and $\mu_{\min}(L)=\mu(L/L_{k-1})$.
\item[(iii)] For every integer $1\le i\le k$, the same construction gives $L_0,\dots,L_i$ for $L_i$ and $(L_j/L_i)_{i\le j\le k}$ for $L/L_i$. The filtration of the zero lattice consists of $0$ alone.
\end{enumerate}
This chain is the \hyperref[MA24]{Harder–Narasimhan filtration} \cite{Stuhler1976,Grayson1984}. See \ref{KB2E}.
```

### MA24

**Title TeX**

```tex
The order and semistability of the filtration pieces
```

**Statement TeX**

```tex
Use $L=\Z e_1\oplus\Z(3e_2)$ in the standard orthonormal coordinates of \ref{MA23}. Its first piece is $\Z e_1$. The remaining quotient is generated by the class of $3e_2$ of norm $3$, so the filtration of \ref{KB27} is $0\subsetneq\Z e_1\subsetneq L$, with rank-one semistable quotients of slopes $0>-\ln3$. These are also the maximal and minimal slopes of $L$, respectively.

Semistability of the quotients alone does not characterize the filtration. The chain $0\subsetneq\Z(3e_2)\subsetneq L$ also has saturated terms and rank-one semistable quotients, but their slopes occur in the order $-\ln3<0$.

Strict decrease alone does not characterize it either. With $e_1,e_2,e_3$ the standard orthonormal basis of $\R^3$, take $M=\Z e_1\oplus\Z(2e_2)\oplus\Z(8e_3)$ and the saturated plane sublattice $P=\Z e_1\oplus\Z(2e_2)$. The slopes in $0\subsetneq P\subsetneq M$ are $-\tfrac12\ln2>-\ln8$, but $P$ contains the saturated line $\Z e_1$ of slope $0$ and is therefore not semistable.
```

**`ai_reply`**

```text
The new example computes the Harder–Narasimhan filtration of ℤe₁ ⊕ ℤ(3e₂). Reversing the order gives a different saturated chain with semistable quotients, and a rank-three example shows that decreasing slopes alone also allow a different chain. For a saturated filtration, semistability and strict decrease together do characterize the Harder–Narasimhan filtration.
```

## #10 — A number line for the slope thresholds

**New tags.** `MA25` (unlisted example).

**References checked and changed.** Checked incoming references in `KB2D` (statement and proof 172) and `KC28` proof 175. `KB2C` now links $L_{\ge t}$ to `MA25`. The example uses the slopes computed in `MA24` and links back to the definition in `KB2C`.

`scripts/plot-hn-threshold-z-plus-3z.mjs` generates `public/static/figures/hn-threshold-z-plus-3z.svg`.

### KB2C

**Title TeX**

```tex
Harder–Narasimhan slopes
```

**Statement TeX**

```tex
For a Euclidean lattice $L$ of rank $n\ge1$, use $L_0,\dots,L_k$ from \ref{KB27}. The Harder–Narasimhan slopes $\mu_1(L)\ge\cdots\ge\mu_n(L)$ list each $\mu(L_i/L_{i-1})$ with multiplicity $\operatorname{rk}(L_i/L_{i-1})$, for integers $1\le i\le k$.

For any real $t$, put \hyperref[MA25]{$L_{\ge t}$} equal to $L_i$ for the largest integer $1\le i\le k$ with $\mu(L_i/L_{i-1})\ge t$. If there is no such $i$, put $L_{\ge t}=0$.
```

### MA25

**Title TeX**

```tex
Slope thresholds for $\Z\oplus3\Z$
```

**Statement TeX**

```tex
Take $L=\Z e_1\oplus\Z(3e_2)$ in $\R^2$ with the standard orthonormal basis $e_1,e_2$. By \ref{MA24}, its two slopes are $0$ and $-\ln3$. At equality with a slope, \ref{KB2C} still includes the piece of that slope.

\begin{center}
The sublattice $L_{\ge t}$ as the real threshold $t$ increases
\end{center}
\includegraphics[width=1, alt=The number line has L up to and including minus ln 3. It has Z e1 above minus ln 3 up to and including 0. Above 0 it has the zero lattice.]{/static/figures/hn-threshold-z-plus-3z.svg}
```

**`ai_reply`**

```text
The number line reads ℤ ⊕ 3ℤ as the orthogonal lattice L = ℤe₁ ⊕ ℤ(3e₂). It shows L for t ≤ −ln 3, ℤe₁ for −ln 3 < t ≤ 0, and {0} for t > 0. Filled dots show that the piece at each slope is still included at equality.
```

## #11 — Motivation for the span estimate

**New tags.** `MA26` (listed Motivation, immediately before `KC27`).

**References checked and changed.** Checked incoming references to `KC27` in `KC28` (statement and two uses in proof 175) and `KC29`. `MA26` links to `KC24`, `KC27`, and `KC28`. The `KC27` proof still uses the same operators and bounds, and the Zhang citation remains in its statement.

`KC27`, `KC28`, and `KC29` each moved one position later in their section to make room. `KC28` and `KC29` have position-only revisions and their TeX is unchanged. The audit also checked the `mean-slope-bound` alias and incoming `KC28` references in `KC29` and `Q7MQ` proof 162. `KC29` has no incoming references.

### MA26

**Title TeX**

```tex
Why restrict the source maps?
```

**Statement TeX**

```tex
To bound the mean slope of a target lattice from below, keep the directions of high slope in each source lattice and ask how much of the target their images span. The slope inequality \ref{KC24} puts those images in a high-slope piece of the target. A bound on their missing dimension therefore bounds the number of low slopes that can pull the target mean down.

The two hypotheses of \ref{KC27} control different parts of this argument. On each source, the weighted operator $K_i$ measures how the map changes inner products. The first bound says that these operators are close to identities in total, so discarding a few directions removes little of the total trace. On the target, $Q$ combines all the weighted maps. The second bound says that its eigenvalues are close to their mean in squared sum, so a large missing subspace would have to carry a substantial share of the trace. The lower bound for the mean slope in \ref{KC28} applies this estimate at each slope threshold.
```

### KC27

**Title TeX**

```tex
Restricting many maps loses little of the target
```

**Statement TeX**

```tex
Let $H$ be a real inner product space of dimension $D\ge1$. Fix an integer $k\ge1$. For each integer $1\le i\le k$, take an integer $r_i\ge1$ and a linear map $B_i\colon\R^{r_i}\longrightarrow H$, where $\R^{r_i}$ has its standard inner product. Put $R=\sum_{i=1}^k r_i$.

Choose positive real weights $\gamma_i$ for $1\le i\le k$. Write $B_i^*$ for the adjoint of $B_i$. Define the operator $K_i$ on the $i$th domain and the operator $Q$ on the common target by
$$
K_i=\gamma_i B_i^*B_i,\qquad Q=\sum_{i=1}^k\gamma_i B_iB_i^*.
$$
Write $I$ for the identity on the space in question. For a linear map $A$ between finite-dimensional real inner product spaces, put $\|A\|_{\rm HS}^2=\operatorname{tr}(A^*A)$, its squared Hilbert–Schmidt norm.

Assume that reals $0\le e\le\tfrac14$ and $\eta\ge0$ satisfy
\begin{align*}
\sum_{i=1}^k\|K_i-I\|_{\rm HS}^2 &\le eR,\\
\operatorname{tr}(Q^2)&\le (1+\eta)(\operatorname{tr}Q)^2/D.
\end{align*}
For any real $\kappa\ge0$ and any choice of subspaces $E_i\subset\R^{r_i}$ for $1\le i\le k$ with $\sum_{i=1}^k\operatorname{codim} E_i\le\kappa R$, one has
$$
\operatorname{codim}_H\sum_{i=1}^k B_iE_i
\le(\eta+4\kappa+4\sqrt{\kappa e})D.
$$
This is the real case of the estimate in \cite[Lemma 4.2]{Zhang}.
```

**`ai_reply`**

```text
The new Motivation before KC27 explains how the trace bounds control the dimension lost when the source maps are restricted to high-slope directions, and how KC28 uses that bound to estimate the mean slope. KC27 now introduces the source maps and total dimension first, then the weighted operators and Hilbert–Schmidt norm, and then the two bounds.
```

## Local verification

`node scripts/check-fix-remarks-A-2026-11-29.mjs --with-b`

```text
PASS: scratch SQLite apply, foreign keys, no new position collisions, guards, rollback, rerun and snapshot fallback
PASS: 9 revised texts, 2 position-only updates, 5 new results, 1 new proof and exact snapshots
PASS: all other rows match the baseline, including ai_remarks
PASS: renderer matched 27 rebuilt refs, rendered all new TeX without warnings and checked reader visibility
PASS: audited incoming TeX and stored refs, including aliases and cited parts
PASS: centered figures, Eisenstein basis and theta coefficients, and threshold jump labels and endpoints
PASS: Part B alone and both apply orders A→B and B→A on fresh scratch copies
```

- `npm.cmd run typecheck` passed.
- `npm.cmd test` encountered `spawn EPERM` for all six test-file workers. The same suite run in a single process with `node --test --test-isolation=none 'test/*.test.ts'` passed all 49 tests.
- Both generated SVGs were rasterized and visually checked with their light and dark palettes.
