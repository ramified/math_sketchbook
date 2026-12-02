# GRH remark #50

The existing remark X227 stays directly below Theorem 1.3.1. The theorem ends with a link to it. The revised proof opens with the size of the contribution from each zero, then shows how the summable weights and the error term give the square-root bound.

## ai_reply #50

I revised the remark directly below Theorem 1.3.1 and linked to it from the theorem. Under GRH, each zero contributes an oscillation of size \(\sqrt{x}\) multiplied by a fixed weight. The absolute weights sum to a finite constant, and the error term is smaller than the square-root scale. This gives a constant times \(\sqrt{x}\) for every \(x\ge2\). For any \(\varepsilon>0\), \(x^\varepsilon\) eventually absorbs that constant, giving the theorem's bound at every sufficiently large \(x\).

## Full TeX

### 8JK2 statement

~~~tex
For every primitive character $\psi$, there is a real $0<a<1$ such that for every real $\varepsilon>0$ and every real $Y_0\ge1$ there is a real $Y\ge Y_0$ for which the \hyperref[8JG8]{weighted sum} satisfies
\[
\mathcal G_\psi(x)\le x^{1/2+\varepsilon}
\qquad\text{for every real }Y^{1-a}\le x\le Y^{1+a}.
\]

Under GRH, see \ref{X227}.
~~~

### X227 title

~~~tex
Why the bound is reasonable under GRH
~~~

### X227 statement

~~~tex
Let $\psi$ be a primitive character and assume GRH for every $L(s,\chi)$ with $\chi$ in the cyclic family $\mathcal C_\psi$ of \ref{8JG8}. There is a real $C_\psi>0$ such that
\[
|\mathcal G_\psi(x)|\le C_\psi\sqrt{x}
\qquad\text{for every real }x\ge2.
\]
For every real $\varepsilon>0$ there is a real $X=X(\psi,\varepsilon)\ge2$ such that
\[
\mathcal G_\psi(x)\le x^{1/2+\varepsilon}
\qquad\text{for every real }x\ge X.
\]
~~~

### X227 proof (206)

~~~tex
\textbf{Idea.} Under GRH, each zero contributes an oscillation of size $\sqrt{x}$ times a fixed weight. The weights have a finite absolute sum.

Fix $\chi\in\mathcal C_\psi$ and real $x\ge2$. For $H_\chi$ from \ref{8JS6}(i), shift the contour to $\Re s=1/4$ as in \ref{8JV3} and \cite[Section 19, (19.1)]{Outline}. The inverse Mellin integrals of the $1/(s-1)$ and $1/(s-1)^2$ terms vanish on this line for $x>1$, by closing to the left. GRH and the local zero estimate in \cite[Sections 15--16]{Davenport} give $O_\chi(\ln(2+|\Im s|))$ for the logarithmic derivative there. The factor $1/(s(s-1))$ makes the remaining integral $O_\chi(x^{1/4})$. The residues from \ref{8JN4} give the following formula. The first sum is over distinct poles and the second counts the nontrivial zeros $\rho$ with multiplicity.
\begin{align*}
G_\chi(x)
&=\sum_\rho\operatorname{Res}_{s=\rho}\bigl(H_\chi(s)x^s\bigr)+O_\chi(x^{1/4})\\
&=-\sum_\rho\frac{x^\rho}{\rho(\rho-1)}+O_\chi(x^{1/4}).
\end{align*}

The zero count $O_\chi(T\ln T)$ up to height $T\ge2$ gives $A_\chi=\sum_\rho|\rho(\rho-1)|^{-1}<\infty$. GRH gives $|x^\rho|=\sqrt{x}$. Let $B_\chi>0$ be a real constant such that the remainder has absolute value at most $B_\chi x^{1/4}$ for every real $x\ge2$. With the weights $a_\chi$ of \ref{8JG8}, put $C_\psi=\sum_{\chi\in\mathcal C_\psi}a_\chi(A_\chi+B_\chi)>0$. Then
\begin{align*}
|\mathcal G_\psi(x)|
&\le \sum_{\chi\in\mathcal C_\psi} a_\chi |G_\chi(x)|\\
&\le \sum_{\chi\in\mathcal C_\psi} a_\chi\bigl(A_\chi\sqrt{x}+B_\chi x^{1/4}\bigr)\\
&\le C_\psi\sqrt{x}.
\end{align*}

For real $\varepsilon>0$ take $X=\max\{2,C_\psi^{1/\varepsilon}\}$. For every real $x\ge X$,
\begin{align*}
\mathcal G_\psi(x)&\le |\mathcal G_\psi(x)|\\
&\le C_\psi\sqrt{x}\\
&\le x^\varepsilon\sqrt{x}=x^{1/2+\varepsilon}.
\end{align*}
~~~
