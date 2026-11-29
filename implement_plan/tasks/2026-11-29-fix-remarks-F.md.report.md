# Part F report — Remarks #23, #25, #26, #27 and #28

The patch advances KF24, KF26 and KF29 and the existing KF26 proof from revision 1 to 2. It appends four published, unlisted definitions to the section “Theta lifts in the definite case” and links them from the terms they define. The patch uses the C/D baseline, the operation ID `fix-remarks-F-2026-11-29` and the timestamp `2026-11-29 20:30:00`.

## Remark #23 — KF24 and the space of functions on a genus

### KF24 statement — Inner product and mass of a genus

~~~tex
Let $\mathcal G$ be a genus as in \ref{KF22} with class representatives $L_1,\dots,L_h$ as in \ref{KF23}. For any $f,g$ in the \hyperref[UA22]{space $M(\mathcal G)$ of functions on the classes}, the inner product and mass are
\begin{align*}
\langle f,g\rangle_{\mathcal G}
 &=\sum_{i=1}^h\frac{f(L_i)\overline{g(L_i)}}{|O(L_i)|},\\
m(\mathcal G)&=\sum_{i=1}^h\frac{1}{|O(L_i)|}.
\end{align*}
See \ref{KF28}.
~~~

### UA22 statement — Functions on a genus

~~~tex
Let $\mathcal G$ be a genus as in \ref{KF22} and let $L_1,\dots,L_h$ represent its isometry classes as in \ref{KF23}. The complex vector space $M(\mathcal G)$ consists of all functions $f\colon\mathcal G\longrightarrow\C$, with pointwise addition and scalar multiplication. Write $f(L_i)$ for $f([L_i])$.

In this setting these are the algebraic modular forms of trivial weight for the definite orthogonal group of the genus \cite{Gross1999}.
~~~

### ai_reply

I added UA22 as a hidden definition linked from KF24. An element of $M(\mathcal G)$ assigns one complex number to each isometry class. The holomorphic, periodic function of $\tau$ appears after taking the theta lift in KF25.

## Remark #25 — KF26 and Siegel’s formula

### KF26 statement — Siegel's formula

~~~tex
Let $L$ be an even Euclidean lattice of rank $n\ge2$, with Gram matrix $G$ in a $\Z$-basis. Use its genus $\mathcal G$ and representatives $L_1,\dots,L_h$ from \ref{KF24}, and let $1$ be the constant function of value one on $\mathcal G$. With the theta lift of \ref{KF25} and $q=e^{2\pi i\tau}$, set
$$
E(\tau)=\frac{\Theta(1)(\tau)}{m(\mathcal G)}
       =\frac{\sum_{i=1}^h\theta_{L_i}(\tau)/|O(L_i)|}
              {\sum_{i=1}^h 1/|O(L_i)|}
       =\sum_{m\ge0}a_E(m)q^m.
$$
The constant coefficient is $a_E(0)=1$. For each integer $m\ge1$, with the \hyperref[UA23]{local representation densities} for $Q(x)=\langle x,x\rangle/2$, one has
\begin{align*}
a_E(m)&=c_n\alpha_\infty(m)\prod_{p\ \mathrm{prime}}\alpha_p(m),\\
\alpha_\infty(m)&=\frac{(2\pi)^{n/2}m^{n/2-1}}
                      {\Gamma(n/2)\sqrt{\det G}},
\end{align*}
where the product is taken in increasing prime order and
$$
c_n=\begin{cases}
1/2,&n=2,\\
1,&n\ge3.
\end{cases}
$$
This is Siegel's representation formula \cite{Siegel1935}.

For $n>4$, $E$ is the weight-$n/2$ Eisenstein series attached to $L$ by the absolutely convergent Siegel–Weil formula. See \ref{KF28} for the coefficient formula in rank two.
~~~

### KF26 proof

~~~tex
At index zero, each theta series contributes one. By \ref{KF27}(i), each positive coefficient is the mass-normalized weighted average of the representation numbers $r_{L_i}(m)$ from \ref{KE25}. Apply Siegel's representation theorem \cite{Siegel1935} with the rank-one form $u\longmapsto m u^2$. Its densities are those of \ref{UA23}, with the factor $1/2$ in the theorem when the source lattice has rank two.

In the chosen basis, $Q(x)=x^{\mathsf T}Gx/2$. The change of coordinates $y=G^{1/2}x$ takes $Q(x)\le t$ to the ball of radius $\sqrt{2t}$ and contributes the Jacobian factor $(\det G)^{-1/2}$ to the volume in $x$-coordinates. For real $t>0$ this gives
$$
\operatorname{vol}\{x\in\R^n\mid Q(x)\le t\}
=\frac{(2\pi)^{n/2}t^{n/2}}{\Gamma(n/2+1)\sqrt{\det G}}.
$$
Differentiating at $t=m$ gives the stated real factor.

For $n>4$, the degree-one Siegel–Weil identity identifies the mass-normalized theta average with the Eisenstein series for the lattice data. The theta integral uses the Gaussian at the real place and the indicator of $L\otimes_{\Z}\Z_p$ at every prime $p$. With the measure of total mass one, the class $L_i$ contributes with weight $1/(m(\mathcal G)|O(L_i)|)$. See \href{https://doi.org/10.1007/BF02391774}{Weil (1965), Theorem 5}.
~~~

### UA23 statement — Local representation density

~~~tex
Let $L$ be an even Euclidean lattice of rank $n$, with $Q(x)=\langle x,x\rangle/2$. For any integer $m\ge1$ and any prime $p$, the local representation density at $p$ is
$$
\alpha_p(m)=\lim_{k\to\infty}p^{k(1-n)}
 \#\left\{x\in L/p^kL\;\middle|\;Q(x)\equiv m\pmod{p^k}\right\}.
$$
At the real place, use the volume on $L_{\R}=L\otimes_{\Z}\R$ for which a fundamental parallelepiped of $L$ has volume one. The real representation density is
$$
\alpha_\infty(m)=\left.\frac{d}{dt}
  \operatorname{vol}\{x\in L_{\R}\mid Q(x)\le t\}\right|_{t=m}.
$$
~~~

### ai_reply

KF26 now displays the normalized theta average, its coefficient formula, and the real density. The linked definition gives the prime-power counts. Direct counts on $E_8$ and the discriminant $-23$ genus confirm the normalization, including the factor $1/2$ in rank two.

## Remark #26 — Kudla’s seesaw identity

### UA25 statement — Kudla's seesaw identity

~~~tex
A dual reductive pair consists of two reductive subgroups of a symplectic group that are mutual centralizers. A seesaw consists of two such pairs $(G,H')$ and $(G',H)$ in the same symplectic group, with $G\subseteq G'$ and $H\subseteq H'$.

Let $f$ be a form on $H$ and $g$ a form on $G$. Use compatible covers or splittings and integration measures, and suppose the integrals converge absolutely. Let $\theta(f)$ be the lift from $H$ to $G'$, and $\theta^*(g)$ the lift from $G$ to $H'$ using the conjugate theta kernel. The kernels agree before conjugation when restricted to $G\times H$. Kudla's identity is
$$
\langle\theta(f)|_G,g\rangle_G
=\langle f,\theta^*(g)|_H\rangle_H.
$$
Each pairing is the integral of the first form times the complex conjugate of the second over the corresponding automorphic quotient \cite[Section 1, equation (1.14)]{Kudla1984}.
~~~

### ai_reply

I added the hidden definition UA25. It gives the two group inclusions and the pairing identity, with a reference to Kudla’s equation (1.14).

## Remark #27 — KF29 and how the book uses theta lifts

### KF29 statement — Theta lifts in the book

~~~tex
The chain in \ref{C4W2} uses the definite unitary groups of \ref{KD25}. At the level used here and at trivial weight, an \hyperref[UA24]{automorphic form} on such a group assigns a complex number to each of finitely many classes of Hermitian lattices. In other weights the values can be vectors \cite{Gross1999}.

Each step takes a form on one group and produces a form on the next. The recipe is a weighted sum over lattice classes. For each class, multiply the input value by the corresponding theta function, called the theta kernel, then sum with the class weights, as in \ref{KF25}. These successive lifts give the forms used in \ref{Q7MN} \cite[Section 4.1]{Zhang}.

\hyperref[UA25]{Kudla's seesaw identities} compare two ways of integrating against the same theta kernel \cite{Kudla1984}. The product calculation in \ref{KF27}(ii) illustrates the underlying rearrangement for finite sums. In step (1) of \ref{8JUA}, a period is an integral of a form against fixed test data. The seesaw identity lets the proof express the periods using a common choice of test data and compare the resulting period maps.
~~~

### ai_reply

I rewrote KF29 around what each lift does and where the notes use it. It walks through the weighted sum over lattice classes, then explains how the seesaw identity lets step (1) of 8JUA compare period integrals using common test data.

## Remark #28 — Automorphic forms

### UA24 statement — Automorphic forms

~~~tex
Let $G$ be a reductive algebraic group over $\Q$ and let $\mathbb A$ be the ring of adeles of $\Q$. An adele has a real component and one component in each $\Q_p$, with the latter in $\Z_p$ for all but finitely many primes $p$.

An automorphic form on $G$ is a complex-valued function on $G(\Q)\backslash G(\mathbb A)$, so it is invariant under left multiplication by $G(\Q)$. It is smooth in the real variables, invariant under right translation by some open compact subgroup at the finite places, and of moderate growth. It is finite under right translations by a maximal compact subgroup of $G(\R)$ and under the algebra of central invariant differential operators at the real place. Here finiteness means that the resulting functions span a finite-dimensional space.

Classical integral-weight modular forms are the holomorphic case for $G=\mathrm{SL}_2$, with weight recorded by the action of the real rotation subgroup. The lattice theta series of \ref{KE25} give automorphic forms, on $\mathrm{SL}_2$ in even rank and on its metaplectic double cover in odd rank. See \ref{QA22} for the real double cover.
~~~

### ai_reply

Yes. Classical integral-weight modular forms are the holomorphic case of automorphic forms for $\mathrm{SL}_2$, and the lattice theta series here are automorphic forms. In odd rank they live on the metaplectic double cover. KF29 now links to the hidden definition UA24.

## Normalization and numerical verification

In lattice-basis coordinates, changing variables to $y=G^{1/2}x$ gives a ball of radius $\sqrt{2t}$ for $Q(x)\le t$, with Jacobian $(\det G)^{-1/2}$. Differentiating its volume gives $\alpha_\infty(m)=(2\pi)^{n/2}m^{n/2-1}/(\Gamma(n/2)\sqrt{\det G})$. With this real density and the literal prime-power counts in UA23, Siegel’s representation theorem requires a factor of $1/2$ for a rank-one form represented by a rank-two lattice. The factor is $1$ in rank at least three. KF26 takes the prime product in increasing order and invokes the absolutely convergent Eisenstein-series identity for $n>4$. [Siegel’s paper](https://www.jstor.org/stable/1968644), [Casselman’s translation of Siegel’s preface, equation (5)](https://personal.math.ubc.ca/~cass/siegel/Siegel.pdf), [Weil’s paper, Theorem 5](https://doi.org/10.1007/BF02391774).

I ran a temporary Python script named `math-sketchbook-2026-11-29-part-f-densities.py` using the standard library. For the local congruence counts I compared the normalized values as exact fractions. For the final products I evaluated the real density and the Euler products in double precision.

### Rank eight — \(E_8\)

- **Lattice side.** I enumerated $y=2x\in\Z^8$ with all entries even or all odd, $\sum_i y_i\equiv0\pmod4$, and $\sum_i y_i^2\le32$. At each enumeration step I bounded the next coordinate by the integer square root of the remaining squared-norm budget. I tallied $m=\sum_i y_i^2/8$ for $1\le m\le4$. The genus has one isometry class, so these are exactly the normalized genus coefficients. I also computed $240\sum_{d\mid m}d^3$ as the Fourier coefficient of the normalized Eisenstein series $E_4$. [The Siegel–Weil formula in geometry and arithmetic, Example 2.8](https://arxiv.org/html/2607.06285v1#S2).
- **Finite densities.** In a simple-root basis the Gram matrix has diagonal $2$ and entry $-1$ on each edge of the $E_8$ Dynkin tree. I used the chain of vertices $1,\dots,7$ with vertex $8$ attached to vertex $3$ and verified the determinant is $1$ by rational elimination. I counted residues for $Q(x)=\sum_i x_i^2-\sum_{\{i,j\}\ \mathrm{edge}}x_ix_j$ modulo $8,16,9,27,5,25$. For each subtree I kept a table indexed by its root coordinate and its quadratic value modulo the modulus. I combined child tables by circular convolution, shifting each child’s quadratic value by the cross-term $-x_ix_j$. Summing over the root coordinate counts every residue vector once. Dividing the count modulo $p^k$ by $p^{7k}$ gave exactly $(1-p^{-4})\sum_{j=0}^{v_p(m)}p^{-3j}$ in each of the 24 comparisons. For instance, at $m=1$ the counts modulo $8$ and $16$ were $1{,}966{,}080$ and $251{,}658{,}240$, both giving $\alpha_2(1)=15/16$. The general factor comes from the four split hyperbolic planes modulo each prime, smooth lifting for nonzero residue vectors, and recursion over vectors divisible by $p$ when $p^2\mid m$.
- **Product.** I multiplied the real factor by $\zeta(4)^{-1}=90/\pi^4$ and the finite divisor correction $\sum_{d\mid m}d^{-3}$. The real factor at $m=1$ was $259.7575760906731$. The maximum absolute discrepancy with the lattice counts was $9.09\times10^{-13}$. I also sieved primes through $10{,}000$ and multiplied their factors with the same divisor correction. That truncated calculation had maximum absolute discrepancy $6.04\times10^{-10}$.

| $m$ | Direct lattice count | $E_4$ coefficient | Density product |
| ---: | ---: | ---: | ---: |
| 1 | 240 | 240 | 240 |
| 2 | 2,160 | 2,160 | 2,160 |
| 3 | 6,720 | 6,720 | 6,720 |
| 4 | 17,520 | 17,520 | 17,520 |

### Rank two — the discriminant \(-23\) genus

- **Lattice side.** I enumerated all pairs $(x,y)\in[-10,10]^2\cap\Z^2$ for $Q_1=x^2+xy+6y^2$ and $Q_2=2x^2+xy+3y^2$ and tallied $1\le m\le5$. Completing the square bounds all coordinates well inside this box. The same box contains every possible image of each basis vector in an automorphism. I enumerated candidate column pairs with quadratic values $(1,6)$ and $(2,3)$, respectively, bilinear pairing $Q(u+v)-Q(u)-Q(v)=1$, and determinant $\pm1$. This gave automorphism orders $4$ and $2$, so the normalized average is $(r_{L_1}(m)+2r_{L_2}(m))/3$.
- **Finite densities.** For both forms I counted all residue pairs at each modulus $8,32,9,81,25,125,7,49,23,529$ and divided the counts by the modulus. With $\chi(a)=(a/23)$, the resulting fractions agreed with $(1-\chi(p)/p)\sum_{j=0}^{v_p(m)}\chi(p)^j$ at $p\ne23$ and $1+\chi(m)$ at $23$ for all five tested indices, which are units modulo $23$. In particular, the ramified counts at $m=1$ were $46$ modulo $23$ and $1058$ modulo $529$, both giving $\alpha_{23}(1)=2$. The unramified factor follows by counting products in the split case and norms in the inert case. Modulo $23$ each form reduces to the square of a nonzero linear form. The solutions at unit targets lift.
- **Product.** I evaluated the baseline Euler product as $1/L(1,\chi)$ using the odd primitive character formula $L(1,\chi)=-\pi\sum_{a=1}^{22}a\chi(a)/(23\sqrt{23})$. The character sum was $-69$, so $L(1,\chi)=1.965202054107859$. I included the factor at $23$ and the valuation corrections at $2,3,5$. Multiplication by the real factor $2\pi/\sqrt{23}=1.310134702738573$ gave the raw product shown below. The formula with the rank-two factor agreed with the normalized average at every index, with zero observed absolute discrepancy in double precision.

| $m$ | $(r_{L_1}(m),r_{L_2}(m))$ | Normalized average | Raw density product | Density product times $1/2$ |
| ---: | :---: | ---: | ---: | ---: |
| 1 | $(2,0)$ | $2/3$ | $4/3$ | $2/3$ |
| 2 | $(0,2)$ | $4/3$ | $8/3$ | $4/3$ |
| 3 | $(0,2)$ | $4/3$ | $8/3$ | $4/3$ |
| 4 | $(2,2)$ | $2$ | $4$ | $2$ |
| 5 | $(0,0)$ | $0$ | $0$ | $0$ |

## Local migration and renderer verification

~~~sh
node scripts/check-fix-remarks-F-2026-11-29.mjs
npm run typecheck
node --test --test-isolation=none "test/*.test.ts"
~~~

The migration checker loaded the backup and applied C and D in memory. It verified guard rollbacks, revision snapshots, cache invalidation, the rebuild setting, and the write scope. The site renderer accepted all new TeX and produced the same 23 reference targets as the stored reference rows. The four hidden definitions resolve from public links. The combined migrations passed in both orders, E then F and F then E, with equivalent content, positions, links, and settings. TypeScript checking and all 49 tests passed.
