# Remark fixes for 1 December 2026

The patch was checked in a scratch SQLite database restored from the supplied backup. It revises 29 existing rows and adds six results and one proof. It uses the repository's guarded, single-transaction application convention.

## Changed tags

- **#42** adds the unlisted definitions `X222` and `X223` and the listed motivation `X224`. It simplifies `F22A` and links the index loss from `8JV2` and `Y22N`.
- **#48** adds the unlisted `X225` immediately after `6HEC` and links it from the recurrence. The plot compares the nonzero derivatives with factorials through index 200.
- **#49** adds the unlisted `X226` and links it twice from `Q7MN`.
- **#50** appends a sentence to the `7HH9` intro and adds the listed `X227` with its proof immediately after `8JK2`. The smoothed zero sum gives a square-root bound because the absolute zero weights are summable.
- **#51** changes the statement and proof of `8JK2`, the proof of `8JR6`, and the statements of `8JTA` and `8JT7`. The arithmetic results `8JVG` and `8JVJ` supply the original windows. The proof of `8JK2` converts them once using `Y=Z^{5/4}` and `a=1/5`. The analytic criterion `8JP5` and its one-sided coefficient bound `8JT2` already use centered windows. The Chapter 1 main proof `8JD5` delegates to `8JR6`.
- **#52** retires `8UBZ`, the empty editor draft at revision 1. Its permanent tag and editor revision are preserved, and it is moved after the active results.
- Position-only updates in `8JU4` affect `Y22P`, `8JUC`, `Y22Q`, `8JUA`, `Y22R`, and `8JUB`. In `WJQV` they affect `9QGA`, `3QUC`, `9KTS`, `ZFM6`, and `4Y6Q`. In `Q7MK` they affect `Y22S`, `Y22T`, `Y22U`, `Q7MP`, `Q7MQ`, and `Q7MR`. The position changes for `F22A`, `Y22N`, `Q7MN`, and `8UBZ` are part of the edits above.

## Source places

- Adriazola, Theorem 10.7 and Section 12.1, especially Definition 12.3, the dropped-prime convention, (12.7), and Remark 12.4, give the credited exponents and the deductions. Equation (3.10) and Remark 15.1 give the doubled normalization. The paragraph preceding Proposition 18.11 identifies the index loss with `IO`. Section 18 and `C4S2` give admissibility. [Adriazola PDF](../../docs/references/main.pdf)
- The outline gives (W) on p. 2 and its deduction of GRH in Sections 15–18. Section 19, (19.1), gives the individual smoothed explicit formula. The notes supply `8JF7` and `8JG8` for the normalization and weights, `8JS6`, `8JV3`, and `8JN4` for the Mellin argument, and `8JUK` for the zeta formula. [Outline PDF](../../docs/references/GRH-natural-language-outline.pdf)
- Davenport, ``15–16, gives the zero counting and local logarithmic derivative estimates. The site bibliography already contains `Davenport`. [Davenport, Multiplicative Number Theory](https://link.springer.com/book/9780387950976)
- The recurrence for `A_n` is the one in `6HEC`. The plot uses exact BigInt derivatives, and the checker recomputes them using Pascal's triangle. The retirement rule is documented in the site guide and implemented in the reader route. [Guide](../../docs/GUIDE.md) · [Reader route](../../src/index.ts)

## Editor replies

### ai_reply #42

I added a short explanation using 10!. Counting how many copies of each prime occur gives a product, and taking its logarithm turns that product into a sum. The gain does the same bookkeeping for the factors guaranteed at each step of the construction, with a deduction. The formal definition now links to two unlisted definitions for the technical details.

### ai_reply #48

The recurrence now links to an example with the first eight nonzero derivatives and a plot against factorials. At index 197, the absolute derivative has 316 digits and 197! has 369.

### ai_reply #49

I linked both mentions of the cutoff to an unlisted definition. It explains that only prime powers below x contribute positive weight and links to the result specifying which cutoffs are admissible.

### ai_reply #50

Yes. Under GRH the explicit formula bounds the absolute value of the smoothed sum by a constant times the square root of x at every scale. Each zero contributes an oscillation of that size multiplied by an absolutely summable weight. Any extra positive power of x eventually absorbs the constant, giving the theorem's bound for all sufficiently large x.

### ai_reply #51

A single fixed positive width suffices. The theorem now states the centered interval used by the criterion. The proof converts the arithmetic interval once and explains where the width comes from.

### ai_reply #52

I retired the empty draft. It is out of the public section, and its tag and edit history are preserved.

## Full TeX

### 7HH9 intro

```tex
This is the arithmetic input for Chapter~1. \ref{UTUF} motivates the comparison behind the estimate. The Fourier deduction is in \ref{8JU2}, and the proof outline for its arithmetic input is in \ref{8JV5}. The deduction in \ref{7HM3} uses classical properties of Dirichlet $L$-functions. The theorem asks for square-root precision only on arbitrarily distant windows, a weaker requirement than a bound at every large $x$, and \ref{8JP5} makes the window estimate for every primitive character equivalent to \hyperref[8JD5]{GRH}.
```

### 8JK2 statement

```tex
For every primitive character $\psi$, there is a real $0<a<1$ such that for every real $\varepsilon>0$ and every real $Y_0\ge1$ there is a real $Y\ge Y_0$ for which the \hyperref[8JG8]{weighted sum} satisfies
\[
\mathcal G_\psi(x)\le x^{1/2+\varepsilon}
\qquad\text{for every real }Y^{1-a}\le x\le Y^{1+a}.
\]
```

### 8JT7 statement

```tex
Let $0 < a < 1$, $U > 0$ and $W = [(1-a)U, (1+a)U]$, and let $c > 0$ and a positive integer $k$ satisfy $k/c = U$, so that the kernel $K_k(u) = u^k e^{-cu}/k!$ peaks at the centre of $W$, as in the \hyperref[8JT2]{one-sided bound} up to rounding. Rescaled to peak value $1$, the kernel is
\[ \frac{K_k(u)}{K_k(k/c)} = \Bigl(\frac{cu}{k}\Bigr)^{k} e^{k - cu}, \]
which depends only on $k$ and $u/U$. The graphs show it for $k = 3, 30, 300$ and $a = \frac15$, with the corresponding window $W$ shaded. As $k$ grows, the kernel concentrates in $W$; part (ii) of the \hyperref[8JT4]{concentration of the kernel} is a quantitative version of this.
\includegraphics[width=1, alt=Rescaled kernels for k = 3, 30, 300 peaking at U, the centre of the shaded interval W from 4U/5 to 6U/5]{/static/figures/gamma-kernel-b.svg}
```

### 8JTA statement

```tex
Take $\psi = \mathbf 1$, the \hyperref[8JH4]{trivial character}, so that $L(s, \mathbf 1) = \zeta(s)$ and $o = 1$. The \hyperref[8JG8]{cyclic family} is $\mathcal C_{\mathbf 1} = \{\mathbf 1\}$ with weight $a_{\mathbf 1} = 1$, so the weighted sum is the \hyperref[8JF7]{smoothed prime sum} of the \hyperref[8JS9]{trivial character}:
\[ \mathcal G_{\mathbf 1}(x) = G_{\mathbf 1}(x) = \sum_{n \le x} \Lambda(n)\Bigl(\frac xn - 1\Bigr) - x\ln x + (1+\gamma)x. \]

\emph{Poles.} By \ref{8JS6} and \ref{8JN4}, the Mellin transform
\[ H_{\mathbf 1}(s) = -\frac{\zeta'(s)}{\zeta(s)}\,\frac{1}{s(s-1)} - \frac{1}{(s-1)^2} + \frac{1+\gamma}{s-1} \]
has a simple pole at each nontrivial zero $\rho$ of $\zeta$, with residue $-m(\rho)/(\rho(\rho-1))$, where $m(\rho)$ is the multiplicity. Moreover, \hyperref[8JUH]{none of these poles is real}. So for $\zeta$ only case (a) in the proof of the \hyperref[8JT5]{lower bound} can occur.

\emph{Explicit formula.} The \hyperref[8JUK]{residue theorem} gives, for $x \ge 1$,
\[ G_{\mathbf 1}(x) = \ln 2\pi - \sum_\rho \frac{x^\rho}{\rho(\rho - 1)} - \sum_{n \ge 1} \frac{x^{-2n}}{2n(2n+1)}, \]
where $\rho$ runs over the nontrivial zeros of $\zeta$, counted with multiplicity. Each zero $\rho = \beta + i\gamma$ contributes an oscillation $x^\rho = x^\beta e^{i\gamma\ln x}$ of size $x^\beta$.

\emph{Taylor coefficients.} Since $\int_1^\infty x^\rho\, x^{-s-1}\,dx = \frac{1}{s - \rho}$ for $\Re s > \Re\rho$, the \hyperref[8JS2]{Mellin transform} of the explicit formula is
\begin{align*}
H_{\mathbf 1}(s) = \frac{\ln 2\pi}{s} &- \sum_\rho \frac{1}{\rho(\rho-1)(s - \rho)} \\
&- \sum_{n \ge 1} \frac{1}{2n(2n+1)(s + 2n)}.
\end{align*}
Hence, for $\Re z > 1$ and $k \ge 0$, the coefficients $A_k(z) = \frac{(-1)^k}{k!}H_{\mathbf 1}^{(k)}(z)$ are
\begin{align*}
A_k(z) = \frac{\ln 2\pi}{z^{k+1}} &- \sum_\rho \frac{1}{\rho(\rho-1)(z - \rho)^{k+1}} \\
&- \sum_{n \ge 1} \frac{1}{2n(2n+1)(z + 2n)^{k+1}}.
\end{align*}
Each pole $p$ of $H_{\mathbf 1}$, with residue $\operatorname{Res}_p$, contributes $\operatorname{Res}_p/(z - p)^{k+1}$, so for large $k$ the poles nearest to $z$ dominate. The \hyperref[8JUP]{one-sided bound} uses the integral for $A_k$, and the \hyperref[8JUM]{lower bound} uses this series directly.

\emph{What the theorem says here.} For $\psi = \mathbf 1$ the \hyperref[8JK2]{interval estimate} only asks that $G_{\mathbf 1}(x) \le x^{1/2 + \varepsilon}$ on arbitrarily distant windows $[Y^{1-a},Y^{1+a}]$ for the fixed $a$ in the theorem. The \hyperref[8JUQ]{zeta interval criterion}, applied with this $a$ and $\theta=1/2+\varepsilon$ for every real $0<\varepsilon<\frac12$, rules out nontrivial zeros to the right of the critical line. The functional equation then gives the Riemann hypothesis. Conversely, if the Riemann hypothesis holds, then $|x^\rho| = \sqrt x$ and $\rho(1 - \rho) = |\rho|^2$ for every zero, and $\sum_\rho \frac{1}{\rho(1-\rho)} = 2 + \gamma - \ln 4\pi \approx 0.0462$ \cite{Davenport}. With $\sum_{n \ge 1} \frac{1}{2n(2n+1)} = 1 - \ln 2 < 0.307$, the explicit formula then gives the much stronger two-sided bound
\[ |G_{\mathbf 1}(x) - \ln 2\pi| \le 0.0462\sqrt x + 0.307 \qquad (x \ge 1). \]

\emph{Graphs.} Panel (a) shows $G_{\mathbf 1}(x)$ for $1 \le x \le 10^7$, on a logarithmic $x$-axis, with this bound dashed.
\begin{center}
\textbf{(a)} $G_{\mathbf 1}(x)$ and the bound $\ln 2\pi \pm (0.0462\sqrt x + 0.307)$, for $1 \le x \le 10^7$
\end{center}
\includegraphics[width=1, alt=G_1(x) for x from 1 to 10 million on a logarithmic axis, oscillating with amplitude up to about 45, well inside the dashed curves ln 2 pi plus or minus (0.0462 sqrt x + 0.307)]{/static/figures/zeta-smoothed-sum.svg}
Panel (b) shows $(G_{\mathbf 1}(x) - \ln 2\pi)/\sqrt x$ for $10 \le x \le 10^7$, together with the explicit formula cut off after the first zero pair $\frac12 \pm 14.1347\,i$, which is a pure wave in $\ln x$, and after the first ten zero pairs, which already follows the data closely.
\begin{center}
\textbf{(b)} $\bigl(G_{\mathbf 1}(x) - \ln 2\pi\bigr)/\sqrt x$ and the explicit formula with the first one and ten zero pairs, for $10 \le x \le 10^7$
\end{center}
\includegraphics[width=1, alt=The normalized smoothed sum oscillating with size about 0.01 to 0.02, the first zero pair giving a pure wave and the first ten zero pairs following the data closely]{/static/figures/zeta-oscillation.svg}
Panel (c) shows $|A_k(\frac32 + iy)|$ for $k = 0, 1, 2, 3$ and $0 \le y \le 50$, on a logarithmic scale; the dotted lines mark the heights $\gamma$ of the zeros $\frac12 + i\gamma$. Here $c - \frac12 = 1$, so at $y = \gamma$ the zero $\rho = \frac12 + i\gamma$ contributes a term of size $1/|\rho|^2$ for every $k$, while the terms of the farther poles shrink as $k$ grows. For $k = 0$ and $1$ the pole at $s = 0$, with its comparatively large residue $\ln 2\pi \approx 1.84$, still dominates, and the zeros only make small dents. From $k = 2$ on, peaks of height about $1/|\rho|^2$ appear at the zeros. A zero $\beta + i\gamma$ with $\beta > \frac12$ would instead give peaks growing like $(\frac32 - \beta)^{-k}$, which is what the \hyperref[8JT5]{lower bound} detects.
\begin{center}
\textbf{(c)} $|A_k(\frac32 + iy)|$ for $k = 0, 1, 2, 3$ and $0 \le y \le 50$; dotted lines at the zero heights $\gamma$
\end{center}
\includegraphics[width=1, alt=The absolute values of A_0 to A_3 on the line Re s = 3/2 for y from 0 to 50 on a logarithmic scale, with peaks at the heights of the zeros of zeta appearing from k = 2 on]{/static/figures/zeta-taylor-coefficients.svg}
```

### 8JV2 statement

```tex
For a chain of $m$ theta lifts at scale $x$ with parameter $\varepsilon>0$ and translates $t\in T$, write $h=|T|$, $n=|A|$, and $b=\exp(x^\varepsilon)$ as in \ref{8JVE}. The number of large weights per level is $h_2=|T_2|$ in that notation. Write $k$ for the rank-error parameter of the chain. Put
$$
B_0=2nmbx^\varepsilon,\qquad N_c=\frac{h_2 k b x^{2\varepsilon}}{n^2}.
$$
For $u_0\in A_0$, let $S$ be the sum of the \hyperref[8JU9]{weighted prime-power counts} over $t\in T$ and the $m$ levels, with the admissible weight functions $w_{u_0,j}$ from \ref{C4W2}. Let $\Gamma$ be the \hyperref[F22A]{divisibility gain} and $I$ the \hyperref[X223]{index loss}.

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

### 6HEC statement

```tex
The coefficients $A_n$ of \ref{9DWZ} are integers. They satisfy $A_0=0$, $A_1=1$ and, for every integer $m\ge0$,
\[
A_{m+2}=-2\sum_{i+j+k=m}\binom{m}{i,j,k}A_iA_jA_k,
\]
where $i,j,k$ range over nonnegative integers. Also $A_n=0$ unless $n\equiv1\bmod 4$. See the \hyperref[X225]{first values} and a plot of their growth.
```

### Q7MN statement

```tex
Take the integer $N=n!$ from \ref{GCHB}. Its prime factors give a lower bound for $\ln|N|$, and its size gives an upper bound, for example $|N|\le n^n$. The comparison in \ref{WJQV} puts those two bounds on the same scale.

Here the object is a lattice $R$ of functions with norms. Its \hyperref[KB22]{slope}, a measure of the size of the lattice, plays the role of $\ln|N|$. The \hyperref[F22A]{divisibility gain} $\Gamma$ replaces the sum $\sum_p v_p(N)\ln p$, and inequalities for slopes and for the sizes of maps between lattices give the upper bound. \hyperref[X226]{The cutoff $x$} measures how far the prime-power sum runs, as $n$ does in the factorial example.

For the precise notation used in the next three results, fix an \hyperref[X226]{admissible real cutoff} $x\ge3$ from \ref{C4S2} and a shift $u_0\in A_0$ from \ref{8JVE}. The construction in \ref{C4W2} gives $m\ge1$ successive \hyperref[KF25]{theta lifts}, which are maps from one space of functions to the next. At the top, $R$ is the lattice of integral automorphic forms with its Hermitian norms, and $R^\vee$ is its \hyperref[KA26]{dual}, with slope \hyperref[KB24]{$-\mu(R)$}. The forward references give the construction and can be read later \cite[Section 6]{Outline}.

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

### Y22N statement

```tex
Use the chain records of \ref{C4S2} with the scales and weights of \ref{C4W2} at a real $x\ge x_{\rm wt}(\varepsilon)$. For a fixed $u\in A_0$ write $S_*=\sum_{t,j} S(t,\upsilon_t,w_{u,j})$ for the sum in \ref{8JV2}. With the record constant $C_*\ge1$, the exponent $e_L$ of \ref{8JV2}, and the counting allowance $e_1=C_*hmb x^{e_L\varepsilon}$, the \hyperref[F22A]{divisibility gain} $\Gamma$ and \hyperref[X223]{index loss} $I$ satisfy
\[
S_*-e_1\le\Gamma,\qquad 0\le I\le e_1.
\]
```

### F22A statement

```tex
Use the chain of $m$ lifts and the shift $u\in A_0$ of \ref{C4W2}. For each prime $p$ and each integer $1\le j\le m$, let \hyperref[X222]{$g_j(p)$} count the extra factors of $p$ credited to step $j$. Let \hyperref[X223]{$\kappa(p)$} be the local deduction at $p$. Define the real divisibility gain by the finite sum over primes
\[
\Gamma=\sum_p 2\ln p\left(\sum_{j=1}^m g_j(p)-\kappa(p)\right).
\]
```

### 8JR6 proof

```tex
\emph{Primitive characters.} Let $\psi$ be primitive and $L(\rho, \psi) = 0$ with $\beta = \Re\rho > \frac12$. By classical non-vanishing $\beta < 1$. Put
\[ \theta = \frac{\beta + \frac12}{2} \in \bigl(\tfrac12, \beta\bigr). \]
The \hyperref[8JK2]{interval estimate} with $\varepsilon = \theta - \frac12$ gives $\mathcal G_\psi(x) \le x^\theta$ on arbitrarily distant windows $[Y^{1-a},Y^{1+a}]$ for the fixed $a$ in that estimate. These are the windows required by the \hyperref[8JP5]{interval criterion} for this $\theta$ and $a$. As $\psi \in \mathcal C_\psi$, we have $\rho \in Z$, and the criterion gives $\beta \le \theta < \beta$, a contradiction.

\emph{All moduli (H).} If $\chi$ modulo $N$ is \hyperref[8JB2]{induced} by the primitive $\chi^*$ of conductor $f \mid N$, then
\[ L(s, \chi) = L(s, \chi^*) \prod_{p \mid N,\ p \nmid f} \bigl(1 - \chi^*(p) p^{-s}\bigr), \]
and for $\Re s > 0$ each factor is nonzero since $|\chi^*(p)p^{-s}| < 1$. So $L(s,\chi)$ and $L(s,\chi^*)$ have the same zeros in $\Re s > 0$, which proves (H).

\emph{The critical line (G).} By the factorization, a zero $\rho$ of $L(s,\chi)$ with $0 < \Re\rho < 1$ is a zero of $L(s,\chi^*)$. Let $a \in \{0, 1\}$ with $\chi^*(-1) = (-1)^a$. The completed function
\[ \Lambda(s, \chi^*) = \Bigl(\frac f\pi\Bigr)^{(s+a)/2}\, \Gamma\Bigl(\frac{s+a}{2}\Bigr) L(s, \chi^*) \]
satisfies \cite{Davenport}
\[ \Lambda(s, \chi^*) = \omega\,\Lambda(1 - s, \bar\chi^*), \qquad |\omega| = 1. \]
The gamma and power factors are finite and nonzero in the strip, so $L(1 - \rho, \bar\chi^*) = 0$. If $\Re\rho < \frac12$, then $\Re(1-\rho) > \frac12$, contradicting (H) for the primitive $\bar\chi^*$. If $\Re\rho > \frac12$, (H) is contradicted directly. Hence $\Re\rho = \frac12$.
```

### 8JK2 proof

```tex
Let $\varepsilon_0(\psi)$ be as in \ref{8JVG} and put $\varepsilon'=\min\bigl(\varepsilon/9,\varepsilon_0(\psi)/2\bigr)$. Apply \ref{8JVJ}, the estimate (W) of \cite{Outline}, with $\varepsilon'$ and lower bound $Y_0^{4/5}$ to get a real $Z\ge Y_0^{4/5}$ such that $\mathcal G_\psi(x)\le x^{1/2+9\varepsilon'}$ throughout $[Z,Z^{3/2}]$. With $Y=Z^{5/4}$ and $a=1/5$, the endpoints are $Z=Y^{1-a}$ and $Z^{3/2}=Y^{1+a}$, and $Y\ge Y_0$. On this window $9\varepsilon'\le\varepsilon$ and $x\ge1$. Thus $\mathcal G_\psi(x)\le x^{1/2+\varepsilon}$.
```

### X222 statement · Factors credited to each lift

```tex
Fix the chain and shift $u\in A_0$ of \ref{C4W2}. For each prime $p$ and integer $1\le j\le m$, let $g_j(p)\ge0$ be $\mathrm{gain}_j^D(p)$ of \cite[Section 12.1, Definition 12.3 and the dropped-prime convention following it]{Adriazola}. This is the contribution at level $j$ and prime $p$ to the valuation exponent $T$ of \cite[Theorem 10.7]{Adriazola}, with dropped primes and primes outside the local construction assigned zero.
```

### X223 statement · The local deduction and index loss

```tex
Fix the chain and shift $u\in A_0$ of \ref{C4W2}. For each prime $p$ let $\kappa(p)=\tau(p)\ge0$, the local colength deduction of \cite[Definition 12.3]{Adriazola}, with value zero outside the local construction. Let $I\ge0$ be the index loss of \cite[Proposition 18.11]{Adriazola}, given by
\[
I=\sum_p \ln p\,\operatorname{io}(p),
\]
where $\operatorname{io}(p)$ is the orbit contribution of \cite[Definition 12.3]{Adriazola}, with value zero outside the local construction. The gain in \cite[(12.7) and Remark 12.4]{Adriazola} uses the doubled slope normalization of \cite[(3.10) and Remark 15.1]{Adriazola}, with weight $2\ln p$.
```

### X224 statement · What the gain measures

```tex
Take $N=10!$, the product of the integers from $1$ to $10$. Counting the copies of each prime in those integers gives
\[
10!=2^8\cdot3^4\cdot5^2\cdot7=3628800.
\]
If $v_p(N)$ counts the copies of the prime $p$ in $N$, the gain is $\sum_p v_p(N)\ln p$, the logarithm of the part of $N$ guaranteed by divisibility alone. Taking the logarithm turns the product of those factors into a sum.

The construction here builds an object in $m$ steps. Each step guarantees some extra factors of primes. The gain $\Gamma$ adds up $\ln p$ for each guaranteed factor $p$, with a deduction for losses and a fixed scaling. Divisibility gives a lower bound for the gain, while an estimate of size gives an upper bound.
```

### X225 statement · The first lemniscate derivatives

```tex
The first eight nonzero values from the recurrence in \ref{6HEC} are
\[
\begin{array}{r|r}
n & A_n\\ \hline
1 & 1 \\
5 & -12 \\
9 & 3024 \\
13 & -4390848 \\
17 & 21224560896 \\
21 & -257991277243392 \\
25 & 6628234834692624384 \\
29 & -319729080846260095008768 \\
\end{array}
\]
\begin{center}
\textbf{Growth of the lemniscate derivatives and factorials}\\
$\log_{10}|A_n|$ (solid) and $\log_{10}(n!)$ (dashed) against $n$
\end{center}
\includegraphics[width=1, alt=The logarithms of absolute derivatives and factorials rise through index 200 with the derivative curve below the factorial curve after index 1]{/static/figures/lemniscate-growth.svg}
At $n=197$, the last nonzero derivative shown has $316$ digits in absolute value, and $197!$ has $369$ digits.
```

### X226 statement · The cutoff

```tex
The cutoff is the real number $x$ that sets how far the prime-power sum runs. For a prime $p$ and positive integer $i$, the weight $\ln p\,(x/p^i-1)_+$ counts the power $p^i$ only when $p^i<x$, where $v_+=\max(v,0)$. A real cutoff $x$ is admissible when it belongs to a window with the arithmetic data specified in \ref{C4S2}.
```

### X227 statement · Under GRH the estimate holds for all large $x$

```tex
Let $\psi$ be a primitive character and assume GRH for every $L(s,\chi)$ with $\chi$ in the cyclic family $\mathcal C_\psi$ of \ref{8JG8}. For every real $\varepsilon>0$ there is a real $X=X(\psi,\varepsilon)\ge2$ such that
\[
\mathcal G_\psi(x)\le x^{1/2+\varepsilon}
\qquad\text{for every real }x\ge X.
\]
```

### X227 proof

```tex
Fix $\chi\in\mathcal C_\psi$. Use $H_\chi$ from \ref{8JS6}(i) and the contour shift described in \ref{8JV3} and \cite[Section 19, (19.1)]{Outline}. Stop on $\Re s=1/4$, halfway between the imaginary axis and the critical line. The logarithmic derivative is $O_\chi(\ln(2+|\Im s|))$ there by GRH and the local zero estimate in \cite[Sections 15--16]{Davenport}. The factor $1/(s(s-1))$ makes the new integral $O_\chi(x^{1/4})$. By \ref{8JN4} the only poles crossed are at the nontrivial zeros $\rho$. Counting them with multiplicity gives
\[
G_\chi(x)=-\sum_\rho\frac{x^\rho}{\rho(\rho-1)}+O_\chi(x^{1/4})
\qquad(x\ge2),
\]
and the zero count $O_\chi(T\ln T)$ up to height $T$ makes $\sum_\rho |\rho(\rho-1)|^{-1}$ finite. Under GRH, $|x^\rho|=\sqrt{x}$. The finite weighted sum in \ref{8JG8} therefore satisfies $|\mathcal G_\psi(x)|\ll_\psi\sqrt{x}$ for every real $x\ge2$. The factor $x^\varepsilon$ absorbs the implied constant for all sufficiently large $x$.
```


## Validation

The plot generator completed successfully. Headless Chromium measured 26 displayed formulas in the revised TeX at the site's font size. The widest was 520 px. I inspected the generated plot at its native size.

```text
node scripts/check-fix-remarks-2026-12-01.mjs
PASS: contiguous positions in four sections, public and editor outlines, and retirement of 8UBZ
PASS: renderTex and references for 42 fields, 116 rebuilt edges, and resolvable citations
PASS: exact write scope, 29 revised rows, 6 new results, one new proof, and preserved remark tables
PASS: 10! = 3628800, eight exact derivatives, and reproducible SVG through index 200 (316 vs 369 digits at 197)
PASS: SQLite integrity, guard rollback on rerun and drift, and rebuild flag
```

No implementation issues found. The arithmetic argument uses the field-existence and chain-record inputs documented in `PRB8`.
