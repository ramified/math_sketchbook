# Evening remark round (#42–#47)

The migration adds the listed definition `F22A` immediately before `Y22N` and the listed motivation `F22B` immediately before `9DWZ`. The three toy examples keep their tags and listings. Proofs 202–204 are draft, and the parallelogram figure is in the statement. The `Q7MK` introduction already describes the comparison and its bounds without referring to computations.

## Source locations

Page numbers refer to the local PDFs in `docs/references`.

- **Gain and slopes (#42).** In `main.pdf`, Theorem 10.7 (pp. 81–82) gives the per-lift, per-orbit valuation bound and adds those bounds along the chain. Section 12.1, Definition 12.3, (12.7), and Remark 12.4 (pp. 108–109) give the dropped-prime convention, the local colength correction, and the sum over primes. Proposition 3.1, (3.2) (p. 12), and Section 12.4, Definition 12.20 and Theorem 12.21 (pp. 119–120), place the gain in the slope comparison together with the other local terms, colength, and rounding. Equation (3.10) (p. 14) and Remark 15.1 (p. 210) give the factor of two in the count and the matching slope normalization.
- **Weights and toy examples (#43, #44, #47).** In `main.pdf`, (3.10) (p. 14) gives the weighted ramp and its logarithmic main term. Theorem 9.6, proof, (C4) (pp. 77–78), explains why each minor has degree at most one in shifts along a common direction. Section 12.1, (12.2)–(12.4) (pp. 106–108), and Lemma 12.23 (pp. 121–122) compare the ramp in the count with the weight-adjusted capacity of the minors in the local bound. Section 12 of `GRH-natural-language-outline.pdf` (pp. 12–13) describes the class count and its character expansion.
- **Lemniscate analogy (#45).** In `main.pdf`, Section 1.1 (pp. 5–6), Section 8 and Theorem 8.21 (pp. 54, 67–68), and the opening of Section 9 (p. 69) connect the theta kernel to the height-two formal group and identify the odd-power main exponent at an inert prime. Section 3.2, (3.10) (p. 14), gives the corresponding prime-power scales in the count. The lemniscate derivative bound is the site's `3QUC`, and the comparison using it is `ZFM6`.
- **Factorial-to-lattice comparison (#46).** Section 6 of `GRH-natural-language-outline.pdf` (pp. 6–7) describes the chain of theta lifts and the divisibility, norm, and slope inputs. In `main.pdf`, Proposition 3.1 (pp. 12–13) gives the accounting that compares the bounds, and (3.10) (p. 14) gives the weighted count. The notation and scale in `Q7MN` follow the site's `C4S2`, `C4W2`, `8JVE`, and `8JVK`.

## Replies

### Remark #42

**ai_reply**

The gain $\Gamma$ now has a listed definition, `F22A`, immediately before Black box A. It adds the prime-by-prime exponents guaranteed by the chain, with the local colength correction and the factor of two required by the slope normalization. The section motivation explains how that same gain enters the slope comparison for $N_u$.

### Remark #43

**ai_reply**

The motivation now starts with the Chapter 1 ramp and explains the weight as a class-specific cutoff and multiplier. With budget $12$, the odd class has cutoff $12$ and the even class has cutoff $4$. The weighted count gives the same average of $-\ln w$ as the size calculation. The near-$x$ cutoffs carry the desired sum, the large cutoffs give small contributions after centering, and averaging the shifted weights isolates the desired class.

### Remark #44

**ai_reply**

The three toy examples now explain what each models. The parallelogram shows why a determinant can absorb only a limited number of shifts in one direction. The coefficient shows how that limit forces prime factors, and the budget example shows how the ramp records the excess. The parallelogram figure is visible in the statement, and all three proofs are draft.

### Remark #45

**ai_reply**

The lemniscate derivatives give a second choice of integer for the same size-versus-divisibility comparison. Their guaranteed divisibility singles out odd powers of inert primes, which is the pattern a quadratic character selects away from its conductor. The lemniscate sine itself does not recur in the later chapters. The height-two formal group and its odd-power exponent recur in Chapter 4 through the theta kernels, and the losses in the integer comparison motivate using lattices.

### Remark #46

**ai_reply**

The motivation now starts with the two bounds for $\ln|n!|$ and explains the lattice, slope, and gain in familiar terms. It introduces the cutoff and the chain data afterward, with forward links for the construction. The notation for the two black boxes and the normalized comparison is defined in that second part.

### Remark #47

**ai_reply**

The opening now uses the ramp the reader already knows and shows two cutoffs in a short example. It then explains the construction in terms of an available amount and the excess beyond what can be used up. The later Chapter 4 details are behind a forward link.

## Full TeX

### `WJQV` introduction

```tex
Fix a cutoff $x$. We want an upper bound for a prime-power count $T(x)$ with main term $M(x)$. Chebyshev's method compares two bounds for the logarithmic size $\ln|N|$ of one object $N$: a nonzero integer in \ref{8V4M}, and later a lattice whose \hyperref[KB22]{slope} replaces $\ln|N|$. The divisibility of $N$ by the counted prime powers gives a lower bound, and the size of $N$ gives an upper bound. Measured on a common scale $B(x)>0$, they read
\[
B(x)\,T(x)-L_{\rm div}(x)\;\le\;\ln|N|\;\le\;B(x)\,M(x)+L_{\rm size}(x).
\]
Here $L_{\rm div}(x)\ge0$ is the loss in the divisibility lower bound, and $L_{\rm size}(x)$ is the excess of the size upper bound over $B(x)M(x)$. Comparing the two ends gives
\[
T(x)-M(x)\le\frac{L_{\rm div}(x)+L_{\rm size}(x)}{B(x)}.
\]
This is the comparison of \ref{8V4M} with three requirements.

\begin{enumerate}
\item[(i)] The divisibility lower bound should have explicit exponents varying smoothly with the prime power, for example $(x/p^h-1)_+$. After summation and division by $B(x)$, the rounding allowance must fit within $O_\eta(x^{1/2+\eta})$.
\item[(ii)] The size upper bound should match the main term of the count through the term linear in $x$. Its normalized error must fit the same budget, which is $O_\eta(x^{-1/2+\eta})$ relative to the linear scale $x$.
\item[(iii)] The counted primes must be all primes or belong to classes whose counts can be combined to give the desired centered sum. For \ref{8JK2} this combination must yield the character weights of $\mathcal G_\psi$ up to errors within the same budget.
\end{enumerate}

For $\psi=\mathbf 1$ and $N=n!$, \ref{GCHB} carries out this comparison and shows how both errors stay of order $n$.

The lemniscate sine gives a new choice of integer for the same comparison. \hyperref[F22B]{Why the lemniscate} explains how its guaranteed divisibility singles out odd powers of inert primes and how the lattice argument uses the same pattern.

The lattice comparison in \ref{Q7MK} gives the two bounds for the theta-lift chain.
```

### `8JU4` introduction

```tex
The comparison in \ref{Y22M} starts with the scales and weights from \ref{C4W2}. The divisibility lower bound \ref{Y22N} and the size upper bound \ref{Y22P} constrain the same divisibility gain $\Gamma$, defined in \ref{F22A}. The matching in \ref{8JUC} converts the size term to the main term of the weighted count. The allowances in \ref{Y22Q} then give the bound on $\Delta_u$ in \ref{8JUA}. \ref{Y22R} estimates their size before the normalization in \ref{8JU6}.
```

### `F22B` title

```tex
Why the lemniscate
```

### `F22B` statement

```tex
The factorial $n!$ gives a divisibility contribution from every prime. The lemniscate sine gives a different integer, the derivative $A_n$ at zero in \ref{9DWZ}, whose guaranteed divisibility picks out a particular pattern of primes and powers.

The lemniscate sine is the elliptic function associated with the curve $y^2=1-z^4$, which has complex multiplication by $\Z[i]$. At a prime $p\equiv3\bmod4$, which stays prime in $\Z[i]$, the curve has a formal group of height two. This means that near the identity, the first nonzero term of multiplication by $p$ modulo $p$ has degree $p^2$. The guaranteed exponent in \ref{3QUC} is the integer part of
\[
\frac{np}{p^2-1}=n\sum_{\substack{h\ge1\\h\ {\rm odd}}}p^{-h}.
\]
For $n\equiv1\bmod4$ the derivative is nonzero, and these odd powers supply the divisibility bound for $\ln|A_n|$ in \ref{ZFM6}. Away from $2$, these are exactly the powers selected by $1-\chi_4$, where $\chi_4$ is the nontrivial character modulo $4$. See \hyperref[Y222]{the character count} in Chapter 3.

Chapter 4 uses the same height-two mechanism for an elliptic curve with complex multiplication by the integers of $\mathbb Q(\sqrt{-d})$ and good reduction at an inert prime. Theta functions of this curve give the kernel used to pass from one space of forms to the next. At weight $a$, its main divisibility exponent is $a\,p/(p^2-1)$, the same sum over odd powers multiplied by $a$. These are the same prime-power scales used in the inert-prime term of the \hyperref[8JU9]{weighted count}, where each scale has a ramp \cite[Section 1.1, Theorem 8.21 and opening of Section 9]{Adriazola}. The lemniscate sine itself does not recur. The losses in \ref{ZFM6} motivate replacing the comparison for $\ln|A_n|$ with the lattice comparison built from the \hyperref[C4S2]{chains in Chapter 4}.
```

### `Q7MN` statement

```tex
Take the integer $N=n!$ from \ref{GCHB}. Its prime factors give a lower bound for $\ln|N|$, and its size gives an upper bound, for example $|N|\le n^n$. The comparison in \ref{WJQV} puts those two bounds on the same scale.

Here the object is a lattice $R$ of functions with norms. Its \hyperref[KB22]{slope}, a measure of the size of the lattice, plays the role of $\ln|N|$. The \hyperref[F22A]{divisibility gain} $\Gamma$ replaces the sum $\sum_p v_p(N)\ln p$, and inequalities for slopes and for the sizes of maps between lattices give the upper bound. The cutoff $x$ measures how far the prime-power sum runs, as $n$ does in the factorial example.

For the precise notation used in the next three results, fix an admissible real cutoff $x\ge3$ from \ref{C4S2} and a shift $u_0\in A_0$ from \ref{8JVE}. The construction in \ref{C4W2} gives $m\ge1$ successive \hyperref[KF25]{theta lifts}, which are maps from one space of functions to the next. At the top, $R$ is the lattice of integral automorphic forms with its Hermitian norms, and $R^\vee$ is its \hyperref[KA26]{dual}, with slope \hyperref[KB24]{$-\mu(R)$}. The forward references give the construction and can be read later \cite[Section 6]{Outline}.

Use the \hyperref[8JU9]{weighted count and main term} $S(t,\upsilon,w)$ and $M(\upsilon,w)$. Put $w_j=w_{u_0,j}$ and take the scales $\upsilon_t$ of \ref{8JVK} for $t\in T$. For any counted class $g$ of \ref{8JU9} and integer $1\le j\le m$, its weight is $W=w_j(p_t(g))>0$. At a prime power $p^i$ the relevant ramp is
\[
\left(\frac{\upsilon_t}{p^i}-W\right)_+
=W\left(\frac{\upsilon_t/W}{p^i}-1\right)_+.
\]
At the large-weight labels of \ref{8JVK}, $W$ is close to $b=\exp(x^\varepsilon)$ and $\upsilon_t$ is close to $xb$. Write $h=|T|$, $h_2=|T_2|$, $n=|A|$, and $\delta_2=h_2/n$ as in \ref{8JVE}. Here $n$ is the size of the residue group, not the $n$ of $n!$ above. The large labels occupy a fraction $h_2/f=\delta_2/2$ of the $f=|\Phi|=2n$ labels. The comparison scale in \ref{8JVF} and \ref{8JUD} is
\[
B=Q\delta_2/2>0,\qquad Q=hmb.
\]
The real totals for the fixed shift are
\begin{align*}
S_*&=\sum_{t\in T}\sum_{j=1}^m S(t,\upsilon_t,w_j),\\
M_*&=\sum_{t\in T}\sum_{j=1}^m \Re M(\upsilon_t,w_j).
\end{align*}
For the comparison in \ref{WJQV}, put $T_{\rm cmp}(x)=S_*/B$ and $M_{\rm cmp}(x)=M_*/B$. The main-term identity in \ref{8JUC} accounts for $M_*$ on the size side.

The examples \ref{Y22S}, \ref{Y22T}, and \ref{Y22U} show how a determinant limits what can be absorbed, how prime factors are forced, and how the ramp records the excess.
```

### `Y22S` statement

```tex
Start with $X=(1,0)$ and $Y=(0,1)$, and shift both tips along $u=(1,1)$ by real amounts $s$ and $t$. The oriented area changes only linearly in the shifts:
\[
\det(X+s u,\,Y+t u)=1+s+t .
\]
The picture shows $s=t=1$, with oriented area $3$.

\includegraphics[width=0.58\textwidth, alt=The unit square and shifted parallelogram. Dashed arrows move both tips one unit right and one unit up.]{/static/figures/grid-paper-parallelogram.svg}

The same determinant rule applies to the minors, which are determinants of smaller matrices, in the \hyperref[KF25]{theta-lift construction}. Each minor has total degree at most one in shifts along a fixed direction, limiting how much divisibility the minors can absorb \cite[Theorem 9.6, proof, (C4)]{Adriazola}.
```

### `Y22T` statement

```tex
In the coefficient of $z^5$ in $(1+3z)^5(1+z)^2$, each term takes $z$ from five factors. At most two of those choices can avoid a factor of $3$, so the coefficient is divisible by $3^3$. Its value is $1323$, with $3$-adic valuation $3$. At an inert prime $p$, the arithmetic argument has the same pattern: each available choice at a given prime-power scale offers a factor of $p$, and the minors can absorb only a bounded number \cite[Theorem 9.6 and (12.4)]{Adriazola}. The forced factors contribute to the \hyperref[F22A]{divisibility gain} $\Gamma$.
```

### `Y22U` statement

```tex
At scale $p^i$, think of $\upsilon/p^i$ as the available units and $W$ as the amount that can be absorbed. The amount forced is the excess $(\upsilon/p^i-W)_+$, using the positive part of \ref{8JU9}. For $p=3$, budget $\upsilon=81$ and capacity $W=2$, the total forced at this prime is
\[
\sum_{i\ge1}\left(\frac{81}{3^i}-2\right)_+=33 .
\]
The sum models the contribution of one prime to the \hyperref[8JU9]{weighted count} $S$, before the class factors and $\ln p$. The count adds the amounts the divisibility argument asks to force across prime-power scales \cite[Section 12.1, (12.4) and Lemma 12.23]{Adriazola}.
```

### `Y22H` statement

```tex
In the \hyperref[8JF7]{Chapter 1 ramp count}, a prime power $p^i$ carries weight $\ln p\,(x/p^i-1)_+$, where $v_+=\max(v,0)$. There is one cutoff $x$ for every prime power. The \hyperref[Y228]{equal-weight count} also uses one common cutoff.

For a positive budget $\upsilon$ and a positive weight $w$, the same ramp appears with cutoff $\upsilon/w$:
\[
\left(\frac{\upsilon}{p^i}-w\right)_+
=w\left(\frac{\upsilon/w}{p^i}-1\right)_+.
\]
The weighted count adds one Chapter 1 ramp count per class, with its own cutoff and an overall multiplier $w$ for that class. For example, split prime powers into odd and even ones and take $\upsilon=12$:
\begin{align*}
\text{Odd class }(w=1):\quad &\text{cutoff }12, &&3,5,7,9,11;\\
\text{Even class }(w=3):\quad &\text{cutoff }4, &&2.
\end{align*}

The \hyperref[C4W2]{construction in Chapter 4} fixes a positive number $w$ for each class. At a prime power $p^i$, think of $\upsilon/p^i$ as the available amount and $w$ as the amount that can be used up. Only the excess is counted toward the divisibility bound. Each class therefore contributes below its own cutoff, with the ramp shown above \cite[(3.10), (12.4) and Lemma 12.23]{Adriazola}.

The main term contains the average of $-\ln w$, the same average that comes from the \hyperref[8JUC]{size estimate}. The \hyperref[8JVK]{choice of weights} sets a reference weight $b$ so that weights near $b$ have cutoffs near $x$ and carry the sum we want. Small weights have much larger cutoffs and contribute little after subtracting their main terms by \ref{8JVH}(i). The shifts $t$ and $u$ move the weights among the classes. The \hyperref[8JV6]{two averages} in \ref{8JUD} use these moves to isolate the desired class.
```

### `8JU9` statement

```tex
Use $A,N$ from \ref{8JVC}, the class group $B$, weight labels $\Phi$, count $f$ of those labels, and character $\xi_c$ from \ref{8JVP}. Use $I_p$, $\vartheta_p$, and the primitive character $\xi_c^*$ from \ref{8JVQ}. Write $v_+=\max(v,0)$ for real $v$. For any $t\in A$, define
\[
p_t\colon B\smallsetminus\Phi \longrightarrow \Phi,
\qquad g\longmapsto g+(1,1,t).
\]
For any function $w$ with positive values, use the notation
\[
w\colon\Phi\longrightarrow(0,\infty),\qquad \alpha\longmapsto w_\alpha=w(\alpha).
\]
Translation by $(1,1,t)$ changes the first bit from $1$ to $0$, so $p_t$ is a bijection. Write the weights on the counted coset as
\[
w^t=w\circ p_t\colon B\smallsetminus\Phi\longrightarrow(0,\infty),
\qquad w^t(g)=w_{p_t(g)}.
\]
For any real $\upsilon>0$, define the real-valued count $S$ on triples $(t,\upsilon,w)$ and the main term $M$ with values in $\C$ on pairs $(\upsilon,w)$ by
\begin{align*}
S(t,\upsilon,w)&=\sum_{p\ {\rm prime},\ i\ge1}\ \sum_{g\notin\Phi}
\frac{2\mathbf 1_{g-i\vartheta_p\in I_p}}{|I_p|}\ln p\\
&\quad\cdot\left(\frac{\upsilon}{p^i}-w^t(g)\right)_+,\\
M(\upsilon,w)&=\upsilon\left(\ln\upsilon-1-\gamma
 +\frac{L'(1,\xi_c^*)}{L(1,\xi_c^*)}
 -\frac1f\sum_{\alpha\in\Phi}\ln w_\alpha\right).
\end{align*}
Here $\gamma$ is Euler's constant, as in \ref{8JF7}.

The count runs over prime powers $p^i$ and the members $g$ of their class coset $i\vartheta_p+I_p$ with $\xi_c(g)=-1$. Each such member contributes its share $1/|I_p|$ with von Mangoldt weight $\ln p$. The factor $2$ accounts for restricting to half of $B$ and turns the Fourier normalization $1/|B|$ into $1/f$ in \ref{8JVD}. At $p\nmid N$, the coset is a singleton, so the class condition selects odd powers of primes with $\xi_c(\vartheta_p)=-1$.

For $W=w^t(g)$, the smoothing identity
\[
\left(\frac{\upsilon}{p^i}-W\right)_+
=W\left(\frac{\upsilon/W}{p^i}-1\right)_+
\]
gives $W$ times the \hyperref[8JF7]{Chapter 1 smoothing} at cutoff $\upsilon/W$. A prime power contributes at that class only when $p^i<\upsilon/W$. At fixed $\upsilon$ and $w$, the count $S(t,\upsilon,w)$ depends on $t$ through the assignment $g\mapsto w^t(g)$. Changing $t$ permutes which counted class receives each weight.

When $w_\alpha\le\upsilon$ for every $\alpha\in\Phi$, the proof of \ref{8JVD} obtains $M(\upsilon,w)$ from the Chapter 1 main terms in the Fourier expansion. The character $\xi_c$ of \ref{8JVP} is $-1$ exactly when the bit $e_1$ at $d$ is $1$. The indicator of the counted coset is $\mathbf 1_{B\smallsetminus\Phi}=(1-\xi_c)/2$, so only the trivial character and $\xi_c$ have nonzero coefficients when averaging characters over $g\notin\Phi$. The trivial character gives the pole term. For $\xi_c$, the weighted Chapter 1 main term at each class is $-\upsilon L'(1,\xi_c^*)/L(1,\xi_c^*)$. The coefficient $-1$ from the coset average gives the plus sign in $M(\upsilon,w)$.

The bijection $p_t$ gives
\[
\sum_{g\notin\Phi}\ln w(p_t(g))=\sum_{\alpha\in\Phi}\ln w_\alpha,
\]
so $M(\upsilon,w)$ is independent of $t$ at fixed $\upsilon$ and $w$. Subtracting $\Re M(\upsilon,w)$ leaves the real Fourier sum of the centered functions $G_{\xi^*}$. With the data of \ref{8JVK}, \ref{8JVF} sums, averages, and normalizes these centered counts to form $D_\psi(x)$.
```

### `8JV2` statement

```tex
For a chain of $m$ theta lifts at scale $x$ with parameter $\varepsilon>0$ and translates $t\in T$, write $h=|T|$, $n=|A|$, and $b=\exp(x^\varepsilon)$ as in \ref{8JVE}. The number of large weights per level is $h_2=|T_2|$ in that notation. Write $k$ for the rank-error parameter of the chain. Put
$$
B_0=2nmbx^\varepsilon,\qquad N_c=\frac{h_2 k b x^{2\varepsilon}}{n^2}.
$$
For $u_0\in A_0$, let $S$ be the sum of the \hyperref[8JU9]{weighted prime-power counts} over $t\in T$ and the $m$ levels, with the admissible weight functions $w_{u_0,j}$ from \ref{C4W2}. Let $\Gamma$ be the \hyperref[F22A]{divisibility gain} and $I$ the index loss there.

The nonnegative numbers $e_D,e_L$ are error exponents if there is a constant $C>0$, independent of $x$, such that for the theta-lift chains at all scales $x$ of the construction and for every $u_0\in A_0$,
$$
S-\Gamma\leqslant C\,hmb\,x^{e_L\varepsilon},
\qquad 0\leqslant I\leqslant C\,hmb\,x^{e_L\varepsilon},
$$
and, for every auxiliary prime $T_w$ of the chain,
$$
\mu(R^\vee)+h_w-L\leqslant D_w+C\,h\,\upsilon\Lambda_{\upsilon}+C\,m(B_0+N_c)\,x^{e_D\varepsilon}.
$$
Here $\mu(R^\vee)$ is the \hyperref[KD27]{slope} of the dual of the top lattice $R$ of automorphic forms, $h_w$ bounds the height of the period map at $T_w$, and $L$ is the sum of the local terms of the lifts. With $D_{\rm div}$ and $A_*$ of \ref{8JUC}, put $D_w=D_{\rm div}-A_*\ln T_w$. Here $\upsilon=xb$, and $\Lambda_{\upsilon}=\ln(\upsilon\,\mathrm{rd}_E)$ with $\mathrm{rd}_E$ the root discriminant of the auxiliary field $E$.
See \cite[Definition 18.9(K1), (K4)]{Adriazola}.
```

### `Y22M` statement

```tex
The two bounds in the lattice comparison of \ref{Q7MP}--\ref{Q7MR} meet at the \hyperref[F22A]{divisibility gain} $\Gamma$. In \ref{Y22N}, local divisibility bounds $\Gamma$ from below by the sum of the weighted counts, up to an allowance for the prime powers the local argument misses.

On the size side, the lattice $N_u$ is built by rescaling a sublattice of the base lattice at each finite place, that is, at each prime of the coefficient field. In the slope comparison with the base lattice, $\Gamma$ is the increase from divisibility. The remaining colength, which measures what was lost in passing to the sublattice, reduces the slope. The comparison also tracks local terms at twisted places and rounding of the rescaling exponents \cite[(3.2) and Section 12.4, Theorem 12.21]{Adriazola}. The slope and height comparison in \ref{Y22P} bounds $\Gamma$ from above. The matching in \ref{8JUC} gives the sum of the real main terms and the auxiliary-prime counting allowance on that side.

Subtracting the main terms leaves the centered sum $\Delta_u$ bounded above by the combined allowances $E_{\rm err}$ of \ref{Y22Q}. The bound in \ref{8JUA} is an outline conditional on the two hypotheses in \ref{PRB8}.
```

### `F22A` title

```tex
The divisibility gain $\Gamma$
```

### `F22A` statement

```tex
Use the chain and the scales and weights of \ref{C4W2}, with a fixed shift $u\in A_0$ from \ref{8JVE}. For each prime $p$ and each integer $1\le j\le m$, let $g_j(p)\ge0$ be the exponent $\mathrm{gain}^D_j(p)$ of \cite[Section 12.1]{Adriazola}. It is the number of extra factors of $p$ credited to the $j$th lift by the valuation estimates of \cite[Theorem 10.7]{Adriazola}. Set $g_j(p)=0$ for dropped primes. Let $\kappa(p)\ge0$ be the local colength correction in \cite[Definition 12.3]{Adriazola}. Both quantities are zero outside the primes of the local construction.

Define the real divisibility gain by the finite sum over primes
\[
\Gamma=\sum_p 2\ln p\left(\sum_{j=1}^m g_j(p)-\kappa(p)\right).
\]
This is \cite[(12.7) and Remark 12.4]{Adriazola}. The factor $2$ is the doubled slope normalization used to match the prime-power count in \cite[(3.10) and Remark 15.1]{Adriazola}. For $N=n!$, the corresponding quantity is $\sum_p v_p(N)\ln p$, the logarithm of the part of $N$ forced by divisibility.
```

### `Y22N` statement

```tex
Use the chain records of \ref{C4S2} with the scales and weights of \ref{C4W2} at a real $x\ge x_{\rm wt}(\varepsilon)$. For a fixed $u\in A_0$ write $S_*=\sum_{t,j} S(t,\upsilon_t,w_{u,j})$ for the sum in \ref{8JV2}. With the record constant $C_*\ge1$, the exponent $e_L$ of \ref{8JV2}, and the counting allowance $e_1=C_*hmb x^{e_L\varepsilon}$, the \hyperref[F22A]{divisibility gain} $\Gamma$ and index loss $I$ satisfy
\[
S_*-e_1\le\Gamma,\qquad 0\le I\le e_1.
\]
```

## Local check

```text
$ node scripts/check-fix-remarks-2026-11-30.mjs
PASS: contiguous outlines in sections 2.2, 2.3, 3.3, 4.2 and 4.3
PASS: renderTex on 31 fields, 99 rebuilt edges, and all reference targets resolve
PASS: exact write scope, 27 revisions and 2 new results, snapshots, caches, draft proofs, and remark tables
PASS: toy counts use cutoffs 12 and 4, area 3, coefficient 1323 with v_3 = 3, and ramp sum 33
PASS: SQLite integrity, guard rollback on rerun and drift, and rebuild flag
```
