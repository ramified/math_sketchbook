// Content of the four GRH chapters on OpenAI's proof of the (extended) Riemann hypothesis (editor's request, 2026-12-20).
// Sources: the OpenAI manuscript of 11 December 2026, Rubinstein's reading guide v1.1, and Eto's introduction.
// "@key" is replaced by the tag of the result with that key. unlisted: true hides a result from the chapter page.
const tex = String.raw;

const chapterTheorem = {
  title: "A second proof: the theorem and its model",
  intro: tex`On 12 December 2026 OpenAI released a proof of the Riemann hypothesis that is independent of the one in \ref{7HA2}–\ref{S222} and covers the Dedekind zeta function of every number field \cite{OpenAIERH}. This chapter and the next three explain how it works. We follow it for $\zeta(s)$ itself, where all the ideas are visible, and say at the end what changes for number fields.

Results with a source in their title are quoted, and their proofs here are outlines. Results without a source are proved here, except for standard facts, which are cited.`,
  sections: [
    {
      title: "The theorem",
      intro: tex`We state the theorem and record how far it has been checked.`,
      results: [
        {
          key: "zetak", type: "definition", title: "Dedekind zeta function",
          statement: tex`Let $K$ be a number field, that is, a finite extension of $\Q$, with ring of integers $\mathcal O_K$. The \emph{norm} of a nonzero ideal $\mathfrak a\subseteq\mathcal O_K$ is $N\mathfrak a=|\mathcal O_K/\mathfrak a|$. The \emph{Dedekind zeta function} of $K$ is
$$
\zeta_K(s)=\sum_{\mathfrak a\ne0}(N\mathfrak a)^{-s}=\prod_{\mathfrak p}\bigl(1-(N\mathfrak p)^{-s}\bigr)^{-1}\qquad(\Re s>1),
$$
where $\mathfrak a$ runs over the nonzero ideals and $\mathfrak p$ over the nonzero prime ideals of $\mathcal O_K$. It extends to a meromorphic function on $\C$ whose only pole is a simple pole at $s=1$ \cite[Chapter VII, \S 5]{NeukirchANT}.`,
        },
        {
          key: "zetaki", type: "example", title: "The Gaussian field",
          statement: tex`For $K=\Q$ the ideals are $(n)$ with $n\ge1$, and $\zeta_\Q=\zeta$. For $K=\Q(i)$, a prime $p$ gives
$$
\begin{cases}
\text{one prime ideal }(1+i)\text{ of norm }2, & p=2,\\
\text{two prime ideals of norm }p, & p\equiv1\bmod4,\\
\text{one prime ideal of norm }p^2, & p\equiv3\bmod4.
\end{cases}
$$
Comparing Euler factors gives $\zeta_{\Q(i)}(s)=\zeta(s)\,L(s,\chi)$ with $\chi$ the nontrivial \hyperref[8JA9]{Dirichlet character} modulo $4$.`,
        },
        {
          key: "erh", type: "theorem", title: "Extended Riemann hypothesis [OpenAI, Theorem 1.1 and Corollary 1.2]",
          statement: tex`\begin{itemize}
\item[(i)] \textbf{Dedekind zeta functions.} For every number field $K$, every zero of $\zeta_K(s)$ with $0<\Re s<1$ satisfies $\Re s=\frac12$.
\item[(ii)] \textbf{Dirichlet $L$-functions.} For every primitive Dirichlet character $\chi$, every zero of $L(s,\chi)$ with $0<\Re s<1$ satisfies $\Re s=\frac12$.
\end{itemize}
The source also covers the $L$-functions of all Hecke characters of finite order, and the zeros and poles of Artin $L$-functions in the strip.`,
          proof: tex`\emph{(i)} For $K=\Q$ this is \ref{@rh}, which deduces it from three quoted theorems. The changes for general $K$ are described in \ref{@fields}. The complete proof is \cite[Sections 3–20]{OpenAIERH}.

\emph{(ii)} Let $\chi$ be primitive modulo $N$ and $K=\Q(e^{2\pi i/N})$. Then
$$
\zeta_K(s)=\prod_{\chi'}L(s,\chi'),
$$
where $\chi'$ runs over the primitive characters inducing the characters modulo $N$ \cite[Theorem 4.3]{WashingtonCyclotomic}. For $\chi'\ne\mathbf 1$ the factor $L(s,\chi')$ is entire, and $\zeta$ has its only pole at $s=1$. So no factor has a pole in the strip, and a zero of $L(s,\chi)$ there is a zero of $\zeta_K$. Apply (i).`,
        },
        {
          key: "status", type: "remark", title: "What has been checked",
          statement: tex`\textbf{The formal proof.} The release contains a formalization in Lean. T. Eto reports compiling it, confirming that it uses only Lean's three standard axioms, replaying it with a second kernel, and checking that its formal statements express the intended theorems \cite[Sections 2.2 and 10]{EtoReading}.

\textbf{The written proof.} The 145-page manuscript \cite{OpenAIERH} and the papers \cite{OpenAIGeom} and \cite{OpenAIAdelic} it relies on appeared in November and December 2026. We know of no completed peer review as of 20 December 2026. Eto did not check that the Lean proof follows the manuscript step by step.

\textbf{These notes.} They are based on the outline and main statements of \cite{OpenAIERH} (Sections 1–5 and 13–14), on the reading guide \cite{RubinsteinGuide} and on \cite{EtoReading}. They are an explanation of the argument, not an independent verification of the quoted theorems.`,
        },
      ],
    },
    {
      title: "The model: points on a curve over a finite field",
      intro: tex`The proof imitates Stepanov's method for counting points on curves, in the form given by Bombieri. We present that argument in full, because each of its steps has a counterpart for primes.`,
      results: [
        {
          key: "stepanov", type: "motivation", title: "Counting points with one function",
          statement: tex`Let $N$ be the number of points we want to bound. Find one nonzero rational function $f$ on the curve that vanishes at each of them to order at least $r$. A nonzero rational function on a projective curve has as many zeros as poles, so
$$
rN\;\le\;\#\{\text{zeros of }f\}\;=\;\#\{\text{poles of }f\}\;\le\;D,\qquad\text{hence}\qquad N\le\frac Dr,
$$
where zeros and poles are counted with multiplicity (and a point defined over an extension of degree $e$ counts $e$ times) and $D$ is a bound for the number of poles. Three things are needed: many zeros, few poles, and $f\ne0$. The last one is essential, since the zero function vanishes everywhere to every order.`,
        },
        {
          key: "line", type: "example", title: "The line",
          statement: tex`Let $Q$ be a prime power. Every $a\in\mathbb F_Q$ satisfies $a^Q=a$, so for every integer $r\ge1$ the polynomial
$$
f(t)=(t^Q-t)^r=\prod_{a\in\mathbb F_Q}(t-a)^r
$$
vanishes to order $r$ at each of the $N$ points of $\mathbb F_Q$. Its only pole is at infinity, of order $D=rQ$. So $N\le rQ/r=Q$, which is sharp.`,
        },
        {
          key: "curve", type: "definition", unlisted: true, title: "Functions with one pole on a curve",
          statement: tex`Let $\mathcal C$ be a smooth projective geometrically integral curve of genus $g$ over $\mathbb F_Q$ with a rational point $P_\infty\in\mathcal C(\mathbb F_Q)$. For an integer $j\ge0$ put
$$
L_j=\left\{u\in\mathbb F_Q(\mathcal C)\;\middle|\;u\text{ has no pole outside }P_\infty\text{ and a pole of order at most }j\text{ at }P_\infty\right\}.
$$
The Riemann–Roch theorem gives
$$
\dim_{\mathbb F_Q}L_j\ge j+1-g,\qquad\text{with equality for }j>2g-2.
$$
See \cite[Chapter IV, \S 1]{HartshorneAG}.`,
        },
        {
          key: "bombieri", type: "proposition", title: "The Stepanov–Bombieri bound [Bombieri, \\S II]",
          statement: tex`Let $\mathcal C$ be a smooth projective geometrically integral curve of genus $g$ over $\mathbb F_Q$, where $Q=r^2$ and $r>(g+1)^2$ is a power of the characteristic. Then
$$
\#\mathcal C(\mathbb F_Q)\le Q+(2g+1)\sqrt Q.
$$`,
          proof: tex`If there is no rational point, the bound holds. Otherwise choose $P_\infty\in\mathcal C(\mathbb F_Q)$ and use the spaces $L_j$ of \ref{@curve}.

\emph{(1)} \textbf{Two maps that agree at rational points.} Put
$$
a=r-1,\qquad b=r+2g,\qquad U=\left\{u^r\;\middle|\;u\in L_a\right\}.
$$
Since $r$ is a power of the characteristic, $U$ is an $\mathbb F_Q$-vector space with $\dim U=\dim L_a$. Consider the linear maps
$$
\begin{aligned}
\Phi\colon U\otimes L_b&\longrightarrow L_{ar+bQ}, & w\otimes v&\longmapsto w\,v^Q,\\
\Psi\colon U\otimes L_b&\longrightarrow L_{ar+b}, & w\otimes v&\longmapsto w\,v.
\end{aligned}
$$
At a rational point $P\ne P_\infty$ we have $v(P)^Q=v(P)$, so $\Phi(\tau)(P)=\Psi(\tau)(P)$ for every $\tau\in U\otimes L_b$.

\emph{(2)} \textbf{The map $\Psi$ has a kernel.} Since $ar+b=Q+2g>2g-2$,
$$
\dim(U\otimes L_b)-\dim L_{ar+b}\ge(r-g)(r+g+1)-(Q+g+1)=r-(g+1)^2>0.
$$
Choose $\tau=\sum_iu_i^r\otimes v_i\ne0$ in $\ker\Psi$.

\emph{(3)} \textbf{The map $\Phi$ is injective.} Choose bases of $L_a$ and of $L_b$ whose members have distinct pole orders. If $u,v$ are basis members with pole orders $i,j$, then $u^rv^Q$ has pole order $ri+Qj$. Since $0\le ri\le ar<Q$, this number determines $i$ and $j$. So the images of the basis tensors have distinct pole orders and are linearly independent.

\emph{(4)} \textbf{Zeros against poles.} Put $f=\Phi(\tau)\ne0$. By (1) and (2), $f(P)=\Psi(\tau)(P)=0$ at every rational $P\ne P_\infty$. Since $Q=r\cdot r$,
$$
f=\sum_iu_i^rv_i^Q=\Bigl(\sum_iu_iv_i^r\Bigr)^r,
$$
so each of these zeros has order at least $r$. Comparing with the pole order,
$$
r\bigl(\#\mathcal C(\mathbb F_Q)-1\bigr)\le ar+bQ,\qquad
\#\mathcal C(\mathbb F_Q)\le1+(r-1)+(r+2g)r=Q+(2g+1)r.
$$`,
        },
        {
          key: "twofrob", type: "remark", title: "Frobenius is used twice",
          statement: tex`In the proof of \ref{@bombieri}, taking powers plays two separate roles:
$$
\begin{aligned}
v(P)^Q&=v(P) &&\text{makes }f\text{ vanish at the points we count},\\
f&=\Bigl(\sum_iu_iv_i^r\Bigr)^r &&\text{multiplies the order of vanishing by }r.
\end{aligned}
$$
The injectivity of $\Phi$ supplies $f\ne0$. The bound has the shape
$$
r\,(Q+\text{error})\le r\,Q+(2g+1)Q,\qquad\text{so}\qquad\text{error}\le\frac{(2g+1)Q}r=(2g+1)\sqrt Q .
$$
The main term $rQ$ cancels and the error is divided by the multiplicity $r$. The square root comes from the choice $r=\sqrt Q$: then $f$ is an $r$-th power of a function with about $Q$ poles. Taking further powers of $f$ multiplies zeros and poles alike and gives nothing new.`,
        },
      ],
    },
    {
      title: "A first attempt with one determinant",
      intro: tex`We now count primes instead of points. A nonzero integer replaces the function $f$, and divisibility by $p$ replaces vanishing at a point.`,
      results: [
        {
          key: "vdm", type: "lemma", title: "One determinant for all primes",
          statement: tex`Let $M\ge1$ and $H\ge1$ be integers, let $y_0,\dots,y_M$ be distinct integers in $[0,H]$, and put
$$
n=\det\bigl(y_i^{\,j}\bigr)_{0\le i,j\le M}=\prod_{0\le i<j\le M}(y_j-y_i)\ne0,\qquad d=\frac{M(M+1)}2 .
$$
\begin{itemize}
\item[(i)] \textbf{Divisibility.} For every prime $p$, $\;v_p(n)\ge\sum_{j=1}^M\lfloor j/p\rfloor$.
\item[(ii)] \textbf{Divisibility against size.} $\displaystyle\sum_{p\le M}\ln p\sum_{j=1}^M\Bigl\lfloor\frac jp\Bigr\rfloor\le\ln|n|\le d\ln H$.
\end{itemize}`,
          proof: tex`\emph{(i)} Write $j=kp+s$ with $0\le s<p$. The polynomial
$$
F_j(t)=t^s\,(t^p-t)^k
$$
is monic of degree $j$. Replacing the column $(y_i^{\,j})_i$ by $(F_j(y_i))_i$ for every $j$ is therefore a unitriangular change of columns and does not change $n$. By Fermat's congruence $p\mid y^p-y$ for every integer $y$, so every entry of the new column $j$ is divisible by $p^k=p^{\lfloor j/p\rfloor}$.

\emph{(ii)} The first inequality is \ref{8V4M} applied to (i). The second holds because $n$ is a product of $d$ factors of absolute value at most $H$.`,
        },
        {
          key: "vdmex", type: "example", title: "The integers $0,\\dots,M$",
          statement: tex`For $y_i=i$ the determinant is $n=1!\,2!\cdots M!$. For $M=3$ it is
$$
\det\begin{pmatrix}1&0&0&0\\1&1&1&1\\1&2&4&8\\1&3&9&27\end{pmatrix}=12 .
$$
At $p=2$ the columns $1,\;t,\;t^2-t,\;t(t^2-t)$ show the factor $2^2$. At $p=3$ the columns $1,\;t,\;t^2,\;t^3-t$ show the factor $3$. Together they give all of $12$, from one integer and two different changes of columns. The table compares the exponent guaranteed by \ref{@vdm}(i) with the true one.

\begin{tabular}{rrlll}
\toprule
$M$ & $n$ & $p=2$ & $p=3$ & $p=5$\\
\midrule
$2$ & $2$ & $1$ of $1$ & & \\
$3$ & $12$ & $2$ of $2$ & $1$ of $1$ & \\
$4$ & $288$ & $4$ of $5$ & $2$ of $2$ & \\
$5$ & $34560$ & $6$ of $8$ & $3$ of $3$ & $1$ of $1$\\
$6$ & $24883200$ & $9$ of $12$ & $5$ of $5$ & $2$ of $2$\\
\bottomrule
\end{tabular}`,
        },
        {
          key: "mertens", type: "corollary", title: "Mertens's upper bound",
          statement: tex`For every integer $M\ge2$,
$$
\sum_{p\le M}\frac{\ln p}p\le\ln M+8\ln2 .
$$`,
          proof: tex`Apply \ref{@vdm}(ii) with $y_i=i$ and $H=M$. Since $\lfloor j/p\rfloor>j/p-1$ and $\sum_{j=1}^Mj=d$,
$$
\begin{aligned}
d\sum_{p\le M}\frac{\ln p}p-M\sum_{p\le M}\ln p&\le d\ln M,\\
\sum_{p\le M}\frac{\ln p}p&\le\ln M+\frac2{M+1}\sum_{p\le M}\ln p .
\end{aligned}
$$
By \ref{HPW7}, $\sum_{p\le M}\ln p\le\Psi_{\mathbf 1}(M)\le4M\ln2$.`,
        },
        {
          key: "ledger", type: "motivation", title: "Why multiplicity is needed",
          statement: tex`Divide \ref{@vdm}(ii) by the degree $d$. A fixed prime $p$ contributes at most $(\ln p)/p$, and about this much when $M$ is large. The size contributes $\ln H$. By the prime number theorem, for a fixed prime $q$ the primes in $(X,qX]$ contribute $\ln q+o(1)$.

Suppose the Riemann hypothesis fails, and that this makes the primes near $X$ contribute $\ln q+\varepsilon$, with a small excess $\varepsilon>0$ that tends to $0$ as $X\to\infty$. Suppose also that each prime could be counted $m$ times, against integers of size $H=q^{m+A}$. Then the comparison would read
$$
m(\ln q+\varepsilon)\le(m+A)\ln q,\qquad\text{that is}\qquad m\,\varepsilon\le A\ln q .
$$
The main term $m\ln q$ cancels, as $rQ$ did in \ref{@twofrob}. If $m\varepsilon$ grows faster than $A$, this is a contradiction.

\textbf{Powers do not help.} Replacing $n$ by $n^m$ multiplies the divisibility, the size and the degree $d$ by $m$, and nothing is gained after dividing by the degree.

\textbf{What has to be found.} We need an object with multiplicity $m$ at every prime near $X$, with size only $q^{m+A}$ per unit of degree, and a reason why it is not zero. In the OpenAI proof this object is a \emph{tensor}, an array of numbers with several indices, and the number $\ln|n|$ is replaced by a generalization of the logarithm of the rank of a matrix.`,
        },
      ],
    },
  ],
};

const chapterExcess = {
  title: "From a zero to an excess of primes",
  intro: tex`This chapter contains all the analytic number theory of the proof. A zero of $\zeta$ off the critical line produces, near arbitrarily large $X$, a union of intervals containing slightly more primes than the prime number theorem predicts.`,
  sections: [
    {
      title: "Weighted counts of primes",
      intro: tex`We fix the weight of a prime and the sets on which primes are counted.`,
      results: [
        {
          key: "sdef", type: "definition", title: "Logarithmic length and the weighted count",
          statement: tex`Let $E\subset\R_{>0}$ be a finite union of bounded intervals whose closure does not contain $0$. Its \emph{logarithmic length} is
$$
|E|_{\ln}=\int_E\frac{dt}t,\qquad\text{for example}\qquad\bigl|(a,b]\bigr|_{\ln}=\ln\frac ba .
$$
For a prime $p$ put
$$
d_p=\frac{p-1}{p^2}=\frac1p-\frac1{p^2}.
$$
For real $X,s>0$ the \emph{weighted count} of the primes $p$ with $sp/X\in E$ is
$$
S(X,s;E)=\sum_{p\,:\;sp/X\in E}d_p\ln p .
$$`,
        },
        {
          key: "mainterm", type: "lemma", title: "The main term is the logarithmic length",
          statement: tex`Let $E$ be as in \ref{@sdef}. For every fixed real $s>0$,
$$
S(X,s;E)\longrightarrow|E|_{\ln}\qquad(X\to\infty).
$$`,
          proof: tex`It suffices to treat $E=(a,b]$ with $0<a<b$, since single points contribute $O((\ln X)/X)$. Put $Y=X/s$. The prime number theorem in the form $\sum_{p\le x}(\ln p)/p=\ln x+c+o(1)$ with a constant $c$ gives
$$
\sum_{aY<p\le bY}\frac{\ln p}p=\ln(bY)-\ln(aY)+o(1)=\ln\frac ba+o(1).
$$
Replacing $1/p$ by $d_p$ changes the sum by at most $\sum_{p>aY}(\ln p)/p^2=o(1)$.`,
        },
        {
          key: "moving", type: "example", title: "Moving a piece of an interval",
          statement: tex`Take $q=3$ and multiply the piece $(2,3]$ of $(1,3]$ by $3$:
$$
E_1=(1,3],\qquad E_2=(1,2]\cup(6,9],\qquad|E_1|_{\ln}=|E_2|_{\ln}=\ln3\approx1.09861 .
$$
The two sets count different primes with the same main term.

\begin{tabular}{rllll}
\toprule
$X$ & $S(X,1;E_1)$ & $S(X,1;E_1)-\ln3$ & $S(X,1;E_2)$ & $S(X,1;E_2)-\ln3$\\
\midrule
$10^2$ & $1.06821$ & $-0.03040$ & $1.12097$ & $+0.02235$\\
$10^3$ & $1.08567$ & $-0.01294$ & $1.08601$ & $-0.01261$\\
$10^4$ & $1.09041$ & $-0.00821$ & $1.08899$ & $-0.00962$\\
$10^5$ & $1.09549$ & $-0.00312$ & $1.09690$ & $-0.00171$\\
$10^6$ & $1.09855$ & $-0.00006$ & $1.09883$ & $+0.00022$\\
\bottomrule
\end{tabular}

Moving pieces by powers of $q$ is the freedom the proof uses to select intervals with more primes than expected.`,
        },
      ],
    },
    {
      title: "The contribution of a zero",
      intro: tex`An explicit formula shows how each zero of $\zeta$ influences a smooth count of primes. A Gaussian weight lets one pair of zeros dominate all the others.`,
      results: [
        {
          key: "explicit", type: "proposition", title: "Explicit formula for a smooth weight [OpenAI, (3.8)]",
          statement: tex`Let $W\colon\R\to\R$ be the convolution of the indicator function of a bounded interval with a Gaussian density, and put
$$
\widehat W(z)=\int_\R W(v)\,e^{zv}\,dv\qquad(z\in\C).
$$
For every real $t$, with the \hyperref[8JUR]{von Mangoldt function} $\Lambda$,
$$
\sum_{n\ge1}\frac{\Lambda(n)}n\,W(\ln n-t)=\widehat W(0)-\sum_\rho m(\rho)\,\widehat W(\rho-1)\,e^{(\rho-1)t}+R_W(t).
$$
Here $\rho$ runs over the distinct zeros of $\zeta$ with $0<\Re\rho<1$, $m(\rho)$ is the multiplicity, and there is an absolute constant $C>0$ with
$$
|R_W(t)|\le C\,e^{-3t/2}\int_\R(1+|v|)\,\bigl|\widehat W(-\tfrac32+iv)\bigr|\,dv .
$$`,
          proof: tex`By Fourier inversion on the line $\Re z=1$ and the Dirichlet series $-\zeta'(w)/\zeta(w)=\sum_n\Lambda(n)n^{-w}$ for $\Re w>1$,
$$
\sum_{n\ge1}\frac{\Lambda(n)}n\,W(\ln n-t)=\frac1{2\pi i}\int_{\Re z=1}-\frac{\zeta'(1+z)}{\zeta(1+z)}\,\widehat W(z)\,e^{zt}\,dz .
$$
Move the line of integration to $\Re z=-\frac32$. The residues crossed are
$$
\begin{cases}
\widehat W(0), & z=0\ \text{(the pole of }\zeta\text{ at }1),\\
-m(\rho)\,\widehat W(\rho-1)\,e^{(\rho-1)t}, & z=\rho-1 .
\end{cases}
$$
There are no others, because $\zeta$ has no zeros $w$ with $-\frac12\le\Re w\le0$ or with $\Re w=1$. The integral over $\Re z=-\frac32$ is $R_W(t)$, and the functional equation bounds $\zeta'(w)/\zeta(w)$ on $\Re w=-\frac12$ by a constant times $1+|\operatorname{Im}w|$. The Gaussian decay of $\widehat W$ in vertical strips justifies moving the line, as in \cite[Chapter 17]{Davenport}.`,
        },
        {
          key: "gauss", type: "lemma", title: "Gaussian smoothing of an interval",
          statement: tex`Let $b,c,T>0$ be real, and let $W=\mathbf 1_{[0,b]}*\mathcal N(0,cT)$ be the convolution of the indicator function of $[0,b]$ with the centred Gaussian density of variance $cT$.
\begin{itemize}
\item[(i)] \textbf{Translates sum to one.} $\sum_{k\in\Z}W(v+kb)=1$ for every $v\in\R$.
\item[(ii)] \textbf{Transform.} $\displaystyle\widehat W(z)=e^{cTz^2/2}\int_0^be^{zv}\,dv$ for every $z\in\C$. In particular $\widehat W(0)=b$.
\item[(iii)] \textbf{Size of a zero's contribution.} For $\rho=\beta+i\gamma$ with $0<\beta<1$ and $\gamma\in\R$, and for real $w$,
$$
\bigl|\widehat W(\rho-1)\,e^{(\rho-1)wT}\bigr|=C_\rho\,e^{T f_\rho(w)},\qquad f_\rho(w)=(\beta-1)w+\frac c2\bigl((1-\beta)^2-\gamma^2\bigr),
$$
with $C_\rho=\bigl|\int_0^be^{(\rho-1)v}dv\bigr|>0$ independent of $T$ and $w$.
\end{itemize}`,
          proof: tex`\emph{(i)} The translates of $[0,b]$ by $b\Z$ cover $\R$ once up to endpoints, so $\sum_k\mathbf 1_{[0,b]}(v+kb)=1$ for almost every $v$. Convolve with a probability density.

\emph{(ii)} The transform of a convolution is the product of the transforms, and the Gaussian density has transform $e^{cTz^2/2}$.

\emph{(iii)} Use (ii) and $\Re\bigl((\rho-1)^2\bigr)=(1-\beta)^2-\gamma^2$. The constant is nonzero because
$$
\int_0^be^{(\rho-1)v}dv=\frac{e^{(\rho-1)b}-1}{\rho-1},\qquad\bigl|e^{(\rho-1)b}\bigr|=e^{(\beta-1)b}<1 .
$$`,
        },
        {
          key: "gaussrem", type: "remark", title: "Why the variance grows with $T$",
          statement: tex`In the application $T=\ln X$ and $w$ is close to $1$. For $c=0$ the exponent $f_\rho(1)$ would be $\beta-1$. Infinitely many zeros might then compete, and there need not be a zero with the largest real part. For $c>0$ the term $-c\gamma^2/2$ makes the contribution of zeros of large height negligible, and the largest value of $f_\rho(1)$ is attained. For all but countably many $c$ it is attained only by one zero and its complex conjugate.`,
        },
      ],
    },
    {
      title: "The prime excess",
      intro: tex`We state the only fact about zeros that the rest of the proof uses.`,
      results: [
        {
          key: "regular", type: "definition", title: "Regular data [OpenAI, Definition 3.2]",
          statement: tex`Fix a prime $q$ and a real number $0<\delta<10^{-3}$, and put $\xi=\delta/1000$. \emph{Regular data} for $(q,\delta)$ consist, for every sufficiently large real $X$, of a power $m=q^u$ of $q$ with $u\in\N$ and
$$
c_1X^{1/2-\delta}\le m\le c_2X^{1/2-\delta},
$$
and of compact sets
$$
L^\circ\subset L\subset[m^{-\xi},m^\xi],\qquad\mathcal H\subset[m^{-\xi},m^\xi],
$$
with constants $0<c_1<c_2$ and $B>0$ independent of $X$, such that:
\begin{itemize}
\item[(i)] \textbf{Regularity.} Each of $L$, $L^\circ$, $\mathcal H$ is a union of at most $m^B$ closed intervals, with lengths and gaps at least $m^{-B}$. The number of intervals of $\mathcal H$ lies between two positive constant multiples of $\ln m$, and their logarithmic lengths and gaps lie between two positive constants.
\item[(ii)] \textbf{One period.} The sets $q^kL$ with $k\in\Z$ cover $\R_{>0}$ and overlap only at endpoints. In particular $|L|_{\ln}=\ln q$.
\item[(iii)] \textbf{Trimming.} $L^\circ$ has distance at least $m^{-B}$ from $\R\smallsetminus L$, and $|L\smallsetminus L^\circ|_{\ln}\le m^{-3}$.
\end{itemize}`,
        },
        {
          key: "excess", type: "theorem", title: "Prime excess [OpenAI, Lemma 3.3]",
          statement: tex`Suppose that $\zeta$ has a zero with $0<\Re s<1$ and $\Re s\ne\frac12$. Then there is a real $0<\delta<10^{-3}$ such that for every prime $q$ there are \hyperref[@regular]{regular data} for $(q,\delta)$ with
$$
S(X,s;L^\circ)\ge\ln q+m^{-1+\xi}\qquad\text{for every sufficiently large }X\text{ and every }s\in\mathcal H .
$$`,
          proof: tex`\emph{Idea.} A zero to the right of the critical line adds to a smooth count of primes a wave that is much larger than $1/m$. We keep the dilations $s$ where the wave is positive and replace the smooth weight by actual intervals. This outline follows \cite[Sections 3.3 and 3.4]{OpenAIERH}.

\emph{(1)} \textbf{Choose the parameters.} By the functional equation there is a zero $\rho_*=\beta_*+i\gamma_*$ with $\frac12<\beta_*<1$. Choose $0<\delta<10^{-3}$ with $10\delta<\beta_*-\frac12$. Put
$$
b=\ln q,\qquad T=\ln X,\qquad t=T-\ln s,\qquad W=\mathbf 1_{[0,b]}*\mathcal N(0,cT),
$$
with $c>0$ so small that, in the notation of \ref{@gauss}(iii),
$$
f_{\rho_*}(1)>-\tfrac12+9\delta\qquad\text{and}\qquad\frac{\xi^2(\frac12-\delta)^2}{18\,c}>3 .
$$
The second condition makes the Gaussian negligible beyond $\frac\xi3\ln m$, which is used in (3).

\emph{(2)} \textbf{One pair of zeros dominates.} By \ref{@gaussrem} we can choose $c$ so that $f_\rho(1)$ is largest for exactly one pair $\rho_0,\overline{\rho_0}$. It is not real by \ref{8JUH}. For $w=t/T$ near $1$, the other zeros contribute less by a factor $e^{-\varepsilon'T}$ with a fixed $\varepsilon'>0$, and the pair contributes
$$
A_0\,e^{Tf_{\rho_0}(w)}\cos\bigl(\theta_T-\operatorname{Im}(\rho_0)\ln s\bigr),\qquad A_0>0,\quad f_{\rho_0}(w)\ge-\tfrac12+8\delta,
$$
with a phase $\theta_T$ independent of $s$. Let $\mathcal H$ consist of the full intervals of $s\in[m^{-\xi},m^\xi]$, with $|\ln s|$ at most a small multiple of $T$, on which the cosine is at least $\frac12$.

\emph{(3)} \textbf{From prime powers to weighted primes.} Cut off the Gaussian at $\pm\frac\xi3\ln m$ and normalize it again. This gives a weight $W_0$ supported in $[-\frac\xi2\ln m,\frac\xi2\ln m]$ which still satisfies \ref{@gauss}(i). The cutoff, the prime squares and higher powers, and the replacement of $1/p$ by $d_p$ all cost $o(X^{-1/2+7\delta})$. By \ref{@explicit},
$$
\sum_pd_p\ln p\;W_0\Bigl(\ln\frac{sp}X\Bigr)\ge\ln q+X^{-1/2+7\delta}\qquad(s\in\mathcal H).
$$

\emph{(4)} \textbf{From the weight to intervals.} By \ref{@gauss}(i), for every $v$ the numbers $W_0(v+kb)$ with $k\in\Z$ are probabilities with sum $1$. Cut the circle $\R/b\Z$ into cells of length about $m^{-8}$. Shift every cut by an independent random amount of at most a tenth of this length, so that a given prime is unlikely to lie near a cut. Move each cell by a random multiple $kb$, chosen independently with the above probabilities at its midpoint. Exponentiating the moved cells gives $L$, and trimming their ends by $m^{-12}$ gives $L^\circ$. Trimming by $2m^{-12}$ instead gives a smaller set $L^{\circ\circ}$. A prime is counted by $S(X,s;L^{\circ\circ})$ with probability $W_0(\ln(sp/X))+O(m^{-4})$, so the expected value is the sum in (3) up to $O(m^{-4}(\ln m)^2)$.

\emph{(5)} \textbf{One choice works for all $s$.} Split the primes into $O(\ln m)$ groups in which different primes fall into cells that are moved independently. By \hyperref[@hoeffding]{Hoeffding's inequality}, for one $s$ the probability of losing more than $m^{-1+\xi}$ is at most
$$
O(\ln m)\cdot\exp\Bigl(-c'\,\frac X{m^2(\ln m)^5}\Bigr),\qquad c'>0 .
$$
Since $X/m^2$ is at least a constant times $X^{2\delta}$, the sum of these probabilities over a net of $m^{O(1)}$ values of $s$ tends to $0$. So some choice of cuts and moves works for $L^{\circ\circ}$ and the whole net. If the net has spacing $m^{-13}$ in $\ln s$, every prime counted for $L^{\circ\circ}$ at a point of the net is still counted for the larger set $L^\circ$ at all nearby $s$. This gives every $s\in\mathcal H$. Finally $m^{-1+\xi}=o(X^{-1/2+7\delta})$, so the remaining excess is at least $m^{-1+\xi}$.`,
        },
        {
          key: "hoeffding", type: "lemma", unlisted: true, title: "Hoeffding's inequality",
          statement: tex`Let $N\ge1$ be an integer, let $w_1,\dots,w_N\ge0$ be real numbers, not all zero, and let $Z_1,\dots,Z_N$ be independent random variables with $0\le Z_i\le w_i$. For $Z=\sum_iZ_i$ and every real $u>0$,
$$
\operatorname{Prob}\bigl(Z\le\mathbb E[Z]-u\bigr)\le\exp\Bigl(-\frac{2u^2}{\sum_iw_i^2}\Bigr).
$$
See \cite[Theorem 2]{Hoeffding}.`,
        },
        {
          key: "excesssize", type: "remark", title: "The excess is small but usable",
          statement: tex`The excess $m^{-1+\xi}$ in \ref{@excess} tends to $0$, in agreement with the prime number theorem. Multiplied by $m$ it tends to infinity:
$$
m\,S(X,s;L^\circ)\ge m\ln q+m^\xi .
$$
Under the Riemann hypothesis such an excess is impossible. By \cite[Theorem 3.1]{OpenAIERH}, for sets $E\subset[m^{-\xi},m^\xi]$ and intervals of dilations $s$ in $[m^{-\xi},m^\xi]$ of fixed positive logarithmic length, the smallest value of $S(X,s;E)$ over the interval is then at most
$$
|E|_{\ln}\bigl(1+O(X^{-1/2}m^\xi)\bigr),
$$
and $X^{-1/2}m^\xi$ is much smaller than $m^{-1+\xi}$, because $m$ is at most a constant times $X^{1/2-\delta}$.`,
        },
      ],
    },
  ],
};

const chapterTensors = {
  title: "Measuring tensors in the plane",
  intro: tex`The determinant of \ref{@vdm} cannot give multiplicity. We replace it by a tensor whose indices sit at points of the plane, and the logarithm of its absolute value by a generalized logarithm of rank. At the end of the chapter this measurement satisfies an inequality that plays the role of $\sum_pv_p(n)\ln p\le\ln|n|$.`,
  sections: [
    {
      title: "From tables to tensors",
      intro: tex`The rank of a matrix counts distinguishable values. We first see what this has to do with nonvanishing, and then allow more than two indices.`,
      results: [
        {
          key: "labelmatrix", type: "definition", title: "Label matrix",
          statement: tex`Let $\mathcal E$ be a finite nonempty set, whose elements we call \emph{rows}, and let $f\colon\mathcal E\to F$ be a map to a finite set. Let $k$ be a field and let $(e_i)_{i\in\mathcal E}$ and $(e_a)_{a\in F}$ be the standard bases of $k^{\mathcal E}$ and $k^F$. The \emph{label matrix} of $f$ is
$$
\sum_{i\in\mathcal E}e_i\otimes e_{f(i)}\in k^{\mathcal E}\otimes k^F .
$$
Row $i$ has a single $1$, in column $f(i)$. So the rank of the matrix is $|f(\mathcal E)|$, the number of values of $f$, over every field $k$. Several functions $f_1,\dots,f_a$ form one function $(f_1,\dots,f_a)$, whose label matrix has rank equal to the number of distinct tuples of values.`,
        },
        {
          key: "digitrank", type: "example", title: "One hidden digit",
          statement: tex`Let $q$ be a prime and $m\ge1$ an integer. Take one row for each triple $(u,v,b)$ with $0\le u<q^m$ and $0\le v,b<q$, and put
$$
y=u+q^mv .
$$
Record first $u$, then also a residue $c$ modulo $q$, then also $y$. For two choices of $c$ the ranks are

\begin{tabular}{llll}
\toprule
residue & rank for $u$ & rank for $(u,c)$ & rank for $(u,c,y)$\\
\midrule
$c=v$ & $q^m$ & $q^{m+1}$ & $q^{m+1}$\\
$c=(v-b)\bmod q$ & $q^m$ & $q^{m+1}$ & $q^{m+2}$\\
\bottomrule
\end{tabular}

In the first case $(u,c)$ determines $y$, and recording $y$ adds nothing. In the second case every $v$ is still possible when $u$ and $c$ are known, since $b=(v-c)\bmod q$ solves the equation. Recording $y$ then multiplies the rank by $q$.`,
        },
        {
          key: "rankmot", type: "motivation", title: "An increase of rank replaces $f\\ne0$",
          statement: tex`In \ref{@bombieri} the zero function had to be excluded. For determinants, $n\ne0$ means that the rows $(1,y,y^2,\dots)$ of distinct integers $y$ are independent, that is, distinct integers stay distinguishable. The quantitative form of this statement is an increase of rank. In the second line of \ref{@digitrank}, the exact value of $y$ carries one digit more than what was recorded before.

The proof needs both features at once: multiplicity $m$ at the primes near $X$, and an output $y$ whose last digits are still hidden after everything used to certify that multiplicity has been recorded.

\textbf{Why more than two indices.} Suppose $y=w+z$. If one column records the pair $(w,z)$, then $y$ is known. If $w$ and $z$ are recorded by two different indices, no single index knows $y$. To measure how far apart the two pieces of information are, the proof puts every index at a point of the plane.`,
        },
        {
          key: "placed", type: "definition", title: "Placed tensors and local maps",
          statement: tex`Let $k$ be a field. A \emph{placed tensor} over $k$ consists of a finite set $S\subset\R^2$, a finite-dimensional $k$-vector space $V_x$ for each $x\in S$, and an element
$$
T\in\bigotimes_{x\in S}V_x .
$$
Each $V_x$ is a tensor product $k^{r_1}\otimes k^{r_2}\otimes\cdots$ of spaces with standard bases, called the \emph{legs} at $x$. Adding a point $x$ with $V_x=k$ does not change the tensor.

A \emph{restriction} of $T$ is a tensor $\bigl(\bigotimes_xA_x\bigr)(T)$, where $A_x\colon V_x\to V'_x$ is a linear map for each $x\in S$. The map $A_x$ is a \emph{local map} at $x$.`,
        },
        {
          key: "labeltensor", type: "definition", title: "Label tensors",
          statement: tex`Let $\mathcal E$ be a finite nonempty set of rows and $f_a\colon\mathcal E\to F_a$ maps to finite sets for $1\le a\le N$. Let $O=(0,0)$ and let $x_1,\dots,x_N\in\R^2$ be points. The \emph{label tensor} is the placed tensor
$$
T=\sum_{i\in\mathcal E}e_i\otimes e_{f_1(i)}\otimes\cdots\otimes e_{f_N(i)},
$$
with the leg of $e_i$ at $O$ and the leg of $e_{f_a(i)}$ at $x_a$. Its entries are $0$ and $1$.

A function on $\mathcal E$ is \emph{held} at a point $x$ if it is determined by the values recorded at $x$. It is held on a polygon $K$ if it is held at every vertex of $K$. Every function on $\mathcal E$ is held at $O$. To \emph{copy} a function $g$ to $x$ means to add a leg $e_{g(i)}$ at $x$ to the $i$-th summand.`,
        },
        {
          key: "tableex", type: "example", title: "A table with three rows",
          statement: tex`Let $\mathcal E=\{1,2,3\}$ with $f(1),f(2),f(3)=7,3,7$ and $g(1),g(2),g(3)=12,15,15$. Let $x_1,x_2$ be points different from $O$. The label tensor with $f$ at $x_1$ and $g$ at $x_2$ is
$$
T=e_1\otimes e_7\otimes e_{12}+e_2\otimes e_3\otimes e_{15}+e_3\otimes e_7\otimes e_{15}.
$$
It has $3\cdot2\cdot2=12$ entries, three of them equal to $1$. If $x_1=x_2$, the pair $(f,g)$ is held at that point. It takes three values, so $T$ becomes a matrix of rank $3$, and the row $i$ is determined there. If $x_1\ne x_2$, neither of these points determines the row.

Two kinds of reduction modulo $3$ must be distinguished. Reducing the entries of $T$ changes nothing, and the values $12$ and $15$ keep different basis vectors. Reducing the values of $g$ before forming $T$ makes $12$ and $15$ equal. The proof uses the first for the outputs and the second for auxiliary residues.`,
        },
      ],
    },
    {
      title: "Width and the geometric functional",
      intro: tex`For two points at distance one, the measurement we want is the logarithm of the rank. For more points it depends on their positions through one number, the width.`,
      results: [
        {
          key: "width", type: "definition", title: "Support function and width",
          statement: tex`For a nonempty finite set or polygon $S\subset\R^2$ the \emph{support function} is
$$
h_S\colon\R^2\longrightarrow\R,\qquad P\longmapsto\max_{x\in S}x\cdot P .
$$
The \emph{width} of $S$ is
$$
W(S)=\int h_S\,d\mu=\frac12\int_0^{2\pi}h_S(\cos\theta,\sin\theta)\,d\theta ,
$$
where $\mu$ is half the arc length on the unit circle. The vectors $P=(s,r)$ are called \emph{momenta}.`,
        },
        {
          key: "widthprop", type: "lemma", title: "Properties of the width",
          statement: tex`Let $S\subset\R^2$ be nonempty and finite.
\begin{itemize}
\item[(i)] \textbf{Two points.} $W(\{x,y\})=|x-y|$ for $x,y\in\R^2$.
\item[(ii)] \textbf{Half the perimeter.} $W(S)$ is half the perimeter of the convex hull of $S$. A segment is counted twice in its perimeter.
\item[(iii)] \textbf{One more point.} For $x\in\R^2$, with $u_+=\max(u,0)$,
$$
W(S\cup\{x\})-W(S)=\int\bigl(x\cdot P-h_S(P)\bigr)_+\,d\mu(P).
$$
This is $0$ if $x$ lies in the convex hull of $S$.
\end{itemize}`,
          proof: tex`\emph{(i)} Translating $S$ by $c$ adds $c\cdot P$ to $h_S$, which has integral $0$. So we may take $x=0$, and then
$$
W(\{0,y\})=\frac12\int_0^{2\pi}(|y|\cos\theta)_+\,d\theta=|y| .
$$

\emph{(ii)} This is Cauchy's formula: the perimeter of a convex set with support function $h$ is $\int_0^{2\pi}h(\cos\theta,\sin\theta)\,d\theta$ \cite[Section 1.7]{SchneiderConvex}.

\emph{(iii)} We have $h_{S\cup\{x\}}=\max(h_S,\,x\cdot P)=h_S+(x\cdot P-h_S)_+$. If $x$ lies in the convex hull, then $x\cdot P\le h_S(P)$ for every $P$.`,
        },
        {
          key: "widthex", type: "example", title: "Widths of small sets",
          statement: tex`Put $O=(0,0)$.

\begin{tabular}{ll}
\toprule
$S$ & $W(S)$\\
\midrule
one point & $0$\\
$O$ and $(1,0)$ & $1$\\
$O$, $(\frac12,0)$ and $(1,0)$ & $1$\\
the vertices of an equilateral triangle of side $1$ & $\frac32$\\
$O$, $(1,0)$ and $(0,1)$ & $1+\frac1{\sqrt2}$\\
$O$, $(-1,1)$ and $(-1,-1)$ & $1+\sqrt2$\\
\bottomrule
\end{tabular}

Adding the midpoint of a segment is free. Adding the third vertex of the equilateral triangle costs $\frac12$.`,
        },
        {
          key: "hdef", type: "definition", title: "Geometric tensor functional [OpenAI, Section 4.2]",
          statement: tex`Let $k$ be a field. A \emph{geometric tensor functional} over $k$ assigns to every \hyperref[@placed]{placed tensor} $T$ over $k$ a value $H(T)\in\R\cup\{-\infty\}$, with $H(T)=-\infty$ if and only if $T=0$, such that:
\begin{itemize}
\item[(i)] \textbf{Products.} $H(T\otimes T')=H(T)+H(T')$, where legs at the same point are grouped.
\item[(ii)] \textbf{Restrictions.} Local maps do not increase $H$.
\item[(iii)] \textbf{Dilations.} Multiplying all positions by a real $a>0$ multiplies $H(T)$ by $a$ if $T\ne0$.
\item[(iv)] \textbf{Direct sums.} Let $S$ be a finite nonempty set containing the positions of $T_1,\dots,T_N$, and give these tensors disjoint blocks of basis vectors at every point of $S$. Then
$$
H(T_1\oplus\cdots\oplus T_N)=
\begin{cases}
W(S)\ln\displaystyle\sum_{j=1}^Ne^{H(T_j)/W(S)}, & W(S)>0,\\[2ex]
\displaystyle\max_jH(T_j), & W(S)=0 .
\end{cases}
$$
\item[(v)] \textbf{Positions.} For a fixed tensor $T\ne0$, the value $H(T)$ is a convex function of the positions of all legs together. Moving a leg of dimension $r_i$ from $x_i$ to $x_i'$ changes it by at most $|x_i-x_i'|\ln r_i$.
\end{itemize}`,
        },
        {
          key: "hprop", type: "proposition", title: "Shared labels and matrices",
          statement: tex`Let $H$ be a \hyperref[@hdef]{geometric tensor functional} over $k$.
\begin{itemize}
\item[(i)] \textbf{Shared label.} For a finite nonempty set $S\subset\R^2$ and an integer $r\ge1$, the tensor $D_S(r)=\sum_{j=1}^r\bigotimes_{x\in S}e_j$ satisfies
$$
H(D_S(r))=W(S)\ln r .
$$
\item[(ii)] \textbf{Matrices.} A nonzero matrix $M$ with its row index at $x$ and its column index at $y$ satisfies
$$
H(M)=|x-y|\,\ln\operatorname{rank}M .
$$
\end{itemize}`,
          proof: tex`\emph{(i)} Let $\mathbf 1$ be the scalar $1$, a tensor without legs. By \ref{@hdef}(i), $H(\mathbf 1)=H(\mathbf 1\otimes\mathbf 1)=2H(\mathbf 1)$, so $H(\mathbf 1)=0$. The tensor $D_S(r)$ is the direct sum of $r$ copies of $\mathbf 1$ on $S$. Apply \ref{@hdef}(iv).

\emph{(ii)} Let $r=\operatorname{rank}M$. Row operations are local maps at $x$ and column operations are local maps at $y$. They take $M$ to the identity matrix $I_r$, and other such maps take $I_r$ back to $M$. By \ref{@hdef}(ii), $H(M)=H(I_r)$. If $x\ne y$, then $I_r=D_{\{x,y\}}(r)$, and (i) with \ref{@widthprop}(i) gives the value. If $x=y$, then $M$ is a nonzero vector in one space $V_x$. One local map takes it to the scalar $1$ and another takes $1$ back to $M$, so $H(M)=H(\mathbf 1)=0$.`,
        },
        {
          key: "matmul", type: "example", title: "Multiplying matrices needs $s^2$ products",
          statement: tex`Let $s\ge1$ be an integer. Multiplying two $s\times s$ matrices is a bilinear map, given by the tensor
$$
\langle s,s,s\rangle=\sum_{i,j,l=1}^se_{ij}\otimes e_{jl}\otimes e_{il}.
$$
Put its three legs at the vertices of an equilateral triangle of side $1$. Each of the labels $i$, $j$, $l$ is shared by two vertices, so $\langle s,s,s\rangle$ is a product of three matrices $I_s$, and \ref{@hprop} gives $H(\langle s,s,s\rangle)=3\ln s$.

A bilinear algorithm with $R$ multiplications computes $R$ products, each of a linear form in the entries of the first matrix and one in the entries of the second, and then takes linear combinations. This writes $\langle s,s,s\rangle$ as a restriction of the shared label $D_S(R)$ on the three vertices. Hence
$$
3\ln s\le H(D_S(R))=\tfrac32\ln R,\qquad\text{so}\qquad R\ge s^2 .
$$
The comparison of $3$ separate edges with the width $\frac32$ of the triangle is the kind of argument used in the rest of the proof.`,
        },
        {
          key: "average", type: "example", title: "An average of ranks does not work",
          statement: tex`For a tensor with three legs one can group two of them and take the rank of the resulting matrix. Let
$$
T_1=e_0\otimes e_0\otimes e_0+e_1\otimes e_0\otimes e_1,\qquad T_2=e_0\otimes e_0\otimes e_0+e_0\otimes e_1\otimes e_1,
$$
and let $\operatorname{rank}_1$ and $\operatorname{rank}_2$ be the ranks obtained by separating the first or the second leg from the other two.

\begin{tabular}{llll}
\toprule
tensor & $\operatorname{rank}_1$ & $\operatorname{rank}_2$ & $\sqrt{\operatorname{rank}_1\operatorname{rank}_2}$\\
\midrule
$T_1$ & $2$ & $1$ & $\sqrt2$\\
$T_2$ & $1$ & $2$ & $\sqrt2$\\
$T_1\oplus T_2$ & $3$ & $3$ & $3$\\
\bottomrule
\end{tabular}

Since $3\ne\sqrt2+\sqrt2$, the geometric mean of the two ranks is not additive on direct sums, as \ref{@hdef}(iv) would require of $e^{H/W(S)}$. Functionals that do satisfy all the rules exist over every field, but this is a theorem \cite[Theorem 1.1]{OpenAIGeom}. It builds on Strassen's asymptotic spectrum of tensors \cite{StrassenSpectrum}.`,
        },
        {
          key: "copy", type: "lemma", title: "The price of a copy [OpenAI, Lemma 6.1]",
          statement: tex`Let $H$ be a \hyperref[@hdef]{geometric tensor functional}, $S\subset\R^2$ finite and nonempty, and $x\in\R^2$. Let $g$ be a function with at most $N$ values that is \hyperref[@labeltensor]{held} at every point of $S$ in a label tensor $T$. Copying $g$ to $x$ increases $H(T)$ by at most
$$
\bigl(W(S\cup\{x\})-W(S)\bigr)\ln N .
$$
Equality holds when $T=T'\otimes D_S(N)$ and $g$ is the label of the factor $D_S(N)$.`,
          proof: tex`\emph{Equality.} Copying $g$ replaces the factor $D_S(N)$ by $D_{S\cup\{x\}}(N)$. Apply \ref{@hdef}(i) and \ref{@hprop}(i).

\emph{The bound.} This is \cite[Lemma 6.1]{OpenAIERH}. Its proof takes a high tensor power of $T$, adds an independent shared label on $S\cup\{x\}$, and uses Vandermonde interpolation to turn the new label into the required copies while a shared label on $S$ is left over. The difference of the two widths is the price.`,
        },
      ],
    },
    {
      title: "Primes and the product inequality",
      intro: tex`The functional $H$ does not see divisibility. We add one measurement for each prime and compare all of them with the size of the entries.`,
      results: [
        {
          key: "pdef", type: "definition", title: "Tensor functional at a prime [OpenAI, Section 4.2]",
          statement: tex`Let $F$ be a number field, $v$ a nonzero prime ideal of $\mathcal O_F$ containing the prime number $p$, and $\eta>0$ a real number. Let $|\cdot|_v$ be the absolute value on $F$ attached to $v$ with $|p|_v=p^{-1}$ and $|0|_v=0$. A \emph{tensor functional at $(v,\eta)$} assigns to every placed tensor $T$ over $F$ a value $\mathcal P(T)\in\R\cup\{-\infty\}$, with $\mathcal P(T)=-\infty$ if and only if $T=0$. It satisfies the rules (i), (iv) and (v) of \ref{@hdef} together with
$$
\begin{aligned}
&\mathcal P(cT)=\eta\ln|c|_v+\mathcal P(T) &&\text{for every }c\in F^\times,\\
&\mathcal P\text{ is not increased by local maps} &&\text{whose matrices have entries }c\text{ with }|c|_v\le1 .
\end{aligned}
$$
For $F=\Q$ and $\eta=1$ we speak of a \emph{tensor functional at $p$}, and $|c|_p=p^{-v_p(c)}$.

A geometric functional ignores scalars, since multiplication by $c$ and by $c^{-1}$ are both local maps. A functional at $p$ decreases by $\ln p$ when $T$ is multiplied by $p$.`,
        },
        {
          key: "smith", type: "proposition", title: "What a functional at $p$ sees in a matrix",
          statement: tex`Let $M$ be an integer matrix of rank $r\ge1$ with its two indices at distance $1$. Let $p^{a_1},\dots,p^{a_r}$ with $0\le a_1\le\cdots\le a_r$ be the $p$-parts of its elementary divisors. For every \hyperref[@hdef]{geometric tensor functional} $H$ over $\Q$ and every \hyperref[@pdef]{tensor functional} $\mathcal P$ at $p$,
$$
H(M)=\ln r,\qquad\mathcal P(M)=\ln\sum_{i=1}^rp^{-a_i}.
$$
So $H(M)-\mathcal P(M)\ge0$, with equality if and only if $M$ has rank $r$ modulo $p$.`,
          proof: tex`The first formula is \ref{@hprop}(ii). For the second, row and column operations over $\Z$ take $M$ to its Smith normal form, and dividing by integers prime to $p$ takes this to $\operatorname{diag}(p^{a_1},\dots,p^{a_r})$. These maps and their inverses have entries with $|c|_p\le1$, so they preserve $\mathcal P$. The diagonal matrix is a direct sum of scalars with $\mathcal P(p^{a_i})=-a_i\ln p$. Apply the direct sum rule with $W=1$.

Each $p^{-a_i}$ is at most $1$, so $\mathcal P(M)\le\ln r$, with equality exactly when all $a_i=0$.`,
        },
        {
          key: "hidden", type: "example", title: "Hidden divisibility",
          statement: tex`Let $p$ be a prime and
$$
U=\begin{pmatrix}1&1\\1&1+p\end{pmatrix}\longrightarrow\begin{pmatrix}1&1\\0&p\end{pmatrix}\longrightarrow\begin{pmatrix}1&0\\0&p\end{pmatrix},
$$
where we subtract the first row from the second and then the first column from the second. No entry of $U$ is divisible by $p$, but the two rows agree modulo $p$. By \ref{@smith}, with the indices at distance $1$,
$$
H(U)-\mathcal P(U)=\ln2-\ln\Bigl(1+\frac1p\Bigr)=\ln\frac{2p}{p+1}>0 .
$$
A functional at $p$ therefore detects congruences between rows. This is how Fermat's congruence will enter.`,
        },
        {
          key: "product", type: "theorem", title: "Product inequality [OpenAI, Theorem 4.2]",
          statement: tex`There is a \hyperref[@hdef]{geometric tensor functional} $H$ over an algebraic closure $\overline{\Q}$ of $\Q$ with the following properties.
\begin{itemize}
\item[(i)] \textbf{Integer tensors.} For a prime $p$ let $\mathfrak P_p$ be the set of \hyperref[@pdef]{tensor functionals} $\mathcal P$ at $p$ with
$$
\mathcal P(T)\le H(T)+\ln\max_i|T_i|_p\qquad\text{for every nonzero placed tensor }T\text{ over }\Q,
$$
where $T_i$ are the entries of $T$. Then $\mathfrak P_p\ne\varnothing$, and for every nonzero placed tensor $T$ with entries in $\Z$,
$$
0\le\sum_p\bigl(H(T)-\mathcal B_p(T)\bigr)\le\ln\|T\|_2,\qquad\mathcal B_p(T)=\sup_{\mathcal P\in\mathfrak P_p}\mathcal P(T),\qquad\|T\|_2=\Bigl(\sum_iT_i^2\Bigr)^{1/2}.
$$
Every summand is nonnegative.
\item[(ii)] \textbf{All number fields.} The same $H$ works for every number field $F\subset\overline{\Q}$ and every real $\eta>0$. For a nonzero prime ideal $v$ of $\mathcal O_F$ let $\mathcal B_v(T)$ be the supremum of $\mathcal P(T)$ over the tensor functionals at $(v,\eta)$ with $\mathcal P(T')\le H(T')+\eta\ln\max_i|T'_i|_v$ for every nonzero $T'$ over $F$. Such functionals exist, and for every nonzero placed tensor $T$ over $F$,
$$
0\le\sum_vn_v\bigl(\mathcal B_v(T)-H(T)\bigr)+\eta\sum_{w\mid\infty}n_w\ln\|T\|_{w,2}.
$$
Here $n_v=[F_v:\Q_p]/[F:\Q]$ for $v$ above $p$, $w$ runs over the archimedean places of $F$, $n_w=[F_w:\R]/[F:\Q]$, and $\|T\|_{w,2}$ is the Euclidean norm of the entries in the embedding $w$.
\end{itemize}`,
          proof: tex`Part (i) is (ii) for $F=\Q$ and $\eta=1$. The summands in (i) are nonnegative because $|T_i|_p\le1$ for integral $T$.

Part (ii) is \cite[Theorem 4.2]{OpenAIERH}. It is deduced from \cite[Theorem A.1]{OpenAIAdelic}, which treats one totally imaginary number field, by a compactness argument that makes one functional $H$ work for all fields and all $\eta$ at once.`,
        },
        {
          key: "productex", type: "example", title: "One integer and one matrix",
          statement: tex`\textbf{An integer.} Let $T=n$ be a nonzero integer, a tensor without legs. Then $H(n)=0$ and $\mathcal P(n)=\ln|n|_p=-v_p(n)\ln p$, so \ref{@product}(i) reads
$$
\sum_pv_p(n)\ln p\le\ln|n| .
$$
This is \ref{8V4M}, and unique factorization makes it an equality.

\textbf{A matrix.} For $U=\begin{pmatrix}1&1\\1&6\end{pmatrix}$ with its indices at distance $1$, \ref{@hidden} with $p=5$ gives
$$
\sum_p\bigl(H(U)-\mathcal B_p(U)\bigr)=\ln\tfrac53\approx0.511,\qquad\ln\|U\|_2=\tfrac12\ln39\approx1.832 .
$$
At every prime other than $5$ the matrix $U$ is invertible modulo $p$ and the summand is $0$.`,
        },
        {
          key: "jlemma", type: "lemma", title: "Reduction modulo $q$ [OpenAI, Lemma 4.3]",
          statement: tex`Let $q$ be a prime, $H$ as in \ref{@product} and $\mathcal P\in\mathfrak P_q$. There is a \hyperref[@hdef]{geometric tensor functional} $J$ over $\mathbb F_q$ such that for every placed tensor $T$ with entries in $\Z$,
$$
J(T\bmod q)\le\mathcal P(T)\le H(T).
$$
For real $a>0$ let $\mathcal P_a(T)$ be the value of $\mathcal P$ after multiplying all positions by $a$. If $T\bmod q\ne0$, then
$$
J(T\bmod q)=\lim_{a\to0^+}\frac{\mathcal P_a(T)}a .
$$`,
          proof: tex`If $T\bmod q=0$, the left side is $-\infty$. Otherwise some entry of $T$ is prime to $q$. At $a=0$ all legs are at one point, and there $\mathcal P_0(T)=\ln\max_i|T_i|_q=0$. The function $a\mapsto\mathcal P_a(T)$ is convex by \ref{@hdef}(v), so its slope at $0$ is at most $\mathcal P_1(T)-\mathcal P_0(T)=\mathcal P(T)$, which is at most $H(T)$.

That the slope depends only on $T\bmod q$ and satisfies the rules of \ref{@hdef} is \cite[Lemma 4.3]{OpenAIERH}. The reason is that two lifts $T,T'$ of the same tensor have $\mathcal P_0(T-T')\le-\ln q$. For small $a$, the direct sum rule with the small width $a\,W(S)$ makes a summand of negative value negligible.`,
        },
        {
          key: "jex", type: "example", title: "The slope at zero",
          statement: tex`Let $T=\operatorname{diag}(1,q)$ with its indices at distance $1$. At distance $a>0$ the direct sum rule gives
$$
\mathcal P_a(T)=a\ln\bigl(1+q^{-1/a}\bigr),\qquad\lim_{a\to0^+}\frac{\mathcal P_a(T)}a=\ln1=0 .
$$
This is the logarithm of the rank of $\operatorname{diag}(1,0)$ over $\mathbb F_q$. The three numbers of \ref{@jlemma} are
$$
0\;\le\;\ln\bigl(1+\tfrac1q\bigr)\;\le\;\ln2 .
$$`,
        },
        {
          key: "functable", type: "remark", title: "The three measurements",
          statement: tex`\begin{tabular}{lll}
\toprule
measurement & field & what it sees\\
\midrule
$H$ & $\Q$ & rank and positions, no divisibility\\
$\mathcal P$ at the counted primes $p$ & $\Q$, $p$-adic size & congruences modulo powers of $p$\\
$J$ at the fixed prime $q$ & $\mathbb F_q$ & what survives modulo $q$\\
\bottomrule
\end{tabular}

The product inequality compares $H$ with the $\mathcal P$, and gives upper bounds. The functional $J$ gives lower bounds, because arithmetic modulo $q$ can read single digits in base $q$. Since $J\le H$, anything that $J$ sees in excess of $H$ must come from new legs.`,
        },
      ],
    },
  ],
};

const chapterBounds = {
  title: "Two bounds for one number",
  intro: tex`We define one number $e(T)$ for a label tensor $T$ with some additional data. If $\zeta$ has a zero off the critical line, the excess of primes forces $e(T)\le o(1)$. A construction that does not use the zero gives a $T$ with $e(T)\to\infty$. This contradiction proves the Riemann hypothesis.

Throughout, $H$ is a functional as in \ref{@product}, $J$ is a functional over $\mathbb F_q$ obtained from it as in \ref{@jlemma}, and $D=(1,0)$.`,
  sections: [
    {
      title: "The excess per output",
      intro: tex`The number $e(T)$ measures how much new information the exact values of some integers add. We then say which tensors are allowed.`,
      results: [
        {
          key: "edef", type: "definition", title: "Excess per output [OpenAI, (5.1)]",
          statement: tex`Let $q$ be a prime and $T$ a \hyperref[@labeltensor]{label tensor} with set of rows $\mathcal E$. Suppose we are given
\begin{itemize}
\item[(i)] \textbf{Outputs.} Functions $y_1,\dots,y_n\colon\mathcal E\to\Z$ with $n\ge1$.
\item[(ii)] \textbf{Low signals.} Finitely many functions $x_i\colon\mathcal E\to\Z$, each held on a polygon $K_i$ containing $O$, with a point $V_i=v_iD$, where $v_i>0$ is real.
\end{itemize}
Let $T^+$ be the tensor obtained from $T$ by copying each residue $x_i\bmod q$ to $V_i$ and each exact value $y_j$ to the point $D/100$. Put
$$
\begin{aligned}
\mathcal B_{\mathrm{low}}&=(\ln q)\sum_i\bigl(W(K_i\cup\{V_i\})-W(K_i)\bigr),\\
e(T)&=\frac{J(T^+\bmod q)-H(T)-\mathcal B_{\mathrm{low}}}n .
\end{aligned}
$$
In $T^+\bmod q$ only the entries $0,1$ are reduced. Different values of an output keep different basis vectors, even if they agree modulo $q$.`,
        },
        {
          key: "emeaning", type: "remark", title: "What the excess measures",
          statement: tex`By \ref{@copy}, the copies of the low signals increase $J$ by at most $\mathcal B_{\mathrm{low}}$, and $J(T\bmod q)\le H(T)$. So a positive $e(T)$ can come only from the outputs. It is the average amount of information in an exact output that was not already present in $T$, in the directions seen from $D/100$.

In \ref{@digitrank} the residue $c$ is a low signal and $y$ an output. The factor $q$ in the last column is what $e(T)$ measures.`,
        },
        {
          key: "trivial", type: "example", title: "Two tensors that do not help",
          statement: tex`Let $N\ge2$, take rows $\mathcal E=\{0,\dots,N-1\}$, one output $y(i)=i$ and no low signals.

\textbf{The output recorded at $D$.} Let $T=D_{\{O,D\}}(N)$. The new point $D/100$ lies on the segment from $O$ to $D$, so
$$
H(T)=J(T^+\bmod q)=\ln N,\qquad e(T)=0 .
$$

\textbf{The output not recorded.} Let $T=\sum_ie_i$ with its only leg at $O$. Then $H(T)=0$, and $T^+$ is a shared label on $\{O,D/100\}$, so
$$
e(T)=\frac{\ln N}{100}.
$$
The first tensor will pass the test for multiplicity below and has no excess. The second has a large excess and will fail the test. The proof needs a tensor that does both.`,
        },
        {
          key: "polymodel", type: "example", title: "Multiplicity of a product",
          statement: tex`Let $p$ be an odd prime and $g(t)=1+pt+t^2$. The coefficient of $t^2$ in $g(t)^2$ is a sum over the splittings $2=0+2=1+1=2+0$:
$$
[t^2]\,g(t)^2=1+p^2+1 .
$$
Only the splitting $1+1$ is divisible by $p^2$, one factor $p$ from each copy of $g$. To certify divisibility of a product term by term, \emph{every} splitting must be checked.

A second variable separates the splittings. In $g(tz)\,g(t)$ the exponent of $z$ is the share of the first factor:
$$
[t^2]\,g(tz)g(t)=1+p^2z+z^2,\qquad[t^2z]\,g(tz)g(t)=p^2 .
$$
Monomials $t^2z^j$ have slope $j/2$, and keeping only slope $\frac12$ forces both factors to contribute equally. In the proof the pair of exponents becomes a momentum $P=(s,r)$ in the plane, and the slope becomes its direction.`,
        },
        {
          key: "tags", type: "definition", title: "Tags [OpenAI, Definition 5.1]",
          statement: tex`This definition is technical and can be skipped on a first reading. Its content is the product rule (ii), which is the rule of \ref{@polymodel}.

Let $p$ be a prime, $m\ge1$ an integer and $\mathcal E$ a finite set. Let $\mathcal M$ be the closure of the image of $\R^2$ in $\prod_\lambda[-\infty,\infty]$ under $P\mapsto(\lambda(P))_\lambda$, where $\lambda$ runs over the linear forms on $\R^2$. Linear forms, affine functions and support functions of polygons extend continuously to $\mathcal M$. Write $P=P_1+P_2$ in $\mathcal M$ if $(P_1,P_2,P)$ lies in the closure of the graph of addition.

A \emph{tag system} is a commutative $\mathbb F_p$-algebra $\mathcal A$ with $1$ (the zero algebra is allowed), a homomorphism of algebras with $1$ from the functions $\mathcal E\to\mathbb F_p$ to $\mathcal A$, and closed sets
$$
\operatorname{spec}_1(x)\subseteq\cdots\subseteq\operatorname{spec}_m(x)\subseteq\mathcal M\qquad(x\in\mathcal A).
$$
The element $x$ \emph{passes tag $j$ at $P$} if $P\notin\operatorname{spec}_j(x)$, and $\tau(x,P)\in\{0,\dots,m\}$ is the highest tag passed. The conditions are:
\begin{itemize}
\item[(i)] \textbf{Sums.} $\operatorname{spec}_j(x+y)\subseteq\operatorname{spec}_j(x)\cup\operatorname{spec}_j(y)$ and $\operatorname{spec}_j(cx)=\operatorname{spec}_j(x)$ for $c\in\mathbb F_p^\times$. Moreover $\operatorname{spec}_m(x)=\varnothing$ if and only if $x=0$, and $\operatorname{spec}_m(1)\subseteq\{0\}$.
\item[(ii)] \textbf{Products.} For every $P\in\mathcal M$,
$$
\tau(xy,P)\ge\min\Bigl\{m,\;\min_{P=P_1+P_2}\bigl(\tau(x,P_1)+\tau(y,P_2)\bigr)\Bigr\},
$$
where $P_1\in\operatorname{spec}_m(x)$ and $P_2\in\operatorname{spec}_m(y)$, and the sum of the two numbers is replaced by their maximum if $P_1=P_2=0$. If there is no such splitting, the inner minimum is $+\infty$ and $\tau(xy,P)=m$.
\item[(iii)] \textbf{Cuts.} For each nonconstant affine function $\varphi$ on $\R^2$, let $C_-,C_+\subset\mathcal M$ be the sets $\varphi\le0$ and $\varphi\ge0$. Every $x\in\mathcal A$ is a sum $x=\pi_-x+\pi_+x$, linearly in $x$, with $\operatorname{spec}_j(\pi_\pm x)\subseteq\operatorname{spec}_j(x)\cap C_\pm$.
\end{itemize}`,
        },
        {
          key: "addtags", type: "lemma", title: "Adding tags at frequency $1/m$ [OpenAI, Example 5.2]",
          statement: tex`Let $m\ge2$ be an integer and $\frac1m\le\beta<\frac1{m-1}$ a real number. In a \hyperref[@tags]{tag system}, let $x_1,\dots,x_m$ be elements such that for every $i$, with $P=(s,r)$,
$$
\operatorname{spec}_m(x_i)\subseteq\{s\le\beta\},\qquad x_i\text{ passes tag }1\text{ at every }P\text{ with }1-(m-1)\beta\le s\le\beta .
$$
Then $x_1x_2\cdots x_m$ passes tag $m$ at every $P$ with $s=1$.`,
          proof: tex`We show by induction on $j$ that $z_j=x_1\cdots x_j$ satisfies
$$
\operatorname{spec}_m(z_j)\subseteq\{s\le j\beta\},\qquad z_j\text{ passes tag }j\text{ where }s\ge1-(m-j)\beta .
$$
For $j=1$ this is the hypothesis, since all tags pass where $s>\beta$. For $j\ge2$ split $P=P_1+P_2$ for $z_j=z_{j-1}\cdot x_j$, with horizontal coordinates $s_1\le(j-1)\beta$ and $s_2\le\beta$ in the two last spectra. Then $s=s_1+s_2\le j\beta$, which is the first claim. If $s\ge1-(m-j)\beta$, then
$$
s_1\ge s-\beta\ge1-(m-j+1)\beta,\qquad s_2\ge s-(j-1)\beta\ge1-(m-1)\beta>0 .
$$
So $z_{j-1}$ passes tag $j-1$ at $P_1$ and $x_j$ passes tag $1$ at $P_2$, and the product rule gives tag $j$. For $j=m$ the second claim is the lemma.`,
        },
        {
          key: "admissible", type: "definition", title: "Tag test and admissible families [OpenAI, Definition 5.3]",
          statement: tex`Fix \hyperref[@regular]{regular data} for $(q,\delta)$. For each large $X$ let $T$ be a tensor with outputs $y_j$ and low signals $x_i$ as in \ref{@edef}. Give each low signal a compact set $S_i\subset\R_{>0}$, a finite union of closed intervals of positive length with
$$
\bigcup_{k\in\Z}q^kS_i=\R_{>0},\qquad|S_i|_{\ln}=\ln q .
$$
\textbf{The tag test.} Consider every prime $p\ge X/m^{5\xi}$, every $l\in L^\circ$ and every \hyperref[@tags]{tag system} for $p$, $m$ and $\mathcal E$ in which, for all $P=(s,r)\in\mathcal M$,
$$
\begin{cases}
\text{a function held on a polygon }K\text{ in }T\text{ passes tag }m\text{ at }P, & \text{if }h_K(P)>\frac34,\\
x_i\bmod p\text{ passes tag }1\text{ at }P, & \text{if }l\,s\text{ is in the interior of }S_i\text{ and }V_i\cdot P>\frac34 .
\end{cases}
$$
The tensor passes the test if in all these cases every output $y_j\bmod p$ passes tag $m$ at every $P$ with $s=1$.

\textbf{Admissible families.} Let $h_i\ge0$ and $s_i>0$ be real numbers with $\ln|x_i|\le h_i$ wherever $x_i\ne0$, and $S_i\subset[s_i,\infty)$. The family of these $T$ is \emph{admissible} if:
\begin{itemize}
\item[(i)] \textbf{Test.} Every $T$ with $X$ sufficiently large passes the tag test.
\item[(ii)] \textbf{Size of the outputs.} $\ln|y_j|\le m\ln q+o(\ln m)$ wherever $y_j\ne0$, uniformly in $j$ and in the rows.
\item[(iii)] \textbf{Moderate data.} There is a constant $C>0$ such that $\exp((\ln m)^C)$ bounds the number of low signals divided by $n$, the numbers $h_i,s_i,v_i,s_i^{-1},v_i^{-1}$, the radius and the number of vertices of $K_i$, and the number of intervals and the maximum of $S_i$.
\item[(iv)] \textbf{Angular budget.}
\end{itemize}
$$
\sum_i\frac{1+h_i}{s_i}\int_{\{s>0,\;2V_i\cdot P\ge h_{K_i}(P)\}}s\,d\mu(P)\le n\,m^{2+50\xi}.
$$`,
        },
        {
          key: "testex", type: "example", title: "The two simple tensors again",
          statement: tex`In the first tensor of \ref{@trivial} the output is held on the segment $K$ from $O$ to $D$. At $P=(1,r)$,
$$
h_K(P)=\max(0,\,D\cdot P)=1>\tfrac34,
$$
so the output passes tag $m$ and the tensor passes the test. In the second tensor the output is held only at $O$, where $h_{\{O\}}(P)=0$. So neither condition of the test says anything about its tags, and the test fails: \cite[Example 5.4]{OpenAIERH} constructs a tag system containing an element $z=\sum_{i\in\Z}t^{p^i}$ with $z^p=z$. For odd $p$ put $w=1-(z-1)^{p-1}$, so that $w^2=w$. The map $f\mapsto f(0)(1-w)+f(1)w$ sends the output to $w$, whose term in $t^1$ is not zero, and $w$ passes no tag at $P=(1,0)$.`,
        },
      ],
    },
    {
      title: "The upper bound: primes against size",
      intro: tex`Fermat's congruence turns each tag at $p$ into a saving of $d_p\ln p$. The excess of primes then makes the total saving larger than the size allows.`,
      results: [
        {
          key: "vpext", type: "definition", unlisted: true, title: "The $p$-adic valuation of algebraic numbers",
          statement: tex`Let $p$ be a prime and $\overline{\Q}_p$ an algebraic closure of $\Q_p$. The valuation $v_p$ on $\Q_p$ with $v_p(p)=1$ extends uniquely to a map
$$
v_p\colon\overline{\Q}_p\longrightarrow\Q\cup\{\infty\},\qquad v_p(xy)=v_p(x)+v_p(y),\qquad v_p(x+y)\ge\min\{v_p(x),v_p(y)\}.
$$
An element $x$ is \emph{$p$-integral} if $v_p(x)\ge0$. For example, $\pi^{p-1}=-p$ gives $v_p(\pi)=\frac1{p-1}$. See \cite[Chapter III]{KoblitzPadic}.`,
        },
        {
          key: "artinhasse", type: "lemma", unlisted: true, title: "The Artin–Hasse exponential",
          statement: tex`For every prime $p$, the power series
$$
E_p(Z)=\exp\Bigl(\sum_{i\ge0}\frac{Z^{p^i}}{p^i}\Bigr)\in\Q[[Z]]
$$
has coefficients in $\Q$ whose denominators are prime to $p$. See \cite[Chapter IV, \S 2]{KoblitzPadic}.`,
        },
        {
          key: "dwork", type: "lemma", title: "Dwork's estimate",
          statement: tex`Let $p$ be a prime, let $\pi\in\overline{\Q}_p$ satisfy $\pi^{p-1}=-p$, and write
$$
\exp\bigl(\pi(Z-Z^p)\bigr)=\sum_{j\ge0}a_jZ^j .
$$
With the \hyperref[@vpext]{extended valuation} $v_p$, for every integer $j\ge0$,
$$
v_p(a_j)\ge j\,d_p,\qquad d_p=\frac{p-1}{p^2}.
$$`,
          proof: tex`Since $\pi^p=-p\pi$, we have $\pi(Z-Z^p)=\pi Z+(\pi Z)^p/p$. With the \hyperref[@artinhasse]{Artin–Hasse exponential} $E_p$,
$$
\exp\bigl(\pi(Z-Z^p)\bigr)=E_p(\pi Z)\prod_{i\ge2}\exp\Bigl(-\frac{(\pi Z)^{p^i}}{p^i}\Bigr).
$$
If in each factor the coefficient of $Z^j$ has valuation at least $j\,d_p$, the same holds for the product.

\emph{The factor $E_p(\pi Z)$.} The coefficient of $Z^j$ has valuation at least $\dfrac j{p-1}\ge j\,d_p$.

\emph{The factor with index $i\ge2$.} Only exponents $j=kp^i$ with $k\ge0$ occur, with coefficient $\pm\pi^{kp^i}/(p^{ik}k!)$. Since $v_p(k!)\le\frac k{p-1}$,
$$
\frac{v_p(\text{coefficient})}{kp^i}\ge\frac1{p-1}-\frac1{p^i}\Bigl(i+\frac1{p-1}\Bigr)\ge\frac1{p-1}-\frac1{p^2}\Bigl(2+\frac1{p-1}\Bigr)=\frac{(p-1)^2}{(p-1)p^2}=d_p
$$
for $k\ge1$. The second inequality holds because $\bigl(i+\frac1{p-1}\bigr)p^{-i}$ decreases with $i$.`,
        },
        {
          key: "dworkex", type: "example", title: "The case $p=3$",
          statement: tex`Here $\pi^2=-3$ and $v_3(\pi)=\frac12$. The coefficient of $Z^3$ in $\exp(\pi(Z-Z^3))$ is
$$
a_3=\frac{\pi^3}6-\pi=-\frac\pi2-\pi=-\frac{3\pi}2,\qquad v_3(a_3)=\frac32\ge3\,d_3=\frac23 .
$$
The coefficient $\pi^3/6$ of $\exp(\pi Z)$ alone has valuation only $\frac12$. The correction $-\pi Z^3$, suggested by $z^3\equiv z\bmod3$, makes the coefficients more divisible.`,
        },
        {
          key: "degree", type: "lemma", title: "An output carries little degree",
          statement: tex`Let $1\le k\le\ell$ be integers and let $\Gamma,h$ be real numbers with
$$
k\,\Gamma\le k\,h+\ln\binom\ell k .
$$
Then $\dfrac k\ell\le e^{1-(\Gamma-h)}$.`,
          proof: tex`From $k!\ge(k/e)^k$ we get $\binom\ell k\le\frac{\ell^k}{k!}\le\bigl(\frac{e\ell}k\bigr)^k$. So $\Gamma-h\le\ln\frac{e\ell}k$.`,
        },
        {
          key: "account", type: "motivation", title: "The balance for one output",
          statement: tex`Let $z$ be an output. Translation by $z$ on polynomials of degree at most $\ell$ has the matrix entries
$$
[Y^{\ell-k}]\,(Y+z)^\ell=\binom\ell kz^k\qquad(0\le k\le\ell),
$$
so an integer tensor built from such matrices records powers $z^k$. Suppose we could apply the product inequality \ref{@product} to the part with one fixed exponent $k\ge1$. Its two sides would be as follows.

\begin{tabular}{ll}
\toprule
contribution & amount\\
\midrule
one tag at one prime $p$, by \ref{@dwork} & $k\,d_p\ln p$\\
$m$ tags at every prime counted by $S(X,s;L^\circ)$ & $k\,m\,S(X,s;L^\circ)\ge k\,(m\ln q+m^\xi)$\\
size of $z^k$ & at most $k\,(m\ln q+o(\ln m))$\\
size of the binomial coefficient & $\ln\binom\ell k$\\
\bottomrule
\end{tabular}

The main terms $k\,m\ln q$ cancel. \ref{@degree} with $\Gamma-h\ge\frac12m^\xi$ gives
$$
\frac k\ell\le e^{1-m^\xi/2}.
$$
Only a tiny part of the available degree can be carried by the output. This replaces the statement that a function with more zeros than poles is zero.`,
        },
        {
          key: "upper", type: "theorem", title: "Arithmetic bound [OpenAI, Theorem 5.5]",
          statement: tex`Let $q$ be a prime and suppose that \hyperref[@regular]{regular data} for $(q,\delta)$ satisfy
$$
S(X,s;L^\circ)\ge\ln q+m^{-1+\xi}\qquad\text{for every sufficiently large }X\text{ and every }s\in\mathcal H .
$$
Let $H$ be as in \ref{@product} and $J$ as in \ref{@jlemma}. Then every \hyperref[@admissible]{admissible family} satisfies
$$
\limsup_{X\to\infty}e(T)\le0 .
$$`,
          proof: tex`This is an outline of \cite[Sections 6–12]{OpenAIERH}. The balance of \ref{@account} is the guiding model. The actual proof replaces the single exponent $k$ by an optimization over many tensors.

\emph{(1)} \textbf{Pressure.} The tensor $T$ has entries $0$ and $1$. Tensor powers of $T$ are combined with the translation matrices of \ref{@account}, which brings powers of the outputs into the entries. Entries of the same total degrees form a finite integer tensor, called a \emph{sector}. Add to $H$ of a sector a score that is linear in its degrees, and divide by the number of copies of $T$. The supremum in the limit of many copies is the \emph{pressure}. A \emph{sensor} for an output $y$ is a choice of scores that rewards powers of $y$ at momenta $(s,r)$ with $s$ in a short interval. If sensors raise the pressure only slightly, recording the powers of $y$ adds little information.

\emph{(2)} \textbf{Tags give local estimates.} The tag test provides certificates at all primes in question at once \cite[Theorem 10.1]{OpenAIERH}. A certificate with $m$ tags at $p$ compares two pressures: the one defined by a functional at $p$ is bounded by the one defined by $H$ with the score lowered by $m\,d_p\ln p$ per power \cite[Theorem 9.2]{OpenAIERH}. This uses $z^p\equiv z\bmod p$ and \ref{@dwork}. The numbers $\pi$ with $\pi^{p-1}=-p$ are adjoined to $\Q$, so the product inequality is needed over number fields, and with a small parameter $\eta$, as in \ref{@product}(ii).

\emph{(3)} \textbf{Sum over the primes.} Choose one sector that is nearly optimal for $H$ and apply \ref{@product}(ii) to it at all primes together. The result is the \emph{activation inequality} \cite[Theorem 11.2]{OpenAIERH}, the analogue of \ref{@degree} that also accounts for sensors installed earlier. If the savings exceed the size of the outputs by a surplus $\varrho$, the new sensors raise the pressure by an amount that decays like $e^{-\varrho/2}$, up to the cost of the earlier ones.

\emph{(4)} \textbf{Three stages of sensors.} The surplus comes from a different source at each stage.

\begin{tabular}{lll}
\toprule
stage & frequencies & surplus, up to constants\\
\midrule
1 & near $1/X$ & $m^\xi$, from the prime excess\\
2 & about $\ln m$ smaller scales & $\ln m$, from stage 1\\
3 & about $m^2$ still smaller scales & a large multiple of $\ln m$, from stage 2\\
\bottomrule
\end{tabular}

In stages 2 and 3 the congruence $z^p\equiv z\bmod p$ carries the estimates from frequency $ps$ to frequency $s$, and the prime number theorem suffices. In total all these sensors raise the pressure by $o(n)$.

\emph{(5)} \textbf{Back to the exact values.} Choose an auxiliary prime $\ell$ with $\ln\ell$ of order $m^2$, and independent integers $u$ that are distinct modulo $\ell$. The third stage covers all frequencies up to powers of $\ell$. Since $u^\ell\equiv u\bmod\ell$, the value of $u$ can be recovered. Replacing $u$ by $u+ay$ for several integers $a$ and interpolating in $a$ gives the powers of $y$, and a second interpolation over $\Q$ gives the exact value of $y$. The index $a$ is shared by about $m^3$ independent copies, so it costs only $O(m^{-2})$ per output.

\emph{(6)} \textbf{Reduce modulo $q$ at the end.} Only now are the entries reduced, with $J(T\bmod q)\le H(T)$. Reducing first would identify outputs such as $0$ and $q$. The low signals are recovered within their allowance, and
$$
J(T^+\bmod q)\le H(T)+\mathcal B_{\mathrm{low}}+o(n).
$$`,
        },
      ],
    },
    {
      title: "The lower bound: hidden digits",
      intro: tex`The second half of the proof constructs a tensor. It uses no information on the distribution of primes.`,
      results: [
        {
          key: "plan", type: "motivation", title: "More digits than the primes can pay for",
          statement: tex`The size condition in \ref{@admissible} allows outputs with $m$ digits in base $q$ and a few more. Put
$$
A=\bigl\lfloor\sqrt{\ln m}\bigr\rfloor,\qquad y=Y_0+q^mY_1,\qquad0\le Y_0<q^m,\quad0\le Y_1<q^A,
$$
with $Y_0$ and $Y_1$ independent. Then $\ln|y|\le(m+A)\ln q=m\ln q+o(\ln m)$ for $y\ne0$.

The extra block $Y_1$ should stay hidden in $T$ and become visible in the copy of $y$ at $D/100$. But $y$ must also have $m$ tags. At a prime $p\ne q$ the factor $q^m$ is invertible, so the part $q^mY_1$ cannot be ignored there, and it needs multiplicity $m$ as well.

\textbf{The source of multiplicity.} Since $m$ is a power of $q$, Fermat's congruence at $q$ gives
$$
d^m\equiv d\bmod q\qquad\text{for every digit }d .
$$
Replacing a digit $d$ by $d^m$ keeps it readable modulo $q$ and turns it into a product of $m$ factors, each of which can supply one tag, as in \ref{@addtags}. This is the second use of Frobenius from \ref{@twofrob}.`,
        },
        {
          key: "digits", type: "example", title: "Reading digits from $m$-th powers",
          statement: tex`This example shows only the arithmetic modulo $q$, not how tags arise. Take $q=m=3$ and $y=57=3+27\cdot2$, so $Y_0=3$ and $Y_1=2$. With the cutoff $N=5$ we look for digits $d_3,d_4$, an integer $C$ and
$$
z_3=3^3d_3^3,\qquad z_4=3^4d_4^3,\qquad y=u+z_3+z_4+3^5C,
$$
where $u=3$ is recorded as a sum of three shares $1+1+1$. Subtracting what is known and reducing modulo $3$ gives one digit at a time:
$$
\begin{aligned}
\frac{57-3}{27}&=2\equiv d_3^3\equiv d_3, & d_3&=2, & z_3&=216,\\
\frac{57-3-216}{81}&=-2\equiv d_4^3\equiv d_4, & d_4&=1, & z_4&=81,\\
\frac{57-3-216-81}{243}&=-1=C .
\end{aligned}
$$
All congruences are modulo $3$.`,
        },
        {
          key: "gain", type: "proposition", title: "The gain from one hidden digit",
          statement: tex`Let $\lambda>0$ be real, let $K$ be the triangle with vertices $O$, $\lambda(2,-1)$ and $\lambda(-3,1)$, and put
$$
\Omega=\left\{(s,r)\in\R^2\;\middle|\;s>0,\ 2s\le r\le3s\right\}.
$$
\begin{itemize}
\item[(i)] \textbf{A blind sector.} $h_K(P)=0$ for every $P\in\Omega$.
\item[(ii)] \textbf{The gain.} Let a label with $q$ values be shared by the vertices of $K$ and independent of everything else. Copying it to $D/100$ increases every \hyperref[@hdef]{geometric tensor functional} by at least
$$
\frac{\Delta}{100}\ln q,\qquad\Delta=\int_\Omega s\,d\mu=\frac12\Bigl(\frac3{\sqrt{10}}-\frac2{\sqrt5}\Bigr)\approx0.0271 .
$$
\end{itemize}`,
          proof: tex`\emph{(i)} For $P=(s,r)\in\Omega$,
$$
(2,-1)\cdot P=2s-r\le0,\qquad(-3,1)\cdot P=r-3s\le0,\qquad O\cdot P=0 .
$$

\emph{(ii)} By \ref{@copy} and \ref{@widthprop}(iii), the increase is exactly
$$
(\ln q)\int\Bigl(\frac s{100}-h_K(P)\Bigr)_+d\mu(P)\ge(\ln q)\int_\Omega\frac s{100}\,d\mu .
$$
On the unit circle $\Omega$ is the arc $\arctan2\le\theta\le\arctan3$ with $s=\cos\theta$, so
$$
\int_\Omega s\,d\mu=\frac12\bigl(\sin\arctan3-\sin\arctan2\bigr)=\frac12\Bigl(\frac3{\sqrt{10}}-\frac2{\sqrt5}\Bigr).
$$`,
        },
        {
          key: "shares", type: "remark", title: "Where the tags of $y$ come from",
          statement: tex`The construction records $y$ on the long triangle $K$ of \ref{@gain}, with $\lambda=m^{10}$, and uses an identity of integers
$$
y-\sum_{j=m}^{N-1}z_j=U_1+U_2+U_3+q^NC,\qquad N=\lfloor m^{1+2\xi}\rfloor .
$$
The shares $U_1,U_2,U_3$ are random integers in $[0,q^N)$ whose sum is prescribed modulo $q^N$, so one of them alone says nothing about $y$. They are held on the segments from $O$ to
$$
D,\qquad2D-\lambda(2,-1),\qquad2D-\lambda(-3,1),
$$
and $C$ is held at $D$. Let $P=(1,r)$.

\textbf{If $h_K(P)>\frac34$}, the copies on $K$ give $y$ all $m$ tags.

\textbf{If $h_K(P)\le\frac34$}, then $\lambda(2,-1)\cdot P\le\frac34$ and $\lambda(-3,1)\cdot P\le\frac34$, so the three end points have scalar product at least $1$ with $P$. Hence $U_1,U_2,U_3$ and $C$ have all $m$ tags. In this case $r$ lies in $[1.9,3.1]$, and there the terms $z_j$ are constructed to have $m$ tags as well. By the rule for sums, $y$ has $m$ tags. See \cite[Lemma 14.1]{OpenAIERH}.`,
        },
        {
          key: "mirror", type: "example", title: "A permutation as a mirror [OpenAI, Corollary 16.9]",
          statement: tex`\textbf{The difficulty.} In a power $d^m$ all factors are the same signal. Nothing prevents one of them from carrying all the momentum, and the method of \ref{@polymodel} needs factors in different directions.

\textbf{The device.} Take $n$ independent digits $Y=(Y^{(1)},\dots,Y^{(n)})$, held at $O$ and $V=(-1,1)$, and an independent permutation $\sigma$ of the $n$ positions, recorded only at points of the horizontal axis. Copy the permuted vector $\sigma Y$ to $V$. Although $Y$ is already there, $\sigma Y$ is new at $V$, where $\sigma$ is not known. If $\sigma$ is recorded on $\{(-t,0),O,(t,0)\}$ with $t\ge1$, then the increase of $J$ per position tends, as $n\to\infty$, to
$$
\bigl(W(\{O,V,V'\})-W(\{O,V\})\bigr)\ln q=\bigl((1+\sqrt2)-\sqrt2\bigr)\ln q=\ln q,\qquad V'=(-1,-1).
$$
The permuted vector at $V$ counts as much as the original vector at the mirror image $V'$ of $V$ in the horizontal axis. So one signal can be used in two directions, at the cost of recording a permutation. The construction uses a version for more general positions, where the limit per position is at least
$$
\frac12\Bigl(\sqrt2-\frac{t+1}{\sqrt{t^2+1}}\Bigr)\ln q .
$$
The constant tends to $\frac{\sqrt2-1}2\approx0.207$ as $t\to\infty$. The conditions on the positions are in \cite[Theorem 16.1]{OpenAIERH}.`,
        },
        {
          key: "lower", type: "theorem", title: "Geometric construction [OpenAI, Theorem 5.6]",
          statement: tex`There is a $q_0$ such that for every prime $q\ge q_0$ the following holds. Let \hyperref[@regular]{regular data} for $(q,\delta)$ be given, and let $H$ be as in \ref{@product} and $J$ as in \ref{@jlemma}. There is an \hyperref[@admissible]{admissible family} with
$$
e(T)\ge\frac{\Delta\ln q}{100}\,A-o(A),\qquad A=\bigl\lfloor\sqrt{\ln m}\bigr\rfloor,\qquad\Delta=\frac12\Bigl(\frac3{\sqrt{10}}-\frac2{\sqrt5}\Bigr)>0 .
$$
No assumption on the distribution of primes is used.`,
          proof: tex`This is an outline of \cite[Sections 13–20]{OpenAIERH}.

\emph{(1)} \textbf{Set up the outputs.} Each output is $y=Y_0+q^mY_1$ as in \ref{@plan}, recorded as in \ref{@shares}. The tag test is passed by the argument there.

\emph{(2)} \textbf{Build the terms $z_j$.} For each $m\le j<N$ the digit theorem \cite[Theorem 13.2]{OpenAIERH} provides a tensor with integers $z_j$ and $o_j$ such that:
\begin{itemize}
\item[(a)] $z_j$ has $m$ tags at every $P=(1,r)$ with $1.9\le r\le3.1$;
\item[(b)] after the copies of the low signals, $J$ has lost almost nothing against $H$ plus the allowance;
\item[(c)] the difference $z_j-q^jo_j$ modulo $q^N$ can then be read without increasing $J$, so $z_j$ may be replaced by $q^jo_j$ when the shares are read;
\item[(d)] reading $o_j$ modulo $q$ increases $J$ nearly as much as an independent digit would.
\end{itemize}
For $j<N/2$, $z_j$ is a product of $m$ factors in which only terms with nearly equal shares of the momentum are kept, as in \ref{@polymodel}. The mirror of \ref{@mirror} gives the factors different directions \cite[Theorem 17.1]{OpenAIERH}. For $j\ge N/2$ the integers must be smaller. One starts with a product of only $q$ factors and then changes $z_j$, but not $o_j$, to supply the missing tags \cite[Theorem 20.1]{OpenAIERH}.

\emph{(3)} \textbf{Compare $H$ and $J$.} Let $I=\Delta+O(m^{-10})$ be the integral over the circle of the largest function that all three segments of \ref{@shares} reach. Recording the shares costs at most $NI\ln q$ per output in $H(T)$, beyond an amount that is the same for $H$ and $J$. In $J(T^+\bmod q)$ the block $Y_1$ is first read from the copy of $y$ at $D/100$. By \ref{@gain} this gives at least $\frac{\Delta\ln q}{100}$ for each of its $A$ digits. With $Y_1$ known, the shares still contribute about $\Delta\ln q$ at each of the $N$ positions: at the first $m$ because of $Y_0$, and at the others because of the $o_j$.

\emph{(4)} \textbf{Collect the losses.} The result is \cite[Proposition 14.3]{OpenAIERH}
$$
e(T)\ge\frac{\Delta\ln q}{100}A-N(I-\Delta)\ln q-\ln|\mathcal C|-\sum_{j=m}^{N-1}\text{loss}_j ,
$$
where $\mathcal C$ is the set of possible values of $C$ and $\text{loss}_j$ collects the errors in (b) and (d) and those caused by carries. All the negative terms are $o(A)$.`,
        },
      ],
    },
    {
      title: "The contradiction",
      intro: tex`Both bounds hold for the same functionals and the same tensors.`,
      results: [
        {
          key: "rh", type: "theorem", title: "Riemann hypothesis",
          statement: tex`Every zero of $\zeta(s)$ with $0<\Re s<1$ satisfies $\Re s=\frac12$.`,
          proof: tex`We deduce this from \ref{@excess}, \ref{@upper} and \ref{@lower}. Suppose that there is a zero off the line.

\emph{(1)} \textbf{The data.} \ref{@excess} gives a $\delta$ such that for every prime $q$ there are regular data with the prime excess. Choose $q$ large enough for \ref{@lower}, and fix such data.

\emph{(2)} \textbf{The functionals.} Fix $H$ from \ref{@product} and $J$ from \ref{@jlemma}.

\emph{(3)} \textbf{The two bounds.} \ref{@lower} gives an admissible family for these data and functionals. \ref{@upper} applies to the same family. So
$$
\frac{\Delta\ln q}{100}\,A-o(A)\le e(T)\le o(1)\qquad(X\to\infty).
$$
But $A=\lfloor\sqrt{\ln m}\rfloor\to\infty$, since $m\ge c_1X^{1/2-\delta}$. This is a contradiction.`,
        },
        {
          key: "half", type: "remark", title: "Where the exponent one half comes from",
          statement: tex`The multiplicity $m$ is limited from both sides.

\textbf{The excess must be visible.} A zero with real part $\beta>\frac12$ gives an excess of size about $X^{\beta-1}$. After multiplication by $m$ it must tend to infinity, so $m$ must be larger than $X^{1-\beta}$.

\textbf{Multiplicity is expensive.} To give $m$ tags at horizontal momentum $1$, each of the $m$ factors works at momentum about $1/m$. In the angular budget of \ref{@admissible} a low signal at frequency $s_i\approx1/m$ costs a factor $1/s_i\approx m$, so $m$ factors cost about $m^2$ per output. The estimates behind \ref{@upper} need $m^{2+60\xi}=o(X)$.

Together, up to small powers of $X$,
$$
X^{1-\beta}\ll m\ll X^{1/2},
$$
which leaves room exactly when $\beta>\frac12$. In \ref{@bombieri} the condition $r\cdot r=Q$ plays the same role.`,
        },
        {
          key: "dictionary", type: "remark", title: "Curves and primes side by side",
          statement: tex`\begin{tabular}{lll}
\toprule
 & curve over $\mathbb F_Q$, \ref{@bombieri} & $\zeta(s)$\\
\midrule
counted & rational points $P\ne P_\infty$ & primes near $X$, weight $d_p\ln p$\\
vanishing & $v(P)^Q=v(P)$ & $z^p\equiv z\bmod p$, \ref{@dwork}\\
high power & $f=(\sum_iu_iv_i^r)^r$ & $d^m\equiv d\bmod q$, \ref{@plan}\\
multiplicity & $r=\sqrt Q$ & $m\approx X^{1/2-\delta}$\\
size & poles of $f$: at most $ar+bQ$ & $\ln|y|\le m\ln q+o(\ln m)$\\
nonvanishing & $\Phi$ is injective & $e(T)\ge\frac{\Delta\ln q}{100}A-o(A)$, \ref{@lower}\\
\bottomrule
\end{tabular}

The table follows \cite[Table 2.1]{OpenAIERH}.`,
        },
        {
          key: "compare", type: "remark", title: "The two proofs compared",
          statement: tex`\ref{7HA2}–\ref{S222} follow Alpöge's proof, found with Claude, in its shortened form. Both proofs compare divisibility by many primes with size, let the main terms cancel, and multiply a small excess by a large number $m$. They differ in almost everything else.

\begin{tabular}{lp{5cm}p{5cm}}
\toprule
 & \ref{7HA2}–\ref{S222} & OpenAI\\
\midrule
primes counted & inert primes of an imaginary quadratic field, selected by a character & all primes in a union of intervals\\
role of the zero & the \hyperref[8JK2]{interval estimate} is proved first and then excludes zeros & a zero is assumed and leads to a contradiction\\
divisibility & elliptic curves with complex multiplication & Fermat's congruence and \ref{@dwork}\\
multiplicity $m$ & a chain of theta lifts & products of many factors, unchanged modulo $q$\\
object & lattices and theta series & tensors with legs in the plane\\
cost control & the \hyperref[Y22J]{Selmer bound} & widths and the angular budget\\
proves & GRH for Dirichlet $L$-functions & the same for every $\zeta_K$\\
\bottomrule
\end{tabular}

More detailed comparisons are in \cite[Section 8]{EtoReading} and \cite[Section 2]{RubinsteinGuide}.`,
        },
        {
          key: "fields", type: "remark", title: "What changes for a number field",
          statement: tex`Let $K$ be a number field. A zero of $\zeta_K$ in the strip is also a zero of the zeta function of the Galois closure of $K$ \cite[Proposition 3.4]{OpenAIERH}, so assume that $K/\Q$ is Galois, with group $G$ and degree $d=[K:\Q]$.

\textbf{Which primes are counted.} An excess of one kind of primes can be cancelled by a shortage of another kind. In \ref{@zetaki}, a zero of $L(s,\chi)$ has opposite effects on the primes $p\equiv1$ and $p\equiv3\bmod4$. So the proof counts only primes in one Frobenius class of $G$. With a suitable $h\in G$ the weighted count becomes
$$
\sum_{\substack{p\text{ unramified}\\sp/X\in L^\circ}}d_p\ln p\sum_{\substack{v\mid p\\\operatorname{Frob}_v=h^{-1}}}\frac{[K_v:\Q_p]}d ,
$$
with main term $(\ln q)/d$.

\textbf{Fermat's congruence.} Let $p$ be unramified in $K$. Modulo a prime ideal $v$ above $p$, the map $x\mapsto x^p$ acts as an element of $G$, the Frobenius of $v$. If it is $h^{-1}$, the congruence becomes
$$
h(x)^p\equiv x\bmod v\qquad(x\in\mathcal O_K).
$$
For $K=\Q(i)$ and $v=(3)$, $h$ is complex conjugation: $(1-i)^3=-2-2i\equiv1+i\bmod3$.

\textbf{The digits.} The prime $q$ is chosen to split completely in $K$, with a principal prime ideal $(\alpha)$ above it. Then $\mathcal O_K/(\alpha^j)\cong\Z/q^j\Z$, and Dirichlet's unit theorem gives a generator $\beta_j$ of $(\alpha^j)$ whose absolute value is about $q^{j/d}$ in every embedding $K\to\C$.

\textbf{The balance.} Both main terms are divided by $d$, so they still cancel:
$$
\text{prime sum}\ge m\,\frac{\ln q}d+m^\xi,\qquad\text{size of an output}\le m\,\frac{\ln q}d+o(\ln m).
$$
The geometry of \ref{@lower} does not change: the positions in the plane, the mirror and the number $m$ of tags are the same. The integers are replaced by elements of $\mathcal O_K$ whose size is controlled in every embedding, $q^j$ by $\beta_j$, and the tag test is applied to $h(y)$ instead of $y$.`,
        },
      ],
    },
  ],
};

export const chapters = [chapterTheorem, chapterExcess, chapterTensors, chapterBounds];

export const bibliography = tex`\bibitem{OpenAIERH} OpenAI. \emph{The extended Riemann hypothesis for Dedekind zeta functions}. Manuscript with a Lean formalization, 11 December 2026. \url{https://github.com/openai/math}
\bibitem{OpenAIGeom} OpenAI. \emph{Euclidean geometry in the asymptotic spectrum of tensors}. Manuscript, 24 November 2026. \url{https://github.com/openai/math}
\bibitem{OpenAIAdelic} OpenAI. \emph{Adelic comparison for tensors and Hodge filtrations}. Manuscript, 11 December 2026. \url{https://github.com/openai/math}
\bibitem{RubinsteinGuide} Claude Fable 5.2, Codex Astra 6.3 and Gemini Neon, at the behest of Michael O. Rubinstein. \emph{A guide to reading the OpenAI proof of the Riemann Hypothesis}. Version 1.1, 14 December 2026. \url{https://www.math.uwaterloo.ca/~mrubinst/openai_erh/}
\bibitem{EtoReading} Tokuhiro Eto. \emph{Reading OpenAI's proof of the extended Riemann hypothesis: an introduction to arithmetic tensor geometry}. December 2026. \url{https://hexagonmath.org/pdf/2612.01637v1}
\bibitem{BombieriCurves} Enrico Bombieri. \emph{Counting points on curves over finite fields (d'après S. A. Stepanov)}. Séminaire Bourbaki 1972/73, exposé 430. Lecture Notes in Mathematics 383. Springer, 1974.
\bibitem{HartshorneAG} Robin Hartshorne. \emph{Algebraic Geometry}. Graduate Texts in Mathematics 52. Springer, 1977.
\bibitem{Hoeffding} Wassily Hoeffding. \emph{Probability inequalities for sums of bounded random variables}. J. Amer. Statist. Assoc. 58 (1963), 13–30.
\bibitem{SchneiderConvex} Rolf Schneider. \emph{Convex Bodies: The Brunn–Minkowski Theory}. Cambridge University Press, 2nd edition, 2014.
\bibitem{StrassenSpectrum} Volker Strassen. \emph{The asymptotic spectrum of tensors}. J. Reine Angew. Math. 384 (1988), 102–152.
\bibitem{KoblitzPadic} Neal Koblitz. \emph{$p$-adic Numbers, $p$-adic Analysis, and Zeta-Functions}. Graduate Texts in Mathematics 58. Springer, 2nd edition, 1984.`;
