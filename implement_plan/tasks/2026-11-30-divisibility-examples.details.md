# Worked examples for the divisibility lower bound

## Baseline and scope

The read-only `wrangler d1 export` reached the export step and returned exit 1 with `fetch failed` again on this rework pass. The checker verifies the patch in scratch SQLite using `backup-before-remarks-38-43-2026-11-30.sql` with the remarks 38–43 patch and reply script replayed. It uses the named live export when present and prints which baseline it used. Live baseline verification remains open. All patch applications were local and in memory. I found no `AGENTS.md` in the checkout or the accessible parent directories and followed the repository and author's writing conventions. [Writing conventions](../../docs/CONVENTIONS.md)

The patch adds the listed examples `Y22S`, `Y22T`, and `Y22U` at positions 2–4 of §2.3 (`Q7MK`). It appends the cross-reference sentence to `Q7MN` and moves `Q7MP`, `Q7MQ`, and `Q7MR` to positions 5–7. The reworked `Y22S` proof includes a local SVG through the renderer's `\includegraphics` command. [Grid-paper figure](../../public/static/figures/grid-paper-parallelogram.svg)

The fourth listed example, `Y22V`, goes at position 2 of §4.1 (`Y224`), between `Y22E` and `Y22F`. `Y22E` counts forced prime factors in an integer. `Y22V` gives that integer a geometric meaning as a determinant and obtains an upper size bound from the lengths of two lattice generators. `Y22F` then introduces the period lattices of the theta lifts. The adjacency supplies the link, and the patch carries forward `Y22F`'s revision-2 statement verbatim as it moves the result to position 3. Each of the four examples has one proof in its result's disclosure. The new rows use the default `unclear` understanding. On the tested baseline, the site's **Show drafts** toggle controls their visibility on section pages.

The SQL follows the transaction convention of the remarks patch. Its first statement rolls back the transaction on row, slot, tag, history, or reference drift in scope, including a newer revision of `Y22F`. The five existing result rows receive revision bumps and null statement caches. The new rows start at revision 1 with null caches. The patch records snapshots with the store's keys, preserves existing baseline snapshots, updates the affected reference edges, and sets `needs_rebuild` to `1` if necessary. The reconstructed baseline already had `needs_rebuild = 1`. The checker compared every table outside the patch's write scope, including the remark tables.

## Faithfulness to the local estimate

Adriazola supports the interpretation in terms of minor capacity in the local determinant calculation. In §9.3, equation (9.6) subtracts the number of available minors, `cap`, from the credit at an eligible odd Frobenius distance. Theorem 9.6(i), proof (C4) and Step 7, gives the mechanism. A fixed direction is added to each shifted column. Multilinearity and the vanishing of a determinant with proportional columns give degree at most one per minor in those shifts. A product therefore absorbs at most one shift per available minor. The first example computes that step in dimension two, and the second gives a toy coefficient with the same capacity subtraction. Lemma 11.36 relates the local capacities to the column counts of the weight shape, and Theorem 11.44 transfers the coefficient bounds to orbit bounds for the kernels of §7. [Adriazola, §§7, 9.3 and 11.7](../../docs/references/main.pdf)

The book's `Q7MN` uses $W=w_j(p_t(g))$, the archimedean weight from `C4W2` and Adriazola Proposition 18.7(iv) and Corollary 18.8. In §12.1, (12.2) uses that raw weight in the counting ramp, while (12.4) uses the adjusted capacity $\operatorname{cap}_j(s,e)=w_j(\pi_p(s,e))-\kappa_j+c_G$ and the adjusted numerator $a_s-2c_G$. Lemma 12.23 compares the two ramps. Theorem 12.27 bounds the counting shortfall under its hypotheses. Definition 18.9(K1) in §18.3 records $S-\Gamma$ and the index loss, which are the bounds used by `8JV2` and `Q7MP`. Section 13 integrates finite-place divisibility into the period-map comparison, including integrality in Lemma 13.20. Section 18.4 puts the counting shortfall among the seven comparison allowances in Proposition 18.14. The new text cites the local determinant argument and the adjusted capacity with these distinctions in mind. The outline's §§6 and 8 give the chain-level account of the divisibility gain and the counting error. [Adriazola, §§12.1, 12.5, 13, 18.2–18.4](../../docs/references/main.pdf) · [Outline, §§6 and 8](../../docs/references/GRH-natural-language-outline.pdf)

## Arithmetic

For the third example the ramp is summed over all integers $i\ge1$, with $p=3$, $\upsilon=81$, and $W=2$. At $i=1,2,3,4$ the contributions are $25,7,1,0$, and for $i\ge4$ they vanish. The total is **33**. The chat's **26** skipped $i=2$, where $81/9-2=7$. The definition in `8JU9` has an outer sum over all $i\ge1$ with a class indicator and logarithmic weight on actual count contributions. Its indicator selects odd powers at unramified inert primes, as in Adriazola (12.2). The example sums the ramp itself across all powers before any class test or logarithmic weighting. The second example's coefficient is $243+810+270=1323=27\cdot49$, so its $3$-adic valuation is exactly $3$. [Adriazola, (3.10) and (12.2)](../../docs/references/main.pdf)

## Full TeX

The entries below are in their resulting section order, with the existing TeX of the moved results included for review.

### `Q7MN`

**Title**

```tex
From a factorial to a lattice
```


**Statement**

```tex
Fix data at a real cutoff $x$ as in \ref{C4S2} and \ref{C4W2}, and fix any $u_0\in A_0$ from \ref{8JVE}. The chain consists of $m$ successive theta lifts, where $m\ge1$ is an integer. Each lift maps automorphic forms on a definite unitary group to forms on one of larger rank. Its theta kernel gives the map by a \hyperref[KF25]{weighted sum over lattice classes}. At the top, $R$ is the lattice of integral automorphic forms with its Hermitian norms. Its \hyperref[KB22]{slope} $\mu(R)\in\R$ is the arithmetic degree per rank in the chosen normalization, a normalized negative logarithm of covolume with a field-dependent correction. As with $\ln|N|$ in \ref{WJQV}, the logarithm lets finite-place indices and size estimates enter additively. The period maps take values in the \hyperref[KA26]{dual} $R^\vee$, whose slope is \hyperref[KB24]{$-\mu(R)$}. The slopes and period-map heights enter the comparison and cancel, leaving the total logarithmic divisibility gain $\Gamma$ at the inert primes as the common quantity between the two bounds. See \cite[Sections 7, 13.1 and 18.3]{Adriazola}.

Use the \hyperref[8JU9]{weighted count and main term} $S(t,\upsilon,w)$ and $M(\upsilon,w)$. Write $w_j=w_{u_0,j}$ from \ref{C4W2}. For any $t\in T$, integer $1\le j\le m$ and counted class $g\notin\Phi$, put $W=w_j(p_t(g))>0$. For a prime $p$ and an integer $i\ge1$, the summand contains $W$ times the \hyperref[8JF7]{Chapter 1 ramp} at cutoff $\upsilon_t/W$:
\[
\left(\frac{\upsilon_t}{p^i}-W\right)_+
=W\left(\frac{\upsilon_t/W}{p^i}-1\right)_+ .
\]
At the large-weight labels of \ref{8JVK}, $W$ is close to $b=\exp(x^\varepsilon)$ and $\upsilon_t$ is close to $xb$. There are $h=|T|$ translates, $m$ levels and $h_2=|T_2|$ such labels at each level, with $\delta_2=h_2/n$ and $n=|A|$ as in \ref{8JVE}. The factor $2$ in the count compensates for counting only half the class group and gives the Fourier coefficient $1/f$, where $f=|\Phi|=2n$. The large labels therefore occupy a fraction $h_2/f=\delta_2/2$ of that half. The comparison scale in \ref{8JVF} and \ref{8JUD} is
\[
B=Q\delta_2/2>0,\qquad Q=hmb .
\]
Define the real totals for the fixed shift by
\begin{align*}
S_*&=\sum_{t\in T}\sum_{j=1}^m S(t,\upsilon_t,w_j),\\
M_*&=\sum_{t\in T}\sum_{j=1}^m \Re M(\upsilon_t,w_j).
\end{align*}
For the template of \ref{WJQV}, take $T_{\rm cmp}(x)=S_*/B$ and $M_{\rm cmp}(x)=M_*/B$. Thus $S_*$ plays the role of $B\,T_{\rm cmp}$, $\Gamma$ the role of $\ln|N|$ after the slope comparison, and $M_*$ the role of $B\,M_{\rm cmp}$. The main-term identity in \ref{8JUC} accounts for $M_*$ on the size side.

See \ref{Y22S}, \ref{Y22T}, and \ref{Y22U} for three computations illustrating the ramp.
```

### `Y22S`

**Title**

```tex
A parallelogram on grid paper
```


**Statement**

```tex
Let $X=(1,0)$, $Y=(0,1)$ and $u=(1,1)$ in $\mathbb R^2$. For any real $s,t$, the parallelogram spanned by $X+s u$ and $Y+t u$ has oriented area
$$
\det(X+s u,\,Y+t u)=1+s+t .
$$
```


**Proof**

```tex
Draw the unit square spanned by $X$ and $Y$ from the origin. Keep both tails at the origin and move the tips along the same direction $u$, by $s u$ and $t u$ respectively. Complete the parallelogram on the two new arrows. The dashed arrows show the two shifts for $s=t=1$.

\begin{center}
The unit square and the shifted parallelogram at $s=t=1$
\end{center}
\includegraphics[width=0.58\textwidth, alt=The unit square and shifted parallelogram. Dashed arrows move both tips one unit right and one unit up.]{/static/figures/grid-paper-parallelogram.svg}

By multilinearity,
\begin{align*}
\det(X+s u,\,Y+t u)
 &=\det(X,Y)+s\det(u,Y)+t\det(X,u)\\
 &\quad+s\cdot t\,\det(u,u).
\end{align*}
The first three determinants are $1$. The mixed term vanishes because $\det(u,u)=0$. In the drawing the new arrows are $(2,1)$ and $(1,2)$, and their oriented area is $3=1+1+1$. The local argument in \cite[Theorem 9.6, proof, (C4)]{Adriazola} uses the same multilinearity to bound each minor's total degree in shifts along a fixed direction by one.
```

### `Y22T`

**Title**

```tex
Forced factors of $3$.
```


**Statement**

```tex
Let $z$ be an indeterminate. The coefficient of $z^5$ in $(1+3z)^5(1+z)^2$ is $1323$ and has $3$-adic valuation $3$.
```


**Proof**

```tex
The two factors $1+z$ model two minors. Together they supply at most two of the five copies of $z$, so at least three come from factors $1+3z$. Each carries a factor of $3$, giving divisibility by $3^{5-2}=27$. Taking zero, one, or two copies of $z$ from $(1+z)^2$ gives the coefficient
\begin{align*}
&3^5+2\binom54 3^4+\binom53 3^3\\
&\qquad=243+810+270=1323=27\cdot49 .
\end{align*}
The factor $49$ is prime to $3$.
```

### `Y22U`

**Title**

```tex
The count at budget $81$.
```


**Statement**

```tex
Use the positive part from \ref{8JU9}. For $p=3$, $\upsilon=81$, and $W=2$, the sum of the ramps from \ref{Q7MN} over all integers $i\ge1$ is
$$
\sum_{i\ge1}\left(\frac{81}{3^i}-2\right)_+=33 .
$$
```


**Proof**

```tex
For $i\ge4$ one has $81/3^i\le1$, so all terms after $i=3$ are zero. The first four scales give
\begin{align*}
&\left(\frac{81}{3}-2\right)_++\left(\frac{81}{9}-2\right)_+
 +\left(\frac{81}{27}-2\right)_++\left(\frac{81}{81}-2\right)_+\\
&\qquad=25+7+1+0=33 .
\end{align*}
The local valuation bound uses an adjusted archimedean weight for the capacity of the minors \cite[Section 12.1, (12.4), and Lemma 12.23]{Adriazola}. As in the toy model \ref{Y22T}, of the $\upsilon/p^i$ units available here at scale $p^i$, at most $W$ can be absorbed and the rest are forced.
```

### `Q7MP`

**Title**

```tex
Black box A. The divisibility lower bound
```


**Statement**

```tex
Assume the inputs of \ref{C4S2}, and use the data and notation of \ref{Q7MN} at any point $x\ge x_{\rm div}(\psi,\varepsilon)$ of an admissible window, with $x_{\rm div}$ from \ref{8JUA}. Use the nonnegative error exponent $e_L$ and the index loss $I$ of \ref{8JV2}. The chain record supplies a constant $C>0$, uniform in $x$ and $u_0$ for fixed $\psi,\varepsilon$, with
\[
L_{\rm div}=C Q x^{e_L\varepsilon},\qquad
S_*-L_{\rm div}\le\Gamma,\qquad 0\le I\le L_{\rm div}.
\]
```


**Proof**

```tex
These are the two finite-place estimates in \ref{8JV2}, supplied by \cite[Definition 18.9(K1) and Hypotheses 17.11 and 18.10]{Adriazola} through \ref{C4S2}. The cohomological input is recorded in \ref{8JU8}, and \ref{8JUA} uses the estimates in the comparison.
```

### `Q7MQ`

**Title**

```tex
Black box B. The size upper bound
```


**Statement**

```tex
Use the same hypotheses, data and constant $C$ as in \ref{Q7MP}. Use the nonnegative exponent $e_D$ and $h_u,L,D_u,\upsilon,\Lambda_{\upsilon},B_0,N_c$ from \ref{8JV2}. For every auxiliary prime $T_u$ of the chain record, the size inequality in the dual-lattice convention of \cite[Definition 18.9(K4)]{Adriazola} is
\begin{align*}
\mu(R^\vee)+h_u-L
&\le D_u+C h\upsilon\Lambda_{\upsilon}\\
&\quad+C m(B_0+N_c)x^{e_D\varepsilon}.
\end{align*}

After matching the main term, the upper bound is
\[
\Gamma\le M_*+L_{\rm size}.
\]
Here $L_{\rm size}=e_2+e_3+e_4+e_5+A_*e_6+e_7\ge0$ in the accounting notation of \cite[Sections 3.1 and 18.5--18.6]{Adriazola}, with $A_*=\sum_{t\in T}\upsilon_t$ as in \ref{8JUC}. With $\mathcal B$ from \ref{8JUA},
\[
L_{\rm div}+L_{\rm size}
\le x^{(e_D+e_L+3)\varepsilon}\mathcal B .
\]
```


**Proof**

```tex
The size input of \ref{8JV2} is \cite[Definition 18.9(K4)]{Adriazola} for the record supplied by \ref{C4S2} under \cite[Hypotheses 17.11 and 18.10]{Adriazola}. The comparison in \ref{8JUA} follows \cite[Section 3.1, (A2)--(A7)]{Adriazola}, with the main-term cancellation written in \ref{8JUC}. The total error is bounded in \cite[Section 18.6, Theorem A(ii)]{Adriazola}.

The appendix result \ref{KC28} shows how a lower bound of this kind for a mean slope is proved.
```

### `Q7MR`

**Title**

```tex
The normalized lattice comparison
```


**Statement**

```tex
Under the hypotheses of \ref{Q7MP} and \ref{Q7MQ}, the count and main term of \ref{Q7MN} satisfy
\[
T_{\rm cmp}(x)-M_{\rm cmp}(x)
=\frac{\Delta_{u_0}}{B}
\le\frac{L_{\rm div}+L_{\rm size}}{B},
\]
where $\Delta_{u_0}$ is the centered sum of \ref{8JVF}.
```


**Proof**

```tex
\begin{alignat*}{2}
S_*-L_{\rm div}&\le\Gamma &&\qquad\text{(a)}\\
                &\le M_*+L_{\rm size}. &&\qquad\text{(b)}
\end{alignat*}
\begin{enumerate}
\item[(a)] The divisibility estimate of \ref{Q7MP}.
\item[(b)] The matched size estimate of \ref{Q7MQ}.
\end{enumerate}
Subtract $M_*$ and divide by $B>0$, using $\Delta_{u_0}=S_*-M_*$ from \ref{8JVF}.

The lower bound for $\delta_2$ in \ref{8JUG} gives $L_{\rm div}/B\le2C x^{(e_L+1)\varepsilon}$. In the size allowance, the first and third terms of $\mathcal B/Q$ give the scales $x/m$ and $m$, up to factors $x^{O(\varepsilon)}$. The second and fourth terms are bounded by the same allowance by \ref{8JUG}. Thus $L_{\rm size}/B\ll_{\psi,\varepsilon} x^{O(\varepsilon)}(x/m+m)$, which is $x^{1/2+O(\varepsilon)}$ at the scale $m$ in \ref{8JUG}. The uniform estimate of \ref{8JUA} passes to the average in \ref{8JUF}. The Fourier comparison of \ref{8JUD} then gives the Chapter 1 interval estimate in \ref{8JVJ}.
```

### `Y22V`

**Title**

```tex
Two vectors on grid paper
```

**Statement**

```tex
Let $v=(1,1)$ and $w=(1,7)$ in $\mathbb Z^2$, and put $L=\mathbb Z v+\mathbb Z w$. The covolume of $L$ is $|\det(v,w)|=6$, and
$$
6\mid\det(v,w),\qquad \ln 2+\ln 3\le\ln|\det(v,w)|\le\ln 10 .
$$
```

**Proof**

```tex
For each $p\in\{2,3\}$, the vectors satisfy $v\equiv w\pmod p$, so the two columns of the determinant agree modulo $p$. Thus $6\mid\det(v,w)$. The covolume of $L$ is
$$
|\det(v,w)|=|1\cdot7-1\cdot1|=6 .
$$
The determinant is a nonzero integer, so the divisibility gives $|\det(v,w)|\ge6$. By Hadamard's inequality, with Euclidean norms,
$$
|\det(v,w)|\le |v|\cdot|w|=\sqrt{2}\cdot\sqrt{50}=10 .
$$
Taking logarithms gives the bounds. Each prime $p$ forced by a congruence contributes $\ln p$ to the lower bound, and the lengths of the lattice generators bound the total. Collinear vectors give determinant zero, so there is no logarithmic bound in that case.
```

### `Y22F`

**Title**

```tex
From integers to lattices
```

**Statement**

```tex
In place of the integer $D$ in \ref{Y22E}, use the period lattices of a chain of \hyperref[KF25]{theta lifts}. The lower and upper estimates in \ref{Y22N} and \ref{Y22P} compare the same logarithmic gain $\Gamma$. The size side has the main term by \ref{8JUC}. The combined comparison \ref{8JUA} bounds the centered count by the error allowances of \ref{Y22Q}, estimated in \ref{Y22R}.
```

## Verification

Headless Chromium checked 17 displays using the site and KaTeX styles in a 680 px text column. All fit without horizontal scrolling. The SVG loaded at 380 × 332 px inside the proof, and the screenshot showed both shapes, the vector labels and the two dashed shifts.

### `node scripts/check-divisibility-examples-2026-11-30.mjs`

Exit 0.

```
Baseline: local pre-remarks backup with remarks 38–43 and replies replayed (live export unavailable)
PASS: §2.3 listed outline — Q7MN Y22S Y22T Y22U Q7MP Q7MQ Q7MR
PASS: §4.1 listed outline — Y22E Y22V Y22F
PASS: renderTex on 17 fields, 20 rebuilt edges, bibliography, figure and folded proofs
PASS: exact write scope, 5 revised results, 4 added results and 4 added proofs, 13 snapshots, caches and remarks
PASS: SQLite integrity, guard rollback on rerun and drift, and rebuild-flag update
```

### `npm test`

Exit 0, 52 passed.

```
> grh-notes@0.1.0 test
> node --test "test/*.test.ts"

✔ production without a (long enough) password fails closed (27.5218ms)
✔ dev bypass only on localhost (0.4973ms)
✔ password check (9.3285ms)
✔ valid session is accepted; missing, forged, expired or old-password sessions are rejected (4.456ms)
✔ tags avoid 0 O 1 I L; aliases never look like tags (14.1858ms)
✔ Motivation is a result type with a display name (0.7604ms)
✔ appendices are numbered independently and follow ordinary chapters (0.6459ms)
✔ macros: renewcommand of built-ins, multi-line, errors isolated (6.9968ms)
✔ macros build (2.742ms)
✔ text mode (3.0878ms)
✔ display math and environments (3.7796ms)
✔ math errors become warnings (0.5929ms)
✔ alias rewriting (2.0567ms)
✔ bibliography (0.3746ms)
✔ commands named like Object.prototype members do not crash (0.6914ms)
✔ placeholder characters in the source are stripped (0.4061ms)
✔ javascript urls are not linked (1.4296ms)
✔ hyperref links its own text; aliases in it are rewritten (13.9738ms)
✔ includegraphics: local figures only, width and alt options (1.1957ms)
✔ inline math keeps touching punctuation on its line (1.2584ms)
✔ splitMacroDefs preserves supported definitions and their original comments (1.7982ms)
✔ splitMacroDefs splits same-line definitions only at the top level (0.3529ms)
✔ macrosUsed follows transitive dependencies in source order (0.5397ms)
✔ macrosUsed ignores TeX comments and keeps commands after an escaped percent (0.2984ms)
✔ buildPrompt omits a blank question and unused macro definitions (0.4867ms)
✔ buildPrompt includes citations, used macros, and the trimmed question (0.241ms)
✔ migration preserves the legacy proof note and proof saves leave its column alone (49.1261ms)
✔ thread migration backfills first notes and non-empty replies with their original timestamps (21.0661ms)
✔ appending reopens done and closed remarks and deletion removes messages with foreign keys disabled (20.8248ms)
✔ remarks use current field sources and retain lost anchors after edits or proof deletion (19.4545ms)
✔ remark updates validate fields, are partial, and allow editor close and reopen (22.791ms)
✔ remark routes require editor auth and public readers never query or render remarks (46.0206ms)
✔ parking preserves status and thread, while sending and replying reopen parked remarks (21.0432ms)
✔ overview filters parked remarks and shows their collapsed action menu (18.9777ms)
✔ export excludes parked remarks and both outcome commands leave parked threads alone (24.7968ms)
✔ overview prioritizes both AI outcomes and shows only the latest message, with follow-up actions (17.8423ms)
✔ public footer links to the matching editor for result, section and chapter tags (19.4503ms)
✔ contextual editor links keep their destinations through login (34.167ms)
✔ login restricts next destinations to same-site paths (20.599ms)
✔ editor navigation includes unlisted results and crosses chapter boundaries (22.9957ms)
✔ whole-section view renders drafts, KaTeX and editor blocks behind authentication (38.4316ms)
✔ inline saves update only the selected TeX, refresh rendering and reject stale revisions (29.9851ms)
✔ unclear renders a block with math, paragraphs, lists and public references (13.8736ms)
✔ an unfinished unclear environment keeps its note out of public output (0.4396ms)
✔ removing the draft note preserves a bracketed start to its body (1.165ms)
✔ section folds and contents hide drafts without changing result numbers (2.3984ms)
✔ chapter and section introductions fold in page views and stay open in knowls (1.106ms)
✔ result pages and knowls show the statement while draft proofs stay folded (0.4357ms)
✔ result pages keep the context link for visible results (0.2442ms)
✔ reader opens cached unclear blocks at serve time with folding off (1.0357ms)
✔ proof-part paragraphs around an unclear block remain separate (1.3899ms)
✔ the store rejects invalid result, proof and dashboard understanding levels (1.1313ms)
ℹ tests 52
ℹ suites 0
ℹ pass 52
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1609.2256
```
