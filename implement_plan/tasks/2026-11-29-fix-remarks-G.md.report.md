# Part G report — Remarks #29–#33

The SQL uses operation ID `fix-remarks-G-2026-11-29` and timestamp `2026-11-29 22:00:00`. The local baseline is the E/F backup followed by Parts E and F. V223 is listed immediately after KF26 in the reader and editor. It shares KF26’s position value and follows it by result ID, using the site’s existing sort order. The unlisted example V225 uses the same placement rule after UA25. Inserting the listed example advances KF29’s displayed number by one.

## Remark #29 — Generator order

### NA25 statement

~~~tex
Let $V$ be a real Euclidean space of dimension $n$ and use the \hyperref[NA24]{Schwartz space $\mathcal S(V)$}. Use the square-root model of \hyperref[QA22]{$\operatorname{Mp}_2(\R)$}. For $b\in\R$ and $a\in\R\setminus\{0\}$, put
$$
w=\begin{pmatrix}0&-1\\1&0\end{pmatrix},\qquad
n(b)=\begin{pmatrix}1&b\\0&1\end{pmatrix},\qquad
m(a)=\begin{pmatrix}a&0\\0&a^{-1}\end{pmatrix}.
$$
Use the lifts $\widetilde w=(w,\sqrt{\tau})$, with the principal square root, $\widetilde n(b)=(n(b),1)$ and $\widetilde m(a)=(m(a),s(a))$, where
\begin{align*}
s(a)&=a^{-1/2} &&(a>0),\\
s(a)&=i|a|^{-1/2} &&(a<0).
\end{align*}
With the Fourier transform of \ref{KE22}, the Weil representation $\omega$ is the \hyperref[QA23]{left action determined by these generators} on $f\in\mathcal S(V)$:
\begin{align*}
(\omega(\widetilde w)f)(x)&=e^{-\pi i n/4}\widehat f(x),\\
(\omega(\widetilde n(b))f)(x)&=e^{\pi i b|x|^2} f(x),\\
(\omega(\widetilde m(a))f)(x)&=s(a)^{-n} f(ax).
\end{align*}
The unipotent multiplier uses the additive character $\psi(t)=e^{2\pi i t}$ at $t=b|x|^2/2$.

The nonidentity kernel element is $\widetilde w^4=(I,-1)$, with $I$ the identity matrix. Fourier inversion gives $\widehat{\widehat f}(x)=f(-x)$, so $\omega(\widetilde w)^4=e^{-\pi i n}\operatorname{id}=(-1)^n\operatorname{id}$. The two lifts of a matrix therefore act by operators differing by $(-1)^n$. The action descends to a linear action of $\mathrm{SL}_2(\R)$ for even $n$ and to a projective action for odd $n$.
~~~

### QA23 proof

~~~tex
For $g=\begin{pmatrix}a&b\\c&d\end{pmatrix}\in\mathrm{SL}_2(\R)$ with $c=0$, write $g=m(a)n(b/a)$. For $c\ne0$, write $g=n(a/c)m(1/c)w n(d/c)$. In the square-root model, $\widetilde w^2=(-I,i)$: its square-root component is constant and its value at the fixed point $\tau=i$ is $(\sqrt i)^2=i$. Thus $\widetilde w^4=(I,-1)$, so the chosen lifts generate both lifts of every matrix.

Extend $\langle\cdot,\cdot\rangle$ complex bilinearly to $V_\C=V\otimes_\R\C$. For $\tau\in\mathbb H$ and $z\in V_\C$, put $G_{\tau,z}(x)=e^{\pi i\tau|x|^2+2\pi i\langle x,z\rangle}$ for $x\in V$. For each of the generator lifts $(g,\phi)$ the operator in \ref{NA25} acts by
$$
G_{\tau,z}\longmapsto
\phi(\tau)^{-n}e^{-\pi i c\langle z,z\rangle/j(g,\tau)}
G_{g\tau,z/j(g,\tau)}.
$$
For $\widetilde w$, apply \ref{KE24} at the Fourier variable $x-z$, first for real $z$ and then by holomorphic continuation. Expanding the square gives the displayed exponential, with $j(w,\tau)=\tau$, and the prefactor is
$$
e^{-\pi i n/4}(\tau/i)^{-n/2}=(\sqrt{\tau})^{-n}.
$$
For $\widetilde n(b)$ and $\widetilde m(a)$ the formula follows by substitution.

For $g_1,g_2\in\mathrm{SL}_2(\R)$, let $c_1,c_2,c_{12}$ be the lower-left entries of $g_1,g_2,g_1g_2$, and put $j_2=j(g_2,\tau)$ and $j_{12}=j(g_1g_2,\tau)$. Then $j_{12}=j(g_1,g_2\tau)j_2$ and
$$
\frac{c_2}{j_2}+\frac{c_1}{j_{12}j_2}=\frac{c_{12}}{j_{12}}.
$$
The second identity follows by differentiating the first in $\tau$ and using $(g_2\tau)'=1/j_2^2$. These identities compose the Gaussian parameters and the quadratic exponent in the stated order, while the prefactors compose by the product in \ref{QA22}.

The span of the $G_{i,z}$ with $z\in V$ is dense in $\mathcal S(V)$. Indeed, for any smooth compactly supported $h$ on $V$, Fourier inversion for $h/G_{i,0}$ expresses $h$ as an integral of $G_{i,z}$ against a Schwartz function of $z$. The Schwartz seminorms of $G_{i,z}$ grow at most polynomially in real $z$, so Riemann sums converge in those seminorms. Smooth compactly supported functions are dense by smooth cutoffs. The generator operators are continuous and invertible on $\mathcal S(V)$, so the Gaussian computation determines their products on all of $\mathcal S(V)$ and gives the stated action.
~~~

### ai_reply

I put the Weil generators, their lifts, and their operator formulas in the order $w$, $n(b)$, $m(a)$ in NA25. The verification in QA23 now follows the same order.

## Remark #30 — Ternary lattices

### TA24 statement

~~~tex
Conway and Sloane group the local lattice invariants of \ref{KF22} into a genus symbol. Its entries encode the isometry type over each $\Z_p$, using orthogonal pieces with scales that are powers of $p$. At $2$ the symbol also records parity and oddity data. See \href{https://doi.org/10.1007/978-1-4757-2016-7}{Conway and Sloane, Chapter 15} and \href{https://arxiv.org/abs/1511.04614}{Allcock, Gal and Mark for the $2$-adic rules}.

The class number of a genus is the number of lattice isometry classes it contains. For an even lattice $L$, put $V=L\otimes_\Z\mathbb Q$ and $L_p=L\otimes_\Z\Z_p$ for each prime $p$. Write $\mathbb A_f$ for the ring of finite adeles of $\mathbb Q$ and $V_{\mathbb A_f}=V\otimes_{\mathbb Q}\mathbb A_f$. The set of classes in the genus of $L$ is
$$
O(V)\backslash O(V_{\mathbb A_f})/\prod_p O(L_p).
$$
The Hasse–Minkowski theorem identifies the rational quadratic space of each lattice in the genus with $V$. An adelic isometry moves the local copies of $L$. Intersecting their product with the diagonal copy of $V$ gives a lattice in the genus. The left quotient identifies lattices related by a rational isometry, and the right quotient accounts for the stabilizers of the local lattices. See \cite{Cassels1978,Gross1999}.

For a negative fundamental discriminant $D$, proper classes of primitive positive definite binary forms correspond to ideal classes in the quadratic field $\mathbb Q(\sqrt D)$. Write $\mathrm{Cl}(D)$ for its ideal class group. Proper equivalence uses changes of basis of determinant $1$. Gauss's genus theory identifies the genera with cosets of the square subgroup. If $t$ is the number of distinct prime divisors of $D$, then
$$
\#\bigl(\mathrm{Cl}(D)/\mathrm{Cl}(D)^2\bigr)=2^{t-1}.
$$
Reversing orientation inverts the ideal class and leaves its coset unchanged. See \href{https://www.wiley.com/en-gb/primes-of-the-form-x2-ny2-fermat-class-field-theory-and-complex-multiplication-2nd-edition-p-9781118400746}{Cox, Sections 2, 3 and 7}.

A connection with central simple algebras occurs for \hyperref[V222]{ternary lattices}. The even Clifford algebra of the associated rational quadratic space is a quaternion algebra over $\mathbb Q$, which is definite for a positive definite form. Its local ramification is determined by the local rational quadratic spaces. See \href{https://link.springer.com/chapter/10.1007/978-3-030-56694-4_22}{Voight, Chapter 22}.
~~~

### V222 definition

~~~tex
A quadratic space is ternary if it has dimension $3$ and quaternary if it has dimension $4$. A quadratic lattice is ternary if it has rank $3$ and quaternary if it has rank $4$.
~~~

### ai_reply

I linked “ternary lattices” in TA24 to the unlisted definition V222. It gives the dimensions for ternary and quaternary quadratic spaces and the corresponding ranks for quadratic lattices.

## Remark #31 — Functions on a genus

### UA22 definition

~~~tex
Let $\mathcal G$ be a genus as in \ref{KF22} and let $L_1,\dots,L_h$ represent its isometry classes as in \ref{KF23}. The complex vector space $M(\mathcal G)$ of functions on the finite set $\mathcal G$ has the indicator functions of the classes as a basis, so $M(\mathcal G)\cong\C^{|\mathcal G|}$. Write $f(L_i)$ for $f([L_i])$.

In this setting these are the algebraic modular forms of trivial weight for the definite orthogonal group of the genus \cite{Gross1999}.
~~~

### ai_reply

UA22 now describes $M(\mathcal G)$ as the complex vector space of functions on the finite set $\mathcal G$. It gives the class indicator functions as a basis, records $M(\mathcal G)\cong\mathbb C^{|\mathcal G|}$, and keeps the notation $f(L_i)=f([L_i])$.

## Remark #32 — Siegel’s formula at discriminant −23

### V223 example

~~~tex
Use the genus $\mathcal G$ of \ref{KF28} with class representatives $L_1,L_2$. For each $i=1,2$ and integer $m\ge1$, count $r_{L_i}(m)=\#\{v\in L_i\mid Q_i(v)=m\}$ with $Q_i(v)=\langle v,v\rangle_{L_i}/2$ as in \ref{KE25}. We work out $m=6$. The two split primes $2$ and $3$ divide $6$, so both of their factors change from the generic Euler factor. The ramified factor at $23$ is also visible.

\textbf{The lattice counts.} Write $Q_i(x,y)=A_i x^2+xy+C_i y^2$, with $(A_1,C_1)=(1,6)$ and $(A_2,C_2)=(2,3)$. The Gram matrices of \ref{KF28} have determinant $4A_i C_i-1=23$, and
$$
4A_iQ_i(x,y)=(2A_i x+y)^2+23y^2.
$$
For either lattice the only vectors of norm $Q_i=A_i$ are $\pm(1,0)$. An isometry sends the first basis vector to one of these. With first image $(1,0)$, the second image $(x,y)$ has $Q_i(x,y)=C_i$ and $2A_i x+y=1$. The square identity gives $y=\pm1$. The possibilities are $(0,1)$ and $(1,-1)$ for $L_1$, and $(0,1)$ for $L_2$. Simultaneous negation gives the images with first vector $(-1,0)$. This gives the full orders $|O(L_1)|=4$ and $|O(L_2)|=2$, with determinant $-1$ allowed, and mass $m(\mathcal G)=1/4+1/2=3/4$.

At $m=6$ the square identity gives $|y|\le1$ in both lattices. Substitution gives the vectors $\pm(0,1)$ and $\pm(-1,1)$ in $L_1$, and $\pm(1,1)$ in $L_2$. Thus
$$
r_{L_1}(6)=4,\qquad r_{L_2}(6)=2,\qquad
a_E(6)=\frac{4/4+2/2}{3/4}=\frac83.
$$
For each $1\le m\le8$ the same test uses $23y^2\le4A_i m$ and then the square identity for $x$.

\textbf{The real density.} For real $t>0$, the ellipse $Q_i\le t$ has area $2\pi t/\sqrt{23}$ in the basis coordinates. The change of variables by the square root of the Gram matrix makes it a disk of radius $\sqrt{2t}$ with area scaling $1/\sqrt{23}$ on returning to the original coordinates. Differentiating gives $\alpha_\infty(m)=2\pi/\sqrt{23}$. Here $c_2=1/2$ by \ref{KF26}.

\textbf{The finite densities.} We use $Q_1$ to compute \ref{UA23}. The two lattices are locally isometric by \ref{KF28}. For a prime $p$ and integer $k\ge1$, let $N_{p,k}(m)$ be the number of pairs modulo $p^k$ with $Q_1(x,y)\equiv m\pmod{p^k}$. In rank two $\alpha_p(m)=\lim_{k\to\infty}N_{p,k}(m)/p^k$. For positive integers $n$ put $\chi(n)=\left(\frac{-23}{n}\right)=\left(\frac n{23}\right)$, using the Kronecker symbol and quadratic reciprocity.

At $p=2$ and $p=3$, the polynomial $T^2-T+6$ has distinct roots $0,1$ modulo $p$. They lift to roots $\rho,\sigma\in\Z_p$, and $Q_1=(x+\rho y)(x+\sigma y)$. The change to these two factors as coordinates is invertible modulo $p^k$. The same argument works for every split prime $p\ne2,3,23$, by the discriminant $-23$.

For a split prime and $k>v=v_p(m)$, the first factor $u$ has valuation $j$ for some $0\le j\le v$. There are $(p-1)p^{k-j-1}$ choices of $u$ and $p^j$ choices of the second factor for each such $u$. Therefore
$$
N_{p,k}(m)=(v+1)(p-1)p^{k-1},\qquad
\alpha_p(m)=(v+1)(1-1/p).
$$
In particular $v_2(6)=v_3(6)=1$, giving $N_{2,k}(6)=2^k$, $N_{3,k}(6)=4\cdot3^{k-1}$ for $k\ge2$, and $\alpha_2(6)=1$, $\alpha_3(6)=4/3$.

For an inert prime $p$ with $p\nmid m$, the form modulo $p$ is the norm from $\mathbb F_{p^2}$ to $\mathbb F_p$. Each nonzero norm has $p+1$ preimages. The gradient is nonzero at each solution, so there are $p$ lifts per solution at each higher power and $\alpha_p(m)=1+1/p$. For an inert $p$ dividing one of the table entries $1\le m\le8$, the only cases are $p=5,7$ and $m=p$. A solution modulo $p$ then has both coordinates zero, so its value is divisible by $p^2$ and there is no solution modulo $p^2$. In particular, for $m=6$ all $p\ne2,3,23$ have $\alpha_p(6)=1-\chi(p)/p$.

At $p=23$ use $u=2x+y$ and $4Q_1=u^2+23y^2$. For $m=6$ the equation modulo $23$ is $u^2\equiv24\equiv1$, so $u\equiv\pm1$ and $y$ is arbitrary. At every higher power $23^k$, each $y$ gives two roots of $u^2\equiv4m-23y^2$ by Hensel's lemma. Thus $N_{23,k}(6)=2\cdot23^k$ and $\alpha_{23}(6)=2$. For all $1\le m\le8$ the same argument gives $\alpha_{23}(m)=1+\chi(m)$, with zero solutions when $4m$ is a nonsquare modulo $23$.

\textbf{The Euler product.} In increasing prime order,
$$
\prod_p(1-\chi(p)/p)=\frac{1}{L(1,\chi)}.
$$
The prime number theorem in arithmetic progressions with its fixed-modulus error term, followed by partial summation, gives convergence of $\sum_p\chi(p)/p$ in this order. Higher powers in the logarithm of the Euler product converge absolutely, so letting $s\downarrow1$ in the Euler product for $L(s,\chi)$ gives the identity. The product at $1$ is conditional, as $\sum_{p\ne23}1/p$ diverges \cite{Davenport}.

For $\Q(\sqrt{-23})$ the reduced proper forms have coefficient triples $(1,1,6)$, $(2,1,3)$ and $(2,-1,3)$, giving class number $h=3$. Its units are $\pm1$, so $w=2$. The imaginary quadratic class number formula gives
$$
L(1,\chi)=\frac{2\pi h}{w\sqrt{23}}=\frac{3\pi}{\sqrt{23}}.
$$
The generic factors at $2,3,23$ are $1/2,2/3,1$, respectively. Removing them leaves $\sqrt{23}/\pi$. Replacing them by the actual densities for $m=6$ gives
\begin{align*}
\prod_p\alpha_p(6)&=1\cdot\frac43\cdot2\cdot\frac{\sqrt{23}}{\pi}
                    =\frac{8\sqrt{23}}{3\pi},\\
c_2\alpha_\infty(6)\prod_p\alpha_p(6)
 &=\frac12\cdot\frac{2\pi}{\sqrt{23}}\cdot\frac{8\sqrt{23}}{3\pi}
   =\frac83.
\end{align*}

For $1\le m\le8$, if $\chi(m)=1$ then every prime dividing $m$ is split. Its correction to the generic Euler factor is $v_p(m)+1$, and the correction at $23$ is $2$. If $\chi(m)=-1$ then $m=5$ or $7$, and the factors at $23$ and at $p=m$ both vanish. Thus the full Siegel product for each row is $\frac23\sum_{d\mid m}\chi(d)$. The column of averages uses $a_E(m)=(r_{L_1}(m)+2r_{L_2}(m))/3$.
$$
\begin{array}{c|rr|cc}
m & r_{L_1}(m) & r_{L_2}(m) & a_E(m) & c_2\alpha_\infty(m)\prod_p\alpha_p(m)\\ \hline
1 & 2 & 0 & 2/3 & 2/3\\
2 & 0 & 2 & 4/3 & 4/3\\
3 & 0 & 2 & 4/3 & 4/3\\
4 & 2 & 2 & 2 & 2\\
5 & 0 & 0 & 0 & 0\\
6 & 4 & 2 & 8/3 & 8/3\\
7 & 0 & 0 & 0 & 0\\
8 & 4 & 2 & 8/3 & 8/3
\end{array}
$$
~~~

### ai_reply

I added V223 as a listed example directly after KF26. At $m=6$ it computes both representation counts, the weighted average, the real density, and every local factor, with the Euler product evaluated through $L(1,\chi)$. The table compares the two sides for $m=1,\ldots,8$, and the report includes the verification script and its output.

## Remark #33 — Dual reductive pairs

### UA25 statement

~~~tex
A seesaw consists of two \hyperref[V224]{dual reductive pairs} $(G,H')$ and $(G',H)$ in the same symplectic group, with $G\subseteq G'$ and $H\subseteq H'$. See \hyperref[V225]{the orthogonal and unitary examples}.

Let $f$ be a form on $H$ and $g$ a form on $G$. Use compatible covers or splittings and integration measures, and suppose the integrals converge absolutely. Let $\theta(f)$ be the lift from $H$ to $G'$, and $\theta^*(g)$ the lift from $G$ to $H'$ using the conjugate theta kernel. The kernels agree before conjugation when restricted to $G\times H$. Kudla's identity is
$$
\langle\theta(f)|_G,g\rangle_G
=\langle f,\theta^*(g)|_H\rangle_H.
$$
Each pairing is the integral of the first form times the complex conjugate of the second over the corresponding automorphic quotient \cite[Section 1, equation (1.14)]{Kudla1984}.
~~~

### V224 definition

~~~tex
Let $W$ be a finite-dimensional symplectic space over a field of characteristic zero. A dual reductive pair in $\operatorname{Sp}(W)$ is a pair of algebraic subgroups $G,H$ acting reductively on $W$, with $G$ the full centralizer of $H$ in $\operatorname{Sp}(W)$ and $H$ the full centralizer of $G$ there.
~~~

### V225 example

~~~tex
For a nonzero nondegenerate real quadratic space $V$, the pair $(\mathrm O(V),\mathrm{SL}_2(\R))$ acts in $\operatorname{Sp}(V\otimes_\R\R^2)$. The alternating form on the tensor product is the quadratic space's symmetric bilinear form times the determinant form on $\R^2$. The two groups act on their respective tensor factors. For positive definite $V$ this is the real pair behind the lattice theta series in \ref{KE25} and the lift in \ref{KF25}.

For the unitary setting, take the CM extension $E/E^+$ from \ref{KD22}, a nonzero Hermitian space $V$ over $E$, and a nonzero nondegenerate skew-Hermitian space $W$ over $E$. The trace to $E^+$ of the tensor product of their forms gives an alternating form on $V\otimes_E W$. The unitary groups $\mathrm U(V)$ and $\mathrm U(W)$ act on their respective tensor factors and form a dual reductive pair. A Hermitian form can be made skew-Hermitian by multiplying it by a nonzero scalar $\delta\in E$ with $\overline\delta=-\delta$, which preserves its unitary group \cite[Section 2]{Kudla1984}.

For a concrete unitary seesaw in the notation of \ref{UA25}, take an orthogonal sum $V=V_1\perp V_2$ with both summands nonzero. In the symplectic space $V\otimes_E W$, the two pairs are
\begin{align*}
(G,H')&=(\mathrm U(V_1)\times\mathrm U(V_2),\mathrm U(W)\times\mathrm U(W)),\\
(G',H)&=(\mathrm U(V),\mathrm U(W)).
\end{align*}
The first pair acts separately on $V_1\otimes_E W$ and $V_2\otimes_E W$. The inclusion $G\subseteq G'$ is block diagonal, and $H\subseteq H'$ is diagonal.

In the definite chain of \ref{KF29} and \ref{C4W2}, a step on the spaces denoted by $X_j$ in \cite[Section 4.1]{Zhang} has source $\mathrm U(X_j)$ and target $\mathrm U(X_{j+1})$. This gives a pair $(G,H')=(\mathrm U(X_j),\mathrm U(X_{j+1}))$ of the unitary tensor-product type above, using a skew-Hermitian form on the target space.
~~~

### ai_reply

I linked “dual reductive pairs” in UA25 to the unlisted definition V224 and added the linked example V225. It gives the orthogonal–$\mathrm{SL}_2$ pair behind the lattice theta series, an explicit unitary seesaw, and the source and target unitary groups that instantiate $(G,H')$ for a step in the KF29/C4W2 chain.

## Verification sources

Kudla’s definition and tensor-product construction supply the dual-pair conventions in V224 and V225. [Kudla, *Seesaw dual reductive pairs*, §§1–2](https://wiki.epfl.ch/tan/documents/1984%20kudla-1.pdf).

Zhang’s description of the definite chain identifies the adjacent groups as U(Xⱼ) and U(Xⱼ₊₁). [Zhang, *A preliminary note on Alpöge’s proposed proof of the generalized Riemann hypothesis*, §4.1](https://www.ihes.fr/~rzhang/files/GRH%20note.pdf).

## Local checks

The Part G checker restored the specified backup and applied E, F, and G to in-memory SQLite. It verified the snapshot fallback, tag and revision guards, TeX and links, reader and editor placement, and the exact write scope.

~~~text
PASS: E/F baseline, Part G apply, SQLite integrity, guards, rollback, and snapshot fallback
PASS: exact report TeX, 23 matching stored refs, reader/editor order, and hidden links
PASS: snapshots and exact write scope, including KC27, MA26, and both remark tables
~~~

Type checking passed. The default Node test runner hit a Windows process-spawn EPERM error. All 49 tests passed in a single process with `node --test --test-isolation=none "test/*.test.ts"`.

## Siegel verification script

The standard-library Python script counts integer vectors and basis images, lifts the congruence solutions for both forms, and checks the genus average and the Euler product exactly after cancellation. It also checks the real density by numerical integration and the class number formula value against a finite cotangent sum. The prime cutoffs illustrate convergence in increasing prime order. The proof in V223 justifies the infinite product.

~~~python
from fractions import Fraction as F
from itertools import product
from math import cos, fsum, isclose, isqrt, pi, sqrt, tan

forms = [(1, 1, 6), (2, 1, 3)]
targets = range(1, 9)
disc = -23
modulus = -disc


def q(form, x, y):
    a, b, c = form
    return a * x*x + b * x*y + c * y*y


def vectors(form, m):
    a, b, c = form
    # Bound the cross term by |b|(x^2+y^2)/2.
    x_limit = isqrt(2*m // (2*a - abs(b)))
    y_limit = isqrt(2*m // (2*c - abs(b)))
    return [(x, y) for x, y in product(range(-x_limit, x_limit + 1),
                                       range(-y_limit, y_limit + 1))
            if q(form, x, y) == m]


grams, orders = [], []
for i, (a, b, c) in enumerate(forms, 1):
    form = (a, b, c)
    gram_det = 4*a*c - b*b
    assert gram_det == modulus
    grams.append(((2*a, b), (b, 2*c)))
    assert vectors(form, a) == [(-1, 0), (1, 0)]
    assert (4*a*a, 4*a*b, b*b + modulus) == tuple(4*a*v for v in form)
    by_det = {-1: 0, 1: 0}
    for (x, y), (s, t) in product(vectors(form, a), vectors(form, c)):
        if q(form, x+s, y+t) - a - c == b:
            by_det[x*t - y*s] += 1
    orders.append(sum(by_det.values()))
    print(f"L{i}: G={grams[-1]}, det={gram_det}, D={-gram_det}, "
          f"|O|={orders[-1]} (+:{by_det[1]}, -:{by_det[-1]})")
    print(f"L{i}: Q=6 vectors {vectors(form, 6)}")
assert orders == [4, 2]
assert vectors(forms[0], 6) == [(-1, 1), (0, -1), (0, 1), (1, -1)]
assert vectors(forms[1], 6) == [(-1, -1), (1, 1)]
mass = sum(F(1, order) for order in orders)
assert mass == F(3, 4)
print(f"mass={mass}")

reduced = []
for a in range(1, isqrt(modulus // 3) + 1):
    for b in range(-a, a + 1):
        c, remainder = divmod(b*b + modulus, 4*a)
        if not remainder and a <= c and (b >= 0 or (abs(b) != a and a != c)):
            reduced.append((a, b, c))
h, w = len(reduced), len(vectors(forms[0], 1))
assert reduced == [(1, 1, 6), (2, -1, 3), (2, 1, 3)] and (h, w) == (3, 2)
print(f"reduced proper forms={reduced}, h={h}, w={w}")

squares = {x*x % modulus for x in range(1, modulus)}


def chi(n):
    res = n % modulus
    return 0 if not res else 1 if res in squares else -1


assert [chi(m) for m in targets] == [1, 1, 1, 1, -1, 1, -1, 1]
for p in (2, 3):
    assert [t for t in range(p) if (t*t - t + 6) % p == 0] == [0, 1]
assert [u for u in range(modulus) if (u*u - 4*6) % modulus == 0] == [1, 22]
print("split roots mod 2 and mod 3: 0, 1; roots of u^2=24 mod 23: 1, 22")

L_value = 2*pi*h / (w*sqrt(modulus))
cot_sum = pi / (2*modulus) * fsum(
    chi(a) / tan(pi*a/modulus) for a in range(1, modulus)
)
assert isclose(L_value, cot_sum, rel_tol=1e-13)

# Integrate the vertical-coordinate slices of Q <= t after setting
# y = 2 sqrt(a*t/23) sin(theta), then take a centered derivative.
def area(form, t):
    a, b, c = form
    y_max = sqrt(4*a*t / (4*a*c - b*b))
    steps = 256
    return pi / steps * fsum(
        (2*sqrt(t/a)*y_max) * cos(-pi/2 + (i + 0.5)*pi/steps)**2
        for i in range(steps)
    )


alpha_real = 2*pi/sqrt(modulus)
for form, m in product(forms, targets):
    derivative = (area(form, m + 0.125) - area(form, m - 0.125)) / 0.25
    assert isclose(derivative, alpha_real, rel_tol=1e-13)
print(f"alpha_inf={alpha_real:.12f}; L(1,chi)={L_value:.12f}; "
      f"1/L(1,chi)={1/L_value:.12f}")

levels = {2: 5, 3: 4, 5: 3, 7: 3, 11: 2, 13: 2, 17: 2, 19: 2, 23: 3}


def counts(form, p, top, m):
    points = [(0, 0)]
    digits = list(product(range(p), repeat=2))
    scale = 1
    output = []
    for _ in range(top):
        lifts = ((x + scale*i, y + scale*j) for x, y in points for i, j in digits)
        points = [(x, y) for x, y in lifts if (q(form, x, y) - m) % (p*scale) == 0]
        scale *= p
        output.append(len(points))
    return output


def valuation(m, p):
    v = 0
    while m % p == 0:
        m //= p
        v += 1
    return v


densities = {}
for p, m in product(levels, targets):
    v = valuation(m, p)
    left, right = [counts(form, p, levels[p], m) for form in forms]
    assert left == right
    base = 1 - F(chi(p), p)
    predicted = 1 + chi(m) if p == modulus else base * sum(chi(p)**j for j in range(v + 1))
    for k, n in enumerate(left, 1):
        if k > v:
            expected_density = predicted
        elif chi(p) == 1:
            expected_density = 1 + k*base
        else:
            # Here k=v=1, and the anisotropic form vanishes only at the origin.
            assert k == v == 1
            expected_density = F(1, p)
        assert F(n, p**k) == expected_density
    densities[p, m] = F(left[-1], p**levels[p])
    if m == 6 and p in (2, 3, 23):
        print(f"m=6, p={p}: N(p^k) for k=1..{levels[p]} {left}; alpha_p={predicted}")
print("PASS: both forms agree with the density formulas for m=1..8 "
      "at p=2,3,5,7,11,13,17,19,23")

# A prime-ordered numerical check of the generic Euler product.
ceiling = 1_000_000
is_prime = bytearray(b"\1") * (ceiling+1)
is_prime[:2] = b"\0\0"
for p in range(2, isqrt(ceiling) + 1):
    if is_prime[p]:
        is_prime[p*p::p] = b"\0" * (1 + (ceiling-p*p)//p)
euler = 1.0
for p in range(2, ceiling+1):
    if is_prime[p]:
        euler *= 1 - chi(p)/p
    if p in (10_000, 100_000, ceiling):
        print(f"generic prime product through {p}: {euler:.12f}")
assert isclose(euler, 1/L_value, rel_tol=0.002)

base_2 = 1 - F(chi(2), 2)
base_3 = 1 - F(chi(3), 3)
other = 1 / (L_value * base_2 * base_3)
finite = densities[2, 6] * densities[3, 6] * densities[23, 6] * other
assert isclose(other, sqrt(modulus)/pi, rel_tol=1e-13)
assert isclose(finite, 8*sqrt(modulus)/(3*pi), rel_tol=1e-13)
print(f"m=6: product outside 2,3,23={other:.12f}; full finite product={finite:.12f}")

expected_counts = [(2, 0), (0, 2), (0, 2), (2, 2), (0, 0), (4, 2), (0, 0), (4, 2)]
expected = [F(2, 3), F(4, 3), F(4, 3), F(2), F(0), F(8, 3), F(0), F(8, 3)]
print("m  r_L1  r_L2  a_E  Siegel product")
for m in targets:
    r1, r2 = [len(vectors(form, m)) for form in forms]
    assert (r1, r2) == expected_counts[m-1]
    a_e = (F(r1, orders[0]) + F(r2, orders[1])) / mass
    correction = F(1)
    for p in (2, 3, 5, 7, 23):
        correction *= densities[p, m] / (1 - F(chi(p), p))
    divisor_sum = sum(chi(d) for d in range(1, m+1) if m % d == 0)
    assert correction == 2*divisor_sum
    # alpha_inf/L(1,chi) = w/h exactly. Recover c_2 from the
    # independently counted a_E and p-adic factors when they are nonzero.
    without_c2 = F(w, h) * correction
    if without_c2:
        assert a_e / without_c2 == F(1, 2)
    siegel = F(1, 2) * without_c2
    assert a_e == siegel == expected[m-1]
    print(f"{m}  {r1:4}  {r2:4}  {a_e!s:>3}  {siegel}")
print("PASS: c_2=1/2 from each nonzero row; all eight Siegel products agree exactly")

~~~

## Siegel verification script output

~~~text
L1: G=((2, 1), (1, 12)), det=23, D=-23, |O|=4 (+:2, -:2)
L1: Q=6 vectors [(-1, 1), (0, -1), (0, 1), (1, -1)]
L2: G=((4, 1), (1, 6)), det=23, D=-23, |O|=2 (+:2, -:0)
L2: Q=6 vectors [(-1, -1), (1, 1)]
mass=3/4
reduced proper forms=[(1, 1, 6), (2, -1, 3), (2, 1, 3)], h=3, w=2
split roots mod 2 and mod 3: 0, 1; roots of u^2=24 mod 23: 1, 22
alpha_inf=1.310134702739; L(1,chi)=1.965202054108; 1/L(1,chi)=0.508853528781
m=6, p=2: N(p^k) for k=1..5 [3, 4, 8, 16, 32]; alpha_p=1
m=6, p=3: N(p^k) for k=1..4 [5, 12, 36, 108]; alpha_p=4/3
m=6, p=23: N(p^k) for k=1..3 [46, 1058, 24334]; alpha_p=2
PASS: both forms agree with the density formulas for m=1..8 at p=2,3,5,7,11,13,17,19,23
generic prime product through 10000: 0.508958524075
generic prime product through 100000: 0.508846000423
generic prime product through 1000000: 0.508843096351
m=6: product outside 2,3,23=1.526560586342; full finite product=4.070828230246
m  r_L1  r_L2  a_E  Siegel product
1     2     0  2/3  2/3
2     0     2  4/3  4/3
3     0     2  4/3  4/3
4     2     2    2  2
5     0     0    0  0
6     4     2  8/3  8/3
7     0     0    0  0
8     4     2  8/3  8/3
PASS: c_2=1/2 from each nonzero row; all eight Siegel products agree exactly
~~~
