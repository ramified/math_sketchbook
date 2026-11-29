# Remark round 6 implementation report

## Placement and editorial choices

All rows are in section 130. The site orders rows by position and then ID. D224, D225 and D229 share their anchors' positions and follow them in editor order. I kept the sum-of-three-squares example separate so readers can follow the local calculations from TA24. I kept V225 as the orthogonal example and moved it to position 14 immediately after V224, with D228 next. The two dual-pair examples are unlisted and linked from the unlisted definition to keep the worked checks alongside it. UA25 links to D229 and retains a link to V225 as a dual-pair example. Existing reader numbering is preserved.

| New tag | Type | Position | Placement |
| --- | --- | ---: | --- |
| D222 | Unlisted definition | 15 | Clifford algebra |
| D223 | Unlisted definition | 16 | Quaternion algebras and orders |
| D224 | Unlisted example | −1 | After TA24 |
| D225 | Unlisted example | 9 | After UA22 |
| D226 | Unlisted definition | 17 | Completely reducible actions |
| D227 | Unlisted definition | 18 | Centralizers |
| D228 | Unlisted example | 14 | After V225 |
| D229 | Unlisted example | 12 | After UA25 |

TA24 uses Voight's splitting criterion over fields and the integral correspondence with similarity up to a unit over ℤ. The trivial-weight example uses Gross's transformation rule for the full orthogonal group, extending the rule from the connected-group setting of his paper. The unitary example uses Kudla's tensor-product result for its centralizers. [Voight, Chapter 5](https://link.springer.com/chapter/10.1007/978-3-030-56694-4_5) · [Voight, Chapter 22](https://link.springer.com/chapter/10.1007/978-3-030-56694-4_22) · [Gross](https://link.springer.com/article/10.1007/BF02780173) · [Kudla](https://wiki.epfl.ch/tan/documents/1984%20kudla-1.pdf)

## Full TeX

### TA24

Title `Genus symbols and class groups`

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

Let $V$ be a nondegenerate \hyperref[V222]{ternary quadratic space} over $\Q$ with form $q$. When $V=L\otimes_\Z\Q$ comes from an even \hyperref[V222]{ternary lattice} $L$ as in \ref{KF22}, take $q$ to extend $Q(x)=\langle x,x\rangle/2$ on $L$. Write $q=\langle a,b,c\rangle$ in a $q$-orthogonal basis $e_1,e_2,e_3$, where $a=q(e_1)$, $b=q(e_2)$ and $c=q(e_3)$. In the \hyperref[D222]{even Clifford algebra} $C_0(V)$, the convention $v^2=q(v)$ gives $e_re_s=-e_se_r$ for distinct basis indices $r,s$. The products $i=e_1e_2$ and $j=e_2e_3$ satisfy
$$
i^2=-ab,\qquad j^2=-bc,\qquad ij=b\cdot e_1e_3=-ji.
$$
Thus the basis $1,i,j,ij$ identifies $C_0(V)$ with the \hyperref[D223]{quaternion algebra}
$$
C_0(V)\cong\left(\frac{-ab,\,-bc}{\Q}\right).
$$
This is the central simple $\Q$-algebra attached to the ternary space.

The algebra is isomorphic to $M_2(\Q)$ exactly when $V$ is isotropic, meaning that $q$ vanishes on a nonzero vector. At each place $v$ of $\Q$, it is \hyperref[D223]{ramified} exactly when $V\otimes_\Q\Q_v$ is anisotropic, meaning that the extended form has no nonzero zero. In particular, positive definite $V$ gives a definite quaternion algebra. See \href{https://link.springer.com/chapter/10.1007/978-3-030-56694-4_5}{Voight, Chapter 5}.

For an even ternary lattice $L$ as above, the integral even Clifford algebra $C_0(L)$ is a \hyperref[D223]{quaternion order} in $C_0(V)$. Over $\Z$, this construction gives a bijection from similarity classes of nondegenerate integral ternary quadratic forms to isomorphism classes of quaternion $\Z$-orders. Here similarity allows a lattice isomorphism carrying one form to a unit multiple of the other, with the unit in $\Z^\times$. See \href{https://link.springer.com/chapter/10.1007/978-3-030-56694-4_22}{Voight, Chapter 22} and the \hyperref[D224]{example of the sum of three squares}.
~~~

### UA22

Title `Functions on a genus`

~~~tex
Let $\mathcal G$ be a genus as in \ref{KF22} and let $L_1,\dots,L_h$ represent its isometry classes as in \ref{KF23}. The complex vector space $M(\mathcal G)$ of functions on the finite set $\mathcal G$ has the indicator functions of the classes as a basis, so $M(\mathcal G)\cong\C^{|\mathcal G|}$. Write $f(L_i)$ for $f([L_i])$.

See \hyperref[D225]{the example of trivial weight for discriminant $-23$}.
~~~

### V224

Title `Dual reductive pairs`

~~~tex
Let $W$ be a finite-dimensional symplectic space over a field of characteristic zero. A dual reductive pair in $\operatorname{Sp}(W)$ is a pair of algebraic subgroups $G,H$ that each \hyperref[D226]{act reductively} on $W$ and are each other's \hyperref[D227]{full centralizer} in $\operatorname{Sp}(W)$:
$$
G=Z_{\operatorname{Sp}(W)}(H),\qquad
H=Z_{\operatorname{Sp}(W)}(G).
$$
See the \hyperref[V225]{orthogonal example} and the \hyperref[D228]{unitary example}.
~~~

### V225

Title `The orthogonal–symplectic dual pair`

~~~tex
Let $V$ be a nonzero nondegenerate real quadratic space, with symmetric bilinear form $B$, and put $W=V\otimes_\R\R^2$. Give $W$ the bilinear form determined on pure tensors by
$$
\langle v\otimes x,v'\otimes x'\rangle=B(v,v')\det(x,x')
\qquad (v,v'\in V,\ x,x'\in\R^2).
$$
Then $(\mathrm O(V),\mathrm{SL}_2(\R))$ is a dual reductive pair in $\operatorname{Sp}(W)$ as in \ref{V224}.

\textbf{Idea.} Each group sees the tensor product as repeated copies of its standard representation. A commuting map acts on the factor that indexes those copies.

\emph{(a)} \textbf{The form is alternating and nondegenerate.} Interchanging the pure tensors reverses the determinant and preserves $B$. In the coordinates $W\cong V\oplus V$ given by the standard basis of $\R^2$, the form is $B(v_1,v_2')-B(v_2,v_1')$. Pairing $(v_1,v_2)$ with $(0,u)$ and with $(u,0)$ for every $u\in V$ detects both components by nondegeneracy of $B$.

\emph{(b)} \textbf{Both actions preserve the form.} An element $g\in\mathrm O(V)$ acts by $g\otimes 1$ and preserves $B$. An element $A\in\mathrm{SL}_2(\R)$ acts by $1\otimes A$ and preserves the determinant form.

\emph{(c)} \textbf{The actions commute.} In either order, $g\otimes 1$ and $1\otimes A$ send $v\otimes x$ to $gv\otimes Ax$.

\emph{(d)} \textbf{The full centralizer of $\mathrm O(V)$ is $\mathrm{SL}_2(\R)$.} Put $n=\dim_\R V$ and choose a $B$-orthogonal basis $v_1,\dots,v_n$. The reflection in any vector $u\in V$ with $B(u,u)\ne0$ is
$$
r_u(v)=v-\frac{2B(v,u)}{B(u,u)}u\qquad(v\in V).
$$
The reflections $r_{v_i}$ change one coordinate sign at a time, so every commuting endomorphism of $V$ is diagonal. For distinct $i,j$, choose a nonzero real $t$ with $B(v_i+tv_j,v_i+tv_j)\ne0$. The reflection in $v_i+tv_j$ has nonzero entries in both off-diagonal positions on their plane. Commuting with it forces the two corresponding diagonal entries to agree. Thus $\operatorname{End}_{\mathrm O(V)}(V)=\R\cdot\operatorname{id}_V$.

The same reflections also show absolute irreducibility. Over $\C$, applying $(1-r_{v_i})/2$ to a vector in a nonzero invariant subspace puts a nonzero multiple of some $v_i$ in that subspace. The mixed reflections and the coordinate projections then put all the other basis lines in it. For $n=1$ the single coordinate line already gives the claim.

On $W\cong V\oplus V$, each of the four blocks of a commuting endomorphism is therefore scalar. Such an endomorphism is $1\otimes A$ for $A\in M_2(\R)$. It scales the form by $\det A$, so belongs to $\operatorname{Sp}(W)$ exactly when $\det A=1$.

\emph{(e)} \textbf{The full centralizer of $\mathrm{SL}_2(\R)$ is $\mathrm O(V)$.} On $\R^2$, the upper and lower shears
$$
\begin{pmatrix}1&1\\0&1\end{pmatrix},\qquad
\begin{pmatrix}1&0\\1&1\end{pmatrix}
$$
have distinct invariant lines. An endomorphism commuting with both preserves their fixed lines and is diagonal in the standard basis. Commuting with the upper shear then forces its diagonal entries to agree. On $W\cong(\R^2)^{\oplus n}$, each block of a commuting map is therefore scalar, giving $T\otimes 1$ for a linear map $T\colon V\to V$. Pairing tensors with the two standard vectors of $\R^2$ gives the condition $B(Tv,Tv')=B(v,v')$ for all $v,v'\in V$. This is exactly $T\in\mathrm O(V)$.

\emph{(f)} \textbf{Both actions are completely reducible.} For $\mathrm O(V)$, $W$ is the sum of two copies of the irreducible $V$ from step (d). For $\mathrm{SL}_2(\R)$, $W$ is the sum of $n$ copies of $\R^2$. Each copy is irreducible because the two shears have no common invariant line.

For positive definite $V$ this is the real pair behind the lattice theta series in \ref{KE25} and the lift in \ref{KF25}.
~~~

### UA25

Title `Kudla's seesaw identity`

~~~tex
A seesaw consists of two \hyperref[V224]{dual reductive pairs} $(G,H')$ and $(G',H)$ in the same symplectic group, with $G\subseteq G'$ and $H\subseteq H'$. See \hyperref[D229]{a unitary seesaw} and \hyperref[V225]{the orthogonal–symplectic example of a dual reductive pair}.

Let $f$ be a form on $H$ and $g$ a form on $G$. Use compatible covers or splittings and integration measures, and suppose the integrals converge absolutely. Let $\theta(f)$ be the lift from $H$ to $G'$, and $\theta^*(g)$ the lift from $G$ to $H'$ using the conjugate theta kernel. The kernels agree before conjugation when restricted to $G\times H$. Kudla's identity is
$$
\langle\theta(f)|_G,g\rangle_G
=\langle f,\theta^*(g)|_H\rangle_H.
$$
Each pairing is the integral of the first form times the complex conjugate of the second over the corresponding automorphic quotient \cite[Section 1, equation (1.14)]{Kudla1984}.
~~~

### KF26

Title `Siegel's formula`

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

For $n>4$, $E$ is the weight-$n/2$ Eisenstein series attached to $L$ by the absolutely convergent Siegel–Weil formula.
~~~

### D222

Title `Clifford algebra and its even part`

~~~tex
Let $R$ be a field of characteristic different from two or $R=\Z$. Let $M$ be a finite-dimensional quadratic space over $R$ in the field case or a finite-rank free lattice over $\Z$ in the integral case. Write $q\colon M\to R$ for the quadratic form and $T_R(M)$ for the tensor algebra. The Clifford algebra of $(M,q)$ is
$$
C(M)=T_R(M)/\langle v\otimes v-q(v)1\mid v\in M\rangle,
$$
where the brackets denote a two-sided ideal. In $C(M)$ the image of each $v\in M$ satisfies $v^2=q(v)1$. The even Clifford algebra $C_0(M)$ is the subalgebra spanned over $R$ by products of an even number of vectors, including the empty product $1$.

In dimension or rank three, an ordered basis $e_1,e_2,e_3$ of $M$ gives the following basis of $C_0(M)$:
$$
1,\qquad e_1e_2,\qquad e_1e_3,\qquad e_2e_3.
$$
The dimension of $C_0(M)$ over a field and its rank over $\Z$ are four.
~~~

### D223

Title `Quaternion algebras and orders`

~~~tex
Let $F$ be a field of characteristic different from two and let $a,b\in F^\times$. The quaternion algebra
$$
(a,b)_F=\left(\frac{a,\,b}{F}\right)
$$
is the associative $F$-algebra with basis $1,i,j,k$, identity $1$, and relations
$$
i^2=a,\qquad j^2=b,\qquad k=ij=-ji.
$$
For a place $v$ of a number field $F$, let $F_v$ be its completion. A quaternion algebra $A$ over $F$ is ramified at $v$ if $A\otimes_F F_v$ is not isomorphic to $M_2(F_v)$. Over $\Q$, the algebra is definite if it is ramified at the real place $\infty$. A quaternion $\Z$-order in a quaternion algebra $A$ over $\Q$ is a subring containing $1$ that is a full-rank $\Z$-lattice in $A$.
~~~

### D224

Title `The Clifford algebra of the sum of three squares`

~~~tex
Take $L=\Z^3$ with Gram matrix $2I_3$, where $I_3$ is the identity matrix, so its quadratic form is $Q(x,y,z)=x^2+y^2+z^2$ on $(x,y,z)\in\Z^3$. For the standard basis $e_1,e_2,e_3$ and the products $i=e_1e_2$ and $j=e_2e_3$ from \ref{TA24}, the Clifford relations give
$$
i^2=j^2=-1,\qquad k=ij=e_1e_3=-ji.
$$
Thus $C_0(L\otimes_\Z\Q)$ is the rational Hamilton quaternion algebra $(-1,-1)_\Q$. The basis from \ref{D222} gives the Lipschitz order
$$
C_0(L)=\Z+\Z i+\Z j+\Z k.
$$

The algebra is ramified exactly at $2$ and $\infty$. Over $\R$ a sum of squares can vanish only at the zero vector. A nonzero zero over $\Q_2$ could be scaled to an integral triple with at least one odd coordinate. Its odd squares would each be $1$ modulo $8$ and its even squares would be $0$ or $4$ modulo $8$. With one, two or three odd coordinates the resulting sum cannot be $0$ modulo $8$.

For an odd prime $p$, the sets of squares and of elements of the form $-1-y^2$ in $\Z/p\Z$ each have $(p+1)/2$ elements, so they intersect. This gives $x^2+y^2+1=0$ in $\Z/p\Z$ for some $x,y$. The derivative with respect to the third coordinate at $z=1$ is $2$, a unit modulo $p$. Hensel's lemma lifts this zero to a nonzero zero over $\Q_p$. The criterion in \ref{TA24} now gives the ramification set.
~~~

### D225

Title `Algebraic modular forms for discriminant $-23$`

~~~tex
Use the genus $\mathcal G$ of discriminant $-23$ and its representatives $L_1,L_2$ from \ref{KF28}. Put $V=L_1\otimes_\Z\Q$ and let $L_{1,p}=L_1\otimes_\Z\Z_p$ for every prime $p$. Since $V$ is positive definite, its real orthogonal group $O(V)(\R)$ is compact. In the notation of \ref{TA24}, put $K=\prod_p O(L_{1,p})$. Here the level $K$ is the group of finite adelic isometries that preserve the local copies of $L_1$.

Apply Gross's transformation rule to the full orthogonal group with the trivial coefficient representation \cite{Gross1999}. An algebraic modular form of trivial weight and level $K$ is a function $f\colon O(V_{\mathbb A_f})\to\C$ satisfying
$$
f(\gamma g k)=f(g)
\qquad(\gamma\in O(V),\ g\in O(V_{\mathbb A_f}),\ k\in K).
$$
At trivial weight, every rational isometry acts as the identity on the coefficient space $\C$. This gives the invariance on the left. The level gives the invariance on the right. Thus $f$ is constant on each double coset in $O(V)\backslash O(V_{\mathbb A_f})/K$. Each double coset is a class of $\mathcal G$ by \ref{TA24}. Here $h=2$, so the two class values specify the entire form.
$$
M(\mathcal G)\cong\C^2,\qquad f\longmapsto(f(L_1),f(L_2)).
$$
The constant function $1$ is $(1,1)$. The functions supported on the respective classes and equal to $1$ there are $(1,0)$ and $(0,1)$.

For $f=(x_1,x_2)$ and $g=(y_1,y_2)$ in $\C^2$, the inner product of \ref{KF24} is
$$
\langle f,g\rangle_{\mathcal G}=\frac{x_1\overline{y_1}}4+\frac{x_2\overline{y_2}}2.
$$
The denominators are $|O(L_1)|=4$ and $|O(L_2)|=2$ from \ref{KF28}.
~~~

### D226

Title `Completely reducible actions`

~~~tex
Let $G$ be a group acting linearly on a finite-dimensional vector space $W$ over a field. The action is reductive, or completely reducible, if every $G$-stable subspace of $W$ has a $G$-stable complement. Equivalently, $W$ is a direct sum of irreducible $G$-subrepresentations.
~~~

### D227

Title `Centralizers`

~~~tex
Let $S$ be a group and let $H$ be a subgroup of $S$. The centralizer of $H$ in $S$ is
$$
Z_S(H)=\left\{g\in S\;\middle|\;gh=hg\text{ for every }h\in H\right\}.
$$
For a finite-dimensional symplectic space $W$ and a subgroup $H$ of $\operatorname{Sp}(W)$, this is
$$
Z_{\operatorname{Sp}(W)}(H)=
\left\{g\in\operatorname{Sp}(W)\;\middle|\;gh=hg\text{ for every }h\in H\right\}.
$$
A subgroup $G$ of $S$ is the full centralizer of $H$ in $S$ if $G=Z_S(H)$.
~~~

### D228

Title `A unitary dual pair`

~~~tex
Use the CM extension $E/E^+$ from \ref{KD22}. Let $V$ be a nonzero nondegenerate Hermitian space over $E$ with form $h_V$, and let $W$ be a nonzero nondegenerate skew-Hermitian space over $E$ with form $h_W$. Take both forms to be linear in the first variable. On $S=V\otimes_E W$, viewed over $E^+$, the form is
$$
\langle v\otimes w,v'\otimes w'\rangle
=\operatorname{Tr}_{E/E^+}\bigl(h_V(v,v')h_W(w,w')\bigr)
\qquad(v,v'\in V,\ w,w'\in W).
$$
The tensor product form over $E$ is nondegenerate by invertibility of the two form matrices. Swapping its arguments gives the negative of the conjugate, so its trace is alternating. For a nonzero first argument, one can scale the second argument so the tensor product form has value $1$, of nonzero trace. Hence the trace form is nondegenerate.

The isometry groups $\mathrm U(V)$ and $\mathrm U(W)$ act on their respective factors. They preserve the form and commute, with both compositions sending $v\otimes w$ to $gv\otimes hw$ for $g\in\mathrm U(V)$ and $h\in\mathrm U(W)$. Over an algebraic closure of $E^+$, each unitary group becomes a general linear group and its action on $S$ is a direct sum of copies of the standard representation and its dual. Complete reducibility descends to $E^+$, as the conditions for an equivariant projection onto an invariant subspace are linear. The two groups are each other's full centralizer in $\operatorname{Sp}(S)$ by the Hermitian and skew-Hermitian tensor-product construction in \cite[Section 2]{Kudla1984}. They form a dual reductive pair as in \ref{V224}.

A Hermitian form can be made skew-Hermitian by multiplying it by a nonzero $\delta\in E$ with $\overline\delta=-\delta$. The same maps preserve the original and the rescaled forms, so the unitary group stays the same.
~~~

### D229

Title `A unitary seesaw`

~~~tex
Use the spaces and forms of \ref{D228}, with $V=V_1\perp V_2$ for two nonzero orthogonal summands. In the symplectic space $V\otimes_E W$ the two pairs in the notation of \ref{UA25} are
\begin{align*}
(G,H')&=(\mathrm U(V_1)\times\mathrm U(V_2),\mathrm U(W)\times\mathrm U(W)),\\
(G',H)&=(\mathrm U(V),\mathrm U(W)).
\end{align*}
The first pair acts separately on the two orthogonal tensor summands $V_1\otimes_E W$ and $V_2\otimes_E W$. Each side contains the sign change on just the first summand. Therefore its centralizer preserves both summands, and the two centralizer identities reduce to the identities on each summand from \ref{D228}. The actions are completely reducible on each summand and hence on their sum. The second pair uses the same construction on all of $V\otimes_E W$. The inclusion $G\subseteq G'$ is block diagonal and $H\subseteq H'$ is diagonal.

In the definite chain of \ref{KF29} and \ref{C4W2}, a step between the spaces $X_j$ and $X_{j+1}$ of \cite[Section 4.1]{Zhang} uses the groups $\mathrm U(X_j)$ and $\mathrm U(X_{j+1})$. They are of the tensor-product type of \ref{D228} after making the form on the target space skew-Hermitian.
~~~

## Remark replies

## Remark #30

### ai_reply

TA24 now shows how to obtain the quaternion generators from the three basis vectors and how to read ramification from local isotropy. The linked example works through the sum of three squares and identifies the integral Lipschitz order.

## Remark #34

### ai_reply

The words “even Clifford algebra” now link to D222, which defines the tensor-algebra quotient over a field and over the integers and displays the even basis in rank three. TA24 also links to the quaternion algebra and order definitions in D223.

## Remark #35

### ai_reply

I moved the explanation into a linked example directly after UA22. For the genus of discriminant −23, the example shows how the transformation rule reduces a modular form to two class values and writes out the constant function, the two indicators, and their inner product.

## Remark #36

### ai_reply

“Act reductively” now links to D226. It defines complete reducibility using stable complements and gives the equivalent description as a direct sum of irreducibles.

## Remark #37

### ai_reply

“Full centralizer” now links to D227, which displays the group of all symplectic maps commuting with the subgroup. V224 spells out both centralizer equalities.

## Remark #38

### ai_reply

V225 now checks the orthogonal pair against the definition, including both full centralizers and complete reducibility. The unitary pair and the unitary seesaw are separate linked examples, with the seesaw placed directly after UA25.

## Remark #39

### ai_reply

I removed the final sentence about the rank-two coefficient formula from KF26.

## Check output

The residue-set proof in D224 covers every odd prime. The reflection argument in V225 covers every real signature in every positive dimension. The script checks the arithmetic and representative cases of those arguments.

~~~text
PASS: r6 baseline, SQLite integrity, all row and slot guards, rollback, snapshot fallback, and fresh D tags
PASS: 14 exact report TeX blocks, 32 renderer-matched refs, 7 replies, and reader/editor placement
PASS: pre-edit and new snapshots, exact write scope, and both remark tables unchanged
PASS: rank 3 Clifford basis has 4 terms, i² = −ab, j² = −bc, ij = b e₁e₃ = −ji, and trace-zero norm is similar to q
PASS: Hamilton example has i² = j² = k² = −1, k = e₁e₃, and the Lipschitz basis is closed under multiplication
PASS: Hamilton ramification {2, ∞}: positive real coefficients, no primitive zero mod 8, and Hensel seeds for 45 odd primes through 199
PASS: discriminant −23: 3 reduced proper classes, 2 full isometry classes in one genus, |O(L₁)| = 4, |O(L₂)| = 2, and the indicator norms squared are 1/4 and 1/2
PASS: orthogonal pair: alternating forms, reflection and shear commutants, and commuting actions in 14 signatures in dimensions 1–4
PASS: unitary example over Q(i): trace form is symplectic, and the seesaw sign change forces block-diagonal centralizers
~~~
