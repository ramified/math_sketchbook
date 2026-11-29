# Part B implementation report — remarks #12–#17

The SQL uses the local baseline backup-before-remark-threads-2026-11-29.sql. Five statements advance from revision 1 to 2. Three unlisted definitions and one listed Motivation result are published at revision 1. No proofs or remark records are revised.

## #12 — KD25, totally definite Hermitian space

New tags — none.

Incoming references checked — C4W2, KD26, and KF29 statements. The outgoing reference to KD22 is retained.

### KD25 statement

~~~tex
Let $E$ be a CM field with conjugation $c$ as in \ref{KD22}. A Hermitian space over $E$ is a finite-dimensional $E$-vector space $V$ with a nondegenerate form $h\colon V\times V\longrightarrow E$ that is $E$-linear in the first variable and satisfies $h(w,v)=c(h(v,w))$ for all $v,w\in V$.

For every embedding $\sigma\colon E\longrightarrow\C$, let $h_\sigma$ be the Hermitian extension of $\sigma\circ h$ to $V_\sigma=V\otimes_{E,\sigma}\C$. The Hermitian space $(V,h)$ over $E$ is totally definite if every $h_\sigma$ is positive definite on $V_\sigma$. The unitary group of $(V,h)$ is
$$
U(V)=\left\{g\in\mathrm{GL}_E(V)\;\middle|\;
 h(gv,gw)=h(v,w)\text{ for all }v,w\in V\right\}.
$$
~~~

### ai_reply

Total definiteness is a property of the Hermitian space $(V,h)$ over $E$. For each embedding $\sigma$, positive definiteness is tested on the form $h_\sigma$ on $V_\sigma$. KD25 now says this explicitly and identifies $(V,h)$ as the space whose unitary group is defined.

## #13 — KD27, field discriminant

New tag — NA22, unlisted definition.

KD27 links “discriminant $\Delta_E$” to NA22. The incoming-reference audit for the shared KD27 revision is under #14.

### KD27 statement shared by #13 and #14

~~~tex
Let $E$ be a CM field as in \ref{KD22}, with ring of integers $\mathcal O_E$ and \hyperref[NA22]{discriminant $\Delta_E$}. A Hermitian $\mathcal O_E$-lattice is a finitely generated torsion-free $\mathcal O_E$-module $\Lambda$ equipped, for each embedding $\sigma\colon E\longrightarrow\C$, with a positive definite Hermitian form $h_\sigma$ on $\Lambda_\sigma=\Lambda\otimes_{\mathcal O_E,\sigma}\C$. For all $x,y\in\Lambda$, the forms satisfy
$$
h_{\overline\sigma}(x\otimes1,y\otimes1)
=\overline{h_\sigma(x\otimes1,y\otimes1)}.
$$
The underlying \hyperref[KD26]{Euclidean lattice} $\Lambda_\Z$ is $\Lambda$ with the inner product
$$
\langle x,y\rangle=\frac12\sum_{\sigma:E\hookrightarrow\C}
 h_\sigma(x\otimes1,y\otimes1).
$$
For a nonzero Hermitian lattice $\Lambda$, define its normalized slope, using $\mu$ from \ref{KB22}, by
$$
\mu_E(\Lambda)=2\mu(\Lambda_\Z)-\ln 2+\frac{\ln|\Delta_E|}{[E:\Q]}.
$$
See \cite[Section 4.3]{Zhang} and the \hyperref[NA23]{motivation for this normalization}.
~~~

### NA22 statement — Discriminant of a number field

~~~tex
Let $E$ be a number field of degree $d=[E:\Q]$ with ring of integers $\mathcal O_E$. For any $\Z$-basis $\omega_1,\ldots,\omega_d$ of $\mathcal O_E$, its discriminant is
$$
\Delta_E=\det\bigl(\operatorname{Tr}_{E/\Q}(\omega_i\omega_j)\bigr)_{1\le i,j\le d},
$$
where $\operatorname{Tr}_{E/\Q}(x)=\sum_{\sigma:E\hookrightarrow\C}\sigma(x)$ for $x\in E$.
~~~

### ai_reply

I linked “discriminant $\Delta_E$” in KD27 to a short unlisted definition. It gives the determinant of the field-trace pairing on an integral basis of $\mathcal O_E$.

## #14 — KD27, normalized slope

New tag — NA23, listed Motivation. The full revised KD27 statement is under #13.

Incoming references checked for both #13 and #14 — 8JV2, KC29, KD24, KD26, KD28, and KD29 statements, and KD28 proof 178. KD26 and proof 178 each cite KD27 twice. The hermitian-lattice alias is retained and has no incoming TeX reference. KD27 retains its links to KD22, KD26, and KB22 and adds links to NA22 and NA23. NA23 links to KD27, KD26(i), and KD28. The citation in KD27 is preserved. [Zhang, §4.3](https://www.ihes.fr/~rzhang/files/GRH%20note.pdf)

### NA23 statement — Why normalize the Hermitian slope?

~~~tex
Use a nonzero Hermitian lattice $\Lambda$ over $E$ from \ref{KD27}. Put $d=[E:\Q]$ and $r=\operatorname{rk}_{\mathcal O_E}\Lambda$. Its underlying Euclidean lattice has rank $dr$ by \ref{KD26}(i). The factor $2$ converts the negative log covolume per real dimension into the negative log covolume per complex dimension, counting one embedding from each conjugate pair.

Use the standard metrics of \ref{KD28} on $\mathcal O_E^r$. Its underlying Euclidean covolume is $(2^{-d/2}|\Delta_E|^{1/2})^r$ by the computation there. Thus $-\ln 2+\ln|\Delta_E|/d$ subtracts twice the Euclidean slope of the standard lattice. Equivalently, the normalization measures the log covolume ratio
$$
\mu_E(\Lambda)=\frac{2}{dr}\ln\frac{\operatorname{covol}((\mathcal O_E^r)_\Z)}{\operatorname{covol}(\Lambda_\Z)}.
$$
~~~

### ai_reply

The formula in KD27 is the definition of normalized slope. I kept the Zhang citation and added a linked Motivation result. The factor $2$ changes the average from one per real dimension to one per complex dimension, and the correction terms make the standard lattice $\mathcal O_E^r$ have slope zero. The resulting slope measures the log covolume ratio against that standard lattice.

## #15 — KE22, Schwartz space

New tag — NA24, unlisted definition.

Incoming references checked — KE23 and KE24 statements. KE22 continues to introduce the notation $\mathcal S(V)$ through a link to NA24. NA25 adds a reference to KE22 for the Fourier convention and links to NA24 for Schwartz space.

### KE22 statement

~~~tex
Let $V$ be a real Euclidean space with Lebesgue measure $dx$ from orthonormal coordinates. For $f$ in the \hyperref[NA24]{Schwartz space $\mathcal S(V)$}, its Fourier transform is given for $\xi\in V$ by
$$
\widehat f(\xi)=\int_V f(x)e^{-2\pi i\langle x,\xi\rangle}\,dx.
$$
~~~

### NA24 statement — Schwartz space

~~~tex
For any real Euclidean space $V$, the Schwartz space $\mathcal S(V)$ consists of the smooth functions $f\colon V\longrightarrow\C$ for which $(1+|x|)^N|Df(x)|$ is bounded on $V$ for every integer $N\ge0$ and every partial derivative $D$ in orthonormal coordinates, including $Df=f$ at order zero.
~~~

### ai_reply

I moved the definition of Schwartz space to a short unlisted result linked from “Schwartz space $\mathcal S(V)$” in KE22. The Fourier transform entry now gives the measure and the integral directly.

## #16 — KE26, technical bounds

New tags — none. The new title is “Technical bounds for sums over a lattice.”

Incoming references checked — KE23 and KE25 statements, KD26 proof 177 citing part (i), and KE23 proof 180 citing part (i) twice. Both part labels and proof 179 are preserved. The new opening links to KE23 and KE25, and the reference to KA22 is retained.

### KE26 statement

~~~tex
The first bound controls the sums in Poisson summation (\ref{KE23}). The second controls convergence of the theta series (\ref{KE25}).

Let $L$ be a Euclidean lattice of rank $n$ as in \ref{KA22}.
\begin{enumerate}
\item[(i)] There is a real $C>0$ such that for every real $T\ge0$,
$$
\#\left\{x\in L\;\middle|\;|x|\le T\right\}\le C(1+T)^n.
$$
For every real $N>n$, the sum of $(1+|x|)^{-N}$ over $x\in L$ is finite.
\item[(ii)] For every real $y_0>0$, the sum of $e^{-\pi y_0|x|^2}$ over $x\in L$ is finite. The series $\sum_{x\in L}e^{\pi i\tau|x|^2}$ converges absolutely and uniformly for $\Im\tau\ge y_0$.
\end{enumerate}
~~~

### ai_reply

KE26 now identifies the two estimates as technical bounds in its title. The opening explains that the first controls the lattice sums in Poisson summation and the second gives convergence of the theta series.

## #17 — BSE6, Weil representation in KE2A

New tag — NA25, unlisted definition. The quoted wording is the opening of KE2A, the closing remark in section BSE6. The baseline ends at remark #16, and the supplied thread export identifies #17 and quotes the KE2A wording.

Incoming references checked — neither KE2A nor BSE6 has an incoming TeX reference or stored refs entry. KE2A retains the references to KE24, KE23, and C4W2 and the citations to Weil and Zhang. Its new links point to KA22 and NA25. NA25 links to NA24 and KE22. [Weil, *Sur certains groupes d’opérateurs unitaires*](https://projecteuclid.org/journals/acta-mathematica/volume-111/issue-none/Sur-certains-groupes-dop%C3%A9rateurs-unitaires/10.1007/BF02391012.full)

### KE2A statement

~~~tex
Let $L$ be a Euclidean lattice of rank $n$ and put $V=L_\R$ as in \ref{KA22}, so $\dim_\R V=n$. The \hyperref[NA25]{Weil representation} assigns operators on the Schwartz space $\mathcal S(V)$ to determinant-one real $2\times2$ matrices. For odd $n$, the operators compose up to a scalar, giving a projective action of $\mathrm{SL}_2(\R)$ that lifts to a linear action of its metaplectic double cover \cite{Weil1964}.

The matrix for $\tau\mapsto-1/\tau$ acts by Fourier transform up to a scalar. The matrix for $\tau\mapsto\tau+b$, for real $b$, acts by multiplication by $e^{\pi i b|x|^2}$. Inversion and translation by $1$ give the generators of the modular group.

The functional $f\longmapsto\sum_{x\in L}f(x)$ on $\mathcal S(V)$ gives $\theta_L(\tau)$ at $f=g_\tau$ of \ref{KE24}. Its transformation under Fourier transform is \ref{KE23}. The theta kernels of \ref{C4W2} are the adelic version for the tensor product of a Hermitian and a skew-Hermitian space \cite[Section 4.1]{Zhang}.
~~~

### NA25 statement — The real Weil representation

~~~tex
Let $V$ be a real Euclidean space of dimension $n$ and use the \hyperref[NA24]{Schwartz space $\mathcal S(V)$}. The Weil representation on $\mathcal S(V)$ is a linear action of $\operatorname{Mp}_2(\R)$, the metaplectic double cover of $\mathrm{SL}_2(\R)$. The Fourier transform of \ref{KE22} and multiplication by $e^{\pi i b|x|^2}$ give the operators, up to scalars, for the matrices
$$
\begin{pmatrix}0&-1\\1&0\end{pmatrix},
\qquad
\begin{pmatrix}1&b\\0&1\end{pmatrix}\quad(b\in\R),
$$
respectively.

Each matrix in $\mathrm{SL}_2(\R)$ has two lifts to the cover. The two lifts act by operators that differ by the factor $(-1)^n$. For even $n$ this gives a linear action of $\mathrm{SL}_2(\R)$. For odd $n$ it gives a projective action, where operators that differ by a nonzero scalar are identified.
~~~

### ai_reply

Here $V=L_\mathbb{R}$ has dimension equal to the rank of the lattice $L$, which can be any rank. The $2\times2$ matrices belong to $\mathrm{SL}_2(\mathbb{R})$ and act on functions on $V$. In odd dimension the two lifts of a matrix to the metaplectic double cover act by opposite operators, so the action of $\mathrm{SL}_2(\mathbb{R})$ is projective. In even dimension the two lifts act identically, giving a linear action of $\mathrm{SL}_2(\mathbb{R})$.

## Local verification

~~~sh
node scripts/check-fix-remarks-B-2026-11-29.mjs
~~~

~~~text
PASS: scratch SQLite apply, integrity, revision and collision guards, rollback, rerun and snapshot fallback
PASS: five revised statements, three unlisted definitions, one listed motivation, exact snapshots and unchanged remarks
PASS: renderer matched 20 rebuilt refs with no TeX warnings and preserved reader numbering
PASS: incoming TeX and refs audited, including all three KE26(i) citations and the KD27 alias
PASS: A then B and B then A on scratch SQLite, with distinct new positions and equivalent results
~~~
