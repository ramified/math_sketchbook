# Part D report – Remarks #18 and #19

The patch uses the local backup `backup-before-fix-remarks-6-17-2026-11-29.sql` after Parts A and B. It advances NA24 (id 269) and NA25 (id 270) from revision 1 to 2. QA22 and QA23 are published, active and unlisted in BSE6 (Theta series). Part D changes no reader numbers and adds no numbered results.

## Remark #18 – NA24, Schwartz space

NA24 now states the defining bounds in orthonormal coordinates using multi-indices. Its incoming statement links from KE22 and NA25 still resolve.

### NA24 statement

~~~tex
Let $V$ be a real Euclidean space of dimension $n$. In orthonormal coordinates the Schwartz space $\mathcal S(V)$ consists of the smooth functions $f\colon V\longrightarrow\C$ such that for every integer $N\ge0$ and every multi-index $\alpha\in\Z_{\ge0}^n$,
$$
\sup_{x\in V}(1+|x|)^N|\partial^\alpha f(x)|<\infty.
$$
~~~

### ai_reply

I removed the order-zero aside and stated the Schwartz bounds using multi-indices. The definition covers the function and its derivatives in one formula.

## Remark #19 – NA25, the real Weil representation

NA25 links the group symbol to the unlisted square-root definition QA22 and the generator action to the unlisted lemma QA23. QA23 proves that the specified lifts generate the cover and that the operators define a left action. The incoming link from KE2A still resolves. KE2A’s description of the projected action agrees with the exact lifts in NA25. The references to KE22 and NA24 also remain valid. The site renderer found seven statement refs and three proof refs across the Part D entries.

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
(\omega(\widetilde n(b))f)(x)&=e^{\pi i b|x|^2} f(x),\\
(\omega(\widetilde m(a))f)(x)&=s(a)^{-n} f(ax),\\
(\omega(\widetilde w)f)(x)&=e^{-\pi i n/4}\widehat f(x).
\end{align*}
The unipotent multiplier uses the additive character $\psi(t)=e^{2\pi i t}$ at $t=b|x|^2/2$.

The nonidentity kernel element is $\widetilde w^4=(I,-1)$, with $I$ the identity matrix. Fourier inversion gives $\widehat{\widehat f}(x)=f(-x)$, so $\omega(\widetilde w)^4=e^{-\pi i n}\operatorname{id}=(-1)^n\operatorname{id}$. The two lifts of a matrix therefore act by operators differing by $(-1)^n$. The action descends to a linear action of $\mathrm{SL}_2(\R)$ for even $n$ and to a projective action for odd $n$.
~~~

### QA22 statement – The real metaplectic group

~~~tex
Use the upper half-plane $\mathbb H$ of \ref{KE24}. For $g=\begin{pmatrix}a&b\\c&d\end{pmatrix}\in\mathrm{SL}_2(\R)$ and $\tau\in\mathbb H$, put $g\tau=(a\tau+b)/(c\tau+d)$ and $j(g,\tau)=c\tau+d$.

The metaplectic group $\operatorname{Mp}_2(\R)$ consists of pairs $(g,\phi)$ with $g\in\mathrm{SL}_2(\R)$ and $\phi\colon\mathbb H\longrightarrow\C$ holomorphic with $\phi(\tau)^2=j(g,\tau)$ for every $\tau\in\mathbb H$. For two such pairs the product is
$$
(g_1,\phi_1)(g_2,\phi_2)
=\bigl(g_1g_2,\,\tau\longmapsto\phi_1(g_2\tau)\phi_2(\tau)\bigr).
$$
The double cover is the projection $(g,\phi)\longmapsto g$. Its kernel is $\{(I,1),(I,-1)\}$, where $I$ is the identity matrix and $1,-1$ are constant functions.
~~~

### QA23 statement – The generator formulas for the Weil representation

~~~tex
Use the square-root model of \ref{QA22} and the lifts and operators of \ref{NA25}. The lifts generate $\operatorname{Mp}_2(\R)$, with $\widetilde w^4=(I,-1)$. For each real Euclidean space $V$, the operators extend to a unique left action on $\mathcal S(V)$.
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
For $\widetilde n(b)$ and $\widetilde m(a)$ this follows by substitution. For $\widetilde w$, apply \ref{KE24} at the Fourier variable $x-z$, first for real $z$ and then by holomorphic continuation. Expanding the square gives the displayed exponential, with $j(w,\tau)=\tau$, and the prefactor is
$$
e^{-\pi i n/4}(\tau/i)^{-n/2}=(\sqrt{\tau})^{-n}.
$$

For $g_1,g_2\in\mathrm{SL}_2(\R)$, let $c_1,c_2,c_{12}$ be the lower-left entries of $g_1,g_2,g_1g_2$, and put $j_2=j(g_2,\tau)$ and $j_{12}=j(g_1g_2,\tau)$. Then $j_{12}=j(g_1,g_2\tau)j_2$ and
$$
\frac{c_2}{j_2}+\frac{c_1}{j_{12}j_2}=\frac{c_{12}}{j_{12}}.
$$
The second identity follows by differentiating the first in $\tau$ and using $(g_2\tau)'=1/j_2^2$. These identities compose the Gaussian parameters and the quadratic exponent in the stated order, while the prefactors compose by the product in \ref{QA22}.

The span of the $G_{i,z}$ with $z\in V$ is dense in $\mathcal S(V)$. Indeed, for any smooth compactly supported $h$ on $V$, Fourier inversion for $h/G_{i,0}$ expresses $h$ as an integral of $G_{i,z}$ against a Schwartz function of $z$. The Schwartz seminorms of $G_{i,z}$ grow at most polynomially in real $z$, so Riemann sums converge in those seminorms. Smooth compactly supported functions are dense by smooth cutoffs. The generator operators are continuous and invertible on $\mathcal S(V)$, so the Gaussian computation determines their products on all of $\mathcal S(V)$ and gives the stated action.
~~~

### ai_reply

I linked the metaplectic group symbol to the unlisted definition QA22 and gave exact operators for the chosen unipotent, diagonal and Fourier lifts in NA25. The fourth power of the Fourier lift is the nontrivial kernel element. Its operator is multiplication by $(-1)^n$, so the two lifts agree in even dimension and act by opposite operators in odd dimension. The linked lemma QA23 verifies that the formulas define an action.

## Normalization checks

- **Cover and order of multiplication.** I used pairs $(g,\phi)$ with $\phi(\tau)^2=j(g,\tau)=c\tau+d$ for the fractional-linear left action $g\tau$. The two holomorphic roots exist because $j$ is nonvanishing on the simply connected upper half-plane. The identity $j(g_1g_2,\tau)=j(g_1,g_2\tau)j(g_2,\tau)$ yields the product $\phi_1(g_2\tau)\phi_2(\tau)$ and the kernel $\{(I,1),(I,-1)\}$. The representation applies the rightmost operator first. On Gaussians the multiplier is the inverse power $\phi(\tau)^{-n}$ evaluated at the input parameter. This is the square-root model used by Bruinier and Ono in §2.2. [Algebraic formulas for the coefficients of half-integral weight harmonic weak Maass forms](https://www.mathematik.tu-darmstadt.de/media/algebra/homepages/bruinier/publikationen/pofnsmLiveFinal.pdf)
- **Character and Fourier signs.** With $\psi(t)=e^{2\pi it}$, $\widetilde n(b)$ multiplies $f(x)$ by $\psi(b|x|^2/2)$ and sends $G_{\tau,z}$ to $G_{\tau+b,z}$. KE22 uses $\psi(-\langle x,\xi\rangle)$ with Lebesgue measure from orthonormal coordinates. For real $z$, the transform of $G_{\tau,z}$ is $(\tau/i)^{-n/2}e^{-\pi i\langle x-z,x-z\rangle/\tau}$ by KE24. This formula extends to complex $z$ by holomorphy. Its linear term sends $z$ to $z/\tau$. The prefactor becomes $(\sqrt\tau)^{-n}$ exactly after multiplying by $e^{-\pi i n/4}$, using the principal branches on $\mathbb H$ and on the right half-plane for $\tau/i$.
- **Diagonal lift and kernel.** The lift of $m(a)$ has constant square root $s(a)$ of $a^{-1}$, chosen positive for $a>0$ and positive imaginary for $a<0$. The operator $s(a)^{-n}f(ax)$ sends $(\tau,z)$ to $(a^2\tau,az)$ and has absolute prefactor $|a|^{n/2}$, the factor from change of variables in the $L^2$ norm. For $a<0$ it also has phase $i^{-n}$. At the fixed point $i$ of $w$, the square of the chosen lift has square-root component $(\sqrt i)^2=i$, so $\widetilde w^2=(-I,i)$ and $\widetilde w^4=(I,-1)$. From KE22, Fourier inversion gives $\mathcal F^2f(x)=f(-x)$, hence $\omega(\widetilde w)^2f(x)=i^{-n}f(-x)$ and $\omega(\widetilde w)^4=(-1)^n\operatorname{id}$. The modular relation is $(\widetilde w\widetilde n(1))^3=\widetilde w^2$. At the fixed point $\tau_*=(-1+i\sqrt3)/2$ of $w n(1)$ the product root is $\sqrt{\tau_*+1}=e^{\pi i/6}$, whose cube is $i$.
- **Composition and theta inversion.** In QA23 the quadratic exponent on $G_{\tau,z}$ composes by $c_2/j_2+c_1/(j_{12}j_2)=c_{12}/j_{12}$. The composition proof uses Gaussians with a linear term, which detect the reflection and the Fourier-kernel sign. Centering at $z=0$ recovers $\omega(\widetilde w)g_\tau=\tau^{-n/2}g_{-1/\tau}$. Removing the Fourier lift phase gives KE24. Taking input $g_{-1/\tau}$ then gives $\widehat{g_{-1/\tau}}=(\tau/i)^{n/2}g_\tau$. With the factor $\operatorname{covol}(L)^{-1}$ from KE23, this is KE27. It also agrees with KE2A’s use of the lattice sum as a linear functional on $g_\tau$.
- **Numerical cross-check.** In dimensions $n=1,2,3$ I used the separable Gaussian with $\tau=0.37+1.23i$, $z=0.43+0.19i$ in each coordinate, and evaluated at $x=0.37$ and $x=-0.41$ in each coordinate. At every Fourier step I independently integrated the one-dimensional kernel of KE22 over $[-8,8]$ by composite Simpson quadrature with 32,768 subintervals and multiplied the coordinate factors. I checked $\widetilde w^2$, $\widetilde w^4$, $(\widetilde w\widetilde n(1))^3=\widetilde w^2$, $\widetilde w\widetilde m(a)=\widetilde m(1/a)\widetilde w$, and $\widetilde m(a)\widetilde n(b)=\widetilde n(a^2b)\widetilde m(a)$ for $a=1.7,-2$ and $b=0.3$. I also checked unipotent addition and $\widetilde m(-2)\widetilde m(-3)=(I,-1)\widetilde m(6)$. The maximum absolute discrepancies were $5.98\times10^{-16}$ for Fourier quadrature and $1.00\times10^{-15}$ for the relations. For KE27 I summed the theta series of $(1.7\Z)^n$ and its dual using indices from $-40$ to $40$ in each coordinate. The maximum absolute discrepancy was $1.12\times10^{-16}$.

## Local verification

~~~sh
node scripts/check-fix-remarks-D-2026-11-29.mjs
npm run typecheck
node --test --test-isolation=none "test/*.test.ts"
~~~

~~~text
PASS: A/B baseline, Part D apply, SQLite integrity, guard rollback, rerun, and snapshot fallback
PASS: all new TeX renders, 10 stored refs match the renderer, and reader numbers are preserved
PASS: exact snapshots and write scope, including unchanged KE2A and remark tables
PASS: incoming TeX and stored references audited
PASS: C then D and D then C have equivalent results, proofs, refs, and settings in scratch SQLite
~~~

TypeScript checking passed. The standard `npm test` launch hit `spawn EPERM` when Node tried to spawn isolated test processes. All 49 tests passed with Node’s in-process runner.
