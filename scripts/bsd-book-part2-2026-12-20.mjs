// Chapters 5-8 of the BSD book: OpenAI's proof of the rank conjecture (manuscript of 19 December 2026) and its consequences.
// "@key" is replaced by the tag of the result, section or chapter with that key.
const tex = String.raw;

const counts = {
  key: "chapcount",
  title: "Reading the analytic rank from point counts",
  intro: tex`Both halves of the proof start from the same formula: a weighted sum of the numbers $A(p^j)$ converges to the analytic rank. We prove the formula, test it on curves of rank $0$ to $3$, and explain why its terms are intersection numbers. Intersection numbers are what connects point counts with geometry.`,
  sections: [
    {
      title: "A triangular average",
      intro: "",
      results: [
        {
          key: "rhe", type: "theorem", title: "Riemann hypothesis for $E$ [OpenAI, companion paper, Theorem 1.1]",
          statement: tex`Let $E/\Q$ be an elliptic curve. Every zero of the completed $L$-function $\Lambda(E,s)$ satisfies $\Re s=1$.`,
          proof: tex`\emph{Outline.} This is \cite[Theorem 1.1]{OpenAIRHE}. The method is the one explained for $\zeta(s)$ in \ref{RH22}–\ref{RH25}: a zero off the line forces a bias in a weighted sum over primes, and a comparison of a global height with local contributions excludes it. The new point is that the local contributions now contain the numbers $A(p^j)$, through the intersections described in \ref{@graphs}.`,
        },
        {
          key: "tl", type: "definition", title: "The triangular average",
          statement: tex`Let $E/\Q$ be an elliptic curve of conductor $N$, with $A(p^j)$ as in \ref{@ap}. For real $L>0$ put
$$
S_E(L)=\sum_{p^j<e^L}(L-j\ln p)\,\frac{A(p^j)\ln p}{p^j},\qquad T_E(L)=-\frac2{L^2}\,S_E(L),
$$
where $p$ runs over the primes and $j$ over the integers $j\ge1$.`,
        },
        {
          key: "count", type: "theorem", title: "The average converges to the analytic rank",
          statement: tex`Let $E/\Q$ be an elliptic curve of conductor $N$ and let $\gamma=0.5772\dots$ be Euler's constant. Put
$$
c_E=\ln\frac{2\pi}{\sqrt N}+\gamma .
$$
If every zero of $\Lambda(E,s)$ satisfies $\Re s=1$, then for $L\to\infty$
$$
-S_E(L)=\frac{r_{\mathrm{an}}}2L^2+c_EL+O_E(1),\qquad T_E(L)=r_{\mathrm{an}}+O_E(L^{-1}).
$$
By \ref{@rhe} this holds for every $E/\Q$.`,
          proof: tex`\emph{(1)} \textbf{An integral for the sum.} Taking the logarithmic derivative of the Euler product gives, for $\Re w>\frac12$,
$$
-\frac{L'(E,1+w)}{L(E,1+w)}=\sum_{p,\,j\ge1}\frac{A(p^j)\ln p}{p^j}\,p^{-jw} .
$$
For real $\sigma>0$ and $t$ we have $\frac1{2\pi i}\int_{(\sigma)}e^{tw}\,\frac{dw}{w^2}=\max(t,0)$. So for $\sigma>\frac12$
$$
S_E(L)=\frac1{2\pi i}\int_{(\sigma)}-\frac{L'(E,1+w)}{L(E,1+w)}\,\frac{e^{Lw}}{w^2}\,dw .
$$

\emph{(2)} \textbf{Residues.} Move the line of integration to the left, which is justified by the standard growth bounds as in \cite[Chapter 17]{Davenport}. A zero of $L(E,s)$ at $s=\rho\ne1$ of order $m_\rho$ has residue
$$
-m_\rho\,\frac{e^{L(\rho-1)}}{(\rho-1)^2} .
$$
At $w=0$ write $\frac{L'(E,1+w)}{L(E,1+w)}=\frac{r_{\mathrm{an}}}w+c_0+c_1w+\cdots$. The residue there is
$$
-\Bigl(\frac{r_{\mathrm{an}}}2L^2+c_0L+c_1\Bigr).
$$

\emph{(3)} \textbf{The constant $c_0$.} By $\Lambda(E,s)=\pm\Lambda(E,2-s)$ the function $\frac{\Lambda'(E,1+w)}{\Lambda(E,1+w)}$ is odd in $w$. So its constant term vanishes:
$$
\ln\frac{\sqrt N}{2\pi}+\frac{\Gamma'(1)}{\Gamma(1)}+c_0=0,\qquad\text{hence }c_0=\ln\frac{2\pi}{\sqrt N}+\gamma=c_E .
$$

\emph{(4)} \textbf{The other zeros are bounded.} The zeros of $\Lambda(E,s)$ are $\rho=1+i\gamma_\rho$ with real $\gamma_\rho$, so for $\rho\ne1$ they contribute at most
$$
\sum_{\rho\ne1}m_\rho\left|\frac{e^{iL\gamma_\rho}}{\gamma_\rho^2}\right|=\sum_{\rho\ne1}\frac{m_\rho}{\gamma_\rho^2}<\infty .
$$
The sum converges because $\Lambda(E,s)$ is an entire function of order $1$. The details of steps (2) and (4) are in \cite[Section 1.1]{OpenAIRHE} and the references there. The remaining zeros of $L(E,s)$ are $s=0,-1,-2,\dots$, and they contribute at most $\sum_{k\ge1}k^{-2}$.`,
        },
        {
          key: "counttable", type: "example", title: "The average for curves of rank $0$ to $3$",
          statement: tex`For the curves of \ref{@curvetable} the table lists $T_E(L)$ and the corrected value
$$
T_E^*(L)=\frac2{L^2}\bigl(-S_E(L)-c_EL\bigr)=r_{\mathrm{an}}+O_E(L^{-2}).
$$
\begin{center}
\begin{tabular}{lrrrrrr}
\toprule
$E$ & $r$ & $T_E(5)$ & $T_E(11)$ & $T_E^*(5)$ & $T_E^*(8)$ & $T_E^*(11)$\\
\midrule
$ {y^2=x^3-x}$ & $0$ & $0.17$ & $0.11$ & $-0.10$ & $-0.03$ & $-0.02$\\
$ {y^2+y=x^3-x}$ & $1$ & $1.14$ & $1.09$ & $0.90$ & $0.96$ & $0.98$\\
$ {y^2+y=x^3+x^2-2x}$ & $2$ & $1.72$ & $1.88$ & $1.95$ & $1.98$ & $1.98$\\
$ {y^2+y=x^3-7x+6}$ & $3$ & $2.29$ & $2.67$ & $3.03$ & $3.00$ & $3.01$\\
\bottomrule
\end{tabular}
\end{center}
For $L=5$ only the prime powers below $e^5=148.4$ enter. The raw products in \ref{@bsdmotivation} use the same data and are much less clear.`,
        },
        {
          key: "whyrh", type: "remark", title: "Where the Riemann hypothesis is used",
          statement: tex`The hypothesis on the zeros in \ref{@count} cannot be dropped. Suppose $T_E(L)$ converges, so that $S_E(L)=O(L^2)$. Then
$$
\int_0^\infty S_E(L)\,e^{-wL}\,dL=-\frac1{w^2}\,\frac{L'(E,1+w)}{L(E,1+w)}
$$
holds for $\Re w>\frac12$ by step (1), and the left side is holomorphic for $\Re w>0$. So $L(E,s)$ has no zero with $\Re s>1$, and by the functional equation $\Lambda(E,s)$ has no zero with $\Re s<1$ either. Hence \ref{@rhe} is needed before $T_E(L)$ can be compared with anything of geometric origin.`,
        },
      ],
    },
    {
      title: "Point counts as intersection numbers",
      intro: tex`We look at one prime $p$ and work on a surface over a finite field.`,
      results: [
        {
          key: "glue", type: "lemma", title: "Intersections count lost conditions",
          statement: tex`Let $C_1,C_2$ be curves on a smooth projective surface $S$ over an algebraically closed field, meeting transversely, and let $\mathcal A$ be an ample line bundle on $S$. For every sufficiently large integer $n$ the restriction map
$$
H^0(S,\mathcal A^n)\longrightarrow H^0(C_1,\mathcal A^n|_{C_1})\oplus H^0(C_2,\mathcal A^n|_{C_2})
$$
has a cokernel of dimension $C_1\cdot C_2$, although its two components are surjective.`,
          proof: tex`Let $Z=C_1\cap C_2$, a set of $C_1\cdot C_2$ points. By Serre vanishing every section on $C_1\cup C_2$ extends to $S$, so the image consists of the pairs that glue:
$$
\begin{tikzcd}[column sep=small]
0 \ar[r] & H^0(C_1\cup C_2,\mathcal A^n) \ar[r] & H^0(C_1,\mathcal A^n)\oplus H^0(C_2,\mathcal A^n) \ar[r] & H^0(Z,\mathcal A^n|_Z) \ar[r] & 0 .
\end{tikzcd}
$$
The last map is $(s_1,s_2)\mapsto s_1|_Z-s_2|_Z$. It is surjective because $s_1$ can be prescribed on $Z$, again by Serre vanishing.`,
        },
        {
          key: "graphs", type: "proposition", title: "Graphs of Frobenius",
          statement: tex`Let $E/\Q$ have good reduction at $p$, let $C=\widetilde E_p$ over $\overline{\mathbb F}_p$ with $p$-power Frobenius $F$, and let $j\ge1$. On $C\times C$ consider
$$
\Gamma_i=\left\{(F^iY,Y)\;\middle|\;Y\in C\right\},\qquad H=C\times\{O\},\qquad V=\{O\}\times C .
$$
\begin{itemize}
\item[(i)] \textbf{The count.} $\Gamma_0\cdot\Gamma_j=\#C(\mathbb F_{p^j})$.
\item[(ii)] \textbf{The trace.} The classes $\Gamma_0-H-V$ and $\Gamma_j-p^jH-V$ are orthogonal to $H$ and $V$, and
$$
(\Gamma_0-H-V)\cdot(\Gamma_j-p^jH-V)=-A(p^j).
$$
\end{itemize}`,
          proof: tex`\emph{(i)} The graphs meet where $F^jY=Y$, that is, in the points of $C(\mathbb F_{p^j})$. They meet transversely because $dF^j=0$.

\emph{(ii)} We have $H^2=V^2=0$ and $H\cdot V=1$. With local coordinates $(x,y)$ at $(O,O)$ the graph $\Gamma_j$ is $x=y^{p^j}$. Setting $y=0$ gives a simple zero and setting $x=0$ a zero of order $p^j$, so
$$
\Gamma_j\cdot H=1,\qquad\Gamma_j\cdot V=p^j,\qquad\Gamma_0\cdot H=\Gamma_0\cdot V=1 .
$$
This gives the orthogonality. Therefore
$$
\begin{aligned}
(\Gamma_0-H-V)\cdot(\Gamma_j-p^jH-V)&=(\Gamma_0-H-V)\cdot\Gamma_j\\
&=\#C(\mathbb F_{p^j})-1-p^j .
\end{aligned}
$$`,
        },
        {
          key: "signremark", type: "example", title: "One term of the average",
          statement: tex`For $y^2+y=x^3-x$ and $p=5$ we found $\#C(\mathbb F_5)=8$ in \ref{@aptable}. So the intersection number in \ref{@graphs} is $8-1-5=2=-A(5)$, and for $L>\ln5$ this prime contributes
$$
\frac2{L^2}(L-\ln5)\cdot\frac{2\ln5}5
$$
to $T_E(L)$. Extra points modulo $p$ give positive contributions.`,
        },
        {
          key: "weight", type: "remark", title: "Where the weight comes from",
          statement: tex`Over $\mathbb F_p$ the pairs $(\Gamma_i,\Gamma_{i+j})$ for different $i$ have the same intersection number after division by $p^i$. Among $M$ consecutive graphs there are $M-j$ such pairs. The arithmetic version replaces the integer $i$ by a real position $x$ in an interval $I$ of length $L$, and the shift $j$ by $j\ln p$. Instead of counting pairs one measures
$$
\bigl|\left\{x\in I\;\middle|\;x+j\ln p\in I\right\}\bigr|=\max(L-j\ln p,0),
$$
which is the weight in \ref{@tl}. This is how one interval can see all primes at once.`,
        },
      ],
    },
    {
      title: "The same thing over the integers",
      intro: "",
      results: [
        {
          key: "nosurface", type: "motivation", title: "Replacing the missing surface",
          statement: tex`The graphs $\Gamma_j$ for different primes lie on different surfaces, and there is no surface over $\Z$ that contains all of them. \ref{@glue} suggests a way around this. It computes an intersection number from two restriction maps with the \emph{same source}, so one can forget the surface and keep the maps.

Over $\Z$ one needs a lattice of sections with many evaluation maps, one for every position $x\in\R$, such that the evaluations at $x$ and $x+j\ln p$ agree modulo $p$ on part of their values. The size of this part plays the role of the intersection. Constructing such a system is the main achievement of \cite{OpenAIRHE}, and we use it as a black box. The next example shows the mechanism for two linear forms.`,
        },
        {
          key: "twoforms", type: "example", title: "Two conditions that agree modulo $p$",
          statement: tex`On the lattice $\Z^2$ take the linear forms $f(u,v)=u$ and $f'(u,v)=u+pv$, which are independent over $\Q$. The conditions $p\mid f$ and $p\mid f'$ define sublattices of index $p$, so each costs $\ln p$, the logarithm of the index. Since $f\equiv f'\pmod p$, imposing both still costs only $\ln p$, not $2\ln p$.

Now impose the first condition with probability $\alpha$ and the second, independently, with probability $\beta$. The expected cost is
$$
\bigl(1-(1-\alpha)(1-\beta)\bigr)\ln p=(\alpha+\beta)\ln p-\alpha\beta\ln p .
$$
The saving $\alpha\beta\ln p$ is a product of the two probabilities, like a term of a quadratic form. The prime-power sum in the proof is a sum of such savings.`,
        },
        {
          key: "commonq", type: "definition", title: "Common quotient",
          statement: tex`Let $R$ be a ring and let $f\colon M\longrightarrow M_1$ and $f'\colon M\longrightarrow M_2$ be $R$-linear maps. A \emph{common quotient} of $f$ and $f'$ is an $R$-module $Q$ with surjections $q_1,q_2$ such that
$$
\begin{tikzcd}
M \ar[r, "f"] \ar[d, "f'"'] & M_1 \ar[d, "q_1"]\\
M_2 \ar[r, "q_2"] & Q
\end{tikzcd}
$$
commutes. In \ref{@twoforms} we have $M=\Z^2$, $M_1=M_2=\Z$ and $Q=\mathbb F_p$.`,
        },
        {
          key: "commonqlemma", type: "lemma", title: "A common quotient bounds the cokernel",
          statement: tex`In the situation of \ref{@commonq} the cokernel of $(f,f')\colon M\longrightarrow M_1\oplus M_2$ has $Q$ as a quotient.`,
          proof: tex`The map $(m_1,m_2)\longmapsto q_1(m_1)-q_2(m_2)$ from $M_1\oplus M_2$ to $Q$ is surjective and vanishes on the image of $(f,f')$.`,
        },
      ],
    },
  ],
};

const up = {
  key: "chapup",
  title: "From points to vanishing",
  intro: tex`This chapter explains the inequality $\operatorname{rank}E(\Q)\le\operatorname{ord}_{s=1}L(E,s)$. The idea is to compute one change of height in two ways. Moving vanishing conditions by the rational points gives $2r_{\mathrm{alg}}$ as a lower bound. The primes give $r_{\mathrm{alg}}+\mathcal Q$ as an upper bound, where $\mathcal Q$ is a sum over prime powers whose mean is $r_{\mathrm{an}}$:
$$
2r_{\mathrm{alg}}\le r_{\mathrm{alg}}+\mathcal Q,\qquad\text{so}\qquad r_{\mathrm{alg}}\le\mathcal Q\approx r_{\mathrm{an}} .
$$
The two bounds are quoted. The passage from them to the inequality of ranks is proved, up to one quoted mean value.`,
  sections: [
    {
      title: "Rational points move vanishing conditions",
      intro: "",
      results: [
        {
          key: "plane", type: "lemma", title: "The height of a vanishing condition",
          statement: tex`Let $Q=[x:y:z]\in\mathbb P^2(\Q)$ with coprime integers $x,y,z$. The lattice of integral linear forms vanishing at $Q$,
$$
W_Q=\left\{(a,b,c)\in\Z^3\;\middle|\;ax+by+cz=0\right\},
$$
has \hyperref[KA23]{covolume} $\sqrt{x^2+y^2+z^2}$ in the plane it spans.`,
          proof: tex`Choose $u\in\Z^3$ with $u\cdot(x,y,z)=1$. A basis of $W_Q$ together with $u$ is a basis of $\Z^3$, so it spans a parallelepiped of volume $1$. Its height over the plane of $W_Q$ is
$$
\frac{u\cdot(x,y,z)}{\sqrt{x^2+y^2+z^2}}=\frac1{\sqrt{x^2+y^2+z^2}} .
$$`,
        },
        {
          key: "planeex", type: "example", title: "Moving one condition",
          statement: tex`On $y^2+y=x^3-x$ take $P=(0,0)$, with $\hat h(P)=0.05111$ from \ref{@canonex}. The points $nP$ from \ref{@multiples} give
\begin{center}
\begin{tabular}{rlrr}
\toprule
$n$ & $nP$ & $\ln\operatorname{covol}W_{nP}$ & $\frac32n^2\hat h(P)$\\
\midrule
$2$ & $[1:0:1]$ & $0.35$ & $0.31$\\
$5$ & $[2:-5:8]$ & $2.27$ & $1.92$\\
$10$ & $[644:-2065:64]$ & $7.68$ & $7.67$\\
\bottomrule
\end{tabular}
\end{center}
The lattices $W_{nP}$ all have rank $2$, but their covolumes grow. In general $\ln\operatorname{covol}W_Q=\frac32\hat h(Q)+O(1)$, because the coordinates $[x:y:z]$ come from the divisor $3[O]$ and $h_x$ from $2[O]$ \cite[Theorem VIII.5.6, Proposition VIII.9.1]{SilvermanAEC}.`,
        },
        {
          key: "trace", type: "motivation", title: "How a height can count independent points",
          statement: tex`By \ref{@lattice} the space $E(\Q)\otimes\R$ is Euclidean of dimension $r_{\mathrm{alg}}$. Let $e_1,\dots,e_{r_{\mathrm{alg}}}$ be an orthonormal basis. Translating by $te_i$ in a separate variable for each $i$ changes the height by a multiple of
$$
\sum_{i=1}^{r_{\mathrm{alg}}}\|te_i\|^2=r_{\mathrm{alg}}\,t^2 .
$$
After division by $t^2$ this is the number of independent points. The vectors $e_i$ are not rational points. The manuscript approximates them by rational combinations of points and uses division points over number fields to realize the translations.

The difficulty is to allow the vanishing conditions to adapt to the congruences at all primes without losing this count.`,
        },
      ],
    },
    {
      title: "The motion at one prime",
      intro: tex`When the conditions at the positions $x$ and $x+\ln p$ are moved by the same point, the two motions are linked through Frobenius. The link is a recursion with characteristic polynomial $T^2-2\cos\theta_p\,T+1$, where $\theta_p$ is the angle from \ref{@hasse}. This section shows that the recursion alone already produces the number $A(p^j)$.`,
      results: [
        {
          key: "velocity", type: "definition", title: "Velocity sequence",
          statement: tex`Let $p$ be a prime of good reduction. A \emph{velocity sequence} at $p$ is a sequence of real random variables $(U_n)_{n\in\Z}$ with the following properties.
\begin{itemize}
\item[(i)] \textbf{Marginals.} Every $U_n$ is normally distributed with mean $0$ and variance $2$.
\item[(ii)] \textbf{Recursion.} $U_{n-1}+U_{n+1}=2\cos\theta_p\,U_n$ for all $n\in\Z$.
\end{itemize}
Nothing is assumed about the joint distribution. In the proof, $U_n$ is the rate at which a vanishing condition at position $x+n\ln p$ changes under translation.`,
        },
        {
          key: "velocityex", type: "example", title: "The basic example",
          statement: tex`Let $Z,Z'$ be independent, normally distributed with mean $0$ and variance $2$. Then $U_n=Z\cos(n\theta_p)+Z'\sin(n\theta_p)$ is a velocity sequence, and
$$
\begin{aligned}
\mathbb E[U_nU_{n+j}]&=2\cos(n\theta_p)\cos((n+j)\theta_p)+2\sin(n\theta_p)\sin((n+j)\theta_p)\\
&=2\cos(j\theta_p).
\end{aligned}
$$`,
        },
        {
          key: "pairlaw", type: "proposition", title: "Nonzero trace: the correlation is forced",
          statement: tex`Let $p\ge5$ be a prime of good reduction with $a_p\ne0$, and $(U_n)$ a velocity sequence at $p$. For every $n$, the pair $(U_n,U_{n+j})$ has the same distribution as in \ref{@velocityex}. In particular, for all $j\ge1$,
$$
\mathbb E[U_nU_{n+j}]=2\cos(j\theta_p)=p^{-j/2}A(p^j).
$$`,
          proof: tex`\emph{(1)} \textbf{$\theta_p/\pi$ is irrational.} Otherwise $2\cos\theta_p=e^{i\theta_p}+e^{-i\theta_p}$ is an algebraic integer, so the rational number $(2\cos\theta_p)^2=a_p^2/p$ is an integer and $p\mid a_p$. But $0<|a_p|\le2\sqrt p<p$ for $p\ge5$.

\emph{(2)} \textbf{The sequence is determined by two variables.} We may take $n=0$. Put
$$
Z=U_0,\qquad Z'=\frac{U_1-U_0\cos\theta_p}{\sin\theta_p} .
$$
The recursion gives $U_k=Z\cos(k\theta_p)+Z'\sin(k\theta_p)$ for all $k\in\Z$.

\emph{(3)} \textbf{Their joint distribution.} Let $\chi(\xi)=\mathbb E\bigl[e^{i(\xi_1Z+\xi_2Z')}\bigr]$ for $\xi\in\R^2$. For $\xi=t\,(\cos k\theta_p,\sin k\theta_p)$ with $t\in\R$, the distribution of $U_k$ gives
$$
\chi(\xi)=\mathbb E[e^{itU_k}]=e^{-t^2}=e^{-|\xi|^2} .
$$
By (1) these $\xi$ are dense in $\R^2$, and $\chi$ is continuous. So $\chi(\xi)=e^{-|\xi|^2}$ everywhere, and $Z,Z'$ are independent with variance $2$.`,
        },
        {
          key: "zerotrace", type: "example", title: "Trace zero: the correlation is not forced",
          statement: tex`Let $a_p=0$, so $\theta_p=\frac\pi2$ and the recursion is $U_{n+2}=-U_n$. Take one normal variable $Z$ of variance $2$ and
$$
(U_0,U_1,U_2,U_3,U_4,\dots)=(Z,Z,-Z,-Z,Z,\dots).
$$
This is a velocity sequence with $\mathbb E[U_0U_1]=2$, although $2\cos\theta_p=0$. So \ref{@pairlaw} fails for $a_p=0$. But $\mathbb E[U_1U_2]=-2$, which suggests averaging over the starting position.`,
        },
        {
          key: "zeroavg", type: "lemma", title: "Trace zero: averaging the starting position",
          statement: tex`Let $a_p=0$, let $(U_n)$ be a velocity sequence at $p$ and $\psi\colon\R\longrightarrow\R$ a bounded odd Borel function. For every odd $j\ge1$ and every $n$,
$$
\tfrac12\Bigl(\mathbb E[\psi(U_n)\psi(U_{n+j})]+\mathbb E[\psi(U_{n+1})\psi(U_{n+1+j})]\Bigr)=0 .
$$`,
          proof: tex`Let $j=2k+1$. By $U_{n+2}=-U_n$ and because $\psi$ is odd,
\begin{align*}
\psi(U_n)\,\psi(U_{n+j})&=(-1)^k\,\psi(U_n)\,\psi(U_{n+1}),\\
\psi(U_{n+1})\,\psi(U_{n+1+j})&=(-1)^{k+1}\,\psi(U_{n+1})\,\psi(U_n).
\end{align*}
The sum is zero before taking expectations.`,
        },
        {
          key: "heuristic", type: "proposition", title: "The terms of the triangular average",
          statement: tex`Let $p$ be a prime of good reduction, $j\ge1$ and $L>j\ln p$. Put
\begin{align*}
w&=p^{-j/2}\ln p && \text{(size of the common quotient)},\\
c&=2\cos(j\theta_p) && \text{(normalized trace)},\\
\ell&=L-j\ln p && \text{(length of the overlap)},\\
f&=2/L && \text{(weight of a position)}.
\end{align*}
Then $-\frac12\cdot f^2\cdot\ell\cdot w\cdot c$ is the term of $p^j$ in $T_E(L)$. For $a_p\ne0$ and $p\ge5$ the number $c$ is the correlation $\mathbb E[U_nU_{n+j}]$ by \ref{@pairlaw}. For $a_p=0$ it is the correlation after averaging as in \ref{@zeroavg}.`,
          proof: tex`By \ref{@hasse}, $w\cdot c=p^{-j/2}\ln p\cdot p^{-j/2}A(p^j)=\dfrac{A(p^j)\ln p}{p^j}$. Hence
$$
-\frac12\Bigl(\frac2L\Bigr)^2(L-j\ln p)\,\frac{A(p^j)\ln p}{p^j}=-\frac2{L^2}(L-j\ln p)\,\frac{A(p^j)\ln p}{p^j} .
$$`,
        },
      ],
    },
    {
      title: "The score and its two bounds",
      intro: tex`The actual proof uses truncated velocities, short cells with random cuts and a second copy of the interval. These devices control errors. A reader who wants only the main line can replace the score $\mathcal Q$ below by $T_E(L)$ and skip the two definitions.`,
      results: [
        {
          key: "layout", type: "definition", title: "Layout [OpenAI, Definitions 2.3, 2.5, 2.6]",
          statement: tex`Let $\mathcal S$ be a finite set of primes containing $2,3$ and all primes of bad reduction.

\textbf{Velocities.} For every prime $p\notin\mathcal S$ fix random functions $U_p\colon\R\longrightarrow\R$ such that $(U_p(x+n\ln p))_{n\in\Z}$ is a \hyperref[@velocity]{velocity sequence} for almost every $x$, with a distribution that depends measurably on $x$. Nothing is assumed about different $p$ or about positions that do not differ by a multiple of $\ln p$.

\textbf{Intervals.} Let $L$ be large. Choose a prime $q\notin\mathcal S$ with $a_q=0$ and $\ln q>20L$, which exists because $E$ has infinitely many supersingular primes \cite{ElkiesSupersingular}. Choose $b_0\in\R$ and put
$$
I=[b_0,b_0+L),\qquad I'=I-2\ln q .
$$
\textbf{Cells.} Divide $I$ into cells of a length $\delta\in[\frac1{20},\frac1{10}]$ with $L/\delta\in\Z$, and choose a cut in the interior of each cell. Copy cells and cuts to $I'$. For $x$ in a cell with cut $\xi$ let $z\in[0,\delta)$ with $z\equiv x-\xi\pmod\delta$.

\textbf{Weights.} Let $R=L^{1/200}$ and $B=10^4R$. Let $\eta$ be a power of $2$ with $\frac12e^{-L^{1/20}}\le\eta\le e^{-L^{1/20}}$, and choose $C\in[R,2R]$ in each cell of $I$, with the same $C$ in its copy. For $x\in I$ put
$$
f=\frac{2\delta e^{-z}}{L(1-e^{-\delta})},\qquad g=Be^{z/2}f,\qquad c=Ce^{z/2} .
$$
On $I'$ use the same $c$ and divide $f,g$ by $q$. Put $f=g=0$ elsewhere.

All these choices together are called a \emph{layout}. Since $z$ runs once through $[0,\delta)$ on each cell, $\int_If\,dx=2$.`,
        },
        {
          key: "score", type: "definition", title: "Score [OpenAI, Definition 2.7]",
          statement: tex`Use the notation of \ref{@layout}. For real $c>0$ let $[v]_c=\max(-c,\min(c,v))$. Let $u$ be uniformly distributed on $[-1,1]$, independent of the velocities and the same for all positions, and put
$$
Y_p(x)=f(x)\Bigl([U_p(x)]_{c(x)}+u\eta\,[U_p(x)]_{c(x)/\eta}\Bigr).
$$
The \emph{score} of the layout is $\mathcal Q=-X/2$ with
\begin{align*}
X={}&\sum_{\substack{p\notin\mathcal S\cup\{q\}\\ j\ge1}}\frac{\ln p}{p^{j/2}}\int_\R\Bigl(g(x)\,g(x+j\ln p)+\mathbb E\bigl[Y_p(x)\,Y_p(x+j\ln p)\bigr]\Bigr)dx\\
&-\int_\R g(x)e^{x/2}\,dx\cdot\int_\R g(x)e^{-x/2}\,dx .
\end{align*}`,
        },
        {
          key: "twobounds", type: "theorem", title: "Rows and columns [OpenAI, Proposition 3.1]",
          statement: tex`Let $r=\operatorname{rank}E(\Q)>0$. The set $\mathcal S$ and the velocities in \ref{@layout} can be chosen so that the following holds for every integer $\lambda\ge1$. For every sufficiently large $L$ let $M$ be the power of $2$ with $L^{3/200}\le M<2L^{3/200}$, and put
$$
h_j=\frac{j+2}M\quad(1\le j\le M),\qquad A_\lambda=\frac\lambda2\bigl(e^{2/\lambda}-1\bigr).
$$
For every layout there are real numbers $W_1,\dots,W_M$ with
\begin{itemize}
\item[(i)] \textbf{Rows.} $\displaystyle\sum_{j=1}^MW_j\ge2r\,e^{-r/\lambda}-O_{E,\lambda}(L^{-1/200})$,
\item[(ii)] \textbf{Columns.} $\displaystyle M\,W_j\le2h_j\bigl(r\,A_\lambda+\mathcal Q+O_{E,\lambda}(L^{-2/25})\bigr)$ for every $j$.
\end{itemize}
The errors are uniform in the layout.`,
          proof: tex`\emph{Outline.} This is the hard part of the first half of \cite{OpenAIBSD}, proved in its Chapters 3–7. The cut divides each cell into two half cells. On every half cell one has a flag of vanishing conditions. The flags are moved in $M$ rounds by the rational points, and $W_j$ is the weighted total decrease of their heights in round $j$, with a penalty for moving far from a reference flag.

\emph{(i)} In a row, that is, for a fixed half cell, one keeps an extra copy of the flag. The total height of all copies can increase only a little. The extra copy is translated against a fixed reference, and by the computation in \ref{@trace} its height increases by $r$ in the normalization. So the other copies must lose at least that much. The weight $f$ has integral $2$ over $I$, which gives $2r$.

\emph{(ii)} In a column, that is, in a fixed round, the flags on all half cells are compared with restrictions of one flag on the global space of sections. Translating that global flag contributes $r$. Conditions at positions $x$ and $x+j\ln p$ agree on a \hyperref[@commonq]{common quotient}, and as in \ref{@twoforms} the saving is a product of two probabilities. These savings add up to $\mathcal Q$.`,
        },
        {
          key: "scorebound", type: "theorem", title: "Lower bound for the score [OpenAI, Theorem 2.8]",
          statement: tex`Let $r_{\mathrm{alg}}=\operatorname{rank}E(\Q)>0$. With $\mathcal S$ and the velocities as in \ref{@twobounds},
$$
\liminf_{L\to\infty}\ \inf_{\text{layouts}}\mathcal Q\ge r_{\mathrm{alg}} .
$$`,
          proof: tex`Write $r=r_{\mathrm{alg}}$ and use the notation of \ref{@twobounds}. Since $2\sum_{j=1}^Mh_j=M+5$, adding the column bounds gives
$$
M\sum_{j=1}^MW_j\le(M+5)\bigl(r\,A_\lambda+\mathcal Q+O_{E,\lambda}(L^{-2/25})\bigr).
$$
Insert the row bound and solve for $\mathcal Q$:
$$
\mathcal Q\ge\frac{2M}{M+5}\,r\,e^{-r/\lambda}-r\,A_\lambda-O_{E,\lambda}(L^{-1/200}).
$$
The right side does not depend on the layout. For $L\to\infty$ also $M\to\infty$, so the lower limit is at least $2r\,e^{-r/\lambda}-r\,A_\lambda$ for every $\lambda$. For $\lambda\to\infty$ we have $A_\lambda\to1$, and the bound becomes $2r-r=r$.`,
        },
        {
          key: "mean", type: "theorem", title: "The mean of the score [OpenAI, Section 2.5]",
          statement: tex`For all sufficiently large $L$ there is a probability distribution on layouts of length $L$, with the velocities fixed, such that
$$
\mathbb E_{\text{layout}}\,\mathcal Q=r_{\mathrm{an}}+o(1)\qquad(L\to\infty).
$$`,
          proof: tex`\emph{Outline.} Take $C=R$ in all cells and choose the cuts uniformly and independently. Choose the origin $b_0=\sum_p\varepsilon_p\ln p$, where $p$ runs over the primes $p\notin\mathcal S\cup\{q\}$ with $a_p=0$ and $\ln p\le L+2\ln q$, and the $\varepsilon_p\in\{0,1\}$ are independent and uniform.

\emph{(1)} \textbf{Cuts.} Averaging over the cuts replaces the two truncations at $x$ and $x+j\ln p$ by the same odd function $\psi$, up to an error $O(L^{-1}(1+B^2))$ from pairs that share a cut.

\emph{(2)} \textbf{Origin.} For $a_p\ne0$ the correlation of $\psi(U_p(x))$ and $\psi(U_p(x+j\ln p))$ is the Gaussian one by \ref{@pairlaw}. For $a_p=0$ and odd $j$, averaging over $\varepsilon_p$ gives $0$ by \ref{@zeroavg}, which is again the Gaussian value.

\emph{(3)} \textbf{The sum over primes.} After these averages the two copies of the interval enter through the function
$$
J(x)=\frac1L\ \text{ on }[0,L),\qquad J(x)=\frac1{qL}\ \text{ on }[0,L)-2\ln q .
$$
The copy has the small weight $\frac1q$, but there are very many prime powers near $q^2$, which link the two intervals. So \ref{@count} for one interval is not enough. The companion paper gives estimates for pairs of intervals that are uniform in their distance \cite[Lemma 11.13, Theorem 12.3, Corollary 12.5]{OpenAIRHE}. They show that the terms with $g$ cancel against the product of integrals up to $O(B^2/L)$, and that removing the truncations costs $O(e^{-R^2/8})$.

\emph{(4)} \textbf{Result.} Inside one interval the terms are those of \ref{@heuristic}. Altogether
$$
\mathbb E_{\text{layout}}\,\mathcal Q=r_{\mathrm{an}}\Bigl(1+\frac1q\Bigr)^2\Bigl(1+\frac{\eta^2}3\Bigr)+O_{E,\mathcal S}\Bigl(\frac{1+B^2}L+e^{-R^2/8}\Bigr),
$$
and the right side tends to $r_{\mathrm{an}}$.`,
        },
        {
          key: "upper", type: "theorem", title: "The rank is at most the analytic rank [OpenAI, Theorem 1.2]",
          statement: tex`For every elliptic curve $E/\Q$,
$$
\operatorname{rank}E(\Q)\le\operatorname{ord}_{s=1}L(E,s).
$$`,
          proof: tex`For $\operatorname{rank}E(\Q)=0$ this holds because $L(E,s)$ is holomorphic at $1$. Otherwise the infimum over layouts is at most the mean, and
\begin{align*}
r_{\mathrm{alg}}&\le\liminf_{L\to\infty}\ \inf_{\text{layouts}}\mathcal Q && \text{by \ref{@scorebound}}\\
&\le\liminf_{L\to\infty}\ \mathbb E_{\text{layout}}\,\mathcal Q\\
&=r_{\mathrm{an}} && \text{by \ref{@mean}}.
\end{align*}
Here it matters that the velocities are fixed before the layout is chosen, so that both statements concern the same $\mathcal Q$.`,
        },
      ],
    },
  ],
};

const down = {
  key: "chapdown",
  title: "From vanishing to points",
  intro: tex`This chapter explains the inequality $\operatorname{ord}_{s=1}L(E,s)\le\operatorname{rank}E(\Q)$, which constructs points from zeros. Let $r=r_{\mathrm{an}}>0$. The proof has four stages:
$$
\begin{tikzcd}[row sep=small]
\text{a zero of order }r \ar[d]\\
\text{a loss of }r|\mathbf q|^2\text{ in a count of sections} \ar[d]\\
r\text{ orthogonal real directions of translation} \ar[d]\\
\text{one algebraic point of }E\text{ for each direction} \ar[d]\\
r\text{ independent rational points}
\end{tikzcd}
$$
The first two stages and the construction of the algebraic points are quoted. The proofs that the points are rational and independent are given here, starting from the quoted estimates.`,
  sections: [
    {
      title: "The order of vanishing in a count of sections",
      intro: "",
      results: [
        {
          key: "weil", type: "motivation", title: "The model over a finite field",
          statement: tex`Let $C$ be a curve over a finite field and $\Gamma_0,\Gamma_j\subset C\times C$ the graphs of \ref{@graphs}. For sections of a line bundle vanishing to order $a$ along $\Gamma_0$ and to order $b$ along $\Gamma_j$, Riemann–Roch gives an Euler characteristic whose quadratic part in $a,b$ is
$$
\tfrac12(a\Gamma_0+b\Gamma_j)^2=\tfrac12a^2\,\Gamma_0^2+ab\,(\Gamma_0\cdot\Gamma_j)+\tfrac12b^2\,\Gamma_j^2 .
$$
When the higher cohomology vanishes, this is the number of independent sections. So a point count is the coefficient of $ab$ in a count of sections. If many graphs are used with suitable orders, the point counts enter in a weighted sum. Over $\Q$, with orders spread evenly over an interval of length $L$, this sum is $T_E(L)$, and it tends to $r_{\mathrm{an}}$.`,
        },
        {
          key: "quaternion", type: "definition", title: "Phases and degrees",
          statement: tex`Let $\mathbb H$ be the quaternions with the inner product $\langle\alpha,\beta\rangle=\Re(\alpha\overline\beta)$, and $G=\left\{\gamma\in\mathbb H\;\middle|\;|\gamma|=1\right\}$ with its invariant probability measure. Let $P(x,\gamma)\ge0$ be a bounded function of compact support on $\R\times G$. It describes how strongly sections are required to vanish at position $x$ and \emph{phase} $\gamma$. Put
$$
\mu=\int P\,dx\,d\gamma,\qquad\nu=\int e^xP\,dx\,d\gamma,\qquad \mathbf q=\int e^{x/2}\gamma\,P\,dx\,d\gamma\in\mathbb H .
$$
The numbers $\mu,\nu$ are the two \emph{degrees} and $\mathbf q$ is the \emph{mixed degree}. In the construction of \cite{OpenAIRHE} the step from $x$ to $x+\ln p$ multiplies the phase by a unit quaternion with real part $\cos\theta_p$. If $E$ has complex multiplication, $G$ is replaced by the normalizer of the circle $\left\{z\in\C\;\middle|\;|z|=1\right\}$ in $G$. The averages used in \ref{@wave} are the same for it.`,
        },
        {
          key: "wave", type: "lemma", title: "Conditions with a prescribed mixed degree",
          statement: tex`Let $\mathbf q\in\mathbb H$, let $b\ge4|\mathbf q|$ be real and $I$ an interval of length $L$. The function
$$
P(x,\gamma)=\frac{e^{-x/2}}L\bigl(b+4\langle\gamma,\mathbf q\rangle\bigr)\quad(x\in I),\qquad P(x,\gamma)=0\quad(x\notin I)
$$
is nonnegative and has mixed degree $\mathbf q$. Its degrees $\mu,\nu$ do not depend on $\mathbf q$.`,
          proof: tex`Since $|\langle\gamma,\mathbf q\rangle|\le|\mathbf q|$, we have $P\ge0$. The map $\gamma\mapsto-\gamma$ preserves the measure, so $\int_G\gamma\,d\gamma=0$, which gives the claim on $\mu,\nu$. By rotation invariance the four real coordinates of $\gamma$ are uncorrelated with equal second moments, and these add up to $|\gamma|^2=1$. So each is $\frac14$ and
$$
\int_G\gamma\,\langle\gamma,\mathbf q\rangle\,d\gamma=\tfrac14\mathbf q .
$$
Therefore $\int e^{x/2}\gamma P\,dx\,d\gamma=\frac1L\int_I4\cdot\frac14\mathbf q\,dx=\mathbf q$.`,
        },
        {
          key: "loss", type: "theorem", title: "The loss measures the order of vanishing [OpenAI, Chapter 8, informal]",
          statement: tex`Let $r=\operatorname{ord}_{s=1}L(E,s)>0$. The arithmetic version of the sections on $C\times C$ has a normalized dimension with the following property. Fix $\mathbf q\in\mathbb H$, a real $b\ge8|\mathbf q|$, and $w_1,w_2>0$ with $w_1w_2\ge r^2|\mathbf q|^2$. For $I=(-L,0)$ couple two variables by the conditions $P$ of \ref{@wave}. Choose the two spaces of sections, depending on $L$, so that after subtracting the degrees of $P$ in each variable the dimensions $w_1$ and $w_2$ remain. For $L\to\infty$ the dimension of the sections on the product satisfying the coupled conditions tends to
$$
w_1w_2-r\,|\mathbf q|^2 .
$$
The spaces must grow with $L$ because the degree $\mu$ of $P$ tends to infinity.`,
          proof: tex`\emph{Outline.} The companion paper computes the arithmetic degree of the space $K$ of sections of one variable that satisfy the conditions $P$. If $w$ is the dimension before imposing them, then by \cite[Theorem 11.4]{OpenAIRHE}
$$
-\deg K=(w-\mu)\,\nu+r\,|\mathbf q|^2+O_{E,b}(L^{-1}).
$$
The coefficient $r$ is the limit of $T_E(L)$ from \ref{@count}. Chapter 8 of \cite{OpenAIBSD} turns this quadratic term in a degree into a loss of dimension for two coupled variables, and more generally finds for $n$ variables the limit in \ref{@detformula}.`,
        },
        {
          key: "detformula", type: "proposition", title: "Many variables",
          statement: tex`Let $D$ be a positive semidefinite Hermitian $n\times n$ matrix over $\mathbb H$. In the setting of \ref{@loss} with $n$ variables, where $D_{ij}$ for $i\ne j$ are the mixed degrees and $rD_{ii}$ the remaining dimensions, the limiting dimension is the coefficient \cite[(8.0)]{OpenAIBSD} given below. Here the determinant is the positive fourth root, near $1$, of the determinant of the real $4n\times4n$ matrix.
$$
[u_1\cdots u_n]\ \det\bigl(1+\operatorname{diag}(u_1,\dots,u_n)\,D\bigr)^r .
$$
For $n=2$ this equals $r^2D_{11}D_{22}-r\,|D_{12}|^2$.`,
          proof: tex`The formula for general $n$ is quoted. For $n=2$ the determinant is
$$
1+u_1D_{11}+u_2D_{22}+u_1u_2\bigl(D_{11}D_{22}-|D_{12}|^2\bigr).
$$
In the product of $r$ such factors, $u_1u_2$ arises from one factor in $r$ ways and from two different factors in $r(r-1)$ ways:
$$
r\bigl(D_{11}D_{22}-|D_{12}|^2\bigr)+r(r-1)D_{11}D_{22}=r^2D_{11}D_{22}-r|D_{12}|^2 .
$$
With $w_i=rD_{ii}$ this is \ref{@loss}.`,
        },
      ],
    },
    {
      title: "From a quadratic form to independent directions",
      intro: tex`The loss $r|\mathbf q|^2$ is a number. To get $r$ directions one needs vectors. Coupling many pairs of variables at once gives inner products, hence a Gram matrix, and its rank is the number of directions.`,
      results: [
        {
          key: "signs", type: "example", title: "The mean matrix is not enough",
          statement: tex`Let $\xi_1,\dots,\xi_n$ be independent uniform signs and $G=(\xi_i\xi_j)_{i,j}$. Then
$$
\mathbb E[G]=1_n,\qquad\operatorname{rank}G=1\text{ always}.
$$
So a mean matrix of full rank does not show that the random matrix has large rank. One needs information on second moments.`,
        },
        {
          key: "spectral", type: "lemma", title: "Second moments detect the rank",
          statement: tex`Let $d\ge1$ be an integer, and for each $n\ge d$ let $G_n$ be a random real positive semidefinite $n\times n$ matrix of rank at most $d$. Let $\lambda_1,\dots,\lambda_d\ge0$ be the eigenvalues of $\frac1nG_n$ that can be nonzero. If there are real $\kappa>0$ and $c$ with
$$
\mathbb E\Bigl[\sum_{i=1}^d(\lambda_i-\kappa)^2\Bigr]\le\frac cn\qquad\text{for all }n,
$$
then $\Pr(\operatorname{rank}G_n=d)\ge1-\dfrac c{\kappa^2n}$.`,
          proof: tex`If $\operatorname{rank}G_n<d$, then some $\lambda_i=0$ and the sum is at least $\kappa^2$. By Markov's inequality this has probability at most $\frac c{\kappa^2n}$.`,
        },
        {
          key: "directions", type: "theorem", title: "Orthogonal directions [OpenAI, Chapters 9–12, informal]",
          statement: tex`Let $r=\operatorname{ord}_{s=1}L(E,s)>0$. There are a Euclidean space $\mathcal V$, orthonormal vectors $\mathbf e_1,\dots,\mathbf e_r\in\mathcal V$, and an extension of the system of arithmetic sections on $E$ with the following properties.
\begin{itemize}
\item[(i)] \textbf{Translated spaces.} For each $i$, each width $w>0$ and each $t\in\Z$ there is a translated space of functionals on sections, described by the quadratic form
$$
Z\longmapsto w\,\|Z-t\,\mathbf e_i\|^2\qquad(Z\in\mathcal V).
$$
\item[(ii)] \textbf{Slopes.} For a product of such spaces, possibly with further conditions, described by a form $Q$ in several variables $Z_1,\dots,Z_a\in\mathcal V$, the normalized degree is $-\min Q$.
\item[(iii)] \textbf{Frobenius.} The translations are compatible with the comparison of evaluations at the primes.
\end{itemize}
A single translated space has $\min Q=0$. The centres $t\,\mathbf e_i$ become visible only when several variables are related, as in \ref{@minimum}.`,
          proof: tex`\emph{Outline.} Realizing the variations of many mixed degrees on the same spaces gives a random positive semidefinite matrix. It has rank at most $4r$, with four real coordinates for each quaternion. A second moment estimate in \cite[Chapter 10]{OpenAIBSD} has the form of \ref{@spectral} with $d=4r$ and $\kappa=\frac14$, so for large $n$ the rank $4r$ occurs with positive probability. Two commuting actions of $\mathbb H$ split the resulting space into four isometric parts because $\mathbb H\otimes_\R\mathbb H^{\mathrm{op}}\cong M_4(\R)$, and one part contains $\mathbf e_1,\dots,\mathbf e_r$ \cite[Theorem 12.1]{OpenAIBSD}. The translations and the formula for the slopes are in \cite[Theorem 13.6]{OpenAIBSD}.`,
        },
        {
          key: "notyet", type: "remark", title: "What is still missing",
          statement: tex`At this stage the vectors $\mathbf e_i$ enter the formulas for degrees as images of rational points would, but there are no points. The situation is like knowing that a lattice should exist in $\mathcal V$ from the shape of a quadratic form. The remaining sections produce, for each $i$, an actual point with coordinates in $\Q$.`,
        },
      ],
    },
    {
      title: "Recognizing and finding a point",
      intro: tex`How can a point be recovered from linear algebra? A point $P\in E$ is determined by the sections of a line bundle that vanish at $P$. The next lemma is a robust version: a functional that only sees a neighbourhood of $P$ determines $P$.`,
      results: [
        {
          key: "jets", type: "lemma", title: "A local functional determines its point",
          statement: tex`Let $E$ be an elliptic curve over an algebraically closed field, $\mathcal L$ a line bundle of degree $b$ on $E$, and $k\ge1$ an integer with $2k<b$. Let $\varphi\ne0$ be a linear functional on $H^0(E,\mathcal L)$. There is at most one $P\in E$ such that $\varphi(s)$ depends only on the first $k$ Taylor coefficients of $s$ at $P$.`,
          proof: tex`Let $P\ne Q$ both have the property. The bundle $\mathcal L(-k[P]-k[Q])$ has degree $b-2k>0$, so its $H^1$ vanishes and
$$
H^0(E,\mathcal L)\longrightarrow H^0(k[P],\mathcal L|_{k[P]})\oplus H^0(k[Q],\mathcal L|_{k[Q]})
$$
is surjective. Given $s$, choose $s'$ with the same $k$ coefficients as $s$ at $P$ and with $k$ vanishing coefficients at $Q$. Then $\varphi(s)=\varphi(s')=0$. So $\varphi=0$, a contradiction.`,
        },
        {
          key: "frobcond", type: "lemma", title: "Two comparisons give one equation",
          statement: tex`Let $q$ be a prime, $R$ a commutative ring with $qR=0$ and $a,b,c\in R$. Let $J\subseteq R$ be an ideal with
$$
a-b^q\in J,\qquad a-c\in J,\qquad b-c\in J .
$$
Then $c^q-c\in J$. If $R/J$ is a field, the image of $c$ lies in $\mathbb F_q$.`,
          proof: tex`Since $qR=0$, the $q$-th power map is additive, and
$$
c^q-c=(c-b)^q+(b^q-a)+(a-c)\in J .
$$
In a field of characteristic $q$ the solutions of $c^q=c$ are the elements of $\mathbb F_q$.`,
        },
        {
          key: "frobmeaning", type: "remark", title: "How the lemma is used",
          statement: tex`Let $u$ be a coordinate function of a Weierstrass equation. For a large prime $q$, Frobenius relates the spaces of sections at widths $n$ and $qn$, which on points reads $u(X)=u(Y)^q$. Comparing both with a third space along the diagonal adds $X=Z$ and $Y=Z$. By \ref{@frobcond} with $a=u(X)$, $b=u(Y)$, $c=u(Z)$,
$$
u(Z)^q=u(Z),\qquad\text{so}\qquad u(Z)\in\mathbb F_q .
$$
A point that satisfies this for all large primes $q$ should be rational. Making this precise is the content of the rest of the section and of \ref{@rational}.`,
        },
        {
          key: "congruences", type: "lemma", title: "One form for many primes [OpenAI, Lemma 15.13]",
          statement: tex`For a prime $q$ let $\Phi_q(V_0,V_1)=V_0V_1^q-V_1V_0^q$, whose zeros over $\overline{\mathbb F}_q$ are the points of $\mathbb P^1(\mathbb F_q)$. Let $b\ge2$ be an integer and $\mathcal P$ a nonempty finite set of primes. Put
$$
\Sigma=\sum_{q\in\mathcal P}\frac{\ln q}q,\qquad h=b\prod_{q\in\mathcal P}q,\qquad r_q=\frac h{bq}\in\Z .
$$
There is a nonzero form $F\in\Z[V_0,V_1]$ of degree $h$, with all coefficients of absolute value at most $e^{2h\Sigma/b^2}$, such that for every $q\in\mathcal P$
$$
F\in\bigl(\Phi_q^{r_q},\,q^{r_q}\bigr)\subset\Z[V_0,V_1].
$$`,
          proof: tex`\emph{The index.} Fix $q$ and let $\Lambda_q$ be the lattice of forms of degree $h$ satisfying the condition at $q$. Modulo $q^{r_q}$, multiplication by $\Phi_q^{r_q}$ is injective because $\Phi_q$ has a coefficient $1$ as its leading coefficient. It maps forms of degree $h-(q+1)r_q\ge0$ to forms of degree $h$. Counting coefficients,
$$
[\Z^{h+1}:\Lambda_q]=q^{r_q\cdot(q+1)r_q} .
$$
\emph{All primes together.} The intersection $\Lambda$ of the $\Lambda_q$ has index at most the product, so
$$
\ln[\Z^{h+1}:\Lambda]\le\sum_{q\in\mathcal P}(q+1)\,r_q^2\ln q\le\sum_{q\in\mathcal P}2q\,\frac{h^2}{b^2q^2}\ln q=\frac{2h^2\Sigma}{b^2} .
$$
\emph{Pigeonhole.} With $X=e^{2h\Sigma/b^2}$ the box $[0,X]^{h+1}$ contains more than $X^h\ge[\Z^{h+1}:\Lambda]$ integral vectors. So two of them differ by a nonzero element of $\Lambda$, whose coefficients have absolute value at most $X$.`,
        },
        {
          key: "support", type: "theorem", title: "An algebraic point in each direction [OpenAI, Theorem 14.3 and Lemmas 15.12–15.14, informal]",
          statement: tex`In the setting of \ref{@directions} one can choose a prime $p$, a real $R>0$ and integers $t_1,\dots,t_r$, with $R$ and all $t_i^2/R$ as large as desired, such that the following holds for every $i$. There are a point $P_i\in E(\overline\Q)$ and nonzero subspaces $B_N$ of the translated spaces in direction $t_i\mathbf e_i$, for all large integers $N$, with widths $m(N)\in(N,2N]$.
\begin{itemize}
\item[(i)] \textbf{Support.} There is a $d_i$ such that for all large $N$ the functionals in $B_N$ depend only on the Taylor coefficients at $P_i$ of normalized order less than $d_i$.
\item[(ii)] \textbf{Frobenius.} Let $u=u_1/u_0$ be one of the functions $x,y$ on $E$, with sections $u_0,u_1$. For every sufficiently large prime $q$ and then all sufficiently large $N$, the dual of multiplication by a fixed power of $u_0u_1^q-u_1u_0^q$ kills at least $98$ percent of the length of the reduction of $B_N$ at $q$, up to a fixed normalized depth.
\end{itemize}`,
          proof: tex`\emph{Outline.}

\emph{(1)} \textbf{Return at one prime.} There are many translations by multiples of $\mathbf e_i$ but few different actions on torsion points modulo one prime $p$. A packing argument finds $t_i$ whose translation is close to the identity modulo $p$ \cite[Theorem 14.3]{OpenAIBSD}. It gives a nonzero subspace near the functionals at the origin, perhaps of very small relative size.

\emph{(2)} \textbf{Large subspaces and the Frobenius condition.} Changing the lattices at $p$ and following the slopes as the width decreases, one obtains at every large width $w$ a subspace $T_w$ that fills a fixed positive fraction of the space. The $B_N$ are chosen so that each fixed $T_w$ is concentrated near the diagonal with $B_N$ for all large $N$. At a second prime $q$ Frobenius relates $T_n$ and $T_{qn}$. Comparing both with $B_N$ as in \ref{@frobmeaning} gives (ii).

\emph{(3)} \textbf{A section that stops being injective.} Let $u=x$ and let $F$ be the form of \ref{@congruences} for a finite set $\mathcal P$ of large primes. It defines a section of $\mathcal O_E(2h[O])$. Multiply repeatedly by powers of this section. If all the dual maps were injective in characteristic $0$, the large kernels modulo each $q\in\mathcal P$ would raise the normalized degree in total by a positive multiple of
$$
\sum_{q\in\mathcal P}\frac{\ln q}q
$$
minus a bounded amount. But the degree is bounded above, and the sum is unbounded as $\mathcal P$ grows. So for suitable $\mathcal P$ some map has a kernel.

\emph{(4)} \textbf{The point.} A kernel consists of functionals supported at the zeros of the section. Comparing with the fixed subspace $T_n$ along the diagonal, one zero $P_i$ is singled out, and $T_n$ is supported there. By the principle of \ref{@jets} it does not depend on $N$ or $\mathcal P$.`,
        },
      ],
    },
    {
      title: "The point is rational",
      intro: tex`The point $P_i$ has coordinates in some number field. We show that a coordinate that lies in $\mathbb F_q$ for most of the reductions modulo $q$, for every large $q$, is rational.`,
      results: [
        {
          key: "ideals", type: "lemma", title: "The number of ideals of bounded norm",
          statement: tex`Let $F$ be a number field. There is a real $C_F$ such that for every real $X\ge1$ there are at most $C_FX$ nonzero ideals $\mathfrak a\subseteq\mathcal O_F$ with $N\mathfrak a\le X$.`,
          proof: tex`This is \cite[Chapter 6, Theorem 39]{MarcusNF}, which even gives an asymptotic formula.`,
        },
        {
          key: "degreeone", type: "proposition", title: "Fields with many primes of degree one",
          statement: tex`Let $F$ be a number field. There are infinitely many primes $q$ such that $\mathcal O_F$ has at most one prime ideal of norm $q$.`,
          proof: tex`Suppose there are only finitely many such primes, and let $M$ be their product. For every prime $q\nmid M$ let $\mathfrak u_q\ne\mathfrak v_q$ be prime ideals of norm $q$. For a prime $q\nmid M$ and an integer $t\ge1$ with $t\equiv1\pmod M$ put
$$
\mathfrak a_{q,t}=\mathfrak v_q\prod_{p\mid t}\mathfrak u_p^{v_p(t)},\qquad N\mathfrak a_{q,t}=qt .
$$
These ideals are pairwise distinct: the only factor of type $\mathfrak v$ gives $q$, and the others give $t$. For $q\le X$ there are at least $\frac X{2Mq}$ integers $t\le X/q$ with $t\equiv1\pmod M$. So the number of ideals of norm at most $X$ is at least
$$
\frac X{2M}\sum_{\substack{q\le X\\ q\,\nmid\,M}}\frac1q .
$$
Since $\sum_q\frac1q$ diverges, this contradicts \ref{@ideals} for large $X$.`,
        },
        {
          key: "sqrt2", type: "example", title: "A quadratic field",
          statement: tex`Let $F=\Q(\sqrt2)$ and $\alpha=\sqrt2$. A prime $q\equiv\pm1\pmod8$ has two prime ideals of norm $q$, and $\alpha$ reduces into $\mathbb F_q$ at both. A prime $q\equiv\pm3\pmod8$ has none, and $\alpha$ never reduces into $\mathbb F_q$. So the condition in \ref{@support}(ii) fails for half of the primes.`,
        },
        {
          key: "rational", type: "theorem", title: "Rationality [OpenAI, Lemma 15.15]",
          statement: tex`The points $P_i$ of \ref{@support} lie in $E(\Q)$.`,
          proof: tex`We may assume $P_i\ne O$. Let $\alpha$ be one of its two coordinates, with corresponding function $u\in\{x,y\}$. Put $F=\Q(\alpha)$ and $d=[F:\Q]$. Let $q$ be a large prime and take $N$ large in terms of $q$.

\emph{(1)} \textbf{The reduction of $B_N$ splits over the places of $F$.} The part at a place $v\mid q$ has the fraction $[F_v:\Q_q]/d$ of the length. This is quoted from \cite[Section 15.7]{OpenAIBSD}.

\emph{(2)} \textbf{Places with $\overline\alpha\notin\mathbb F_q$ contribute nothing.} At such a place $\overline\alpha^q-\overline\alpha\ne0$, so $u_0u_1^q-u_1u_0^q$ is invertible near the reduction of $P_i$. By \ref{@support}(i) all functionals in $B_N$ are supported there, so no power of this section kills a nonzero part.

\emph{(3)} \textbf{The other places have degree one.} For all large $q$ we have $\mathcal O_F\otimes\Z_q=\Z_q[\alpha]$, so $\overline\alpha$ generates the residue field at every $v\mid q$. Hence $\overline\alpha\in\mathbb F_q$ only if $[F_v:\Q_q]=1$.

\emph{(4)} \textbf{Conclusion.} By \ref{@support}(ii),
$$
0.98\le\frac{\#\left\{v\mid q\;\middle|\;[F_v:\Q_q]=1\right\}}d
$$
for every large prime $q$. If $d\ge2$, there are at least two places of degree one for every large $q$, which contradicts \ref{@degreeone}. So $d=1$ and $\alpha\in\Q$.`,
        },
      ],
    },
    {
      title: "The points are independent",
      intro: "",
      results: [
        {
          key: "minimum", type: "lemma", title: "A minimum",
          statement: tex`Let $\mathcal V$ be a Euclidean space, $\mu_1,\dots,\mu_a\in\mathcal V$, $m_1,\dots,m_a>0$, $h>0$ and $v\in\R^a\smallsetminus\{0\}$. With $\tau=\sum_iv_i\mu_i$ and $u=\sum_iv_i^2/m_i$,
$$
\min_{Z_1,\dots,Z_a\in\mathcal V}\Bigl(\sum_im_i\|Z_i-\mu_i\|^2+h\Bigl\|\sum_iv_iZ_i\Bigr\|^2\Bigr)=\frac{h\,\|\tau\|^2}{1+hu} .
$$`,
          proof: tex`Put $Y=\sum_iv_i(Z_i-\mu_i)$. By Cauchy–Schwarz
$$
\sum_im_i\|Z_i-\mu_i\|^2\ge\frac{\|Y\|^2}u ,
$$
with equality for $Z_i-\mu_i=\frac{v_i}{m_iu}Y$. So the minimum is that of $\frac{\|Y\|^2}u+h\|Y+\tau\|^2$ over $Y\in\mathcal V$, attained at $Y=-\frac{hu}{1+hu}\tau$.`,
        },
        {
          key: "relation", type: "theorem", title: "A relation between the points bounds the translations [OpenAI, Section 15.8]",
          statement: tex`Let $P_1,\dots,P_r\in E(\Q)$ be the points of \ref{@support} for the translations $\mu_i=t_i\mathbf e_i$. The translations can be chosen so that there are reals $R_1,\dots,R_r>0$ with
$$
t_i^2\ge200\,r\,R_i\qquad(1\le i\le r)
$$
and the following property. There are a real $C_E$ depending only on $E$ and $\beta=10^{-40}$ such that every $v\in\Z^r\smallsetminus\{0\}$ with $\sum_iv_iP_i=O$ satisfies
$$
\Bigl\|\sum_iv_i\mu_i\Bigr\|^2\le10\,r\beta\sum_iR_iv_i^2+\tfrac54C_E .
$$`,
          proof: tex`\emph{Outline.} Let $s\colon E^r\longrightarrow E$ be $(z_i)\mapsto\sum_iv_iz_i$, and let $X_0,X_1$ be two sections of $\mathcal O_E(2[O])$ without common zero, where $X_0$ has divisor $2[O]$. The relation says $s(P_1,\dots,P_r)=O$. So a high power of $s^*X_0$ vanishes on the neighbourhood of $(P_1,\dots,P_r)$ that supports the product $B$ of the subspaces $B_N$ for the $r$ directions, while $s^*X_1$ is invertible there.

\emph{(1)} \textbf{An injective map.} From these two facts the manuscript constructs an injective integral map from $B$ to a space with a larger quadratic form. With widths $m_i$ and a parameter $h$, the form changes from $\sum_im_i\|Z_i-\mu_i\|^2$, with minimum $0$, to the one in \ref{@minimum}. The map costs at most $C_Eh$, with $C_E$ independent of $v$. This is the delicate point, because \ref{@independent} uses all multiples of $v$.

\emph{(2)} \textbf{Two bounds for the degree.} By \ref{@directions}(ii) and \ref{@minimum} the normalized degree of $B$ is at most $-\frac45h\|\tau\|^2+C_Eh$, if $hu\le\frac14$. By the choice of the $B_N$ it is at least $-2r\beta\Lambda-O(1)$, for a scale $\Lambda$ with $m_i\approx\Lambda/R_i$ up to a factor $2$ and $h\approx\Lambda/(4\sum_iR_iv_i^2)$. Divide by $h$ and let $\Lambda\to\infty$.`,
        },
        {
          key: "independent", type: "corollary", title: "Independence",
          statement: tex`The points $P_1,\dots,P_r\in E(\Q)$ are independent.`,
          proof: tex`Suppose $\sum_iv_iP_i=O$ with $v\in\Z^r\smallsetminus\{0\}$. For every integer $k\ge1$ the vector $kv$ is also a relation. Apply \ref{@relation} to $kv$ and divide by $k^2$:
$$
\Bigl\|\sum_iv_i\mu_i\Bigr\|^2\le10\,r\beta\sum_iR_iv_i^2+\frac{5C_E}{4k^2} .
$$
Let $k\to\infty$. Since the $\mathbf e_i$ are orthonormal,
$$
200\,r\sum_iR_iv_i^2\le\sum_it_i^2v_i^2=\Bigl\|\sum_iv_i\mu_i\Bigr\|^2\le10\,r\beta\sum_iR_iv_i^2 .
$$
This is impossible because $\sum_iR_iv_i^2>0$ and $10\beta<200$.`,
        },
        {
          key: "lower", type: "theorem", title: "The analytic rank is at most the rank [OpenAI, Theorem 1.3]",
          statement: tex`For every elliptic curve $E/\Q$,
$$
\operatorname{ord}_{s=1}L(E,s)\le\operatorname{rank}E(\Q).
$$`,
          proof: tex`Let $r=\operatorname{ord}_{s=1}L(E,s)$ and assume $r>0$. By \ref{@directions} and \ref{@support} there are $r$ orthonormal directions and a point $P_i\in E(\overline\Q)$ for each of them. By \ref{@rational} the points are rational, and by \ref{@independent} they are independent. So $\operatorname{rank}E(\Q)\ge r$.`,
        },
        {
          key: "compare", type: "remark", title: "The two halves side by side",
          statement: tex`\begin{center}
\begin{tabular}{lll}
\toprule
 & from points to vanishing & from vanishing to points\\
\midrule
given & independent points & a zero of order $r$\\
translations & by the given points & by abstract vectors $\mathbf e_i$\\
role of $T_E(L)$ & mean of the score & loss of dimension\\
Frobenius & correlation of velocities & the equation $u^q=u$\\
orthogonality & $\sum_i\|te_i\|^2=r_{\mathrm{alg}}t^2$ & $\|\sum_iv_i\mu_i\|^2=\sum_iv_i^2t_i^2$\\
\bottomrule
\end{tabular}
\end{center}
Both halves need the Riemann hypothesis for $E$, through estimates for prime sums over pairs of intervals. The average in \ref{@count} is the case of one interval. Neither uses Heegner points, Euler systems or the finiteness of the Tate–Shafarevich group.`,
        },
      ],
    },
  ],
};

const consequences = {
  key: "chapcons",
  title: "Consequences and open questions",
  intro: tex`We assume the rank conjecture \ref{@main} and derive some consequences, following \cite[Chapter 16]{OpenAIBSD}. All of them depend on the claim.`,
  sections: [
    {
      title: "Ranks from point counts and from Selmer groups",
      intro: "",
      results: [
        {
          key: "rankcount", type: "corollary", title: "The rank as a limit of point counts",
          statement: tex`For every elliptic curve $E/\Q$, with the notation of \ref{@tl},
$$
\operatorname{rank}E(\Q)=\lim_{L\to\infty}-\frac2{L^2}\sum_{p^j<e^L}(L-j\ln p)\,\frac{A(p^j)\ln p}{p^j} .
$$`,
          proof: tex`Combine \ref{@count} and \ref{@main}.`,
        },
        {
          key: "shafinite", type: "theorem", title: "Finiteness of the Tate–Shafarevich group [OpenAI, companion paper, Theorem 1.1]",
          statement: tex`For every abelian variety $A$ over a number field $K$ the group $\text{Ш}(A/K)$, defined as in \ref{@selmerdef}, is finite.`,
          proof: tex`This is the main theorem of \cite{OpenAISha}. We do not discuss its proof. It is not used for \ref{@main}.`,
        },
        {
          key: "selmercor", type: "corollary", title: "Selmer coranks",
          statement: tex`For every elliptic curve $E/\Q$ and every prime $\ell$,
$$
\operatorname{corank}\operatorname{Sel}_{\ell^\infty}(E/\Q)=\operatorname{rank}E(\Q)=\operatorname{ord}_{s=1}L(E,s).
$$`,
          proof: tex`The first equality is \ref{@corank} with \ref{@shafinite}, the second is \ref{@main}.`,
        },
        {
          key: "quadratic", type: "corollary", title: "Quadratic fields",
          statement: tex`Let $E/\Q$ be an elliptic curve, $K=\Q(\sqrt D)$ a quadratic field and $E^D$ the quadratic twist of $E$ by $D$. Put $L(E/K,s)=L(E,s)\,L(E^D,s)$. Then
$$
\operatorname{rank}E(K)=\operatorname{ord}_{s=1}L(E/K,s).
$$`,
          proof: tex`The nontrivial element of $\operatorname{Gal}(K/\Q)$ acts on $E(K)\otimes\Q$ as an involution. Its $1$-eigenspace is $E(\Q)\otimes\Q$, and its $(-1)$-eigenspace is isomorphic to $E^D(\Q)\otimes\Q$. So $\operatorname{rank}E(K)=\operatorname{rank}E(\Q)+\operatorname{rank}E^D(\Q)$. Apply \ref{@main} to $E$ and $E^D$.`,
        },
      ],
    },
    {
      title: "Congruent numbers",
      intro: tex`An old question asks which integers are areas of right triangles with rational sides. The rank conjecture gives a complete answer that can be checked by counting.`,
      results: [
        {
          key: "congruent", type: "definition", title: "Congruent number",
          statement: tex`An integer $n\ge1$ is \emph{congruent} if there are $a,b,c\in\Q_{>0}$ with
$$
a^2+b^2=c^2,\qquad\tfrac12ab=n .
$$
Dividing the sides by $d$ divides the area by $d^2$, so it suffices to consider squarefree $n$.`,
        },
        {
          key: "triangle2", type: "lemma", title: "Triangles and points",
          statement: tex`Let $n\ge1$ be squarefree and $E_n\colon y^2=x^3-n^2x$.
\begin{itemize}
\item[(i)] \textbf{Triangles.} $n$ is congruent if and only if $E_n(\Q)$ contains a point with $y\ne0$.
\item[(ii)] \textbf{Torsion.} $E_n(\Q)_{\mathrm{tors}}=\{O,(0,0),(n,0),(-n,0)\}$.
\end{itemize}
So $n$ is congruent if and only if $\operatorname{rank}E_n(\Q)>0$.`,
          proof: tex`\emph{(i)} A point $(x,y)$ with $y\ne0$ gives the triangle
$$
a=\left|\frac{x^2-n^2}y\right|,\qquad b=\left|\frac{2nx}y\right|,\qquad c=\left|\frac{x^2+n^2}y\right| ,
$$
because $(x^2-n^2)^2+(2nx)^2=(x^2+n^2)^2$ and $\frac12ab=n\,\frac{|x(x^2-n^2)|}{y^2}=n$. Conversely, a triangle gives the point with $x=\frac{n(c+a)}b$ and $y=\frac{2nx}b$.

\emph{(ii)} Let $p\nmid2n$ be a prime with $p\equiv3\pmod4$. Since $-1$ is not a square modulo $p$, exactly one of $\pm x$ gives points when $x^3-n^2x\ne0$, so $\#\widetilde E_n(\mathbb F_p)=p+1$. The torsion of order prime to $p$ injects into this group by \ref{@filtration}(ii).

Let $\ell$ be an odd prime and let $p\nmid2n\ell$ satisfy $p\equiv3\pmod8$ and $p\equiv1\pmod\ell$, which exists by Dirichlet's theorem. Then $p+1$ is divisible by $4$, but not by $8$, and $p+1\equiv2\pmod\ell$. So the torsion has no element of order $\ell$, and its $2$-part has at most $4$ elements.`,
        },
        {
          key: "triangle", type: "example", title: "Some triangles",
          statement: tex`\begin{center}
\begin{tabular}{rll}
\toprule
$n$ & sides $a,\ b,\ c$ & point on $E_n$\\
\midrule
$5$ & $\frac32,\ \frac{20}3,\ \frac{41}6$ & $(-4,6)$\\
$6$ & $3,\ 4,\ 5$ & $(12,36)$\\
$7$ & $\frac{24}5,\ \frac{35}{12},\ \frac{337}{60}$ & $(25,120)$\\
$34$ & $24,\ \frac{17}6,\ \frac{145}6$ & $(-2,48)$\\
\bottomrule
\end{tabular}
\end{center}
By \ref{@four}, $E_1(\Q)$ has only the four points of order at most $2$. So $1$ is not congruent, which was proved by Fermat.`,
        },
        {
          key: "tunnell", type: "corollary", title: "Tunnell's criterion",
          statement: tex`Let $n\ge1$ be squarefree. Put $(m,t)=(n,2)$ if $n$ is odd and $(m,t)=(\frac n2,4)$ if $n$ is even, and for $u\in\{8,32\}$
$$
\mathcal R_u=\#\left\{(x,y,z)\in\Z^3\;\middle|\;x^2+ty^2+uz^2=m\right\}.
$$
Then $n$ is congruent if and only if $\mathcal R_8=2\mathcal R_{32}$.`,
          proof: tex`Tunnell proved, using Waldspurger's theorem, that $L(E_n,1)=0$ if and only if $\mathcal R_8=2\mathcal R_{32}$ \cite[Theorem 3]{TunnellCongruent}. Therefore
\begin{align*}
n\text{ is congruent}&\iff\operatorname{rank}E_n(\Q)>0 && \text{by \ref{@triangle2}}\\
&\iff L(E_n,1)=0 && \text{by \ref{@main}}\\
&\iff\mathcal R_8=2\mathcal R_{32}.
\end{align*}
In the second line, the implication from left to right was known by Coates and Wiles \cite{CoatesWiles}. The converse is the new part.`,
        },
        {
          key: "tunnelltable", type: "example", title: "The criterion for small numbers",
          statement: tex`\begin{center}
\begin{tabular}{rrrl}
\toprule
$n$ & $\mathcal R_8$ & $\mathcal R_{32}$ & congruent\\
\midrule
$1$ & $2$ & $2$ & no\\
$2$ & $2$ & $2$ & no\\
$3$ & $4$ & $4$ & no\\
$5$ & $0$ & $0$ & yes\\
$6$ & $0$ & $0$ & yes\\
$7$ & $0$ & $0$ & yes\\
$10$ & $4$ & $4$ & no\\
$11$ & $12$ & $4$ & no\\
$34$ & $8$ & $4$ & yes\\
$41$ & $32$ & $16$ & yes\\
\bottomrule
\end{tabular}
\end{center}
For $n=34$ we have $m=17$, $t=4$. The solutions of $x^2+4y^2+8z^2=17$ are $(\pm1,\pm2,0)$ and $(\pm3,0,\pm1)$, so $\mathcal R_8=8$. Only the first four solve $x^2+4y^2+32z^2=17$, so $\mathcal R_{32}=4$.`,
        },
      ],
    },
    {
      title: "Computing the rank",
      intro: "",
      results: [
        {
          key: "algorithm", type: "corollary", title: "An algorithm for the rank [OpenAI, Corollary 16.9]",
          statement: tex`There is an algorithm that takes an elliptic curve $E/\Q$, always stops, and returns $\operatorname{rank}E(\Q)$ and that many independent points of $E(\Q)$.`,
          proof: tex`The canonical height can be computed to any precision from its defining limit, with the error bound in the proof of \ref{@canon}, and $\Lambda^{(m)}(E,1)$ from the integral in the proof of \ref{@modularity}. Both of the following tests are strict inequalities, so if they hold, a computation with sufficient precision confirms them.
\begin{align*}
&\det(\langle P_i,P_j\rangle)_{i,j\le m}>0 && \text{proves }\operatorname{rank}E(\Q)\ge m,\text{ by \ref{@gramtest}},\\
&\Lambda^{(m)}(E,1)\ne0 && \text{proves }\operatorname{ord}_{s=1}L(E,s)\le m .
\end{align*}
List all finite tuples of rational points, including the empty one. In step $k$, test the first $k$ tuples with precision $2^{-k}$, where $m$ is the length of the tuple. Stop when both tests succeed for the same tuple. Then
$$
m\le\operatorname{rank}E(\Q)=\operatorname{ord}_{s=1}L(E,s)\le m .
$$
The algorithm stops: by \ref{@main} a tuple of $m=\operatorname{rank}E(\Q)$ independent points passes both tests. The source also computes the torsion and a basis of $E(\Q)$ modulo torsion.`,
        },
        {
          key: "whystop", type: "remark", title: "Why the theorem is needed",
          statement: tex`An approximation with a known error can prove that a real number is nonzero, but not that it is zero. So approximations alone never show that a derivative of $L(E,s)$ at $s=1$ vanishes. The algorithm avoids this: it proves only inequalities, and the rank conjecture guarantees that the two bounds meet. Without it, the algorithm would still be correct whenever it stops, but might run forever.`,
        },
      ],
    },
    {
      title: "What remains open",
      intro: "",
      results: [
        {
          key: "open", type: "remark", title: "Beyond the claim",
          statement: tex`\textbf{Leading coefficient.} The formula (iii) in \ref{@bsd} is not proved in general for $r\ge2$. An earlier OpenAI paper claims it when a Selmer corank is at most $1$ \cite[Section 1.2]{OpenAIBSD}.

\textbf{Number fields.} The theorem is stated for curves over $\Q$, where modularity is known. For quadratic fields and curves defined over $\Q$ see \ref{@quadratic}. For general $E$ over a number field $K$ even the analytic continuation of $L(E/K,s)$ is not known in all cases.

\textbf{Size of the rank.} The rank conjecture does not say whether the rank of $E(\Q)$ is bounded as $E$ varies.

\textbf{Effective points.} The proof shows that points exist but gives no useful bound for their height. The algorithm \ref{@algorithm} comes without an estimate of its running time.`,
        },
        {
          key: "reading", type: "remark", title: "Where to read more",
          statement: tex`\textbf{Elliptic curves.} Chapters 1–4 follow \cite{MordellNotes}. Standard references are \cite{SilvermanAEC} and, more elementary, \cite{SilvermanTate}.

\textbf{The proof.} The introduction of \cite{OpenAIBSD} is a readable sketch. Its Chapter 2 proves \ref{@mean} and is nearly self-contained. Chapter 15 contains the construction of the points, and there the lemmas on congruences and on ideals can be read without the rest.

\textbf{Background for the method.} \ref{RH22}–\ref{RH25} explain the earlier OpenAI proof for $\zeta(s)$, on which \ref{@rhe} builds.`,
        },
      ],
    },
  ],
};

export const part2 = [counts, up, down, consequences];

export const book = {
  title: "The Birch and Swinnerton-Dyer conjecture",
  short: "BSD",
  description: "Elliptic curves, Mordell's theorem, and OpenAI's claimed proof that the rank equals the order of vanishing at $s=1$.",
  intro: tex`These notes explain how OpenAI claims to prove the rank part of the conjecture of Birch and Swinnerton-Dyer: for every elliptic curve $E/\Q$,
$$
\operatorname{rank}E(\Q)=\operatorname{ord}_{s=1}L(E,s).
$$

\textbf{Chapters 1–4} are the preliminaries. They define elliptic curves, prove Mordell's theorem and state the conjecture, reworked from the Chinese notes \cite{MordellNotes}.

\textbf{Chapters 5–7} explain the proof. \ref{@chapcount} shows that a weighted count of points modulo primes converges to the analytic rank. \ref{@chapup} explains why independent points force zeros, and \ref{@chapdown} why zeros produce independent points.

\textbf{Chapter 8} gives consequences, among them a complete criterion for congruent numbers.

The proof was released on 19 December 2026 and has not been confirmed by experts. \ref{@status} says what has been checked and which results are only quoted here.`,
};

export const bibliography = tex`% BSD book, 2026-12-20
\bibitem{MordellNotes} X. Zhou, \emph{Notes on Mordell's theorem} (in Chinese: Mordell 定理笔记), University of Science and Technology of China.
\bibitem{SilvermanAEC} J. H. Silverman, \emph{The Arithmetic of Elliptic Curves}, 2nd ed., Graduate Texts in Mathematics 106, Springer, 2009.
\bibitem{SilvermanTate} J. H. Silverman and J. Tate, \emph{Rational Points on Elliptic Curves}, Undergraduate Texts in Mathematics, Springer, 1992.
\bibitem{LMFDB} The LMFDB Collaboration, \emph{The L-functions and modular forms database}, \href{https://www.lmfdb.org/EllipticCurve/Q/}{elliptic curves over $\Q$}.
\bibitem{MazurLocalGlobal} B. Mazur, \emph{On the passage from local to global in number theory}, Bull. Amer. Math. Soc. 29 (1993), 14–50.
\bibitem{BSDNotesII} B. J. Birch and H. P. F. Swinnerton-Dyer, \emph{Notes on elliptic curves. II}, J. reine angew. Math. 218 (1965), 79–108.
\bibitem{WilesClay} A. Wiles, \emph{The Birch and Swinnerton-Dyer conjecture}, \href{https://www.claymath.org/wp-content/uploads/2022/05/birchswin.pdf}{official problem description}, Clay Mathematics Institute.
\bibitem{BCDT} C. Breuil, B. Conrad, F. Diamond and R. Taylor, \emph{On the modularity of elliptic curves over $\Q$: wild 3-adic exercises}, J. Amer. Math. Soc. 14 (2001), 843–939. The semistable case is due to A. Wiles and R. Taylor, Ann. of Math. 141 (1995).
\bibitem{GrossZagier} B. H. Gross and D. B. Zagier, \emph{Heegner points and derivatives of L-series}, Invent. Math. 84 (1986), 225–320.
\bibitem{KolyvaginEuler} V. A. Kolyvagin, \emph{Euler systems}, The Grothendieck Festschrift II, Birkhäuser, 1990, 435–483.
\bibitem{CoatesWiles} J. Coates and A. Wiles, \emph{On the conjecture of Birch and Swinnerton-Dyer}, Invent. Math. 39 (1977), 223–251.
\bibitem{TunnellCongruent} J. B. Tunnell, \emph{A classical Diophantine problem and modular forms of weight 3/2}, Invent. Math. 72 (1983), 323–334.
\bibitem{ElkiesSupersingular} N. D. Elkies, \emph{The existence of infinitely many supersingular primes for every elliptic curve over $\Q$}, Invent. Math. 89 (1987), 561–567.
\bibitem{MarcusNF} D. A. Marcus, \emph{Number Fields}, Springer, 1977.
\bibitem{OpenAIBSD} OpenAI, \emph{On the Birch and Swinnerton-Dyer Conjecture for elliptic curves over $\Q$}, \href{https://github.com/openai/math/blob/main/preprints/On-the-Birch-and-Swinnerton-Dyer-Conjecture-for-elliptic-curves-over-Q-December-19-2026/paper.pdf}{preprint}, 19 December 2026.
\bibitem{OpenAIRHE} OpenAI, \emph{The Riemann hypothesis for elliptic curves over $\Q$ and their symmetric powers}, \href{https://github.com/openai/math/blob/main/preprints/The-Riemann-hypothesis-for-elliptic-curves-over-Q-and-their-symmetric-powers-December-19-2026/paper.pdf}{preprint}, 19 December 2026.
\bibitem{OpenAISha} OpenAI, \emph{Finiteness of Tate–Shafarevich groups of abelian varieties over number fields}, \href{https://github.com/openai/math/blob/main/preprints/Finiteness-of-Tate-Shafarevich-groups-of-abelian-varieties-over-number-fields-December-19-2026/paper.pdf}{preprint}, 19 December 2026.
\bibitem{MontuoriLean} M. Montuori, \emph{OpenAI claims a proof of the Birch and Swinnerton-Dyer rank conjecture: what the Lean checks actually show}, \href{https://dev.to/mmontuori/openai-claims-a-proof-of-the-birch-and-swinnerton-dyer-rank-conjecture-what-the-lean-checks-11je}{blog post}, 20 December 2026.`;
