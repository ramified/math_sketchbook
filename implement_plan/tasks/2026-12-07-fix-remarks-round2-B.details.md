# GRH remarks, 7 December 2026, Part B

Operation `fix-remarks-B-2026-12-07b`, timestamp `2026-12-07 21:30:00`. The migration uses the supplied baseline, whose rebuild flag is already set. All writes are confined to the Part B rows, reference graph, and history. The guard checks the baseline revisions, new tags and aliases, affected section order, and existing reference sets. The EA22 links resolve after Part A is applied.

## Source and mathematical checks

The finite-level order formula uses the generalized value `B_{1,ω^{k−1}}`. The ordinary quotient `B_k/k` gives the same reduction modulo ℓ and hence the same nonvanishing test for the eigenspace. The inverse character in the Bernoulli value follows from the `σ_a^{-1}` convention. The exact formula can be checked in Greither’s treatment of the Mazur–Wiles result. [Greither, Class groups of abelian fields, and the main conjecture](https://aif.centre-mersenne.org/item/10.5802/aif.1299.pdf)

The integral Stickelberger ideal acts on the class group. Washington’s proof via Rubin uses cyclotomic units. Rubin separately developed the Gauss-sum system that Adriazola mentions after Theorem 17.12. [Washington, Chapter 15](https://link.springer.com/chapter/10.1007/978-1-4612-1934-7_15) · [Rubin, Kolyvagin’s System of Gauss Sums](https://doi.org/10.1007/978-1-4612-0457-2_14) · [Gauss-sum proof of the Main Conjecture](https://www.sciencedirect.com/science/article/pii/S0022314X0192637X)

The report covers the seven numbered Part B threads actually listed in the spec and the separate status decision. The chain-record hypothesis remains open in the notebook.

## Draft ai_reply messages

- #64 · I named the extension as the maximal extension E_{S_ℓ} of E unramified outside S_ℓ and linked it to S2B4.

- #65 · The auxiliary field is E(ψ,e(x),q,d), the fixed field in Adriazola’s Definition 17.10. I linked its construction in S2C2.

- #66 · Yes, every real x in the window [Y,Y^{3/2}] of C4S2, using the admissible data chosen there at x.

- #79 · I named (a/q) and (a/d) as Legendre symbols before the display and linked the three-case definition in EC22.

- #80 · The word conductor now links to EC23, which gives the least positive cyclotomic level containing E.

- #81 · Generalized Bernoulli numbers, Stickelberger’s theorem, the finite-level Main Conjecture, and the Gauss-sum method now have separate entries. The exact order uses the generalized Bernoulli value. The ordinary Bernoulli quotient tests divisibility by ℓ.

- #82 · S2D4 now gives the minimum, minimal vectors, and uniqueness condition in formulas. The next example compares the three coefficient equations for the hexagonal form with the two for the square form.

## Selmer status before and after

### 8JU8 · body_tex

Before

```tex
Admissibility directly supplies finiteness and the bound by $\sqrt b$ at the stated cutoff. The theorems outlined in \cite[Sections 3--5 and Appendix A]{Outline} concern the cohomological input used to obtain these admissible windows.
```

After

```tex
Admissibility supplies finiteness and the bound by $\sqrt b$ at the stated cutoff. In the construction of the window in \ref{C4S2}, the bound comes from \ref{Y22J} by the rescaling in \ref{S2E4}.
```

### Y22J · title

Before

```tex
The Selmer-bound input
```

After

```tex
The Selmer bound
```

### Y22J · type

Before

```tex
conjecture
```

After

```tex
theorem
```

### Y22J · statement_tex

Before

```tex
This is the first input in \ref{PRB8}.
```

After

```tex
(removed)
```

### Y22J · statement_tex

Before

```tex
For every primitive $\psi$, every real $0<\varepsilon<1/52$, and every integer-valued $e(x)$ satisfying $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property.
```

After

```tex
For every primitive Dirichlet character $\psi$, every real $0<\varepsilon<1/52$, and every function $e\colon[1,\infty)\longrightarrow\Z_{\ge0}$ with $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property.
```

### Y22J · statement_tex

Before

```tex
For every real $X\ge X_0$ and every window pair $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds.
```

After

```tex
For every real $X\ge X_0$ and every \hyperref[S2C2]{window pair} $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds.
```

### Y22J · statement_tex

Before

```tex
The groups \hyperref[8JU8]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and
```

After

```tex
The groups \hyperref[EA22]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and
```

### Y22J · statement_tex

Before

```tex
Here $b=\exp(x^\varepsilon)$ and window pairs are those in \cite[Definition 17.9]{Adriazola}. See \cite[Hypothesis 17.11 and Lemma 17.4]{Adriazola} for the window bound and the identification of the groups.

\ref{S222} explains this bound and its proof in the Lean development.
```

After

```tex
Here $b=\exp(x^\varepsilon)$. The formal result is \cite[Theorem 6.4]{LeanBlueprint}. The written form of the bound is \cite[Hypothesis 17.11]{Adriazola}.
```

### Y22J · body_tex

Before

```tex
(absent)
```

After

```tex
The proof is the formal proof of \cite[Theorem 6.4]{LeanBlueprint}. Chapter 6, \ref{S227}, traces the proof in Lean and explains the identification with the displayed bound in \ref{S2E4}.
```

### Y22K · title

Before

```tex
The chain-record input
```

After

```tex
The chain-record hypothesis
```

### Y22K · statement_tex

Before

```tex
This is the second input in \ref{PRB8}.
```

After

```tex
(removed)
```

### PRB8 · title

Before

```tex
Field existence and chain records
```

After

```tex
The chain-record hypothesis
```

### PRB8 · statement_tex

Before

```tex
The field-existence hypothesis and the chain-record hypothesis of \cite[Hypotheses 17.11 and 18.10]{Adriazola} hold.
```

After

```tex
The \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola} holds.
```

### PRB9 · title

Before

```tex
What the hypotheses give
```

After

```tex
What the chain-record hypothesis gives
```

### PRB9 · statement_tex

Before

```tex
Assume \ref{PRB8}. Then \ref{C4S2} supplies windows with admissible chains, \ref{8JV5} outlines the \hyperref[8JVG]{arithmetic bound}, \ref{8JVJ} turns it into the \hyperref[8JK2]{interval estimate}, and \ref{8JR6} gives GRH.
```

After

```tex
The Selmer bound is \ref{Y22J}. Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Then \ref{C4S2} supplies windows with admissible chains, \ref{8JV5} outlines the \hyperref[8JVG]{arithmetic bound}, \ref{8JVJ} turns it into the \hyperref[8JK2]{interval estimate}, and \ref{8JR6} gives GRH.
```

### PRB9 · statement_tex

Before

```tex
The arithmetic chapter follows \cite{Outline} and \cite{Adriazola}; a complete written proof of its steps, from \ref{C4S2} to \ref{8JUF}, is also open.
```

After

```tex
The arithmetic chapter follows \cite{Outline} and \cite{Adriazola}; a complete written proof of its steps, from \ref{C4S2} to \ref{8JUF}, is also open.
```

### C4S2 · statement_tex

Before

```tex
Assume the \hyperref[Y22J]{field-existence input} and the \hyperref[Y22K]{chain-record input} of \ref{PRB8}.
```

After

```tex
Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.
```

### C4S2 · statement_tex

Before

```tex
They give the cohomological bound of \ref{8JU8} and admit chain records with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}.
```

After

```tex
The cohomological bound for these data is \ref{8JU8}. The data admit \hyperref[Y22K]{chain records} with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}.
```

### C4S2 · body_tex

Before

```tex
The field-existence and weighted cohomological bounds are the inputs of \cite[Hypothesis 17.11 and Propositions 18.3--18.4]{Adriazola}.
```

After

```tex
Apply the Selmer bound \ref{Y22J} in the construction of admissible fields in \cite[Propositions 18.3--18.4]{Adriazola}.
```

### 8JU3 · intro_tex

Before

```tex
The field-existence step in \ref{C4S2} gives admissible data on a common window. The cohomological lengths in \ref{8JU8} control the loss in divisibility. The chain records supply the error exponents of \ref{8JV2} for the lattice comparison.
```

After

```tex
The Selmer bound \ref{Y22J} gives the cohomological estimate for admissible data on the common window of \ref{C4S2}. The cohomological lengths in \ref{8JU8} control the loss in divisibility. The \hyperref[Y22K]{chain-record hypothesis} supplies the error exponents of \ref{8JV2} for the lattice comparison.
```

### 8JV5 · intro_tex

Before

```tex
The field-existence and chain-record inputs in \ref{C4S2} supply data at each point of a common window.
```

After

```tex
The Selmer bound \ref{Y22J} and the \hyperref[Y22K]{chain-record hypothesis} give the data at each point of the common window in \ref{C4S2}.
```

### 8JV5 · intro_tex

Before

```tex
The outlines use the cohomological and chain-record hypotheses in \cite[Hypotheses 17.11 and 18.10]{Adriazola}. The window, the chain and the bound in this chapter are conditional on those inputs.
```

After

```tex
The arithmetic bound outlined here is conditional on the \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola}.
```

### PRB6 · intro_tex

Before

```tex
\ref{Y225} derives that estimate from the \hyperref[8JVG]{arithmetic bound}, and \ref{8JV5} outlines the arithmetic bound under two hypotheses of \cite{Adriazola}.
```

After

```tex
\ref{Y225} derives that estimate from the \hyperref[8JVG]{arithmetic bound}, and \ref{8JV5} outlines the arithmetic bound using the Selmer bound \ref{Y22J} under the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.
```

### Y22M · statement_tex

Before

```tex
The bound in \ref{8JUA} is an outline conditional on the two hypotheses in \ref{PRB8}.
```

After

```tex
The bound in \ref{8JUA} is an outline conditional on the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.
```

### Q7MP · statement_tex

Before

```tex
Assume the inputs of \ref{C4S2}, and use the data and notation of \ref{Q7MN} at any point $x\ge x_{\rm div}(\psi,\varepsilon)$ of an admissible window, with $x_{\rm div}$ from \ref{8JUA}.
```

After

```tex
Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Use the data and notation of \ref{Q7MN} at any point $x\ge x_{\rm div}(\psi,\varepsilon)$ of an admissible window, with $x_{\rm div}$ from \ref{8JUA}.
```

### Q7MP · body_tex

Before

```tex
These are the two finite-place estimates in \ref{8JV2}, supplied by \cite[Definition 18.9(K1) and Hypotheses 17.11 and 18.10]{Adriazola} through \ref{C4S2}. The cohomological input is recorded in \ref{8JU8}, and \ref{8JUA} uses the estimates in the comparison.
```

After

```tex
The \hyperref[Y22K]{chain-record hypothesis} and \ref{C4S2} supply the record satisfying the two finite-place estimates of \cite[Definition 18.9(K1)]{Adriazola} in \ref{8JV2}. The bound \ref{8JU8} follows from the Selmer theorem \ref{Y22J}. The comparison in \ref{8JUA} uses these estimates.
```

### Q7MQ · body_tex

Before

```tex
The size input of \ref{8JV2} is \cite[Definition 18.9(K4)]{Adriazola} for the record supplied by \ref{C4S2} under \cite[Hypotheses 17.11 and 18.10]{Adriazola}.
```

After

```tex
The size inequality in \ref{8JV2} is \cite[Definition 18.9(K4)]{Adriazola} for the record supplied by \ref{C4S2} under the \hyperref[Y22K]{chain-record hypothesis}.
```

### 8JVG · body_tex

Before

```tex
The arithmetic argument is outlined in \ref{8JV5} under the inputs of \ref{C4S2}, which also specifies $\varepsilon_0(\psi)$.
```

After

```tex
The arithmetic argument is outlined in \ref{8JV5} under the \hyperref[Y22K]{chain-record hypothesis}, with $\varepsilon_0(\psi)$ as in \ref{C4S2}.
```

### Y22Q · statement_tex

Before

```tex
The \hyperref[8JU8]{cohomological length bound} is a local divisibility input upstream of the record (see \cite[Section 4]{Outline}).
```

After

```tex
The local divisibility argument uses the \hyperref[8JU8]{cohomological length bound} from \ref{Y22J}. See \cite[Section 4]{Outline}.
```

### S2D7 · statement_tex

Before

```tex
Assume \ref{Y22J} for one primitive character $\psi$ of conductor $N_0$. Assume that for every real $0<\varepsilon<1/52$ and $J\ge1$ there are arbitrarily large real $X$ with a \hyperref[S2C2]{window pair} at scale $X^{1/J}$. Then for every such $\varepsilon$ there are
```

After

```tex
Fix a primitive Dirichlet character $\psi$ of conductor $N_0$. For every real $0<\varepsilon<1/52$ there are
```

### S2D7 · body_tex

Before

```tex
Choose unbounded $X\ge X_0$ with a window pair $(q_x,d_x)$ and take $x$ to be the left endpoint of the window supplied by \ref{Y22J}.
```

After

```tex
The prime choices in the proof of \cite[Proposition 18.4]{Adriazola} give a \hyperref[S2C2]{window pair} at every sufficiently large scale $X^{1/J}$. For each such real $X\ge X_0$, take $x$ to be the left endpoint of the window supplied by \ref{Y22J} and denote the pair by $(q_x,d_x)$.
```

### S2E4 · title

Before

```tex
The input cutoff and the cutoff used in the book
```

After

```tex
The two cutoffs in the Selmer bound
```

### S2E4 · statement_tex

Before

```tex
Specializing its field to the one in \ref{Y22J} and taking increasing finite prime sets gives the bound of Hypothesis 17.11, with the group identification of \ref{S2B6}.
```

After

```tex
Specializing to the field of \ref{Y22J} and taking increasing finite prime sets gives the theorem in its written form \cite[Hypothesis 17.11]{Adriazola}, with the group identification of \ref{S2B6}.
```

### S2E4 · statement_tex

Before

```tex
If $W_0$ is the input window base, the new base is $Y=kW_0$.
```

After

```tex
For a window $[W_0,W_0^2]$ of \ref{Y22J}, the new base is $Y=kW_0$.
```

### S2E9 · statement_tex

Before

```tex
The written account assumes Hypothesis 17.11 and gives the reduction in \ref{S2C7}, leaving (I) and (II) unproved there. The derivation recorded in \cite[Theorems 6.4, 6.13 and 6.18]{LeanBlueprint} obtains the window inequality through the count and automorphy theorems. As a result, the statement used in \ref{Y22J} has a formal proof.
```

After

```tex
The Selmer bound \ref{Y22J} is proved in the Lean development. The proof in \cite[Theorem 6.4]{LeanBlueprint} obtains the window inequality using the count and automorphy theorems. The written account formulates the inequality as \cite[Hypothesis 17.11]{Adriazola} and gives the reduction to (I) and (II) in \ref{S2C7}.
```

## Full new and revised TeX

### EC22 · The Legendre symbol

Section S225. Unlisted.

```tex
Let $q$ be an odd prime. The Legendre symbol $\left(\frac{\cdot}{q}\right)\colon\Z\longrightarrow\{0,1,-1\}$ is given, for $a\in\Z$, by
\begin{align*}
\left(\frac aq\right)&=0 && q\mid a,\\
\left(\frac aq\right)&=1 && q\nmid a\text{ and }b^2\equiv a\pmod q\text{ for some }b\in\Z,\\
\left(\frac aq\right)&=-1 && q\nmid a\text{ and }b^2\not\equiv a\pmod q\text{ for every }b\in\Z.
\end{align*}
```

### EC2C · The Kronecker–Weber theorem

Section S225. Unlisted.

```tex
Let $E/\Q$ be a finite abelian extension in $\C$. There is an integer $m\ge1$ with
$$
E\subseteq\Q(\mu_m),\qquad \mu_m=\left\{z\in\C\;\middle|\;z^m=1\right\}.
$$
See \cite[Chapter 14]{WashingtonCyclotomic}.
```

### EC23 · The conductor of an abelian field

Section S225. Unlisted.

```tex
For a finite abelian extension $E/\Q$ in $\C$, use the cyclotomic fields of the \hyperref[EC2C]{Kronecker--Weber theorem}. The conductor is
$$
\operatorname{cond}(E)=\min\left\{m\in\Z_{\ge1}\;\middle|\;E\subseteq\Q(\mu_m)\right\}.
$$
```

### EC24 · The quadratic character modulo three

Section S225. Listed.

```tex
Modulo $3$, both units have square $1$. Thus the \hyperref[EC22]{Legendre symbol} has values
$$
\left(\frac{0}{3}\right)=0,\qquad
\left(\frac{1}{3}\right)=1,\qquad
\left(\frac{2}{3}\right)=-1.
$$
The kernel of the symbol on $(\Z/3\Z)^\times$ is $\{1\}$. Its fixed field in $\Q(\mu_3)$ is the full quadratic field $\Q(\mu_3)$, with \hyperref[EC23]{conductor} $3$ because $\Q(\mu_1)=\Q(\mu_2)=\Q$.
```

### EC25 · Generalized Bernoulli numbers

Section S225. Unlisted.

```tex
Let $K$ be a field of characteristic zero, $f\ge1$ an integer and $\chi\colon(\Z/f\Z)^\times\longrightarrow K^\times$ a Dirichlet character modulo $f$, extended periodically to $\Z$ and by zero on nonunits. For integers $n\ge0$, the generalized Bernoulli numbers $B_{n,\chi}\in K$ are given by the formal power series
$$
\sum_{a=1}^{f}\chi(a)\frac{te^{at}}{e^{ft}-1}
=\sum_{n\ge0}B_{n,\chi}\frac{t^n}{n!}.
$$
For each integer $j\ge1$ the ordinary even Bernoulli number is $B_{2j}=B_{2j,\mathbf{1}}$, with $\mathbf{1}$ the trivial character modulo $1$. See \cite[Chapters 4 and 5]{WashingtonCyclotomic}.
```

### EC2B · A Bernoulli number for the character modulo three

Section S225. Unlisted.

```tex
For $\chi(a)=\left(\frac a3\right)$ of \ref{EC24}, the series defining the \hyperref[EC25]{generalized Bernoulli numbers} starts with
$$
\frac{t(e^t-e^{2t})}{e^{3t}-1}=-\tfrac13 t+O(t^2),
\qquad B_{0,\chi}=0,\quad B_{1,\chi}=-\tfrac13.
$$
```

### EC26 · Stickelberger's theorem

Section S225. Listed.

```tex
Let $m\ge2$ be an integer, $F=\Q(\mu_m)$ and $G=\operatorname{Gal}(F/\Q)$. For integers $a$ prime to $m$ let $\sigma_a\in G$ act by $\sigma_a(\zeta)=\zeta^a$ on $\mu_m$. Define the Stickelberger element $\theta_m$ and the Stickelberger ideal $I_m$ by
\begin{align*}
\theta_m&=\frac1m\sum_{\substack{1\le a\le m\\(a,m)=1}}a\,\sigma_a^{-1}\in\Q[G],\\
I_m&=\Z[G]\cap\theta_m\Z[G].
\end{align*}
For the \hyperref[S2BE]{ideal class group} $\operatorname{Cl}(F)$, Stickelberger's theorem gives
$$
I_m\cdot\operatorname{Cl}(F)=0.
$$
See \cite[Chapters 6 and 15]{WashingtonCyclotomic}.
```

### EC27 · Finite-level consequence of the cyclotomic Main Conjecture

Section S225. Listed.

```tex
Let $\ell$ be an odd prime and $k$ an even integer with $2\le k\le\ell-3$. Use the eigenspaces of \ref{S2BE}, so $\sigma_a$ acts on $A_\ell(\omega^{1-k})$ by $\omega(a)^{1-k}$. Use the \hyperref[EC25]{generalized Bernoulli number} of the inverse character $\omega^{k-1}$ modulo $\ell$, with values in $\Q_\ell$. The finite-level formula from the Main Conjecture of \cite{MazurWiles} is
$$
|A_\ell(\omega^{1-k})|=|B_{1,\omega^{k-1}}|_\ell^{-1},
$$
where $|\ell|_\ell=\ell^{-1}$. With the ordinary even Bernoulli number $B_k$ of \ref{EC25}, one has
$$
B_{1,\omega^{k-1}}\equiv\frac{B_k}{k}\pmod{\ell\Z_\ell}.
$$
In particular $A_\ell(\omega^{1-k})\ne0$ if and only if $B_k/k\in\ell\Z_\ell$. See \cite[Chapters 6, 13 and 15]{WashingtonCyclotomic}.
```

### EC28 · Euler systems and Kolyvagin's Gauss sums

Section S225. Listed.

```tex
A Gauss sum over a finite field $\mathbb F$ has the form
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
where $\sigma_p$ acts by $\zeta_n\mapsto\zeta_n^p$. Kolyvagin derives relations on ideal classes from such systems. Washington presents Rubin's proof of the cyclotomic Main Conjecture using cyclotomic units \cite[Chapter 15]{WashingtonCyclotomic}. For the minus bound of \ref{S2C6}, the route described in \cite[after Theorem 17.12]{Adriazola} uses Kolyvagin's system built from Gauss sums together with \ref{EC26}.
```

### EC29 · A perfect form and a non-perfect form in dimension two

Section S226. Listed.

```tex
In the notation of \ref{S2D4}, for $Q(x,y)=x^2+xy+y^2$ we have
$$
\min Q=1,\qquad S(Q)=\{\pm(1,0),\,\pm(0,1),\,\pm(1,-1)\}.
$$
The equations for $Q'(x,y)=ax^2+bxy+cy^2$ on $S(Q)$ are
$$
a=1,\qquad c=1,\qquad a-b+c=1.
$$
They give $b=1$, so $Q$ is perfect.

For $Q_0(x,y)=x^2+y^2$ we have $\min Q_0=1$ and $S(Q_0)=\{\pm(1,0),\,\pm(0,1)\}$. The equations are $a=c=1$. Every form $x^2+bxy+y^2$ with $|b|<1$ has minimum $1$ and these same minimal vectors. Indeed, for nonzero integers $x,y$ its value is at least $(1-|b|/2)(x^2+y^2)>1$. Thus $Q_0$ is not perfect.
```

### EC2A · Voronoi cells and equivalence of forms

Section S226. Unlisted.

```tex
Let $d\ge1$ be an integer and $Q$ a \hyperref[S2D4]{perfect form} on $\R^d$. The cone of $Q$ in Voronoi's decomposition is
$$
\left\{\sum_{v\in S(Q)}t_v vv^{\mathsf T}\;\middle|\;t_v\in\R_{\ge0}\text{ for }v\in S(Q)\right\}.
$$
The cones and their faces give the Voronoi cells up to positive scaling. For counting perfect forms, two forms $Q,Q'$ are equivalent if
$$
Q'(x)=uQ(Ax)\quad(x\in\R^d)
\qquad\text{for some }u\in\R_{>0},\ A\in\operatorname{GL}_d(\Z).
$$
See \cite{VanWoerden}.
```

### 8JU3 · section intro_tex

```tex
The Selmer bound \ref{Y22J} gives the cohomological estimate for admissible data on the common window of \ref{C4S2}. The cohomological lengths in \ref{8JU8} control the loss in divisibility. The \hyperref[Y22K]{chain-record hypothesis} supplies the error exponents of \ref{8JV2} for the lattice comparison.

The auxiliary field has group $B$ with the two quadratic bits of \ref{8JVP}. The arithmetic construction supplies the shifts $T$ and columns $T_2$ with the proportions and density used for \ref{8JVE}. It also imposes the orbit restrictions used in the divisibility argument. See \cite[Sections 5.7--5.8 and 18.1]{Adriazola}.
```

### 8JV5 · section intro_tex

```tex
If $45$ divides a nonzero integer $D$, an upper bound on $|D|$ limits the prime powers that can divide it. In \ref{Y224} we use this observation to explain the lattice comparison.

The Selmer bound \ref{Y22J} and the \hyperref[Y22K]{chain-record hypothesis} give the data at each point of the common window in \ref{C4S2}. The chain of theta lifts gives the scales and weights in \ref{C4W2}. We bound the centered count $\Delta_u$ for every $u\in A_0$ in \ref{8JUA}, then normalize to obtain $D_\psi(x)\le20x^{1/2+\eta}$ in \ref{8JVG}.

The arithmetic bound outlined here is conditional on the \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola}.
```

### PRB6 · section intro_tex

```tex
The deduction of GRH in Chapter 1 is complete once the \hyperref[8JK2]{interval estimate} holds. \ref{Y225} derives that estimate from the \hyperref[8JVG]{arithmetic bound}, and \ref{8JV5} outlines the arithmetic bound using the Selmer bound \ref{Y22J} under the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.
```

### 8JU8 · result statement_tex

```tex
Take a window $[Y,Y^{3/2}]$ of \ref{C4S2}. For every real $x\in[Y,Y^{3/2}]$, use the admissible data chosen there at $x$. Let the auxiliary field be \hyperref[S2C2]{$E=E(\psi,e(x),q,d)$} of \cite[Definition 17.10]{Adriazola}. For a prime $\ell$, let $S_\ell$ be the set of finite places of $E$ above $\ell$, and let $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)$ for the \hyperref[S2B4]{maximal extension $E_{S_\ell}$ of $E$ unramified outside $S_\ell$}. Write $E_v$ for the completion of $E$ at $v\in S_\ell$. For every integer $r\ge1$, the group \hyperref[EA22]{$S_{\ell,r}(E)$} is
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
$$
```

### S2C2 · result statement_tex

```tex
Let $\psi$ be a primitive Dirichlet character of conductor $N_0$, let $0<\varepsilon<1/52$ and $U\ge2$ be real, and let $e\ge0$ be an integer. A window pair $(q,d)$ at scale $U$ is a pair of primes satisfying
\begin{align*}
q&\equiv3\pmod8, & \tfrac12 U^{\varepsilon/5}&<\ln q\le U^{\varepsilon/5},\\
d&\equiv7\pmod{16}, & \tfrac12 U^{\varepsilon/5}(\ln U)^2&<\ln d\le U^{\varepsilon/5}(\ln U)^2,\\
q&\mid d+1, & p&\mid d+1\quad(p\le U^{\varepsilon/5}\text{ an odd prime}).
\end{align*}
For odd primes $q,d$, put $N=\operatorname{lcm}(2^{e+2},N_0,q,d)$. Let $\left(\frac aq\right)$ and $\left(\frac ad\right)$ be the \hyperref[EC22]{Legendre symbols} at $q$ and $d$. The field $E(\psi,e,q,d)$ is the subfield of $\Q(\mu_N)$ fixed by classes $a\in(\Z/N\Z)^\times$ satisfying
$$
a\equiv\pm1\pmod{2^{e+2}},\qquad \psi(a)=1,\qquad
\left(\frac a q\right)=\left(\frac a d\right)=1.
$$
For $E=E(\psi,e,q,d)$, write $f=\operatorname{cond}(E)$ for its \hyperref[EC23]{conductor} and $n=[E:\Q]$ for its degree. These are the data of \cite[Definitions 17.9 and 17.10]{Adriazola}.
```

### S2C8 · result statement_tex

```tex
For the minus part in \ref{S2C6}, \ref{EC26} gives annihilation relations on cyclotomic ideal classes. The finite-level Main Conjecture in \ref{EC27} illustrates how the order of an odd class-group eigenspace is measured by a \hyperref[EC25]{generalized Bernoulli number}. For an explicit coefficient of the defining series, see \ref{EC2B}.

In the cyclotomic tower the Main Conjecture relates the class groups to an $\ell$-adic $L$-function. The vanishing of the Iwasawa $\mu$-invariant removes the term proportional to the layer degree in the valuation of the class number \cite[Chapter 13]{WashingtonCyclotomic}. See also \cite{MazurWiles,Wiles,FerreroWashington} for the general results discussed in \cite[after Theorem 17.12]{Adriazola}. Adriazola describes the use of the \hyperref[EC28]{Gauss-sum system} in the minus bound. The blueprint states the resulting cohomological bound in terms of Bernoulli valuations in \cite[Proposition 6.7]{LeanBlueprint}.
```

### S2D4 · result title

```tex
Perfect forms
```

### S2D4 · result statement_tex

```tex
Let $d\ge1$ be an integer and $Q$ a positive definite quadratic form on $\R^d$. Its lattice minimum and set of minimal vectors are
$$
\min Q=\min_{v\in\Z^d\setminus\{0\}}Q(v),\qquad
S(Q)=\left\{v\in\Z^d\setminus\{0\}\;\middle|\;Q(v)=\min Q\right\}.
$$
The form $Q$ is perfect if every positive definite quadratic form $Q'$ on $\R^d$ satisfies
$$
\left[\min Q'=\min Q\text{ and }Q'(v)=\min Q\text{ for every }v\in S(Q)\right]
\ \Longrightarrow\ Q'=Q.
$$
See \cite{VanWoerden}.
```

### S2D5 · result statement_tex

```tex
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
Kurihara obtains the twist $2$ through $K_4(\Z)=0$. Soulé and de la Torre Durán estimate torsion from cells in the \hyperref[EC2A]{Voronoi complex}. See \cite{Kurihara,SouleVandiver,DeLaTorreDuran}.

Let $p_d$ be the number of perfect forms in dimension $d$ up to the equivalence in \ref{EC2A}. The bound cited in the comparison is Van Woerden's upper bound. His paper also records Bacher's exponential lower bound. In asymptotic notation these give
$$
\exp(\Omega(d))\le p_d\le\exp(O(d^2\ln d)).
$$
A uniform estimate that pays for every perfect form already pays a superpolynomial cost, even before accounting for all the faces. The polynomial target in (V) calls for more than counting all those cells. See \cite[Introduction and Section 3]{VanWoerden}.
```

### Y22J · result title

```tex
The Selmer bound
```

### Y22J · result statement_tex

```tex
For every primitive Dirichlet character $\psi$, every real $0<\varepsilon<1/52$, and every function $e\colon[1,\infty)\longrightarrow\Z_{\ge0}$ with $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property. For every real $X\ge X_0$ and every \hyperref[S2C2]{window pair} $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds. At every real $x$ in the window let $E=E(\psi,e(x),q,d)$ be the fixed field of \cite[Definition 17.10]{Adriazola}, with Galois group $B$ in the notation of \ref{8JVP}, and set $s=\lfloor x^{401}\rfloor$. The groups \hyperref[EA22]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and
\[
\sum_{\ell}(\ln\ell)\sum_{1\le r<s}
  \operatorname{length}_{\Z_\ell}S_{\ell,r}(E)
\le \exp\bigl(\tfrac12 x^\varepsilon\bigr)=\sqrt b .
\]
Here $b=\exp(x^\varepsilon)$. The formal result is \cite[Theorem 6.4]{LeanBlueprint}. The written form of the bound is \cite[Hypothesis 17.11]{Adriazola}.
```

### Y22K · result title

```tex
The chain-record hypothesis
```

### Y22K · result statement_tex

```tex
A chain record is the data in \cite[Definition 18.9]{Adriazola}: a finite family of auxiliary primes, Hermitian lattices with period-map height bounds, the top lattice, and local terms and slope parameters satisfying (K1)--(K8). In particular it records the gain $\Gamma$, the index loss $I$, and the inequalities with error exponents $e_D,e_L$ in \ref{8JV2}.

The assertion is that there are absolute real $e_D,e_L\ge0$, with $e_D=2$, $e_L=0$ permitted, such that the following holds. For every primitive $\psi$ there is a real $0<\varepsilon_0(\psi)\le1/52$. For every real $0<\varepsilon<\varepsilon_0(\psi)$ and every real $J\ge2$ there are real $C_*\ge1$, $C_H\ge0$ and $x_1\ge3$. At each real $x\ge x_1$ at which admissible data for a given window and base exist for this $J$, there is a choice of admissible data and scale and top weights for that same window and base. For this choice and each $u\in A_0$, every choice of the nodes in \ref{C4W2} from Proposition 18.7 admits a chain record with these constants and exponents. See \cite[Definition 18.1, Proposition 18.7 and Hypothesis 18.10]{Adriazola}.
```

### PRB8 · result title

```tex
The chain-record hypothesis
```

### PRB8 · result statement_tex

```tex
The \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola} holds.
```

### PRB9 · result title

```tex
What the chain-record hypothesis gives
```

### PRB9 · result statement_tex

```tex
The Selmer bound is \ref{Y22J}. Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Then \ref{C4S2} supplies windows with admissible chains, \ref{8JV5} outlines the \hyperref[8JVG]{arithmetic bound}, \ref{8JVJ} turns it into the \hyperref[8JK2]{interval estimate}, and \ref{8JR6} gives GRH. The arithmetic chapter follows \cite{Outline} and \cite{Adriazola}; a complete written proof of its steps, from \ref{C4S2} to \ref{8JUF}, is also open.
```

### C4S2 · result statement_tex

```tex
Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. For each primitive $\psi$, let $0<\varepsilon_0(\psi)\le1/52$ be the bound $\varepsilon_1$ of Hypothesis 18.10. For each real $0<\varepsilon<\varepsilon_0(\psi)$ there are real numbers $J=J(\psi,\varepsilon)\ge2$ and $x_{\rm chain}=x_{\rm chain}(\psi,\varepsilon)\ge3$, depending only on $\psi,\varepsilon$, such that for every real $Y_0\ge3$ there is a window $[Y,Y^{3/2}]$ with $Y\ge\max(Y_0,x_{\rm chain})$ and a common base $3\le Y_{\rm base}\le Y$ with $Y^2\le Y_{\rm base}^J$. At each real $x$ in this window there are data as in \cite[Definitions 6.1 and 18.1]{Adriazola}, including primes meeting \ref{8JU7} at this base, a tower with $x^{2+8\varepsilon}\le n=|A|\le2x^{2+8\varepsilon}$, and the sets $T,T_2$ satisfying the coset and density conditions in \ref{8JVE}. The cohomological bound for these data is \ref{8JU8}. The data admit \hyperref[Y22K]{chain records} with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}. The choice of admissible data with these records is made at each $x$.
```

### Y22M · result statement_tex

```tex
The two bounds in the lattice comparison of \ref{Q7MP}--\ref{Q7MR} meet at the \hyperref[F22A]{divisibility gain} $\Gamma$. In \ref{Y22N}, local divisibility bounds $\Gamma$ from below by the sum of the weighted counts, up to an allowance for the prime powers the local argument misses.

On the size side, the lattice $N_u$ is built by rescaling a sublattice of the base lattice at each finite place, that is, at each prime of the coefficient field. In the slope comparison with the base lattice, $\Gamma$ is the increase from divisibility. The remaining colength, which measures what was lost in passing to the sublattice, reduces the slope. The comparison also tracks local terms at twisted places and rounding of the rescaling exponents \cite[(3.2) and Section 12.4, Theorem 12.21]{Adriazola}. The slope and height comparison in \ref{Y22P} bounds $\Gamma$ from above. The matching in \ref{8JUC} gives the sum of the real main terms and the auxiliary-prime counting allowance on that side.

Subtracting the main terms leaves the centered sum $\Delta_u$ bounded above by the combined allowances $E_{\rm err}$ of \ref{Y22Q}. The bound in \ref{8JUA} is an outline conditional on the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.
```

### Q7MP · result statement_tex

```tex
Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Use the data and notation of \ref{Q7MN} at any point $x\ge x_{\rm div}(\psi,\varepsilon)$ of an admissible window, with $x_{\rm div}$ from \ref{8JUA}. Use the nonnegative error exponent $e_L$ and the index loss $I$ of \ref{8JV2}. The chain record supplies a constant $C>0$, uniform in $x$ and $u_0$ for fixed $\psi,\varepsilon$, with
\[
L_{\rm div}=C Q x^{e_L\varepsilon},\qquad
S_*-L_{\rm div}\le\Gamma,\qquad 0\le I\le L_{\rm div}.
\]
```

### Y22Q · result statement_tex

```tex
Use the data of \ref{Y22N} and fix one chain record for each $u\in A_0$. For a record with constants $C_*,C_H$ and auxiliary-prime index set $\mathcal W$, use $a_E=\upsilon=xb$, $\Lambda=\Lambda_{\upsilon}$, $X''=xnX'$, $L_\varepsilon=x^\varepsilon$, and $A_*$ from \ref{8JUC}. Take $h,n,m,k,b,B_0,N_c,e_D,e_L$ from \ref{8JV2} and $b',X'$ from \ref{8JVK}. The seven nonnegative allowances of \cite[Section 18.4]{Adriazola} for this record are
\begin{align*}
e_1&=C_*hmb x^{e_L\varepsilon},\\
e_2&=C_*^2 hmb x^{e_L\varepsilon}
     +C_*^2hm^2(a_E/k+b')L_\varepsilon+C_*X''+1,\\
K_F&=C_*h a_E\Lambda(3+m/k)+4C_*mB_0+C_* A_*\ln k,\qquad U=K_F+e_2,\\
e_3&=\ln|\mathcal W|+8\ln(1+x^{C_H})(U+b)+12b,\\
e_4&=C_*h a_E\Lambda+C_*m(B_0+N_c)x^{e_D\varepsilon},\\
e_5&=C_*mB_0,\\
e_6&=C_*\Lambda(1+m^2/k),\qquad e_7=C_*h a_E\Lambda(1+m/k).
\end{align*}
Here $e_1$ allows for the prime-power counting shortfall, $e_2$ for the quotient-lattice loss including the contribution bounded using $I$, and $e_3$ for the mean-slope loss, which includes the effect of rank compression (\hyperref[8JUB]{period matrices}). The term $e_4$ allows for the top covolume and period-map heights, $e_5$ for the local terms at twisted places, $A_*e_6$ for counting the auxiliary primes used in the comparison, and $e_7$ for the base-lattice slope. The local divisibility argument uses the \hyperref[8JU8]{cohomological length bound} from \ref{Y22J}. See \cite[Section 4]{Outline}.

The error for a fixed record is $e_1+e_2+e_3+e_4+e_5+A_*e_6+e_7$. Define the common error $E_{\rm err}$ to be the maximum of these sums over $u\in A_0$.
```

### S2D7 · result statement_tex

```tex
Fix a primitive Dirichlet character $\psi$ of conductor $N_0$. For every real $0<\varepsilon<1/52$ there are arbitrarily large real $x$ and primes $q_x,d_x$ such that, with $T=\lfloor x^{401}\rfloor$, every finite set $P$ of odd primes $\ell\nmid N_0q_xd_x$ satisfies
$$
\sum_{\ell\in P}\sum_{\substack{1\le r<T\\(\ell-1)\nmid r}}\ln|S_{\ell,r}(\Q)|
\le \exp(\tfrac12x^\varepsilon).
$$
For every real $\delta>0$ there are arbitrarily large integers $T$ at which the \hyperref[S2D6]{product} $P(T)$, with the two primes chosen at $T$, satisfies $\ln\ln P(T)\le T^\delta$ whenever $P(T)>1$.
```

### S2E4 · result title

```tex
The two cutoffs in the Selmer bound
```

### S2E4 · result statement_tex

```tex
In \cite[Theorem 6.4]{LeanBlueprint}, \texttt{UpperTheory.Top.VWin} is the proposition $\forall\psi,\ \operatorname{VWinAt}(\psi,401)$, in \texttt{CharacterBoxes/ExistsPageN.lean}. Specializing to the field of \ref{Y22J} and taking increasing finite prime sets gives the theorem in its written form \cite[Hypothesis 17.11]{Adriazola}, with the group identification of \ref{S2B6}. The domains of the exponent functions agree by extending $e(x)$ arbitrarily for $x<1$. Both statements and \ref{Y22J} use
$$
t=\lfloor x^{401}\rfloor,\qquad \sqrt{\exp(x^\varepsilon)}=\exp(\tfrac12 x^\varepsilon).
$$
The admissible field in \ref{8JU8} uses the tower normalization in \ref{C4S2}. In \cite[Proposition 18.3]{Adriazola} this has the form $x^\alpha\le c_*2^{e(x)}\le2x^\alpha$ with $\alpha=2+8\varepsilon$ and an integer $c_*\ge1$ fixed for the character. Set $k=c_*^{1/\alpha}$ and $y=x/k$. For sufficiently large $y$,
\begin{alignat*}{2}
y^\alpha&\le2^{e(ky)}\le2y^\alpha &&\qquad\text{by }k^\alpha=c_*,\\
\lfloor x^{400}\rfloor&\le\lfloor y^{401}\rfloor &&\qquad\text{by }k^{400}\le y,\\
\exp(\tfrac12 y^\varepsilon)&\le\exp(\tfrac12 x^\varepsilon) &&\qquad\text{by }y\le x.
\end{alignat*}
For a window $[W_0,W_0^2]$ of \ref{Y22J}, the new base is $Y=kW_0$. On $x\in[Y,Y^{3/2}]$ the scale $x/k$ lies in $[W_0,W_0^2]$ once $W_0\ge k$, since its upper endpoint is $k^{1/2}W_0^{3/2}$. The fixing subgroups defining the fields agree by the square conditions at $q,d$ in Proposition 18.3. Shortening the twist sum and using the last inequality gives the bound of \ref{8JU8} at scale $x$. Remark 6.5 of \cite{LeanBlueprint} describes this use of the extra power in \texttt{WinPairs.lean} and \texttt{TwistForm.lean}. It also identifies \verb|error_terms_le_sqrt_exp_rpow| in \texttt{ErrorTermsLeSqrtExpRpow.lean} as the absorption estimate giving the square-root bound.
```

### S2E9 · result statement_tex

```tex
The Selmer bound \ref{Y22J} is proved in the Lean development. The proof in \cite[Theorem 6.4]{LeanBlueprint} obtains the window inequality using the count and automorphy theorems. The written account formulates the inequality as \cite[Hypothesis 17.11]{Adriazola} and gives the reduction to (I) and (II) in \ref{S2C7}.

The blueprint distinguishes a carried input of an intermediate theorem from a premise of the final result. \texttt{Row0b} is carried into \verb|vwin_of_row| and supplied by Theorem 6.18. Base change and the fourteen named fields in \ref{S2E5} are supplied by the library. Section 6.5 calls Ferrero–Washington, $p$-adic Hodge theory and étale cohomology outside inputs, and Section 7 describes the input theorems as proved in the development, often in specialized forms. Those inputs have the scope of their formal statements. For example, Cautions 6.17 and 6.27 describe \texttt{Row0b} and \texttt{IsRecT} as using weak local compatibility, and Caution 6.15 restricts the automorphy theorem to its host data. See \cite[Cautions 6.15, 6.17 and 6.27 and Sections 6.5 and 7]{LeanBlueprint}.
```

### 8JU8 · proof body_tex

```tex
In the notation of \cite[Definition 18.1(D6) and Proposition 18.3]{Adriazola}, the groups in the statement identify with $X_\ell(E,r)$, with weight $(\ln\ell)\operatorname{length}_{\Z_\ell}X_\ell(E,r)$, by Lemma 17.4. Admissibility supplies finiteness and the bound by $\sqrt b$ at the stated cutoff. In the construction of the window in \ref{C4S2}, the bound comes from \ref{Y22J} by the rescaling in \ref{S2E4}.
```

### C4S2 · proof body_tex

```tex
Apply the Selmer bound \ref{Y22J} in the construction of admissible fields in \cite[Propositions 18.3--18.4]{Adriazola}. Put $J=J(\psi,\varepsilon)$ from Proposition 18.4, and let $x_{\rm chain}$ be the chain-record threshold of Hypothesis 18.10, increased to at least $3$. Proposition 18.4 gives admissibility on windows arbitrarily far out with $Y_{\rm base}\le Y$ and $Y^2\le Y_{\rm base}^J$. In Proposition 18.3 the field input is applied to a tower parameter at $x/\kappa$ for a fixed $\kappa\ge1$. If the cohomological interval starts at $W_0$, choose $Y=\kappa W_0$ and take $W_0\ge\kappa^3$. Then both $x$ and $x/\kappa$ belong to $[W_0,W_0^2]$ for $x\in[Y,Y^{3/2}]$. From the threshold in Proposition 18.3, $(x/\kappa)^{401}\ge x^{400}$, which supplies the required twist range after rescaling.

Above $x_{\rm chain}$, Hypothesis 18.10 supplies admissible data and weights with chain records at each point of this window, using the same $J$ and base. Definition 18.1 uses Theorems 5.10 and 5.12 at $Y_{\rm base}$ with initial conductor modulus $8N_0$ in our notation. Their box and prime-sum conditions are exactly those of \ref{8JU7} used in the Fourier argument. The exponent condition gives $Y_{\rm base}\le x\le Y_{\rm base}^J$, and the tower bound implies $n\le2x^{9/4}$. The admissible sets satisfy the stated bounds by \cite[Definition 6.1(D3)--(D4), Lemma 5.18 and Propositions 5.17 and 5.20]{Adriazola}. Those conditions include the orbit restrictions on $T$ needed in the lattice argument. The chain-record constants depend on $\psi,\varepsilon,J$. Since $J$ is fixed once $\psi,\varepsilon$ are fixed, the threshold and those constants are uniform in the window and its points.
```

### Q7MP · proof body_tex

```tex
The \hyperref[Y22K]{chain-record hypothesis} and \ref{C4S2} supply the record satisfying the two finite-place estimates of \cite[Definition 18.9(K1)]{Adriazola} in \ref{8JV2}. The bound \ref{8JU8} follows from the Selmer theorem \ref{Y22J}. The comparison in \ref{8JUA} uses these estimates.
```

### Q7MQ · proof body_tex

```tex
The size inequality in \ref{8JV2} is \cite[Definition 18.9(K4)]{Adriazola} for the record supplied by \ref{C4S2} under the \hyperref[Y22K]{chain-record hypothesis}. The comparison in \ref{8JUA} follows \cite[Section 3.1, (A2)--(A7)]{Adriazola}, with the main-term cancellation written in \ref{8JUC}. The total error is bounded in \cite[Section 18.6, Theorem A(ii)]{Adriazola}.

The appendix result \ref{KC28} shows how a lower bound of this kind for a mean slope is proved.
```

### 8JVG · proof body_tex

```tex
The arithmetic argument is outlined in \ref{8JV5} under the \hyperref[Y22K]{chain-record hypothesis}, with $\varepsilon_0(\psi)$ as in \ref{C4S2}. Apply \ref{8JUF} with requested lower bound $\max(Y_0,x_{\rm aux}(\psi,\varepsilon))$. Its data meet \ref{8JU7} and \ref{8JVE} at each point, and its bound $20x^{1/2+61\varepsilon/8}$ is at most $20x^{1/2+\eta}$ since $x\ge3$.
```

### S2D7 · proof body_tex

```tex
Take $e(x)=\lceil(2+8\varepsilon)\ln x/\ln2\rceil$ for $x\ge1$ and use the constants $J,X_0$ of \ref{Y22J}. The prime choices in the proof of \cite[Proposition 18.4]{Adriazola} give a \hyperref[S2C2]{window pair} at every sufficiently large scale $X^{1/J}$. For each such real $X\ge X_0$, take $x$ to be the left endpoint of the window supplied by \ref{Y22J} and denote the pair by $(q_x,d_x)$. Then $x\ge X^{1/J}$ tends to infinity. For $E=E(\psi,e(x),q_x,d_x)$, a prime $\ell$ in the sum is prime to the cyclotomic modulus in \ref{S2C2}. The injection in \ref{S2BA} gives finiteness and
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
```

### Y22J · new proof

```tex
The proof is the formal proof of \cite[Theorem 6.4]{LeanBlueprint}. Chapter 6, \ref{S227}, traces the proof in Lean and explains the identification with the displayed bound in \ref{S2E4}.
```
