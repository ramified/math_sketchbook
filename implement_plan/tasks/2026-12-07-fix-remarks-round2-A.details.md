# GRH remarks, round 2, Part A

The patch covers section S224 and all 22 Part A remarks listed in the spec, #54–#63 and #67–#78. The operation ID is `fix-remarks-A-2026-12-07b` and its timestamp is `2026-12-07 21:00:00`. The patch sets the remarks to `done`, and the existing trigger appends one AI message per thread when the patch is applied.

The field diagram sits in the linked remark immediately after S2B4. The arrow from the rational field denotes the inclusion for an arbitrary number field. The first listed result about Selmer groups is EA22, followed by the comparison in S2B6 after the hidden cohomology setup. The general involution decomposition comes before the cyclotomic specialization of restriction. EA2F is the next visible example after the class-group eigenspace setup.

The patch guards the section's result and proof revisions, the two settings it reads for rendering, the existing outgoing references, and the remark threads. It checks cross-part reference tags by identity so Part A can follow Part B's revisions of those targets. The checker compares out-of-scope rows against the baseline and tests both application orders in isolated SQLite restores.

## Mathematical checks and sources

- The Adriazola locators were checked against text extracted from [main.pdf](../../docs/references/main.pdf), including Definition 17.2, Lemmas 17.4 and 17.6, Propositions 17.7 and 17.13, Sections 17.2 and 17.4, and Remark 17.16. The Lean references confirm the name `shaLen`. The signed plus convention arises from the scalar action of complex conjugation on the coefficient module.
- In the restriction proof, the local groups above a place are intersections with the subgroup of the larger field. A nonzero invariant of order a power of ℓ yields a nonzero invariant of order ℓ. The mod-ℓ cyclotomic character has cyclic image of order $[E(\mu_\ell):E]$. Its $(-r)$-th power is trivial exactly when that degree divides $r$.
- The odd-prime Poitou–Tate application uses Adriazola's nontrivial mod-ℓ twist hypothesis. Over the rational field the decomposition group at ℓ surjects onto the mod-ℓ cyclotomic group. The resulting vanishing of the local degree-zero invariants of the discrete dual gives the vanishing of local degree-two cohomology of the compact coefficients. At the real place positive-degree ℓ-primary cohomology vanishes because ℓ is odd. [Milne, Arithmetic Duality Theorems, Chapter I](https://jmilne.org/math/Books/ADTnot.pdf)
- The published Weibel survey gives the odd-primary comparison in Theorem 70, the odd-prime order calculation via the Main Conjecture in Theorem 77, and the full order in Corollary 95. The survey's positive Bernoulli number at index $k$ equals $|B_{2k}|$ in the book's convention. Reducing the fractions with denominators $4k$ and $2k$ gives the same odd-prime numerator valuations. [Weibel, published Handbook survey](https://sites.math.rutgers.edu/~weibel/archive/papers-dir/KZsurvey-published.pdf)
- Washington's relative class-number table gives 3 and 37 at conductors 23 and 37. Its discussion of the real class numbers gives real parts 1 at both conductors. Masley's Table 2 independently gives these real class numbers. The checker recomputes the relative parts using the exact determinant of multiplication by the odd-character sum polynomial. [Washington, Tables §3](https://www.scribd.com/document/1057328338/Graduate-Texts-in-Mathematics-83-Lawrence-C-Washington-auth-Introduction-to-Cyclotomic-Fields-Springer-Verlag-New-York-1997), [Masley, Table 2](https://www.numdam.org/article/CM_1978__37_3_297_0.pdf#page=19)
- The checker computes the Bernoulli numbers by an exact rational recurrence, checks the factor 37 in the numerator at index 32, and reduces $1-32$ modulo 36. Washington's Chapter 15 supplies the Herbrand–Ribet implication for the character with that exponent. The full primary class group has order 37, so its nonzero eigenspace is the entire group. [Washington, Chapter 15](https://link.springer.com/chapter/10.1007/978-1-4612-1934-7_15)
- The two appended bibliography entries match the supplied reference list and the publisher or author records. The cohomology statements cite Chapter I of Neukirch–Schmidt–Wingberg. [Springer, Cohomology of Number Fields](https://link.springer.com/chapter/10.1007/978-3-540-37889-1_1), [Milne, Arithmetic Duality Theorems](https://www.jmilne.org/math/Books/adt.html)

## Tests

- `node scripts/gen-fix-remarks-A-2026-12-07b.mjs` generated 21 new results, 17 revised results, seven new or revised proofs, 74 outgoing references and 22 replies.
- `node scripts/check-fix-remarks-A-2026-12-07b.mjs` passed Part A alone and both application orders with the available Part B SQL. It checked 85 TeX blocks with zero warnings, 74 renderer-matched references, 46 operation snapshots, baseline snapshot recovery, the rebuild flag, rerun rejection, nine simulated conflicts, scoped writes, citation keys and exact arithmetic.
- `npm test` passed all 81 tests. `npm run typecheck` passed.

## Replies

| Remark | Target | `ai_reply` |
| --- | --- | --- |
| #54 | `S2B4` | Drew the four-field tower and labelled its Galois groups. The linked diagram also locates the inertia groups away from ℓ inside H. |
| #55 | `S2B6` | Added EA22 as the listed definition of S_{ℓ,r}(E), with the restriction kernel displayed before the comparison. |
| #56 | `S2B6` | S2B6 now names the group S_{ℓ,r}(E) and states the inflation isomorphism explicitly. |
| #57 | `S2B7` | Linked the term ℓ-primary to the definition of the primary part and the decomposition of a finite abelian group. |
| #58 | `S2B7` | Yes. S2B7 starts with composition series over a general ring. Over ℤℓ its simple factors are all ℤ/ℓℤ, so the previous definition is the specialization. |
| #59 | `S2BB` | Added the general involution splitting with its projectors. The application explains why its plus label uses the eigenvalue (−1)^r. |
| #60 | `S2BC` | Displayed η with domain (ℤ/Nℤ)× and codomain 𝒪×. |
| #61 | `S2BC` | Displayed X_ℓ(ℚ,r;η) as the set of cohomology classes satisfying the two restriction conditions. |
| #62 | `S2BD` | Added a linked, unlisted statement of Shapiro's lemma, with the induced module and its cohomology isomorphism. |
| #63 | `S2BE` | Linked Teichmüller to a definition with the reduction and root-of-unity conditions. |
| #67 | `S2B3` | Defined the Tate twist for every integer n. The following remark explains the negative exponent used in these groups and the corresponding dual coefficient. |
| #68 | `S2B8` | Moved the counting argument into the proof and displayed the number of contributing pairs times ln 2 bounded by ln\|A_P\|. |
| #69 | `S2B8` | The proof chooses a finite prime set containing any proposed excess of nonzero summands, which contradicts the uniform inequality. A prime set containing the finite support then attains the supremum. |
| #70 | `S2BA` | Linked the proof's use of inflation–restriction to the separate exact sequence and its source. |
| #71 | `S2BA` | Displayed the invariants M_r^{G_E} as the elements fixed by every g in G_E. |
| #72 | `S2BA` | Generalized the injection to finite Galois extensions of number fields under the invariant-vanishing criterion. The cyclotomic case follows from the mod-ℓ degree. |
| #73 | `S2BC` | Linked the ramification index to the equation ℓ𝒪 = π^e𝒪 for a uniformizer π. |
| #74 | `S2BD` | Displayed the character set 𝒳_r with its parity condition. |
| #75 | `S2BE` | Displayed the identification Δ_ℓ ≅ (ℤ/ℓℤ)× and the action σ_a(ζ)=ζ^a. |
| #76 | `S2BE` | Yes. The cyclic tensor formula proves that this is the ℓ-primary part. The following example computes the tensors for ℤ/12ℤ and the cyclotomic class groups at 23 and 37. |
| #77 | `S2BH` | Put the three cited results in separate formula statements and used them in the proof of S2BH. The order statement records Weibel's normalization and its odd-prime consequence. |
| #78 | `S2BH` | Defined the signed numerator by a formula and added the example num(B₄/4) = num(−1/120) = −1. |

## Result order

| Tag | Baseline position | Patch position | Listing |
| --- | ---: | ---: | --- |
| `S2B2` | 1 | 1 | unlisted |
| `S2B3` | 2 | 2 | listed |
| `EA23` | new | 3 | unlisted |
| `S2BK` | 3 | 4 | unlisted |
| `S2B4` | 4 | 5 | unlisted |
| `EA24` | new | 6 | unlisted |
| `S2B5` | 5 | 7 | unlisted |
| `EA22` | new | 8 | listed |
| `EA25` | new | 9 | unlisted |
| `EA26` | new | 10 | unlisted |
| `S2B6` | 6 | 11 | listed |
| `EA27` | new | 12 | unlisted |
| `S2B7` | 7 | 13 | unlisted |
| `S2B8` | 8 | 14 | listed |
| `S2B9` | 9 | 15 | listed |
| `EA28` | new | 16 | unlisted |
| `EA2N` | new | 17 | unlisted |
| `S2BB` | 11 | 18 | listed |
| `S2BA` | 10 | 19 | listed |
| `EA29` | new | 20 | unlisted |
| `S2BC` | 12 | 21 | unlisted |
| `EA2A` | new | 22 | unlisted |
| `S2BD` | 13 | 23 | listed |
| `EA2B` | new | 24 | unlisted |
| `EA2C` | new | 25 | unlisted |
| `S2BE` | 14 | 26 | unlisted |
| `EA2G` | new | 27 | unlisted |
| `EA2H` | new | 28 | unlisted |
| `EA2J` | new | 29 | unlisted |
| `EA2M` | new | 30 | unlisted |
| `EA2F` | new | 31 | listed |
| `S2BF` | 15 | 32 | listed |
| `S2BG` | 16 | 33 | listed |
| `EA2P` | new | 34 | unlisted |
| `EA2D` | new | 35 | unlisted |
| `EA2E` | new | 36 | unlisted |
| `EA2K` | new | 37 | unlisted |
| `S2BH` | 17 | 38 | listed |
| `S2BJ` | 18 | 39 | listed |

## Full new and revised TeX

### S2B3

Title

```latex
Tate twists of the ℓ-primary torsion module
```

Statement

```latex
Let $E$ be a number field and $\ell$ a prime. For any integer $n$, the Tate twist $\Q_\ell/\Z_\ell(n)$ is the discrete $\Z_\ell$-module $\Q_\ell/\Z_\ell$ with action given by the \hyperref[S2B2]{cyclotomic character} $\chi_\ell$:
$$
g\cdot u=\chi_\ell(g)^n u
\qquad(g\in G_E,\ u\in\Q_\ell/\Z_\ell(n)).
$$
For each integer $r\ge1$ put $M_r=\Q_\ell/\Z_\ell(-r)$. See the \hyperref[EA23]{sign convention used here}.

The integral twist $\Z_\ell(n)$ is the compact module $\Z_\ell$ with the same action $g\cdot u=\chi_\ell(g)^n u$.
```

### EA23

Title

```latex
The sign of the twist
```

Statement

```latex
The groups in \ref{8JU8}, \cite[Definition 17.2]{Adriazola}, and Lean's \texttt{shaLen} in \ref{S227} use $\Q_\ell/\Z_\ell(-r)$ because this is the dual coefficient for $\Z_\ell(1+r)$-cohomology in \ref{EA2D}, used in \ref{S2BH}.
```

### S2B4

Title

```latex
The Galois group with restricted ramification
```

Statement

```latex
Let $E$ be a number field, $\ell$ a prime and $S_\ell$ the set of finite places of $E$ above $\ell$. Let $H$ be the closed normal subgroup of $G_E=\operatorname{Gal}(\overline E/E)$ generated by the \hyperref[S2BK]{inertia groups} $I_v$ for all finite places $v\notin S_\ell$. Put
$$
E_{S_\ell}=\overline E^H,\qquad
G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)\cong G_E/H.
$$
The field $E_{S_\ell}$ is the maximal extension of $E$ unramified at all finite places outside $S_\ell$. See the \hyperref[EA24]{field tower}.
```

### EA24

Title

```latex
The field tower for restricted ramification
```

Statement

```latex
Use \ref{S2B4}. The bottom field is $\Q$, $E$ is the given number field, $E_{S_\ell}$ is its maximal extension unramified at finite places away from $\ell$, and $\overline E$ is an algebraic closure of $E$.
\begin{tikzcd}
\Q \ar[r,hook] &
E \ar[r,hook,"G_{E,S_\ell}"] \ar[rr,hook,bend right=22,"G_E"'] &
E_{S_\ell} \ar[r,hook,"H"] & \overline E
\end{tikzcd}
The labels are $G_E=\operatorname{Gal}(\overline E/E)$, $H=\operatorname{Gal}(\overline E/E_{S_\ell})$ and $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)\cong G_E/H$. For each finite $v\notin S_\ell$, the \hyperref[S2BK]{inertia group} $I_v$ lies in $H$.
```

### EA22

Title

```latex
The groups $S_{\ell,r}(E)$
```

Statement

```latex
Let $E$ be a number field, $\ell$ a prime and $r\ge1$ an integer. Use the \hyperref[S2B3]{Tate twist} $M_r$, the \hyperref[S2B4]{restricted Galois group} $G_{E,S_\ell}$ and \hyperref[S2B5]{continuous first cohomology}. The action on $M_r$ factors through $G_{E,S_\ell}$. With $E_v$ the \hyperref[S2BK]{completion} at $v$, define
$$
S_{\ell,r}(E)=\ker\left(
 H^1(G_{E,S_\ell},M_r)
 \xrightarrow{\;(\operatorname{res}_v)_{v\mid\ell}\;}
 \prod_{v\mid\ell}H^1(E_v,M_r)
\right).
$$
Here $\operatorname{res}_v$ is restriction along $G_{E_v}\longrightarrow G_{E,S_\ell}$ for a choice of place over $v$.
```

### EA25

Title

```latex
Invariants of a group action
```

Statement

```latex
Let $G$ act on a module $M$ by module automorphisms. The invariants are the submodule
$$
M^G=\left\{u\in M\;\middle|\;g\cdot u=u\text{ for all }g\in G\right\}.
$$
For $G=G_E$ and $M=M_r$ as in \ref{S2B3}, this gives
$$
M_r^{G_E}=\left\{u\in M_r\;\middle|\;g\cdot u=u\text{ for all }g\in G_E\right\}.
$$
```

### EA26

Title

```latex
The inflation–restriction sequence
```

Statement

```latex
Let $G$ be a profinite group, $N\triangleleft G$ a closed normal subgroup and $M$ a discrete continuous $G$-module. Use the \hyperref[EA25]{invariants} $M^N$. For $g\in G$, the action on $H^1(N,M)$ is
$$
g\cdot[a]=[h\longmapsto g\cdot a(g^{-1}hg)]\qquad(h\in N).
$$
It factors through $G/N$. The following sequence is exact:
$$
0\longrightarrow H^1(G/N,M^N)
\xrightarrow{\operatorname{inf}} H^1(G,M)
\xrightarrow{\operatorname{res}} H^1(N,M)^{G/N}.
$$
Inflation pulls cocycles back along $G\longrightarrow G/N$, and restriction evaluates them on $N$. \cite[Chapter I]{NeukirchSchmidtWingberg}
```

### S2B6

Title

```latex
Comparison with Adriazola's groups
```

Statement

```latex
Let $E$ be a number field, $\ell$ a prime and $r\ge1$ an integer. Inflation identifies the \hyperref[EA22]{group $S_{\ell,r}(E)$} with the group $X_\ell(E,r)$ in \cite[Definition 17.2 and Lemma 17.4]{Adriazola}:
$$
\operatorname{inf}\colon S_{\ell,r}(E)\xrightarrow{\;\sim\;} X_\ell(E,r).
$$
With the \hyperref[S2BK]{decomposition and inertia groups} of $E$, the target is
$$
X_\ell(E,r)=
\left\{a\in H^1(G_E,M_r)\;\middle|\;
\begin{array}{ll}
\operatorname{res}_{D_v}(a)=0 & (v\mid\ell),\\
\operatorname{res}_{I_v}(a)=0 & (v\text{ finite})
\end{array}\right\}.
$$
```

Proof

```latex
The cyclotomic action on $M_r$ is unramified away from $\ell$, so $H$ from \ref{S2B4} acts trivially. By \hyperref[EA26]{inflation–restriction}, inflation identifies $H^1(G_{E,S_\ell},M_r)$ with the kernel of restriction to $H$. A restricted cocycle on $H$ is a continuous homomorphism, and its vanishing on the $I_v$ for $v\nmid\ell$ gives vanishing on their closed normal span by conjugation equivariance. The conditions at $v\mid\ell$ are exactly those of \ref{EA22}, since restriction to $D_v$ implies restriction to $I_v\subseteq D_v$.
```

### EA27

Title

```latex
Primary parts of abelian groups
```

Statement

```latex
For an abelian group $A$ and a prime $\ell$, the $\ell$-primary part is
$$
A_\ell=\left\{a\in A\;\middle|\;\ell^j a=0\text{ for some integer }j\ge0\right\}.
$$
The group $A$ is $\ell$-primary if $A=A_\ell$. For finite abelian $A$,
$$
A=\bigoplus_{\ell\ \mathrm{prime}} A_\ell .
$$
For finite $\ell$-primary $A$ killed by $\ell^j$, its natural $\Z_\ell$-action is through $\Z_\ell\longrightarrow\Z/\ell^j\Z$. See \hyperref[S2B9]{the example at $2$ and $3$}.
```

### S2B7

Title

```latex
Length of a module
```

Statement

```latex
Let $R$ be a ring with identity and $M$ an $R$-module. A simple module is a nonzero module whose only submodules are zero and itself. A composition series of $M$ is a chain of $R$-submodules
$$
0=M_0\subsetneq M_1\subsetneq\cdots\subsetneq M_d=M,
\qquad M_i/M_{i-1}\text{ simple for }1\le i\le d.
$$
The length is $\operatorname{length}_R M=d$ when $M$ has such a series, and $\operatorname{length}_R M=\infty$ otherwise.

For a prime $\ell$, the only simple $\Z_\ell$-module up to isomorphism is $\Z/\ell\Z$. Use the natural $\Z_\ell$-action from \ref{EA27} for a finite \hyperref[EA27]{$\ell$-primary group}.
```

### S2B8

Title

```latex
The logarithm of one group order
```

Statement

```latex
For a finite abelian group $A$ with \hyperref[EA27]{primary parts} $A_\ell$,
$$
\ln|A|=\sum_{\ell}(\ln\ell)\operatorname{length}_{\Z_\ell}A_\ell .
$$
Let $E$ be a number field and $s\ge2$ an integer. Suppose each $S_{\ell,r}(E)$ with $1\le r<s$ is finite. For each finite set $P$ of primes put
$$
A_P=\bigoplus_{\ell\in P}\bigoplus_{1\le r<s}S_{\ell,r}(E),\qquad
A_*=\bigoplus_{\ell\ \mathrm{prime}}\bigoplus_{1\le r<s}S_{\ell,r}(E).
$$
If $b\ge0$ is real and $\ln|A_P|\le\sqrt b$ for every finite $P$, then $A_*$ is finite and
$$
\ln|A_*|=\sup_{P\ \mathrm{finite}}\ln|A_P|\le\sqrt b,
\qquad |A_*|\le\exp(\sqrt b).
$$
```

Proof

```latex
The \hyperref[S2B7]{composition factors} of $A_\ell$ have order $\ell$, giving $|A_\ell|=\ell^{\operatorname{length}_{\Z_\ell}A_\ell}$. Multiply over $\ell$ and take logarithms.

For each nonzero summand, $|S_{\ell,r}(E)|\ge2$. For every finite set $P$ of primes,
\begin{align*}
&\#\left\{(\ell,r)\in P\times\Z\;\middle|\;
1\le r<s,\ S_{\ell,r}(E)\ne0\right\}\cdot\ln 2\\
&\hspace{2em}\le
\sum_{\ell\in P}\sum_{1\le r<s}\ln|S_{\ell,r}(E)|
=\ln|A_P|\le\sqrt b .
\end{align*}
If more than $\lfloor\sqrt b/\ln 2\rfloor$ pairs contributed globally, choose that many plus one and take $P$ to contain their prime coordinates. This contradicts the displayed inequality. The prime set of the remaining nonzero summands is finite, and taking $P$ to contain it gives $A_P=A_*$. The bound in \ref{Y22J} has this form.
```

### EA28

Title

```latex
Eigenspaces of an involution
```

Statement

```latex
Let $R$ be a commutative ring with $2\in R^\times$, $M$ an $R$-module and $c\colon M\longrightarrow M$ an $R$-linear map with $c^2=1$. Put
$$
M^\pm=\left\{u\in M\;\middle|\;c(u)=\pm u\right\}.
$$
Then
$$
M=M^+\oplus M^- ,\qquad
p_\pm\colon M\longrightarrow M^\pm,\quad u\longmapsto\frac{u\pm c(u)}2
$$
are the two projections. See \hyperref[EA2N]{the coordinate-swap example}.
```

### EA2N

Title

```latex
Eigenspaces of the coordinate swap
```

Statement

```latex
For a commutative ring $R$ with $2\in R^\times$, let $c\colon R^2\longrightarrow R^2$ send $(x,y)$ to $(y,x)$. The two eigenspaces of \ref{EA28} are
$$
(R^2)^+=\left\{(x,x)\in R^2\;\middle|\;x\in R\right\},\qquad
(R^2)^-=\left\{(x,-x)\in R^2\;\middle|\;x\in R\right\}.
$$
```

### S2BB

Title

```latex
Splitting the length at odd primes (Adriazola, Lemma 17.6)
```

Statement

```latex
Let $E/\Q$ be an abelian \hyperref[KD22]{CM field} with \hyperref[KD23]{complex conjugation} $c$, $\ell$ an odd prime and $r\ge1$ an integer. The \hyperref[EA28]{involution decomposition} of $S_{\ell,r}(E)$ is
$$
S_{\ell,r}(E)=S_{\ell,r}(E)^+\oplus S_{\ell,r}(E)^-,
\qquad S_{\ell,r}(E)^\pm=S_{\ell,r}(E)^{c=\pm(-1)^r}.
$$
For finite groups,
$$
\operatorname{length}_{\Z_\ell} S_{\ell,r}(E)
=\operatorname{length}_{\Z_\ell} S_{\ell,r}(E)^+
+\operatorname{length}_{\Z_\ell} S_{\ell,r}(E)^- .
$$
See \cite[Lemma 17.6]{Adriazola}.
```

Proof

```latex
Choose an embedding $\overline E\subset\C$ and let $\widetilde c\in G_\Q$ be complex conjugation. On cocycles the action of $c$ is induced by
$$
H^1(G_E,M_r)\longrightarrow H^1(G_E,M_r),\qquad
[a]\longmapsto [g\longmapsto \widetilde c\cdot a(\widetilde c^{-1}g\widetilde c)] .
$$
It is independent of the lift on cohomology and preserves the local kernels in \ref{S2B6}. The lift acts on $M_r$ by the scalar $(-1)^r$, so the plus label records the fixed part for conjugation on the argument after removing that scalar. The projectors in \ref{EA28} for the involution $(-1)^r c$ are $(1\pm(-1)^r c)/2$. Length is additive by concatenating composition series of the two summands.
```

### S2BA

Title

```latex
Restriction along a finite Galois extension
```

Statement

```latex
Let $E/F$ be a finite Galois extension of number fields, $\ell$ a prime and $r\ge1$ an integer. Use $M_r$ from \ref{S2B3} and its \hyperref[EA25]{invariants} $M_r^{G_E}$.
\begin{enumerate}
\item[(i)] \textbf{The invariant criterion.} The following conditions are equivalent:
$$
M_r^{G_E}=0
\quad\Longleftrightarrow\quad
(\chi_\ell^{-r}\bmod\ell)|_{G_E}\ne1
\quad\Longleftrightarrow\quad
[E(\mu_\ell):E]\nmid r.
$$
\item[(ii)] \textbf{Injectivity.} If $M_r^{G_E}=0$, restriction gives an injection
$$
\operatorname{res}_{E/F}\colon S_{\ell,r}(F)
\hookrightarrow S_{\ell,r}(E)^{\operatorname{Gal}(E/F)}.
$$
\item[(iii)] \textbf{Cyclotomic specialization.} Let $N\ge1$ be an integer, $F=\Q$, $E\subseteq\Q(\mu_N)$ and $\ell$ an odd prime with $\ell\nmid N$ and $(\ell-1)\nmid r$. Then the injection in (ii) holds. If $E$ is a \hyperref[KD22]{CM field} and $r$ is even, the image lies in $S_{\ell,r}(E)^+$ of \ref{S2BB}. See \cite[Proposition 17.7]{Adriazola}.
\end{enumerate}
```

Proof

```latex
\emph{(i)} A nonzero invariant of order $\ell^j$ gives a nonzero invariant of order $\ell$ by multiplication by $\ell^{j-1}$. On $M_r[\ell]=\{u\in M_r:\ell u=0\}$ the action is via $\chi_\ell^{-r}\bmod\ell$. The image of $\chi_\ell\bmod\ell$ on $G_E$ is cyclic of order $[E(\mu_\ell):E]$, so its $(-r)$-th power is trivial exactly when that order divides $r$.

\emph{(ii)} Choose compatible places over a finite place $v$ of $F$ and a place $w$ of $E$ above it. Then $D_w=D_v\cap G_E$ and $I_w=I_v\cap G_E$. The restriction of a class satisfying the conditions of \ref{S2B6} still vanishes on the required groups over $E$. The \hyperref[EA26]{inflation–restriction sequence} for $G_E\triangleleft G_F$ gives image in the invariants and kernel $H^1(\operatorname{Gal}(E/F),M_r^{G_E})=0$.

\emph{(iii)} The Chinese remainder theorem at level $N\ell$ gives $\Q(\mu_N)\cap\Q(\mu_\ell)=\Q$, so $[E(\mu_\ell):E]=\ell-1$. Apply (i) and (ii). The image is fixed by complex conjugation, and $(-1)^r=1$ for even $r$.
```

### EA29

Title

```latex
The ramification index of a coefficient ring
```

Statement

```latex
Let $\ell$ be a prime and $\mathcal O$ the ring of integers of a finite extension of $\Q_\ell$. A uniformizer $\pi\in\mathcal O$ generates its maximal ideal. The ramification index $e(\mathcal O)\in\Z_{\ge1}$ is determined by
$$
\ell\mathcal O=\pi^{e(\mathcal O)}\mathcal O .
$$
For $\mathcal O=\Z_\ell$ one can take $\pi=\ell$ and $e(\mathcal O)=1$.
```

### S2BC

Title

```latex
Character twists over the rational field
```

Statement

```latex
Let $N\ge1$ and $r\ge1$ be integers, $\ell$ a prime and $\mathcal O$ the ring of integers of a finite extension of $\Q_\ell$ with \hyperref[EA29]{ramification index} $e(\mathcal O)$. Let $\eta$ be a Dirichlet character modulo $N$:
$$
\eta\colon(\Z/N\Z)^\times\longrightarrow\mathcal O^\times .
$$
View $\eta$ on $G_\Q$ by precomposing with $G_\Q\longrightarrow\operatorname{Gal}(\Q(\mu_N)/\Q)\cong(\Z/N\Z)^\times$. On $M=\mathcal O\otimes_{\Z_\ell}M_r$ use the action
$$
g\cdot u=\eta(g)^{-1}\chi_\ell(g)^{-r}u\qquad(g\in G_\Q,\ u\in M).
$$
With the \hyperref[S2BK]{decomposition and inertia groups} over $\Q$, set
$$
X_\ell(\Q,r;\eta)=
\left\{a\in H^1(G_\Q,M)\;\middle|\;
\begin{array}{l}
\operatorname{res}_{D_\ell}(a)=0,\\
\operatorname{res}_{I_v}(a)=0\text{ for every finite }v
\end{array}
\right\}.
$$
See \cite[Section 17.4]{Adriazola}.
```

### EA2A

Title

```latex
Shapiro's lemma
```

Statement

```latex
Let $G$ be a profinite group, $H\subseteq G$ an open subgroup and $M$ a discrete continuous $H$-module. For this finite-index inclusion, use the induced module
$$
\operatorname{Ind}_H^G M=
\left\{f\colon G\longrightarrow M\text{ continuous}\;\middle|\;
f(hg)=h\cdot f(g)\text{ for all }h\in H,\ g\in G\right\}
$$
with action $(g_0\cdot f)(g)=f(gg_0)$ for $g_0,g\in G$. For every integer $i\ge0$ there is an isomorphism in continuous cohomology
$$
H^i(G,\operatorname{Ind}_H^G M)\xrightarrow{\;\sim\;}H^i(H,M)
$$
given by restriction to $H$ and evaluation of the coefficient at the identity of $G$. \cite[Chapter I]{NeukirchSchmidtWingberg}
```

### S2BD

Title

```latex
The plus part through characters (Adriazola, Proposition 17.13)
```

Statement

```latex
Let $E$ be a \hyperref[KD22]{CM subfield} of $\Q(\mu_N)$ for an integer $N\ge1$, $\Gamma=\operatorname{Gal}(E/\Q)$ and $c\in\Gamma$ complex conjugation. Let $r\ge1$ be an integer and $\ell$ an odd prime with $\ell\nmid|\Gamma|$. Take $\mathcal O$ as in \ref{S2BC} containing the values of all characters of $\Gamma$. Set
$$
\mathcal X_r=
\left\{\eta\colon\Gamma\longrightarrow\mathcal O^\times\text{ a character}\;\middle|\;
\eta(c)=(-1)^r\right\}.
$$
View each $\eta$ as a Dirichlet character modulo $N$ by precomposing with $(\Z/N\Z)^\times\longrightarrow\Gamma$. The \hyperref[S2BB]{plus part} $S_{\ell,r}(E)^+$ is finite exactly when every group $X_\ell(\Q,r;\eta)$ for $\eta\in\mathcal X_r$ is finite. In that case
$$
\operatorname{length}_{\Z_\ell} S_{\ell,r}(E)^+
=\sum_{\eta\in\mathcal X_r}
\frac{\operatorname{length}_{\mathcal O}X_\ell(\Q,r;\eta)}{e(\mathcal O)} .
$$
```

Proof

```latex
Use \hyperref[EA2A]{Shapiro's lemma} to identify cohomology of $G_E$ with cohomology of $G_\Q$ with induced coefficients. On each decomposition or inertia subgroup $D\subseteq G_\Q$, the induced module splits over the $D$-orbits in $G_\Q/G_E$. Each orbit gives induction from the stabilizer in $D$, which is the corresponding local subgroup over $E$. Applying \ref{EA2A} on each orbit identifies the local restriction kernels. See \cite[Proposition 17.13]{Adriazola}.

With the coefficient action of \ref{S2B3}, the induced module is $(\mathcal O\otimes_{\Z_\ell}M_r)\otimes_{\mathcal O}\mathcal O[\Gamma]$. The idempotents $|\Gamma|^{-1}\sum_{\gamma\in\Gamma}\eta(\gamma)\gamma$ split $\mathcal O[\Gamma]$ into lines with character $\eta^{-1}$. The action of $c$ coming from $\Gamma$ on cohomology is $\eta(c)$ on those lines, so the plus part selects exactly $\mathcal X_r$. Extension of scalars commutes with the kernels by freeness over $\Z_\ell$. Each simple factor $\Z/\ell\Z$ becomes $\mathcal O/\ell\mathcal O$, of length $e(\mathcal O)$ by the powers of $\pi$ in \ref{EA29}.
```

### EA2B

Title

```latex
The Teichmüller character
```

Statement

```latex
Let $\ell$ be a prime. The Teichmüller character is the unique character
$$
\omega\colon(\Z/\ell\Z)^\times\longrightarrow\Z_\ell^\times
$$
such that, for every $a\in(\Z/\ell\Z)^\times$,
$$
\omega(a)\equiv a\pmod\ell,\qquad \omega(a)^{\ell-1}=1 .
$$
For example, for $\ell=3$ the class of $2$ has lift $\omega(2)=-1$.
```

### EA2C

Title

```latex
Tensoring a finite abelian group with ℓ-adic integers
```

Statement

```latex
Let $A$ be a finite abelian group and $\ell$ a prime. The map
$$
A_\ell\longrightarrow A\otimes_\Z\Z_\ell,\qquad a\longmapsto a\otimes 1
$$
from the \hyperref[EA27]{Sylow $\ell$-subgroup} is an isomorphism. For any integer $n\ge1$, write $v_\ell(n)=\max\{j\in\Z_{\ge0}:\ell^j\mid n\}$. Then
$$
\Z/n\Z\otimes_\Z\Z_\ell\cong\Z/\ell^{v_\ell(n)}\Z .
$$
```

Proof

```latex
For the cyclic group, the tensor product is $\Z_\ell/n\Z_\ell$. Writing $n=\ell^{v_\ell(n)}u$ with $u\in\Z_\ell^\times$ gives the cyclic formula. A decomposition of $A$ into cyclic groups gives the isomorphism on the $\ell$-primary part.
```

### S2BE

Title

```latex
Cyclotomic class-group eigenspaces
```

Statement

```latex
Let $\ell$ be an odd prime and $F_\ell=\Q(\mu_\ell)$. The Galois group and its action are given by
$$
\Delta_\ell=\operatorname{Gal}(F_\ell/\Q)\xrightarrow{\;\sim\;}(\Z/\ell\Z)^\times,
\qquad \sigma_a\longmapsto a,\quad \sigma_a(\zeta)=\zeta^a
\quad(\zeta\in\mu_\ell).
$$
For a number field $F$, write $\operatorname{Cl}(F)$ for the group of nonzero fractional ideals modulo principal ideals. The group $A_\ell=\operatorname{Cl}(F_\ell)\otimes_\Z\Z_\ell$ is the \hyperref[EA2C]{$\ell$-primary part of the class group}. Use the \hyperref[EA2B]{Teichmüller character} $\omega$ on $\Delta_\ell$ via the displayed identification. For any integer $r$ put
$$
A_\ell(\omega^{-r})=\left\{a\in A_\ell\;\middle|\;
\gamma a=\omega(\gamma)^{-r}a\text{ for all }\gamma\in\Delta_\ell\right\}.
$$
On an $\mathbb F_\ell$-module, $\omega$ in the eigenspace notation is reduced modulo $\ell$.
```

### EA2G

Title

```latex
Bernoulli numbers
```

Statement

```latex
The Bernoulli numbers $B_j\in\Q$ for integers $j\ge0$ are the coefficients of the formal power series
$$
\frac{z}{\exp(z)-1}=\sum_{j\ge0}B_j\frac{z^j}{j!}\quad\text{in }\Q[[z]] .
$$
See \cite[Chapter 5]{WashingtonCyclotomic}.
```

### EA2H

Title

```latex
The numerator of a rational number
```

Statement

```latex
For $q\in\Q$, write $q=a/b$ with $a\in\Z$, $b\in\Z_{\ge1}$ and $\gcd(|a|,b)=1$. Define
$$
\operatorname{num}\colon\Q\longrightarrow\Z,\qquad q=\frac ab\longmapsto \operatorname{num}(q)=a .
$$
See \hyperref[EA2J]{the example with $B_4$}.
```

### EA2J

Title

```latex
The numerator at the fourth Bernoulli number
```

Statement

```latex
The generating series of \ref{EA2G} gives $B_4=-1/30$. Thus
$$
\operatorname{num}(B_4/4)=\operatorname{num}(-1/120)=-1.
$$
```

### EA2M

Title

```latex
The Herbrand–Ribet theorem
```

Statement

```latex
Let $\ell$ be an odd prime and $j$ an even integer with $2\le j\le\ell-3$. Use the \hyperref[EA2G]{Bernoulli numbers}, the \hyperref[EA2H]{signed numerator} and the eigenspace convention of \ref{S2BE}. Then
$$
A_\ell(\omega^{1-j})\ne0
\quad\Longleftrightarrow\quad
\ell\mid\operatorname{num}(B_j).
$$
See \cite[Chapter 15]{WashingtonCyclotomic}.
```

### EA2F

Title

```latex
Cyclic tensors and two cyclotomic class groups
```

Statement

```latex
The valuations of $12=2^2\cdot3$ give, by \ref{EA2C},
$$
\Z/12\Z\otimes_\Z\Z_2\cong\Z/4\Z,\qquad
\Z/12\Z\otimes_\Z\Z_3\cong\Z/3\Z,\qquad
\Z/12\Z\otimes_\Z\Z_5=0.
$$
Write $h(F)=|\operatorname{Cl}(F)|$. The relative class numbers at $23$ and $37$ are $3$ and $37$, and the real class numbers are both $1$ \cite[Chapter 11 and Tables, Sections 3--4]{WashingtonCyclotomic}. Thus
$$
h(\Q(\mu_{23}))=3,\quad A_{23}=0,\qquad
h(\Q(\mu_{37}))=37,\quad A_{37}\cong\Z/37\Z.
$$
The Bernoulli number at index $32$ is
$$
B_{32}=-\frac{37\cdot208360028141}{510}.
$$
By \hyperref[EA2M]{Herbrand–Ribet}, $A_{37}(\omega^{1-32})\ne0$. Since $1-32\equiv5\pmod{36}$ and $|A_{37}|=37$, the eigenspace in the convention of \ref{S2BE} is
$$
A_{37}(\omega^{1-32})=A_{37}(\omega^5)=A_{37}.
$$
```

### EA2P

Title

```latex
Étale cohomology and the dual used here
```

Statement

```latex
Let $\ell$ be an odd prime and $n$ an integer. With the \hyperref[S2B3]{integral twist} and the Galois group in \ref{S2B4}, the continuous étale cohomology group used here has the model
$$
H^2(\Z[1/\ell],\Z_\ell(n))
=\varprojlim_{j\ge1}H^2\bigl(G_{\Q,S_\ell},\Z_\ell(n)/\ell^j\Z_\ell(n)\bigr).
$$
For a profinite abelian group $A$, its Pontryagin dual is $A^\vee=\operatorname{Hom}_{\mathrm{cont}}(A,\Q/\Z)$ with discrete target.
```

### EA2D

Title

```latex
Poitou–Tate duality over the rational field
```

Statement

```latex
Let $\ell$ be an odd prime and $r\ge1$ an integer with $(\ell-1)\nmid r$. Use the \hyperref[EA2P]{continuous étale cohomology and Pontryagin dual} and the Selmer group of \ref{EA22}. Then
$$
S_{\ell,r}(\Q)\cong H^2(\Z[1/\ell],\Z_\ell(1+r))^\vee .
$$
See \cite[Section 17.2]{Adriazola} and \cite[Chapter I, Theorem 4.10]{MilneArithmeticDuality}.
```

### EA2E

Title

```latex
The Quillen–Lichtenbaum comparison (Rost–Voevodsky)
```

Statement

```latex
Let $\ell$ be an odd prime and $r\ge1$ an integer. With $K_i(\Z)$ the $i$-th algebraic $K$-group of the integers and the étale cohomology notation of \ref{EA2P}, the comparison gives
$$
H^2(\Z[1/\ell],\Z_\ell(1+r))\cong K_{2r}(\Z)\otimes_\Z\Z_\ell .
$$
See \cite[Section 17.2]{Adriazola} and \cite[Theorem 70]{WeibelSurvey}.
```

### EA2K

Title

```latex
Orders of the groups $K_{4k-2}(\Z)$
```

Statement

```latex
Let $k\ge1$ be an integer and put $c_k=|\operatorname{num}(B_{2k}/(4k))|$, using the \hyperref[EA2G]{Bernoulli numbers} and the \hyperref[EA2H]{signed numerator}. The order formula is
$$
|K_{4k-2}(\Z)|=\begin{cases}
c_k,&k\text{ even},\\
2c_k,&k\text{ odd}.
\end{cases}
$$
In particular, for every odd prime $\ell$ the Mazur–Wiles consequence in \hyperref[EA2C]{$\ell$-adic valuations} is
$$
v_\ell(|K_{4k-2}(\Z)|)
=v_\ell(c_k)
=v_\ell(|\operatorname{num}(B_{2k}/(2k))|).
$$
See \cite[Theorem 77 and Corollary 95]{WeibelSurvey}, \cite{MazurWiles} and \cite[Remark 17.16]{Adriazola}.
```

### S2BH

Title

```latex
The odd-twist Bernoulli formula
```

Statement

```latex
Let $\ell$ be an odd prime and $k\ge1$ an integer. With the \hyperref[EA2G]{Bernoulli numbers} and the \hyperref[EA2H]{signed numerator},
$$
|S_{\ell,2k-1}(\Q)|=\ell^{v_\ell(|\operatorname{num}(B_{2k}/(2k))|)} .
$$
```

Proof

```latex
Set $r=2k-1$. The even integer $\ell-1$ does not divide $r$. Combining \hyperref[EA2D]{Poitou–Tate duality} and the \hyperref[EA2E]{Quillen–Lichtenbaum comparison} gives
$$
S_{\ell,2k-1}(\Q)\cong
\bigl(K_{4k-2}(\Z)\otimes_\Z\Z_\ell\bigr)^\vee .
$$
The dual has the order of the $\ell$-primary part by \ref{EA2C}. Apply the \hyperref[EA2K]{order formula}.
```

### Bibliography additions

```latex
\bibitem{NeukirchSchmidtWingberg} Jürgen Neukirch, Alexander Schmidt and Kay Wingberg. \emph{Cohomology of Number Fields}. Springer, 2nd edition, 2008. \url{https://doi.org/10.1007/978-3-540-37889-1}
\bibitem{MilneArithmeticDuality} James S. Milne. \emph{Arithmetic Duality Theorems}. BookSurge, 2nd edition, 2006.
```
