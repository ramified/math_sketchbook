// Chapters 1-4 of the BSD book (editor's request, 2026-12-20): an English reworking of the editor's Chinese notes
// "Mordell 定理笔记" (MordellTheorem.tex), with corrections. "@key" is replaced by the tag of the result with that key.
const tex = String.raw;

const curves = {
  title: "Elliptic curves and their rational points",
  intro: tex`This chapter defines elliptic curves and their group law, finds all rational points on one curve by hand, and states Mordell's theorem, which makes the rank a well-defined number. Chapters 1–4 are an English reworking of the Chinese notes \cite{MordellNotes}.`,
  sections: [
    {
      title: "Elliptic curves",
      intro: "",
      results: [
        {
          key: "ec", type: "definition", title: "Elliptic curve",
          statement: tex`Let $K$ be a field with $\operatorname{char}K\notin\{2,3\}$, with algebraic closure $\overline K$, and let $A,B\in K$ satisfy
$$
\Delta=-16\,(4A^3+27B^2)\ne0 .
$$
The \emph{elliptic curve} $E/K$ with Weierstrass equation $y^2=x^3+Ax+B$ is the projective curve
$$
E=\left\{[X:Y:Z]\in\mathbb P^2\;\middle|\;Y^2Z=X^3+AXZ^2+BZ^3\right\}.
$$
Its only point with $Z=0$ is $O=[0:1:0]$. For a field $L\supseteq K$ the set of $L$-rational points is
$$
E(L)=\left\{(x,y)\in L^2\;\middle|\;y^2=x^3+Ax+B\right\}\cup\{O\}.
$$`,
        },
        {
          key: "ecremark", type: "remark", title: "Other equations for the same curves",
          statement: tex`\textbf{Smoothness.} $\Delta\ne0$ holds if and only if $x^3+Ax+B$ has three distinct roots in $\overline K$, if and only if $E$ is smooth.

\textbf{Genus one.} Every smooth projective curve of genus $1$ over $K$ with a chosen point in $E(K)$ is isomorphic to a curve of this form, with the chosen point sent to $O$ \cite[Proposition III.3.1]{SilvermanAEC}.

\textbf{General equations.} Over $\Z$, or in characteristic $2$ and $3$, one needs
$$
y^2+a_1xy+a_3y=x^3+a_2x^2+a_4x+a_6 .
$$
It also has a discriminant $\Delta\in\Z[a_1,\dots,a_6]$. Over a field the curve is smooth if and only if $\Delta\ne0$. For integers $a_i$ the reduction modulo a prime $p$ is smooth if and only if $p\nmid\Delta$. If $\operatorname{char}K\notin\{2,3\}$, a linear change of variables turns it into $y^2=x^3+Ax+B$.`,
        },
        {
          key: "singular", type: "example", title: "The two singular cubics",
          statement: tex`If $\Delta=0$, the cubic has one singular point. Leaving it out gives a set $E_{\mathrm{ns}}$ on which the chord construction of \ref{@grouplaw} still defines a group. Over $\overline K$ there are two shapes.
\begin{align*}
&\textbf{Node: }y^2=x^3+x^2, &E_{\mathrm{ns}}(K)&\xrightarrow{\ \sim\ }K^\times, &(x,y)&\longmapsto\frac{y-x}{y+x},\\
&\textbf{Cusp: }y^2=x^3, &E_{\mathrm{ns}}(K)&\xrightarrow{\ \sim\ }K, &(x,y)&\longmapsto\frac xy .
\end{align*}
With $t=y/x$ the first curve is $(x,y)=(t^2-1,t^3-t)$ and the map is $t\mapsto\frac{t-1}{t+1}$. The second is $(x,y)=(t^2,t^3)$ and the map is $t\mapsto\frac1t$. The point $O$ goes to $1$ and to $0$.

Over $K$ the two tangents at a node can be conjugate over a quadratic extension $K'$, as for $y^2=x^3+dx^2$ with $d$ not a square. Then $E_{\mathrm{ns}}(K)$ is isomorphic to the group of elements of norm $1$ in $K'^\times$. These two groups return as the bad reductions in \ref{@reduction}.`,
        },
      ],
    },
    {
      title: "The group law",
      intro: "",
      results: [
        {
          key: "grouplaw", type: "definition", title: "Adding points",
          statement: tex`Let $E/K$ be given by $y^2=x^3+ax^2+bx+c$. Every line in $\mathbb P^2$ meets $E$ in three points, counted with multiplicity. The addition on $E(K)$ has neutral element $O$ and is fixed by
$$
P+Q+R=O\iff P,Q,R\text{ are the three intersections of }E\text{ with a line}.
$$
In coordinates, $-(x,y)=(x,-y)$. For $P_1=(x_1,y_1)$ and $P_2=(x_2,y_2)$ with $P_2\ne-P_1$, put
\begin{align*}
\lambda&=\frac{y_2-y_1}{x_2-x_1} && \text{if }x_1\ne x_2,\\
\lambda&=\frac{3x_1^2+2ax_1+b}{2y_1} && \text{if }P_1=P_2 .
\end{align*}
Then $P_1+P_2=(x_3,y_3)$ with
$$
x_3=\lambda^2-a-x_1-x_2,\qquad y_3=-y_1-\lambda(x_3-x_1).
$$`,
        },
        {
          key: "groupthm", type: "theorem", title: "The points form a group",
          statement: tex`For every field $L\supseteq K$ the set $E(L)$ with this addition is an abelian group, and $E(K)\subseteq E(L)$ is a subgroup.`,
          proof: tex`The formulas use only the four field operations, so $E(L)$ is closed under addition. Commutativity and the neutral element are visible from the definition.

For associativity, let $\operatorname{Pic}^0(E)$ be the group of divisors of degree $0$ on $E_{\overline K}$ modulo divisors of functions. The map
$$
E(\overline K)\longrightarrow\operatorname{Pic}^0(E),\qquad P\longmapsto[P]-[O]
$$
is bijective by Riemann–Roch. If $\ell=0$ and $\ell'=0$ are the lines through $P,Q$ and through $-(P+Q),O$, then
$$
\operatorname{div}(\ell/\ell')=[P]+[Q]-[P+Q]-[O],
$$
so the map is additive. Hence the addition is associative \cite[Proposition III.3.4]{SilvermanAEC}.`,
        },
        {
          key: "double", type: "lemma", title: "Doubling formula",
          statement: tex`For $P=(x,y)\in E(K)$ with $y\ne0$ on $E\colon y^2=x^3+ax^2+bx+c$,
$$
x(2P)=\frac{x^4-2bx^2-8cx+b^2-4ac}{4\,(x^3+ax^2+bx+c)} .
$$`,
          proof: tex`Insert $\lambda=(3x^2+2ax+b)/(2y)$ and $y^2=x^3+ax^2+bx+c$ in $x(2P)=\lambda^2-a-2x$.`,
        },
        {
          key: "multiples", type: "example", title: "Multiples of one point",
          statement: tex`On $E\colon y^2+y=x^3-x$ take $P=(0,0)$. Here $-(x,y)=(x,-1-y)$, and the chord construction gives
\begin{center}
\begin{tabular}{lllll}
\toprule
$n$ & $1$ & $2$ & $3$ & $4$\\
$nP$ & $(0,0)$ & $(1,0)$ & $(-1,-1)$ & $(2,-3)$\\
\midrule
$n$ & $5$ & $6$ & $7$ & $8$\\
$nP$ & $\left(\frac14,-\frac58\right)$ & $(6,14)$ & $\left(-\frac59,\frac8{27}\right)$ & $\left(\frac{21}{25},-\frac{69}{125}\right)$\\
\bottomrule
\end{tabular}
\end{center}
The next two are $x(9P)=-\frac{20}{49}$ and $x(10P)=\frac{161}{16}$. The number of digits of $x(nP)$ grows like $n^2$, which \ref{@canon} makes precise.`,
        },
        {
          key: "torsion", type: "proposition", title: "Torsion points over the algebraic closure",
          statement: tex`Let $\operatorname{char}K=0$ and let $m\ge1$ be an integer. The group $E[m]=\left\{P\in E(\overline K)\;\middle|\;mP=O\right\}$ satisfies
$$
E[m]\cong(\Z/m\Z)^2 .
$$`,
          proof: tex`The coordinates of the points in $E[m]$ are algebraic over a finitely generated field, which embeds in $\C$. So we may take $\overline K=\C$. There is a lattice $\Lambda\subset\C$ and an isomorphism of groups $\C/\Lambda\cong E(\C)$ given by the Weierstrass function and its derivative \cite[Corollary VI.5.1.1]{SilvermanAEC}. Hence
$$
E[m]\cong\tfrac1m\Lambda/\Lambda\cong(\Z/m\Z)^2 .
$$`,
        },
      ],
    },
    {
      title: "A curve with four rational points",
      intro: tex`Before the general theory we find all rational points on $y^2=x^3-x$. The argument is Fermat's infinite descent, and it already shows the two tools of the next two chapters: a height that measures the size of a point, and a criterion for a point to be divisible by $2$.`,
      results: [
        {
          key: "half", type: "lemma", title: "When a point is twice another point",
          statement: tex`Let $\operatorname{char}K\ne2$, let $E\colon y^2=(x-e_1)(x-e_2)(x-e_3)$ with distinct $e_1,e_2,e_3\in K$, and let $P=(x_0,y_0)\in E(K)$. If $x_0-e_i=u_i^2$ with $u_i\in K$ for $i=1,2,3$, then $P\in2E(K)$.`,
          proof: tex`Changing the sign of one $u_i$ we may assume $y_0=u_1u_2u_3$. Put
$$
\sigma_1=u_1+u_2+u_3,\qquad\sigma_2=u_1u_2+u_2u_3+u_3u_1,\qquad\sigma_3=u_1u_2u_3
$$
and $w=x-x_0$, so that $x-e_i=w+u_i^2$. Expanding gives
$$
\prod_{i=1}^3(w+u_i^2)-(\sigma_1w-\sigma_3)^2=w\,(w-\sigma_2)^2 .
$$
So the line $y=\sigma_1w-\sigma_3$ meets $E$ at $w=0$, in the point $(x_0,-\sigma_3)=-P$, and twice at $w=\sigma_2$, in
$$
Q=\bigl(x_0+\sigma_2,\ \sigma_1\sigma_2-\sigma_3\bigr)\in E(K).
$$
By the definition of the addition, $2Q-P=O$.`,
        },
        {
          key: "height4", type: "lemma", title: "Heights on $y^2=x^3-x$",
          statement: tex`For coprime integers $m,n$ with $n\ne0$ put $H(m/n)=\max\{|m|,|n|\}$. Let $E\colon y^2=x^3-x$ with $A=(0,0)$, $B=(1,0)$, $C=(-1,0)$. Let $P\in E(\Q)\smallsetminus\{O,A,B,C\}$ and $x(P)=m/n$ in lowest terms, and write $H(P)=H(x(P))$.
\begin{itemize}
\item[(i)] \textbf{Adding $A$.} $x(P+A)=-1/x(P)$, so $H(P+A)=H(P)$.
\item[(ii)] \textbf{Adding $B$.} If $m$ and $n$ are both odd, then $H(P+B)<H(P)$.
\item[(iii)] \textbf{Doubling.} $H(2P)>H(P)$.
\end{itemize}`,
          proof: tex`\emph{(i)} The line through $P=(x,y)$ and $A$ has $\lambda=y/x$, so $x(P+A)=\frac{x^2-1}x-x=-\frac1x$.

\emph{(ii)} In the same way
$$
x(P+B)=\frac{x+1}{x-1}=\frac{(m+n)/2}{(m-n)/2}
$$
with integers on the right. Since $|m|\ne|n|$,
$$
H(P+B)\le\frac{|m|+|n|}2<\max\{|m|,|n|\}.
$$

\emph{(iii)} By \ref{@double},
$$
x(2P)=\frac{(m^2+n^2)^2}{4mn(m^2-n^2)} .
$$
An odd prime dividing numerator and denominator would divide both $m$ and $n$. If $m,n$ have different parity, the numerator is odd. If both are odd, then $m^2+n^2\equiv2\pmod4$, so the numerator is $4$ times an odd number. Hence the common divisor is at most $4$. With $M=H(P)\ge2$,
$$
H(2P)\ge\frac{(m^2+n^2)^2}4\ge\frac{(M^2+1)^2}4>M .
$$`,
        },
        {
          key: "four", type: "theorem", title: "The rational points of $y^2=x^3-x$",
          statement: tex`The curve $E\colon y^2=x^3-x$ has exactly four rational points:
$$
E(\Q)=\{O,(0,0),(1,0),(-1,0)\}\cong(\Z/2\Z)^2 .
$$`,
          proof: tex`Use the notation of \ref{@height4}. Suppose there is another point, and let $P$ be one with $H(P)$ minimal.

\emph{(1)} \textbf{We may assume $x(P)>1$.} Since $x^3-x>0$, either $x(P)>1$ or $-1<x(P)<0$. In the second case replace $P$ by $P+A$, which has the same height.

\emph{(2)} \textbf{The numbers $x-1,x,x+1$ are squares.} Let $x(P)=m/n$ with $m>n>0$ coprime. By minimality and \ref{@height4}(ii), $m$ and $n$ are not both odd. So $m,n,m-n,m+n$ are pairwise coprime, and
$$
(n^2y)^2=mn(m-n)(m+n)
$$
shows that each of them is the square of an integer. Hence $x-1=\frac{m-n}n$, $x=\frac mn$ and $x+1=\frac{m+n}n$ are squares in $\Q$.

\emph{(3)} \textbf{Descent.} By \ref{@half}, $P=2Q$ with $Q\in E(\Q)$. Since $2Q\ne O$, the point $Q$ is not in $\{O,A,B,C\}$. But $H(Q)<H(2Q)=H(P)$ by \ref{@height4}(iii), a contradiction.`,
        },
      ],
    },
    {
      title: "Mordell's theorem and the rank",
      intro: "",
      results: [
        {
          key: "mordell", type: "theorem", title: "Mordell's theorem",
          statement: tex`Let $E$ be an elliptic curve over a number field $K$. The group $E(K)$ is finitely generated.`,
          proof: tex`By \ref{@parallel}, the height $h_x$ on $E(K)$ satisfies the hypotheses of the descent criterion in \ref{@descent}. The remaining hypothesis, that $E(K)/2E(K)$ is finite, is the weak Mordell theorem \ref{@weak}.`,
        },
        {
          key: "rank", type: "definition", title: "Rank",
          statement: tex`Let $E$ be an elliptic curve over a number field $K$. By \ref{@mordell} there are a finite group $E(K)_{\mathrm{tors}}$ and an integer $r\ge0$ with
$$
E(K)\cong\Z^r\oplus E(K)_{\mathrm{tors}} .
$$
The number $r=\operatorname{rank}E(K)$ is the \emph{rank} of $E$ over $K$. Points $P_1,\dots,P_m\in E(K)$ are \emph{independent} if $\sum_in_iP_i=O$ with $n_i\in\Z$ holds only for $n_1=\dots=n_m=0$. So $r$ is the largest number of independent points.`,
        },
        {
          key: "curvetable", type: "example", title: "Four curves",
          statement: tex`We follow four curves through the whole book. The conductor $N$ is defined in \ref{@conductor}. The ranks and generators are taken from \cite{LMFDB}, except for the first curve, which is \ref{@four}.
\begin{center}
\begin{tabular}{lrrll}
\toprule
$E$ & $N$ & $r$ & $E(\Q)_{\mathrm{tors}}$ & basis of $E(\Q)$ modulo torsion\\
\midrule
$ {y^2=x^3-x}$ & $32$ & $0$ & $(\Z/2)^2$ & \\
$ {y^2+y=x^3-x}$ & $37$ & $1$ & $0$ & $(0,0)$\\
$ {y^2+y=x^3+x^2-2x}$ & $389$ & $2$ & $0$ & $(0,0),\ (-1,1)$\\
$ {y^2+y=x^3-7x+6}$ & $5077$ & $3$ & $0$ & $(0,2),\ (-1,3),\ (-2,3)$\\
\bottomrule
\end{tabular}
\end{center}`,
        },
        {
          key: "torsionremark", type: "remark", title: "Torsion is understood, the rank is not",
          statement: tex`\textbf{Torsion.} Over $\Q$ the group $E(\Q)_{\mathrm{tors}}$ is one of the fifteen groups
$$
\Z/N\Z\ (1\le N\le10\text{ or }N=12),\qquad\Z/2\Z\times\Z/2N\Z\ (1\le N\le4),
$$
by Mazur's theorem \cite[Theorem VIII.7.5]{SilvermanAEC}, and it is easy to compute.

\textbf{Rank.} The proof of Mordell's theorem bounds $r$ from above, but the bound need not be sharp, and the proof gives no method that is known to stop. It is also unknown whether $r$ is bounded as $E$ varies over $\Q$. The conjecture of Birch and Swinnerton-Dyer predicts $r$ from the numbers of points of $E$ modulo primes.`,
        },
      ],
    },
  ],
};

const heights = {
  title: "Heights and descent",
  intro: tex`The proof of Mordell's theorem has two halves, which meet in the descent criterion in \ref{@descent}:
$$
\begin{tikzcd}[column sep=small]
& \text{Mordell's theorem} & \\
\text{properties of heights} \ar[ur] & & E(K)/2E(K)\text{ is finite} \ar[ul]\\
& & \text{Selmer groups are finite} \ar[u]\\
& & \text{units and class groups} \ar[u]
\end{tikzcd}
$$
This chapter does the left half, and \ref{@chapselmer} the right half. The canonical height constructed here makes $E(K)$ modulo torsion a lattice in a Euclidean space. The proof of the rank conjecture uses this lattice in both directions.`,
  sections: [
    {
      title: "Descent over the rational numbers",
      intro: "",
      results: [
        {
          key: "naive", type: "definition", title: "Naive height",
          statement: tex`Let $E/\Q$ be given by $y^2=x^3+Ax+B$ with $A,B\in\Z$. The \emph{naive height} is the function $h\colon E(\Q)\longrightarrow[0,\infty)$ with $h(O)=0$ and
$$
h(P)=\ln\max\{|m|,|n|\}\qquad\text{for }x(P)=\frac mn\text{ in lowest terms}.
$$`,
        },
        {
          key: "naiveprops", type: "proposition", title: "Properties of the naive height",
          statement: tex`Use the notation of \ref{@naive}.
\begin{itemize}
\item[(i)] \textbf{Finiteness.} For every real $M$ the set $\left\{P\in E(\Q)\;\middle|\;h(P)\le M\right\}$ is finite.
\item[(ii)] \textbf{Translation.} For every $Q\in E(\Q)$ there is a real $C_1(Q)$ with $h(P+Q)\le2h(P)+C_1(Q)$ for all $P\in E(\Q)$.
\item[(iii)] \textbf{Doubling.} There is a real $C_2$ with $4h(P)\le h(2P)+C_2$ for all $P\in E(\Q)$.
\end{itemize}`,
          proof: tex`\emph{(i)} There are finitely many fractions $m/n$ with $|m|,|n|\le e^M$, and at most two points for each.

\emph{(ii)} Finitely many $P$ can be absorbed in $C_1(Q)$, so let $P,Q\ne O$ and $P\ne\pm Q$. Comparing denominators in the equation, we can write
$$
P=\left(\frac a{d^2},\frac b{d^3}\right),\qquad Q=\left(\frac{a_0}{d_0^2},\frac{b_0}{d_0^3}\right)
$$
in lowest terms. Put $H=\max\{|a|,d^2\}=e^{h(P)}$. The equation $b^2=a^3+Aad^4+Bd^6$ gives $|b|\le cH^{3/2}$ with $c$ depending on $A,B$. The addition formula becomes
$$
x(P+Q)=\frac{(aa_0+Ad^2d_0^2)(ad_0^2+a_0d^2)+2Bd^4d_0^4-2bb_0dd_0}{(ad_0^2-a_0d^2)^2} .
$$
Numerator and denominator are integers of absolute value at most $c'H^2$, with $c'$ depending on $Q$, $A$, $B$. Cancelling common factors only lowers the height.

\emph{(iii)} Leave out the finitely many $P$ with $2P=O$. For $x(P)=m/n$, \ref{@double} gives $x(2P)=F(m,n)/G(m,n)$ with
\begin{align*}
F(m,n)&=m^4-2Am^2n^2-8Bmn^3+A^2n^4,\\
G(m,n)&=4n\,(m^3+Amn^2+Bn^3).
\end{align*}
\emph{The forms have no common zero.} At $n=0$ we have $F=m^4$. At $n=1$, with $g(x)=x^3+Ax+B$,
$$
F(x,1)=g'(x)^2-8x\,g(x),\qquad G(x,1)=4g(x),
$$
and $g$, $g'$ have no common root by $\Delta\ne0$. So $F,G$ are coprime, and the $\Q$-linear map $(b_1,b_2)\mapsto b_1F+b_2G$ from pairs of cubic forms to forms of degree $7$ is injective. Both sides have dimension $8$, so it is surjective. Clearing denominators, there are an integer $R\ge1$ and forms $b_i\in\Z[m,n]$ of degree $3$ with
$$
b_1F+b_2G=R\,m^7,\qquad b_3F+b_4G=R\,n^7 .
$$
\emph{Little cancels.} Since $m,n$ are coprime, $\gcd(F(m,n),G(m,n))$ divides $R$.

\emph{The values are large.} With $H=\max\{|m|,|n|\}$ the two identities give
$$
R\,H^7\le c\,H^3\max\{|F(m,n)|,|G(m,n)|\} .
$$
Together, $e^{h(2P)}\ge\frac1R\max\{|F|,|G|\}\ge\frac1cH^4=\frac1ce^{4h(P)}$.`,
        },
        {
          key: "descent", type: "theorem", title: "Descent theorem",
          statement: tex`Let $\Gamma$ be an abelian group with $\Gamma/2\Gamma$ finite, and let $h\colon\Gamma\longrightarrow[0,\infty)$ have the following properties.
\begin{itemize}
\item[(i)] \textbf{Finiteness.} $\left\{P\in\Gamma\;\middle|\;h(P)\le M\right\}$ is finite for every real $M$.
\item[(ii)] \textbf{Translation.} For every $Q\in\Gamma$ there is a real $C_1(Q)$ with $h(P+Q)\le2h(P)+C_1(Q)$ for all $P\in\Gamma$.
\item[(iii)] \textbf{Doubling.} There is a real $C_2$ with $4h(P)\le h(2P)+C_2$ for all $P\in\Gamma$.
\end{itemize}
Then $\Gamma$ is finitely generated.`,
          proof: tex`Let $Q_1,\dots,Q_k$ represent $\Gamma/2\Gamma$, and let $C>0$ be at least $\max_iC_1(-Q_i)+C_2$. For $P\in\Gamma$ choose $i$ and $R\in\Gamma$ with $P=Q_i+2R$. Then
\begin{align*}
4h(R)&\le h(P-Q_i)+C_2 && \text{by (iii)}\\
&\le2h(P)+C && \text{by (ii)}.
\end{align*}
If $h(P)>C$, this gives $h(R)\le\frac12h(P)+\frac14C<\frac34h(P)$. Repeating the step with $R$ in place of $P$, we reach a point with $h\le C$ after finitely many steps. So $\Gamma$ is generated by the finite set
$$
\{Q_1,\dots,Q_k\}\cup\left\{P\in\Gamma\;\middle|\;h(P)\le C\right\}.
$$`,
        },
      ],
    },
    {
      title: "Heights over number fields",
      intro: "",
      results: [
        {
          key: "absval", type: "definition", title: "Normalized absolute values", unlisted: true,
          statement: tex`Let $K$ be a number field and $M_K$ its set of places. For $v\in M_K$ let $|\cdot|_v$ be the absolute value that restricts to the usual $|\cdot|_p$ or $|\cdot|_\infty$ on $\Q$, with $|p|_p=p^{-1}$, and let $n_v=[K_v:\Q_v]$ be the local degree. For $x\in K^\times$ the \emph{product formula} holds \cite[Chapter III, (1.3)]{NeukirchANT}:
$$
\prod_{v\in M_K}|x|_v^{n_v}=1 .
$$`,
        },
        {
          key: "projheight", type: "definition", title: "Height on projective space",
          statement: tex`Let $K$ be a number field, with \hyperref[@absval]{absolute values $|\cdot|_v$ and local degrees $n_v$}. The \emph{absolute logarithmic height} of $P=[x_0:\dots:x_N]\in\mathbb P^N(K)$ is
$$
h(P)=\frac1{[K:\Q]}\sum_{v\in M_K}n_v\ln\max_i|x_i|_v .
$$
By the product formula it does not depend on the choice of coordinates, and it does not change when $K$ is enlarged. For $E\colon y^2=x^3+Ax+B$ over $K$ put
$$
h_x\colon E(\overline K)\longrightarrow[0,\infty),\qquad h_x(O)=0,\qquad h_x(P)=h([x(P):1]).
$$`,
        },
        {
          key: "projex", type: "example", title: "Rational points", unlisted: false,
          statement: tex`For $P=[x_0:\dots:x_N]\in\mathbb P^N(\Q)$ with coprime integers $x_i$, all finite places contribute $0$ and
$$
h(P)=\ln\max_i|x_i| .
$$
So $h_x$ is the naive height for $K=\Q$. For an irrational point, $h([\sqrt2:1])=\frac12\ln2$: over $\Q(\sqrt2)$ each of the two real places contributes $\frac12\ln\sqrt2$, and the finite places contribute $0$.`,
        },
        {
          key: "northcott", type: "proposition", title: "Two properties of heights",
          statement: tex`\begin{itemize}
\item[(i)] \textbf{Finiteness (Northcott).} For all real $M$ and integers $N,d\ge1$ there are only finitely many $P\in\mathbb P^N(\overline\Q)$ with $h(P)\le M$ whose coordinates generate a field of degree at most $d$.
\item[(ii)] \textbf{Morphisms.} Let $F\colon\mathbb P^N\longrightarrow\mathbb P^M$ be given by forms $f_0,\dots,f_M\in\overline\Q[x_0,\dots,x_N]$ of degree $d$ without common zero in $\mathbb P^N$. Then $h(F(P))=d\,h(P)+O(1)$ for $P\in\mathbb P^N(\overline\Q)$.
\end{itemize}`,
          proof: tex`\emph{(i)} It suffices to bound the number of possible coordinates, so let $N=1$ and $P=[x:1]$. Let $x_1,\dots,x_e$ with $e\le d$ be the conjugates of $x$ over $\Q$ and $a_i$ the coefficients of $\prod_j(T-x_j)\in\Q[T]$. Conjugate numbers have the same height, and comparing coefficients at each place gives
$$
h([1:a_0:\dots:a_{e-1}])\le\sum_jh([x_j:1])+(e-1)\ln2\le dM+d\ln2 .
$$
By \ref{@projex} there are finitely many such polynomials over $\Q$.

\emph{(ii)} The upper bound is the triangle inequality at each place. For the lower bound, the Nullstellensatz gives an integer $e\ge d$ and forms $g_{ij}$ of degree $e-d$ with
$$
x_i^e=\sum_jg_{ij}f_j\qquad(0\le i\le N).
$$
At each place $v$ this gives $\max_i|x_i|_v^e\le c_v\max_i|x_i|_v^{e-d}\max_j|f_j(x)|_v$ with $c_v=1$ for almost all $v$. Cancel and take the sum over $v$.`,
        },
        {
          key: "parallel", type: "proposition", title: "The height is almost quadratic",
          statement: tex`Let $E\colon y^2=x^3+Ax+B$ be an elliptic curve over a number field $K$.
\begin{itemize}
\item[(i)] \textbf{Parallelogram law up to a constant.} For $P,Q\in E(\overline K)$,
$$
h_x(P+Q)+h_x(P-Q)=2h_x(P)+2h_x(Q)+O(1),
$$
with a bound depending only on $A,B$.
\item[(ii)] \textbf{Descent.} $h_x$ on $\Gamma=E(K)$ has the properties (i)–(iii) of \ref{@descent}.
\end{itemize}`,
          proof: tex`\emph{(i)} Write $[x(P):1]=[X_1:Z_1]$ and $[x(Q):1]=[X_2:Z_2]$, with $[1:0]$ for the point $O$. Let
$$
\sigma(P,Q)=[Z_1Z_2:X_1Z_2+X_2Z_1:X_1X_2]\in\mathbb P^2
$$
be the point of coefficients of $(Z_1T+X_1)(Z_2T+X_2)$. As in the proof of \ref{@northcott}(i), now with bounds in both directions \cite[Theorem VIII.5.9]{SilvermanAEC},
$$
h(\sigma(P,Q))=h_x(P)+h_x(Q)+O(1).
$$
The addition formula gives a commutative square
$$
\begin{tikzcd}[column sep=large]
E\times E \ar[r, "{(P,Q)\mapsto(P+Q,P-Q)}"] \ar[d, "\sigma"'] & E\times E \ar[d, "\sigma"]\\
\mathbb P^2 \ar[r, "g"] & \mathbb P^2
\end{tikzcd}
$$
with
$$
g([t:u:v])=\bigl[u^2-4tv:\ 2u(At+v)+4Bt^2:\ (v-At)^2-4Btu\bigr].
$$
The three quadratic forms have no common zero because $\Delta\ne0$ \cite[Theorem VIII.6.2]{SilvermanAEC}. So \ref{@northcott}(ii) with $d=2$ gives $h(\sigma(P+Q,P-Q))=2h(\sigma(P,Q))+O(1)$.

\emph{(ii)} Finiteness is \ref{@northcott}(i). For fixed $Q$, (i) and $h_x(P-Q)\ge0$ give the translation bound. For $Q=P$, (i) reads $h_x(2P)=4h_x(P)+O(1)$.`,
        },
      ],
    },
    {
      title: "The canonical height",
      intro: tex`The error $O(1)$ in \ref{@parallel} can be removed by a limit. The result is a quadratic form.`,
      results: [
        {
          key: "canon", type: "theorem", title: "Canonical height",
          statement: tex`Let $E$ be an elliptic curve over a number field $K$. For every $P\in E(\overline K)$ the limit
$$
\hat h(P)=\lim_{k\to\infty}4^{-k}h_x(2^kP)
$$
exists, and for all $P,Q\in E(\overline K)$ and $n\in\Z$:
\begin{itemize}
\item[(i)] \textbf{Comparison.} $\hat h(P)=h_x(P)+O(1)$, with a bound depending only on $E$.
\item[(ii)] \textbf{Parallelogram law.} $\hat h(P+Q)+\hat h(P-Q)=2\hat h(P)+2\hat h(Q)$, and $\hat h(nP)=n^2\,\hat h(P)$.
\item[(iii)] \textbf{Zeros.} $\hat h(P)\ge0$, with equality if and only if $P$ is a torsion point.
\end{itemize}`,
          proof: tex`\emph{Existence and (i).} By \ref{@parallel} there is a $C$ with $|h_x(2P)-4h_x(P)|\le C$ for all $P$. Hence
$$
\bigl|4^{-k-1}h_x(2^{k+1}P)-4^{-k}h_x(2^kP)\bigr|\le4^{-k-1}C .
$$
So the sequence converges and $|\hat h(P)-h_x(P)|\le\sum_{k\ge0}4^{-k-1}C=\frac C3$.

\emph{(ii)} Apply \ref{@parallel}(i) to $2^kP,2^kQ$, divide by $4^k$ and let $k\to\infty$. The second formula follows by induction on $n$ with $Q=(n-1)P$.

\emph{(iii)} Only one direction needs an argument. Let $\hat h(P)=0$ and let $L$ be a number field with $P\in E(L)$. Then $\hat h(nP)=0$, so $h_x(nP)\le\frac C3$ for all $n\in\Z$. By finiteness the set $\left\{nP\;\middle|\;n\in\Z\right\}\subseteq E(L)$ is finite, so $P$ is a torsion point.`,
        },
        {
          key: "canonex", type: "example", title: "A canonical height computed by doubling",
          statement: tex`For $P=(0,0)$ on $y^2+y=x^3-x$, with the multiples of \ref{@multiples}:
\begin{center}
\begin{tabular}{rlll}
\toprule
$k$ & $x(2^kP)$ & $h_x(2^kP)$ & $4^{-k}h_x(2^kP)$\\
\midrule
$1$ & $1$ & $0$ & $0$\\
$2$ & $2$ & $\ln2$ & $0.0433$\\
$3$ & $21/25$ & $\ln25$ & $0.0503$\\
$4$ & $480106/4225$ & $\ln480106$ & $0.0511$\\
\bottomrule
\end{tabular}
\end{center}
The limit is $\hat h(P)=0.05111\dots$ Many authors, among them \cite{SilvermanAEC} and \cite{OpenAIBSD}, use half of our $\hat h$.`,
        },
        {
          key: "lattice", type: "theorem", title: "The Mordell–Weil lattice",
          statement: tex`Let $E$ be an elliptic curve over a number field $K$ with $r=\operatorname{rank}E(K)$. The \emph{height pairing}
$$
\langle P,Q\rangle=\tfrac12\bigl(\hat h(P+Q)-\hat h(P)-\hat h(Q)\bigr)
$$
is bilinear with $\langle P,P\rangle=\hat h(P)$. It extends to a positive definite inner product on the real vector space $E(K)\otimes\R\cong\R^r$, in which $E(K)/E(K)_{\mathrm{tors}}$ is a lattice of rank $r$.`,
          proof: tex`Bilinearity is equivalent to the parallelogram law in \ref{@canon}(ii). Let $q$ be the quadratic form on $E(K)\otimes\R$ extending $\hat h$. It is positive semidefinite, being the limit of its values on rational multiples of lattice points.

Suppose $q(z)=0$ for some $z\ne0$. By Minkowski's theorem for the convex symmetric sets $\left\{y\;\middle|\;q(y)\le\varepsilon,\ \|y\|\le\rho\right\}$, whose volume tends to infinity with $\rho$, there is for every $\varepsilon>0$ a nonzero lattice point $P$ with $\hat h(P)\le\varepsilon$. But $\hat h$ takes only finitely many values below $1$ on $E(K)$ by \ref{@canon}(i), and it is positive on nontorsion points. This is a contradiction.`,
        },
        {
          key: "regulator", type: "definition", title: "Regulator",
          statement: tex`Let $P_1,\dots,P_r\in E(K)$ be a basis modulo torsion. The \emph{regulator} of $E/K$ is the determinant of the Gram matrix
$$
R_{E/K}=\det\bigl(\langle P_i,P_j\rangle\bigr)_{1\le i,j\le r}>0,\qquad R_{E/K}=1\text{ if }r=0 .
$$
It is the square of the \hyperref[KA23]{covolume} of the lattice in \ref{@lattice}. For $y^2+y=x^3-x$ over $\Q$ it is $\hat h((0,0))=0.05111\dots$`,
        },
        {
          key: "gramtest", type: "corollary", title: "Testing independence",
          statement: tex`Points $P_1,\dots,P_m\in E(K)$ are independent if and only if $\det(\langle P_i,P_j\rangle)_{i,j}\ne0$.`,
          proof: tex`By \ref{@lattice} the determinant is the Gram determinant of the images of $P_i$ in a Euclidean space. It is nonzero if and only if these images are linearly independent over $\R$. For elements of a lattice this is independence over $\Z$.`,
        },
      ],
    },
  ],
};

const selmer = {
  key: "chapselmer",
  title: "The weak Mordell theorem and Selmer groups",
  intro: tex`We prove that $E(K)/2E(K)$ is finite, first by hand for curves with three rational points of order two, then in general with Galois cohomology. The second proof produces the Selmer group and the Tate–Shafarevich group, which measure the difference between local and global points.`,
  sections: [
    {
      title: "Curves with rational two-torsion",
      intro: tex`\ref{@half} says that $P$ is twice a rational point if the numbers $x(P)-e_i$ are squares. So the classes of $x(P)-e_i$ modulo squares should determine $P$ modulo $2E(K)$.`,
      results: [
        {
          key: "twodescent", type: "proposition", title: "The map $x-e$",
          statement: tex`Let $K$ be a field with $\operatorname{char}K\ne2$ and $E\colon y^2=(x-e_1)(x-e_2)(x-e_3)$ with distinct $e_i\in K$. Define
$$
\varphi=(\varphi_1,\varphi_2,\varphi_3)\colon E(K)\longrightarrow\bigl(K^\times/(K^\times)^2\bigr)^3
$$
by $\varphi(O)=1$ and, for $P=(x,y)$ and $\{i,j,k\}=\{1,2,3\}$,
\begin{align*}
\varphi_i(P)&=x-e_i && \text{if }x\ne e_i,\\
\varphi_i(P)&=(e_i-e_j)(e_i-e_k) && \text{if }x=e_i .
\end{align*}
Then $\varphi$ is a group homomorphism with kernel $2E(K)$.`,
          proof: tex`\emph{Homomorphism.} Since $\varphi_i(-P)=\varphi_i(P)=\varphi_i(P)^{-1}$, we must show $\varphi_i(P_1)\varphi_i(P_2)\varphi_i(P_3)=1$ whenever $P_1+P_2+P_3=O$. This is clear if some $P_j=O$. Otherwise the three points lie on a line $y=\lambda x+\mu$, and
$$
(x-e_1)(x-e_2)(x-e_3)-(\lambda x+\mu)^2=\prod_{j=1}^3\bigl(x-x(P_j)\bigr).
$$
At $x=e_i$ this gives
$$
\prod_j\bigl(x(P_j)-e_i\bigr)=(\lambda e_i+\mu)^2 ,
$$
which proves the claim if no $x(P_j)$ equals $e_i$. If one does, note that $\varphi_1\varphi_2\varphi_3=1$ on all of $E(K)$, so the claim for $i$ follows from the other two indices. The only case left is that the $P_j$ are the three points $(e_j,0)$, and there
$$
(e_j-e_i)(e_k-e_i)\cdot(e_i-e_j)(e_i-e_k)
$$
is a square.

\emph{Kernel.} The target is killed by $2$, so $2E(K)\subseteq\operatorname{Ker}\varphi$. Conversely, if $\varphi(P)=1$ with $P\ne O$, then all three $x(P)-e_i$ are squares, where one of them may be $0$. Now \ref{@half} gives $P\in2E(K)$.`,
        },
        {
          key: "twodescentex", type: "example", title: "The point behind the triangle of area $5$",
          statement: tex`On $E\colon y^2=x^3-25x$ take $(e_1,e_2,e_3)=(0,5,-5)$ and $P=(-4,6)$. Then
$$
\varphi(P)=(-4,-9,1)=(-1,-1,1)\ne1\quad\text{in }\bigl(\Q^\times/(\Q^\times)^2\bigr)^3,
$$
so $P\notin2E(\Q)$. The three points of order two have the values $\varphi(0,0)=(-1,-5,5)$, $\varphi(5,0)=(5,2,10)$ and $\varphi(-5,0)=(-5,-10,2)$. None of them equals $\varphi(P)$, so $P$ is not in $2E(\Q)+E[2]$. We meet this curve again in \ref{@triangle}.`,
        },
        {
          key: "ksm", type: "lemma", title: "Finitely many classes unramified outside $S$",
          statement: tex`Let $K$ be a number field, $m\ge1$ an integer and $S$ a finite set of finite places of $K$. The group
$$
K(S,m)=\left\{a\in K^\times/(K^\times)^m\;\middle|\;m\mid v(a)\text{ for every finite place }v\notin S\right\}
$$
is finite.`,
          proof: tex`Let $\mathcal O_S^\times\subset K^\times$ be the group of elements with $v(a)=0$ for all finite $v\notin S$, and $\operatorname{Cl}_S$ the quotient of the class group of $K$ by the classes of the primes in $S$. If $v(a)=m\,v(\mathfrak a)$ for all $v\notin S$, send $a$ to the class of the ideal $\mathfrak a$. The kernel of this map consists of the classes of $\mathcal O_S^\times$, so there is an exact sequence
$$
\begin{tikzcd}
0 \ar[r] & \mathcal O_S^\times/(\mathcal O_S^\times)^m \ar[r] & K(S,m) \ar[r] & \operatorname{Cl}_S[m] .
\end{tikzcd}
$$
The group $\mathcal O_S^\times$ is finitely generated and $\operatorname{Cl}_S$ is finite \cite[Chapter I, (11.6), (11.7)]{NeukirchANT}.`,
        },
        {
          key: "weaktwo", type: "proposition", title: "Finiteness for rational two-torsion",
          statement: tex`Let $K$ be a number field and $E\colon y^2=(x-e_1)(x-e_2)(x-e_3)$ with distinct $e_i\in\mathcal O_K$. Let $S$ be the set of finite places $v$ with $v(e_i-e_j)>0$ for some $i\ne j$. Then
$$
\varphi(E(K))\subseteq K(S,2)^3,
$$
so $E(K)/2E(K)$ is finite.`,
          proof: tex`Let $P=(x,y)\in E(K)$ with $y\ne0$ and let $v\notin S$ be a finite place.

If $v(x)<0$, then $v(x-e_i)=v(x)$ for all $i$, and $2v(y)=3v(x)$, so $v(x-e_i)$ is even.

If $v(x)\ge0$ and $v(x-e_i)>0$, then $v(x-e_j)=0$ for $j\ne i$ because $v(e_i-e_j)=0$. So $v(x-e_i)=2v(y)$ is even.

For the points with $y=0$ the classes $(e_i-e_j)(e_i-e_k)$ and $e_i-e_j$ have valuation $0$ at $v$. Now use \ref{@twodescent} and \ref{@ksm}.`,
        },
        {
          key: "weak", type: "theorem", title: "Weak Mordell theorem",
          statement: tex`Let $E$ be an elliptic curve over a number field $K$ and $m\ge1$ an integer. Then $E(K)/mE(K)$ is finite.`,
          proof: tex`For general $m$ this follows from \ref{@selmerseq} and \ref{@selmerfinite}, which do not use the present theorem. For $m=2$, the case needed for Mordell's theorem, there is a direct proof.

Let $L/K$ be a finite Galois extension containing the roots of the cubic, with group $G$. After scaling $x$ the roots are in $\mathcal O_L$, so $E(L)/2E(L)$ is finite by \ref{@weaktwo}. It remains to bound the kernel of $E(K)/2E(K)\longrightarrow E(L)/2E(L)$, which is
$$
\frac{E(K)\cap2E(L)}{2E(K)} .
$$
Taking $G$-invariants in the exact sequence
$$
\begin{tikzcd}
0 \ar[r] & E(L)[2] \ar[r] & E(L) \ar[r, "2"] & 2E(L) \ar[r] & 0
\end{tikzcd}
$$
embeds this quotient in $H^1(G,E(L)[2])$. This group is finite because $G$ and $E(L)[2]$ are finite.`,
        },
      ],
    },
    {
      title: "The Kummer sequence and reduction",
      intro: tex`For a field $K$ of characteristic $0$ and a discrete $G_K$-module $M$, write $H^1(K,M)$ for the \hyperref[S2B5]{continuous cohomology} of $G_K=\operatorname{Gal}(\overline K/K)$, and $H^1(K,E)=H^1(K,E(\overline K))$.`,
      results: [
        {
          key: "kummer", type: "lemma", title: "Kummer sequence",
          statement: tex`Let $E$ be an elliptic curve over a field $K$ of characteristic $0$ and $m\ge1$. There is an exact sequence
$$
\begin{tikzcd}
0 \ar[r] & E(K)/mE(K) \ar[r, "\delta"] & H^1(K,E[m]) \ar[r] & H^1(K,E)[m] \ar[r] & 0,
\end{tikzcd}
$$
where $\delta(P)$ is the class of $\sigma\longmapsto\sigma(Q)-Q$ for any $Q\in E(\overline K)$ with $mQ=P$.`,
          proof: tex`Multiplication by $m$ on $E(\overline K)$ is surjective with kernel $E[m]$. The long exact cohomology sequence reads
$$
\begin{tikzcd}[column sep=small]
& H^1(K,E[m]) \ar[r] & H^1(K,E) \ar[r, "m"] & H^1(K,E)\\
0 \ar[r] & E[m](K) \ar[r] & E(K) \ar[r, "m"] & E(K) \ar[ull, "\delta"']
\end{tikzcd}
$$
Cut it at $\operatorname{Coker}(m)$ in the lower row and at $\operatorname{Ker}(m)$ in the upper row.`,
        },
        {
          key: "reduction", type: "definition", title: "Reduction at a finite place",
          statement: tex`Let $E$ be an elliptic curve over a number field $K$, and $v$ a finite place with ring of integers $\mathcal O_v\subset K_v$ and residue field $k_v$. Choose a \hyperref[@ecremark]{general Weierstrass equation} of $E$ with coefficients in $\mathcal O_v$ and $v(\Delta)$ minimal. Reducing it gives a cubic $\widetilde E_v$ over $k_v$, and reducing coordinates gives a map $E(K_v)\longrightarrow\widetilde E_v(k_v)$. Say that $E$ has at $v$
\begin{align*}
&\text{good reduction} && \text{if }\widetilde E_v\text{ is smooth},\\
&\text{split multiplicative reduction} && \text{if it has a node with tangents over }k_v,\\
&\text{nonsplit multiplicative reduction} && \text{if it has a node with other tangents},\\
&\text{additive reduction} && \text{if it has a cusp}.
\end{align*}
Let $E^0(K_v)$ be the subgroup of points with smooth reduction and $E^1(K_v)\subseteq E^0(K_v)$ the kernel of reduction. The \emph{Tamagawa number} is $c_v=[E(K_v):E^0(K_v)]$, which is finite, and $c_v=1$ if the reduction is good.`,
        },
        {
          key: "reductionex", type: "example", title: "Reductions of two curves",
          statement: tex`\textbf{$y^2+y=x^3-x$} has $\Delta=37$, so its reduction is good at all $p\ne37$. Modulo $37$ the curve has a node, with nonsplit reduction and $c_{37}=1$.

\textbf{$y^2=x^3-x$} has $\Delta=64$, so its reduction is good at all odd $p$. Modulo $2$ it is $y^2=x^3-x=x(x+1)^2$ with the singular point $(1,0)$. The reduction is additive and $c_2=2$ \cite{LMFDB}.`,
        },
        {
          key: "filtration", type: "lemma", title: "The kernel of reduction",
          statement: tex`Let $F$ be $K_v$ or its maximal unramified extension, with residue field $k$, and let $E$ have good reduction at $v$.
\begin{itemize}
\item[(i)] \textbf{Filtration.} For integers $n\ge1$ the sets
$$
E^n(F)=\{O\}\cup\left\{P\in E(F)\;\middle|\;v(x(P))\le-2n\right\}
$$
are subgroups with $E^n(F)/E^{n+1}(F)\cong k$ and $\bigcap_nE^n(F)=\{O\}$.
\item[(ii)] \textbf{Division.} If $v(m)=0$, multiplication by $m$ is bijective on $E^1(F)$.
\end{itemize}`,
          proof: tex`\emph{(i)} Near $O$ use $z=-x/y$, with $v(z)=n$ for a point with $v(x)=-2n$. The group law is a power series $z_1+z_2+(\text{terms of degree}\ge2)$ over $\mathcal O_F$, so $E^n(F)/E^{n+1}(F)\cong\mathfrak m^n/\mathfrak m^{n+1}\cong k$ \cite[Propositions IV.3.2, VII.2.2]{SilvermanAEC}.

\emph{(ii)} On each quotient $k$ multiplication by $m$ is bijective. Injectivity on $E^1(F)$ follows from $\bigcap_nE^n(F)=\{O\}$. For surjectivity let $P\in E^1(F)$. Choose successively $Q_n\in E^n(F)$ with
$$
P-m(Q_1+\dots+Q_n)\in E^{n+1}(F).
$$
All $Q_n$ can be taken in a finite extension of $K_v$ inside $F$ over which $P$ is defined, so the sum $Q=\sum_nQ_n$ converges and $mQ=P$.`,
        },
        {
          key: "unramified", type: "proposition", title: "Local classes at good places are unramified",
          statement: tex`Let $E$ have good reduction at $v$, let $v(m)=0$, and let $K_v^{\mathrm{ur}}$ be the maximal unramified extension of $K_v$. Every $P\in E(K_v)$ has the form $P=mQ$ with $Q\in E(K_v^{\mathrm{ur}})$. So the image of $\delta$ in $H^1(K_v,E[m])$ restricts to $0$ in $H^1(K_v^{\mathrm{ur}},E[m])$.`,
          proof: tex`Let $F=K_v^{\mathrm{ur}}$, with residue field $\overline{k_v}$. By Hensel's lemma the rows of
$$
\begin{tikzcd}
0 \ar[r] & E^1(F) \ar[r] \ar[d, "m"', "\sim"] & E(F) \ar[r] \ar[d, "m"] & \widetilde E_v(\overline{k_v}) \ar[r] \ar[d, "m"] & 0\\
0 \ar[r] & E^1(F) \ar[r] & E(F) \ar[r] & \widetilde E_v(\overline{k_v}) \ar[r] & 0
\end{tikzcd}
$$
are exact. The left map is bijective by \ref{@filtration}, and the right one is surjective because $\overline{k_v}$ is algebraically closed. By the snake lemma the middle map is surjective.`,
        },
      ],
    },
    {
      title: "Selmer groups and the Tate–Shafarevich group",
      intro: "",
      results: [
        {
          key: "selmerdef", type: "definition", title: "Selmer group and Tate–Shafarevich group",
          statement: tex`Let $E$ be an elliptic curve over a number field $K$ and $m\ge1$. With products over all places $v$ of $K$, put
\begin{align*}
\operatorname{Sel}_m(E/K)&=\operatorname{Ker}\Bigl(H^1(K,E[m])\longrightarrow\prod_vH^1(K_v,E)\Bigr),\\
\text{Ш}(E/K)&=\operatorname{Ker}\Bigl(H^1(K,E)\longrightarrow\prod_vH^1(K_v,E)\Bigr).
\end{align*}
The first is the \emph{$m$-Selmer group}, the second the \emph{Tate–Shafarevich group}.`,
        },
        {
          key: "shameaning", type: "remark", title: "What the two groups measure",
          statement: tex`\textbf{Tate–Shafarevich group.} Elements of $H^1(K,E)$ correspond to curves $C$ of genus $1$ over $K$ together with a simply transitive action of $E$, up to isomorphisms compatible with the action. The class is $0$ if and only if $C(K)\ne\varnothing$. So the nonzero elements of $\text{Ш}(E/K)$ are curves with points over every $K_v$ but none over $K$. Selmer's cubic
$$
3x^3+4y^3+5z^3=0
$$
over $\Q$ is an example, of order $3$ in the Tate–Shafarevich group of its Jacobian $x^3+y^3+60z^3=0$ \cite{MazurLocalGlobal}.

\textbf{Selmer group.} It consists of the classes in $H^1(K,E[m])$ that come from a point of $E(K_v)$ at every place $v$. It is computable, and it contains $E(K)/mE(K)$.`,
        },
        {
          key: "selmerseq", type: "proposition", title: "The fundamental exact sequence",
          statement: tex`For every elliptic curve $E$ over a number field $K$ and every $m\ge1$ there is an exact sequence
$$
\begin{tikzcd}
0 \ar[r] & E(K)/mE(K) \ar[r, "\delta"] & \operatorname{Sel}_m(E/K) \ar[r] & \text{Ш}(E/K)[m] \ar[r] & 0 .
\end{tikzcd}
$$`,
          proof: tex`Compare the Kummer sequences \ref{@kummer} over $K$ and over all $K_v$:
$$
\begin{tikzcd}[column sep=small]
0 \ar[r] & E(K)/mE(K) \ar[r] \ar[d] & H^1(K,E[m]) \ar[r] \ar[d] \ar[dr, dashed] & H^1(K,E)[m] \ar[r] \ar[d] & 0\\
0 \ar[r] & \displaystyle\prod_vE(K_v)/mE(K_v) \ar[r] & \displaystyle\prod_vH^1(K_v,E[m]) \ar[r] & \displaystyle\prod_vH^1(K_v,E)[m] \ar[r] & 0
\end{tikzcd}
$$
The kernel of the dashed map is $\operatorname{Sel}_m(E/K)$, and the kernel of the right vertical map is $\text{Ш}(E/K)[m]$. So $\operatorname{Sel}_m(E/K)$ is the preimage of $\text{Ш}(E/K)[m]$ in the upper row.`,
        },
        {
          key: "selmerfinite", type: "theorem", title: "Selmer groups are finite",
          statement: tex`For every elliptic curve $E$ over a number field $K$ and every $m\ge1$ the group $\operatorname{Sel}_m(E/K)$ is finite. So $E(K)/mE(K)$ and $\text{Ш}(E/K)[m]$ are finite.`,
          proof: tex`\emph{(1)} \textbf{Enlarge the field.} Let $L/K$ be a finite Galois extension with $E[m]\subseteq E(L)$ and $\mu_m\subset L$. The kernel of $H^1(K,E[m])\longrightarrow H^1(L,E[m])$ is $H^1(\operatorname{Gal}(L/K),E[m])$, which is finite, and the map sends $\operatorname{Sel}_m(E/K)$ to $\operatorname{Sel}_m(E/L)$. So we may assume $K=L$.

\emph{(2)} \textbf{Classes become numbers.} Now $G_K$ acts trivially on $E[m]\cong(\Z/m\Z)^2\cong\mu_m^2$, and Hilbert's Theorem 90 gives
$$
H^1(K,E[m])\cong H^1(K,\mu_m)^2\cong\bigl(K^\times/(K^\times)^m\bigr)^2 .
$$

\emph{(3)} \textbf{Selmer classes are unramified outside a finite set.} Let $S$ be the finite set of finite places $v$ with $v(m)>0$ or bad reduction. Let $(a,b)$ be a Selmer class and $v\notin S$. By \ref{@unramified} it becomes trivial over $K_v^{\mathrm{ur}}$, so $a$ and $b$ are $m$-th powers there. Since $v$ takes the same integer values on $K_v^{\mathrm{ur}}$ as on $K_v$, both $v(a)$ and $v(b)$ are divisible by $m$. Hence
$$
\operatorname{Sel}_m(E/K)\subseteq K(S,m)^2,
$$
which is finite by \ref{@ksm}.`,
        },
        {
          key: "corank", type: "definition", title: "Selmer corank",
          statement: tex`Let $\ell$ be a prime. The $\ell^\infty$-Selmer group is $\operatorname{Sel}_{\ell^\infty}(E/K)=\varinjlim_j\operatorname{Sel}_{\ell^j}(E/K)$, with transition maps induced by $E[\ell^j]\subset E[\ell^{j+1}]$. By \ref{@selmerseq} there is an exact sequence
$$
\begin{tikzcd}[column sep=small]
0 \ar[r] & E(K)\otimes\Q_\ell/\Z_\ell \ar[r] & \operatorname{Sel}_{\ell^\infty}(E/K) \ar[r] & \text{Ш}(E/K)[\ell^\infty] \ar[r] & 0 .
\end{tikzcd}
$$
In each of the three groups every element has $\ell$-power order, and by \ref{@selmerfinite} the elements of order dividing $\ell$ form a finite group. Such a group is $(\Q_\ell/\Z_\ell)^c\oplus(\text{finite})$, and $c$ is its \emph{corank}. Coranks are additive in exact sequences, so
$$
\operatorname{corank}\operatorname{Sel}_{\ell^\infty}(E/K)=\operatorname{rank}E(K)+\operatorname{corank}\text{Ш}(E/K)[\ell^\infty].
$$
The last term is $0$ if $\text{Ш}(E/K)$ is finite.`,
        },
      ],
    },
  ],
};

const conjecture = {
  key: "chapbsd",
  title: "The $L$-function and the conjecture",
  intro: tex`The $L$-function of $E/\Q$ collects the numbers of points of $E$ modulo all primes. The conjecture reads the rank, and much more, from its behaviour at one point. The last section states what OpenAI announced on 19 December 2026 and how far it has been checked.`,
  sections: [
    {
      title: "Counting points modulo primes",
      intro: "",
      results: [
        {
          key: "ap", type: "definition", title: "The numbers $a_p$",
          statement: tex`Let $E/\Q$ be an elliptic curve. Fix a general Weierstrass equation over $\Z$ that is \hyperref[@reduction]{minimal} at every prime, which exists \cite[Corollary VIII.8.3]{SilvermanAEC}. For a prime $p$ let $\widetilde E_p$ be its reduction, and put
\begin{align*}
a_p&=p+1-\#\widetilde E_p(\mathbb F_p) && \text{if the reduction is good},\\
a_p&=1,\ -1,\ 0 && \text{if it is split, nonsplit, additive}.
\end{align*}
For integers $j\ge1$ put
\begin{align*}
A(p^j)&=p^j+1-\#\widetilde E_p(\mathbb F_{p^j}) && \text{if the reduction is good},\\
A(p^j)&=a_p^j && \text{otherwise}.
\end{align*}`,
        },
        {
          key: "hasse", type: "theorem", title: "Hasse's theorem",
          statement: tex`Let $E/\Q$ have good reduction at $p$. There is a unique $\theta_p\in[0,\pi]$ with
$$
a_p=2\sqrt p\cos\theta_p,\qquad A(p^j)=2p^{j/2}\cos(j\theta_p)\quad\text{for all integers }j\ge1 .
$$
In particular $|a_p|\le2\sqrt p$, and $A(p^{j+1})=a_pA(p^j)-p\,A(p^{j-1})$ with $A(1)=2$.`,
          proof: tex`Write $1-a_pX+pX^2=(1-\pi X)(1-\overline\pi X)$. Then $A(p^j)=\pi^j+\overline\pi^j$ and $|\pi|=\sqrt p$ \cite[Theorem V.2.3.1]{SilvermanAEC}. Take $\pi=\sqrt p\,e^{i\theta_p}$. The recursion holds for power sums of the roots of $X^2-a_pX+p$.`,
        },
        {
          key: "aptable", type: "example", title: "Values of $a_p$",
          statement: tex`For the four curves of \ref{@curvetable}, with bad primes in parentheses:
\begin{center}
\begin{tabular}{lrrrrrrrrr}
\toprule
$E$ & $r$ & $a_2$ & $a_3$ & $a_5$ & $a_7$ & $a_{11}$ & $a_{13}$ & $a_{17}$ & $a_{19}$\\
\midrule
$ {y^2=x^3-x}$ & $0$ & $(0)$ & $0$ & $-2$ & $0$ & $0$ & $6$ & $2$ & $0$\\
$ {y^2+y=x^3-x}$ & $1$ & $-2$ & $-3$ & $-2$ & $-1$ & $-5$ & $-2$ & $0$ & $0$\\
$ {y^2+y=x^3+x^2-2x}$ & $2$ & $-2$ & $-2$ & $-3$ & $-5$ & $-4$ & $-3$ & $-6$ & $5$\\
$ {y^2+y=x^3-7x+6}$ & $3$ & $-2$ & $-3$ & $-4$ & $-4$ & $-6$ & $-4$ & $-4$ & $-7$\\
\bottomrule
\end{tabular}
\end{center}
For $y^2+y=x^3-x$ modulo $5$ the points are $O$ and $(0,0),(0,4),(1,0),(1,4),(4,0),(4,4),(2,2)$. So $\#\widetilde E_5(\mathbb F_5)=8$ and $a_5=5+1-8=-2$.`,
        },
        {
          key: "bsdmotivation", type: "motivation", title: "Many rational points should give many points modulo $p$",
          statement: tex`Rational points can be reduced modulo $p$. So a curve of large rank should have, on average, more points modulo $p$ than the expected $p+1$, that is, more negative $a_p$. \ref{@aptable} shows this tendency. Birch and Swinnerton-Dyer tested it on a computer with the products
$$
\prod_{\substack{p\le x\\ p\,\nmid\,N}}\frac{\#\widetilde E_p(\mathbb F_p)}p
$$
and conjectured that they grow like $C\,(\ln x)^r$ with $C>0$ \cite[p. 79]{BSDNotesII}. For our four curves and $p<e^T$, rounded:
\begin{center}
\begin{tabular}{lrrrr}
\toprule
$E$ & $r$ & $T=5$ & $T=8$ & $T=11$\\
\midrule
$ {y^2=x^3-x}$ & $0$ & $2.2$ & $2.0$ & $2.2$\\
$ {y^2+y=x^3-x}$ & $1$ & $43$ & $61$ & $87$\\
$ {y^2+y=x^3+x^2-2x}$ & $2$ & $131$ & $379$ & $723$\\
$ {y^2+y=x^3-7x+6}$ & $3$ & $388$ & $2090$ & $5147$\\
\bottomrule
\end{tabular}
\end{center}
The growth increases with the rank, but the numbers jump and do not determine $r$ clearly. A better average follows in \ref{@counttable}.`,
        },
      ],
    },
    {
      title: "The $L$-function",
      intro: "",
      results: [
        {
          key: "conductor", type: "definition", title: "Conductor", unlisted: true,
          statement: tex`The \emph{conductor} of $E/\Q$ is $N=\prod_pp^{f_p}$ with
\begin{align*}
f_p&=0 && \text{if the reduction at }p\text{ is good},\\
f_p&=1 && \text{if it is multiplicative},\\
f_p&\ge2 && \text{if it is additive, with equality for }p\ge5 .
\end{align*}
The exact value for $p\in\{2,3\}$ is in \cite[Section C.16]{SilvermanAEC}.`,
        },
        {
          key: "lfunction", type: "definition", title: "Hasse–Weil $L$-function",
          statement: tex`Let $E/\Q$ be an elliptic curve of \hyperref[@conductor]{conductor $N$} with $a_p$ as in \ref{@ap}. For $\Re s>\frac32$ put
$$
L(E,s)=\prod_{p\,\nmid\,N}\frac1{1-a_pp^{-s}+p^{1-2s}}\ \prod_{p\mid N}\frac1{1-a_pp^{-s}} .
$$
The product converges absolutely by \ref{@hasse}. Formally at $s=1$, the factor of a prime $p\nmid N$ is
$$
\frac1{1-a_p/p+1/p}=\frac p{\#\widetilde E_p(\mathbb F_p)} .
$$`,
        },
        {
          key: "modularity", type: "theorem", title: "Modularity and the functional equation [Wiles, Taylor–Wiles, Breuil–Conrad–Diamond–Taylor]",
          statement: tex`Let $E/\Q$ be an elliptic curve of conductor $N$. The function
$$
\Lambda(E,s)=\left(\frac{\sqrt N}{2\pi}\right)^s\Gamma(s)\,L(E,s)
$$
extends to an entire function on $\C$, and there is a sign $\varepsilon_E\in\{1,-1\}$ with
$$
\Lambda(E,s)=\varepsilon_E\,\Lambda(E,2-s).
$$`,
          proof: tex`By the modularity theorem \cite{BCDT} the coefficients of $L(E,s)=\sum_{n\ge1}a_nn^{-s}$ are the Fourier coefficients of a newform $f(z)=\sum_{n\ge1}a_ne^{2\pi inz}$ of weight $2$ and level $N$. Hecke's argument gives the rest. With $F(t)=f(it/\sqrt N)$ one has $F(1/t)=\varepsilon_E t^2F(t)$, so
$$
\Lambda(E,s)=\int_0^\infty F(t)\,t^{s-1}\,dt=\int_1^\infty F(t)\,\bigl(t^{s-1}+\varepsilon_E\,t^{1-s}\bigr)\,dt .
$$
The last integral converges for all $s\in\C$ because $F(t)$ decays exponentially.`,
        },
        {
          key: "anrank", type: "definition", title: "Analytic rank",
          statement: tex`The \emph{analytic rank} of $E/\Q$ is the order of vanishing
$$
r_{\mathrm{an}}=\operatorname{ord}_{s=1}L(E,s)=\operatorname{ord}_{s=1}\Lambda(E,s).
$$
By the functional equation, $(-1)^{r_{\mathrm{an}}}=\varepsilon_E$. To avoid confusion we also write $r_{\mathrm{alg}}=\operatorname{rank}E(\Q)$.`,
        },
      ],
    },
    {
      title: "The conjecture of Birch and Swinnerton-Dyer",
      intro: "",
      results: [
        {
          key: "classnumber", type: "theorem", title: "Class number formula",
          statement: tex`Let $K$ be a number field with $r_1$ real and $r_2$ pairs of complex embeddings, class number $h_K$, regulator $R_K$ and $w_K$ roots of unity. The order of vanishing of the \hyperref[RH2K]{Dedekind zeta function} at $s=0$ is $r=r_1+r_2-1=\operatorname{rank}\mathcal O_K^\times$, and
$$
\lim_{s\to0}\frac{\zeta_K(s)}{s^r}=-\frac{h_KR_K}{w_K} .
$$`,
          proof: tex`This is the residue formula at $s=1$ translated by the functional equation \cite[Chapter VII, (5.11)]{NeukirchANT}.`,
        },
        {
          key: "analogy", type: "remark", title: "From units to points",
          statement: tex`The conjecture is the class number formula with the units replaced by the points of $E$.
\begin{center}
\begin{tabular}{ll}
\toprule
number field $K$ & elliptic curve $E/\Q$\\
\midrule
$\mathcal O_K^\times=H^0(K,\mathcal O_{\overline K}^\times)$ & $E(\Q)=H^0(\Q,E(\overline\Q))$\\
rank $r_1+r_2-1$ & rank $r_{\mathrm{alg}}$\\
$w_K$ roots of unity & $\#E(\Q)_{\mathrm{tors}}$\\
regulator $R_K$ & regulator $R_{E/\Q}$\\
class group $\operatorname{Cl}(K)$ & $\text{Ш}(E/\Q)$\\
$\zeta_K(s)$ at $s=0$ & $L(E,s)$ at $s=1$\\
\bottomrule
\end{tabular}
\end{center}
The line with the class group is an equality of constructions, by \ref{@classsha}.`,
        },
        {
          key: "classsha", type: "lemma", title: "The class group as a Tate–Shafarevich group",
          statement: tex`Let $K$ be a number field, $\mathcal O_{\overline K}$ the ring of all algebraic integers, and $\mathcal O_{\overline K_v}$ the integers of $\overline K_v$. With $v$ running over the finite places,
$$
\operatorname{Cl}(K)\cong\operatorname{Ker}\Bigl(H^1(K,\mathcal O_{\overline K}^\times)\longrightarrow\prod_vH^1(K_v,\mathcal O_{\overline K_v}^\times)\Bigr).
$$`,
          proof: tex`\emph{The map.} Let $\mathfrak a$ be a fractional ideal of $K$ with $\mathfrak a^h=(\alpha)$, and let $\beta\in\overline K$ with $\beta^h=\alpha$. Then $\mathfrak a\mathcal O_{\overline K}=\beta\mathcal O_{\overline K}$, so
$$
\xi_{\mathfrak a}(\sigma)=\sigma(\beta)/\beta\in\mathcal O_{\overline K}^\times
$$
is a cocycle. Its class does not depend on $\beta$, and it is trivial if and only if $\beta$ can be chosen in $K$, that is, if $\mathfrak a$ is principal. At $v$ we have $\mathfrak a\mathcal O_{K_v}=\beta_v\mathcal O_{K_v}$ with $\beta_v\in K_v$. So $\beta=u\beta_v$ with a unit $u$, and $\xi_{\mathfrak a}(\sigma)=\sigma(u)/u$ is trivial at $v$.

\emph{Surjectivity.} By Hilbert's Theorem 90 every cocycle with values in $\mathcal O_{\overline K}^\times$ is $\sigma\mapsto\sigma(\beta)/\beta$ with $\beta\in\overline K^\times$. If it is trivial at $v$, then $\beta=u\beta_v$ with $u\in\mathcal O_{\overline K_v}^\times$ and $\beta_v\in K_v^\times$. So $v(\beta)\in v(K_v^\times)$ for all $v$, and the integers $v(\beta)$ define an ideal $\mathfrak a$ of $K$ with $\xi_{\mathfrak a}=\xi$.`,
        },
        {
          key: "bsd", type: "definition", title: "The conjecture",
          statement: tex`Let $E/\Q$ be an elliptic curve. Let $\omega=\dfrac{dx}{2y+a_1x+a_3}$ for a minimal equation as in \ref{@ap}, and $\Omega_E=\int_{E(\R)}|\omega|$. The \emph{conjecture of Birch and Swinnerton-Dyer} consists of three statements.
\begin{itemize}
\item[(i)] \textbf{Rank.} $\operatorname{ord}_{s=1}L(E,s)=\operatorname{rank}E(\Q)$.
\item[(ii)] \textbf{Finiteness.} $\text{Ш}(E/\Q)$ is finite.
\item[(iii)] \textbf{Leading coefficient.} With $r=\operatorname{rank}E(\Q)$ and the \hyperref[@reduction]{Tamagawa numbers $c_p$},
$$
\lim_{s\to1}\frac{L(E,s)}{(s-1)^r}=\frac{\Omega_E\cdot R_{E/\Q}\cdot\#\text{Ш}(E/\Q)\cdot\prod_pc_p}{(\#E(\Q)_{\mathrm{tors}})^2} .
$$
\end{itemize}
The Millennium Prize Problem is (i), for all $E/\Q$ \cite[p. 2]{WilesClay}. We call (i) the \emph{rank conjecture}.`,
        },
        {
          key: "bsdcheck", type: "example", title: "The formula for two curves",
          statement: tex`\textbf{Rank $0$.} For $y^2=x^3-x$ we have $\#E(\Q)_{\mathrm{tors}}=4$, $c_2=2$ and $\Omega_E=5.24412$. Numerically $L(E,1)=0.65551$, and
$$
\frac{\Omega_E\cdot c_2}{4^2}=\frac{5.24412\cdot2}{16}=0.65551 .
$$
\textbf{Rank $1$.} For $y^2+y=x^3-x$ the sign is $\varepsilon_E=-1$, so $L(E,1)=0$. The torsion is trivial, $c_{37}=1$, $\Omega_E=5.98692$ and $R_{E/\Q}=0.0511114$. Numerically $L'(E,1)=0.30600$, and
$$
\Omega_E\cdot R_{E/\Q}=5.98692\cdot0.0511114=0.30600 .
$$
In both cases the formula holds with $\#\text{Ш}(E/\Q)=1$.`,
        },
      ],
    },
    {
      title: "What was known, and the new claim",
      intro: "",
      results: [
        {
          key: "known", type: "theorem", title: "Analytic rank at most one [Gross–Zagier, Kolyvagin]",
          statement: tex`Let $E/\Q$ be an elliptic curve with $r_{\mathrm{an}}\le1$. Then $\operatorname{rank}E(\Q)=r_{\mathrm{an}}$ and $\text{Ш}(E/\Q)$ is finite.`,
          proof: tex`\emph{Outline.} Let $K$ be an imaginary quadratic field with character $\chi$ in which every prime dividing $N$ splits. Modularity gives a Heegner point $P_K\in E(K)$, and $L(E/K,s)=L(E,s)\,L(E^\chi,s)$ with the quadratic twist $E^\chi$.

\emph{(1)} By nonvanishing theorems for quadratic twists one can choose $K$ such that $L(E^\chi,s)$ has order $1-r_{\mathrm{an}}$ at $s=1$. Then $L'(E/K,1)\ne0$.

\emph{(2)} By Gross and Zagier \cite{GrossZagier}, $L'(E/K,1)$ is a nonzero multiple of $\hat h(P_K)$, so $P_K$ has infinite order.

\emph{(3)} By Kolyvagin \cite{KolyvaginEuler}, $E(K)$ then has rank $1$ and $\text{Ш}(E/K)$ is finite. Complex conjugation acts on $P_K$, up to torsion, by a sign that decides whether the rank comes from $E$ or from $E^\chi$. This gives $\operatorname{rank}E(\Q)=r_{\mathrm{an}}$, and finiteness over $\Q$ follows from finiteness over $K$.`,
        },
        {
          key: "whyhard", type: "remark", title: "Why rank two was out of reach",
          statement: tex`If $r_{\mathrm{an}}\ge2$, then $L'(E/K,1)=0$ for every $K$ as above, so the point $P_K$ in the Gross–Zagier formula is always a torsion point. No other general construction of rational points from $L(E,s)$ was known. In the other direction, independent points were not known to force zeros. Both inequalities in
$$
\operatorname{rank}E(\Q)=\operatorname{ord}_{s=1}L(E,s)
$$
were open in general.`,
        },
        {
          key: "main", type: "theorem", title: "The rank conjecture [OpenAI, Theorems 1.1–1.3]",
          statement: tex`For every elliptic curve $E/\Q$ we have $\operatorname{rank}E(\Q)=\operatorname{ord}_{s=1}L(E,s)$. More precisely, for every integer $m\ge0$:
\begin{itemize}
\item[(i)] \textbf{Vanishing from points.} If $E(\Q)$ contains $m$ independent points, then $\operatorname{ord}_{s=1}L(E,s)\ge m$.
\item[(ii)] \textbf{Points from vanishing.} If $\operatorname{ord}_{s=1}L(E,s)\ge m$, then $E(\Q)$ contains $m$ independent points.
\end{itemize}`,
          proof: tex`\emph{(i)} See \ref{@upper}, in \ref{@chapup}.

\emph{(ii)} See \ref{@lower}, in \ref{@chapdown}.

Both deductions rest on theorems quoted from \cite{OpenAIBSD} and \cite{OpenAIRHE}.`,
        },
        {
          key: "status", type: "remark", title: "What has been checked",
          statement: tex`\textbf{The claim.} OpenAI posted the 896-page manuscript \cite{OpenAIBSD} on 19 December 2026. It depends on two companion papers of the same day, \cite{OpenAIRHE} (988 pages) and \cite{OpenAISha} (606 pages), and through them on earlier OpenAI papers. One of these is the proof of the extended Riemann hypothesis explained in \ref{RH22}–\ref{RH25}.

\textbf{What is not claimed.} The leading coefficient, part (iii) of \ref{@bsd}, is not determined in general. Finiteness of $\text{Ш}$ is claimed in \cite{OpenAISha}, but the proof of \ref{@main} does not use it.

\textbf{The formal proof.} The release contains a Lean formalization of the rank conjecture. A report of 20 December 2026 says that outside users compiled it and that it uses only Lean's standard axioms \cite{MontuoriLean}. The same report stresses that such a check does not validate the written manuscript. We have not run the Lean code.

\textbf{The written proof.} As of 20 December 2026 we know of no expert review. The statement should be treated as a claim, not as an established theorem.

\textbf{These notes.} They follow the introduction of \cite{OpenAIBSD}, its Chapter 2, the start of Chapter 3, and Chapters 15 and 16. Results with [OpenAI, \dots] in the title are quoted, and their proofs here are outlines. The other results are proved here or are standard and cited.`,
        },
      ],
    },
  ],
};

export const part1 = [curves, heights, selmer, conjecture];
