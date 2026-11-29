-- Part G: editor remarks 29–33.
-- Baseline: backup-before-fix-remarks-EF-2026-11-29.sql, then Parts E and F.
-- Apply in one transaction. The editor handles remark replies separately.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision, section_id, position, listed) AS (VALUES
  (270, 'NA25', 2, 129, 10, 0), (274, 'QA23', 1, 129, 12, 0),
  (277, 'TA24', 1, 130, -1, 1), (279, 'UA22', 1, 130, 9, 0),
  (282, 'UA25', 1, 130, 12, 0), (258, 'KF26', 2, 130, 6, 1)
), new_tags(tag) AS (VALUES ('V222'), ('V223'), ('V224'), ('V225'))
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags JOIN new_tags USING (tag))
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id
      OR r.position IS NOT e.position OR r.listed IS NOT e.listed
      OR r.state IS NOT 'active' OR r.visibility IS NOT 'published'
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (SELECT 1 FROM results WHERE section_id = 130 AND position IN (6, 12) AND id NOT IN (258, 282))
  OR NOT EXISTS (SELECT 1 FROM proofs WHERE id = 189 AND result_id = 274 AND revision = 1 AND position = 1)
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'proof' AND entity_key = '189' AND revision > 1)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
      AND (s.revision <> 1 OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
      ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-G-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 22:00:00'
FROM results r WHERE r.id IN (270, 277, 279, 282);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-G-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 22:00:00'
FROM proofs p WHERE p.id = 189;

-- #29–#31 and #33: existing TeX and links.
WITH edits(id, statement_tex) AS (VALUES
  (270, 'Let $V$ be a real Euclidean space of dimension $n$ and use the \hyperref[NA24]{Schwartz space $\mathcal S(V)$}. Use the square-root model of \hyperref[QA22]{$\operatorname{Mp}_2(\R)$}. For $b\in\R$ and $a\in\R\setminus\{0\}$, put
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

The nonidentity kernel element is $\widetilde w^4=(I,-1)$, with $I$ the identity matrix. Fourier inversion gives $\widehat{\widehat f}(x)=f(-x)$, so $\omega(\widetilde w)^4=e^{-\pi i n}\operatorname{id}=(-1)^n\operatorname{id}$. The two lifts of a matrix therefore act by operators differing by $(-1)^n$. The action descends to a linear action of $\mathrm{SL}_2(\R)$ for even $n$ and to a projective action for odd $n$.'),
  (277, 'Conway and Sloane group the local lattice invariants of \ref{KF22} into a genus symbol. Its entries encode the isometry type over each $\Z_p$, using orthogonal pieces with scales that are powers of $p$. At $2$ the symbol also records parity and oddity data. See \href{https://doi.org/10.1007/978-1-4757-2016-7}{Conway and Sloane, Chapter 15} and \href{https://arxiv.org/abs/1511.04614}{Allcock, Gal and Mark for the $2$-adic rules}.

The class number of a genus is the number of lattice isometry classes it contains. For an even lattice $L$, put $V=L\otimes_\Z\mathbb Q$ and $L_p=L\otimes_\Z\Z_p$ for each prime $p$. Write $\mathbb A_f$ for the ring of finite adeles of $\mathbb Q$ and $V_{\mathbb A_f}=V\otimes_{\mathbb Q}\mathbb A_f$. The set of classes in the genus of $L$ is
$$
O(V)\backslash O(V_{\mathbb A_f})/\prod_p O(L_p).
$$
The Hasse–Minkowski theorem identifies the rational quadratic space of each lattice in the genus with $V$. An adelic isometry moves the local copies of $L$. Intersecting their product with the diagonal copy of $V$ gives a lattice in the genus. The left quotient identifies lattices related by a rational isometry, and the right quotient accounts for the stabilizers of the local lattices. See \cite{Cassels1978,Gross1999}.

For a negative fundamental discriminant $D$, proper classes of primitive positive definite binary forms correspond to ideal classes in the quadratic field $\mathbb Q(\sqrt D)$. Write $\mathrm{Cl}(D)$ for its ideal class group. Proper equivalence uses changes of basis of determinant $1$. Gauss''s genus theory identifies the genera with cosets of the square subgroup. If $t$ is the number of distinct prime divisors of $D$, then
$$
\#\bigl(\mathrm{Cl}(D)/\mathrm{Cl}(D)^2\bigr)=2^{t-1}.
$$
Reversing orientation inverts the ideal class and leaves its coset unchanged. See \href{https://www.wiley.com/en-gb/primes-of-the-form-x2-ny2-fermat-class-field-theory-and-complex-multiplication-2nd-edition-p-9781118400746}{Cox, Sections 2, 3 and 7}.

A connection with central simple algebras occurs for \hyperref[V222]{ternary lattices}. The even Clifford algebra of the associated rational quadratic space is a quaternion algebra over $\mathbb Q$, which is definite for a positive definite form. Its local ramification is determined by the local rational quadratic spaces. See \href{https://link.springer.com/chapter/10.1007/978-3-030-56694-4_22}{Voight, Chapter 22}.'),
  (279, 'Let $\mathcal G$ be a genus as in \ref{KF22} and let $L_1,\dots,L_h$ represent its isometry classes as in \ref{KF23}. The complex vector space $M(\mathcal G)$ of functions on the finite set $\mathcal G$ has the indicator functions of the classes as a basis, so $M(\mathcal G)\cong\C^{|\mathcal G|}$. Write $f(L_i)$ for $f([L_i])$.

In this setting these are the algebraic modular forms of trivial weight for the definite orthogonal group of the genus \cite{Gross1999}.'),
  (282, 'A seesaw consists of two \hyperref[V224]{dual reductive pairs} $(G,H'')$ and $(G'',H)$ in the same symplectic group, with $G\subseteq G''$ and $H\subseteq H''$. See \hyperref[V225]{the orthogonal and unitary examples}.

Let $f$ be a form on $H$ and $g$ a form on $G$. Use compatible covers or splittings and integration measures, and suppose the integrals converge absolutely. Let $\theta(f)$ be the lift from $H$ to $G''$, and $\theta^*(g)$ the lift from $G$ to $H''$ using the conjugate theta kernel. The kernels agree before conjugation when restricted to $G\times H$. Kudla''s identity is
$$
\langle\theta(f)|_G,g\rangle_G
=\langle f,\theta^*(g)|_H\rangle_H.
$$
Each pairing is the integral of the first form times the complex conjugate of the second over the corresponding automorphic quotient \cite[Section 1, equation (1.14)]{Kudla1984}.')
)
UPDATE results AS r SET
  statement_tex = e.statement_tex, statement_html_cache = NULL, revision = r.revision + 1,
  updated_at = '2026-11-29 22:00:00', updated_by = 'codex'
FROM edits e WHERE r.id = e.id;

UPDATE proofs SET
  body_tex = 'For $g=\begin{pmatrix}a&b\\c&d\end{pmatrix}\in\mathrm{SL}_2(\R)$ with $c=0$, write $g=m(a)n(b/a)$. For $c\ne0$, write $g=n(a/c)m(1/c)w n(d/c)$. In the square-root model, $\widetilde w^2=(-I,i)$: its square-root component is constant and its value at the fixed point $\tau=i$ is $(\sqrt i)^2=i$. Thus $\widetilde w^4=(I,-1)$, so the chosen lifts generate both lifts of every matrix.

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
The second identity follows by differentiating the first in $\tau$ and using $(g_2\tau)''=1/j_2^2$. These identities compose the Gaussian parameters and the quadratic exponent in the stated order, while the prefactors compose by the product in \ref{QA22}.

The span of the $G_{i,z}$ with $z\in V$ is dense in $\mathcal S(V)$. Indeed, for any smooth compactly supported $h$ on $V$, Fourier inversion for $h/G_{i,0}$ expresses $h$ as an integral of $G_{i,z}$ against a Schwartz function of $z$. The Schwartz seminorms of $G_{i,z}$ grow at most polynomially in real $z$, so Riemann sums converge in those seminorms. Smooth compactly supported functions are dense by smooth cutoffs. The generator operators are continuous and invertible on $\mathcal S(V)$, so the Gaussian computation determines their products on all of $\mathcal S(V)$ and gives the stated action.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 22:00:00', updated_by = 'codex'
WHERE id = 189;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('V222', 'result', '2026-11-29 22:00:00'),
  ('V223', 'result', '2026-11-29 22:00:00'),
  ('V224', 'result', '2026-11-29 22:00:00'),
  ('V225', 'result', '2026-11-29 22:00:00');

-- The reader and editor sort by (position, id), so the new IDs sort
-- directly after their anchors at the same position.
-- Append the two unlisted definitions.
WITH additions(tag, type, title, statement_tex, listed) AS (VALUES
  ('V222', 'definition', 'Ternary and quaternary quadratic spaces and lattices', 'A quadratic space is ternary if it has dimension $3$ and quaternary if it has dimension $4$. A quadratic lattice is ternary if it has rank $3$ and quaternary if it has rank $4$.', 0),
  ('V223', 'example', 'Siegel''s formula for discriminant $-23$', 'Use the genus $\mathcal G$ of \ref{KF28} with class representatives $L_1,L_2$. For each $i=1,2$ and integer $m\ge1$, count $r_{L_i}(m)=\#\{v\in L_i\mid Q_i(v)=m\}$ with $Q_i(v)=\langle v,v\rangle_{L_i}/2$ as in \ref{KE25}. We work out $m=6$. The two split primes $2$ and $3$ divide $6$, so both of their factors change from the generic Euler factor. The ramified factor at $23$ is also visible.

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

At $p=23$ use $u=2x+y$ and $4Q_1=u^2+23y^2$. For $m=6$ the equation modulo $23$ is $u^2\equiv24\equiv1$, so $u\equiv\pm1$ and $y$ is arbitrary. At every higher power $23^k$, each $y$ gives two roots of $u^2\equiv4m-23y^2$ by Hensel''s lemma. Thus $N_{23,k}(6)=2\cdot23^k$ and $\alpha_{23}(6)=2$. For all $1\le m\le8$ the same argument gives $\alpha_{23}(m)=1+\chi(m)$, with zero solutions when $4m$ is a nonsquare modulo $23$.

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
$$', 1),
  ('V224', 'definition', 'Dual reductive pairs', 'Let $W$ be a finite-dimensional symplectic space over a field of characteristic zero. A dual reductive pair in $\operatorname{Sp}(W)$ is a pair of algebraic subgroups $G,H$ acting reductively on $W$, with $G$ the full centralizer of $H$ in $\operatorname{Sp}(W)$ and $H$ the full centralizer of $G$ there.', 0),
  ('V225', 'example', 'Orthogonal and unitary dual pairs', 'For a nonzero nondegenerate real quadratic space $V$, the pair $(\mathrm O(V),\mathrm{SL}_2(\R))$ acts in $\operatorname{Sp}(V\otimes_\R\R^2)$. The alternating form on the tensor product is the quadratic space''s symmetric bilinear form times the determinant form on $\R^2$. The two groups act on their respective tensor factors. For positive definite $V$ this is the real pair behind the lattice theta series in \ref{KE25} and the lift in \ref{KF25}.

For the unitary setting, take the CM extension $E/E^+$ from \ref{KD22}, a nonzero Hermitian space $V$ over $E$, and a nonzero nondegenerate skew-Hermitian space $W$ over $E$. The trace to $E^+$ of the tensor product of their forms gives an alternating form on $V\otimes_E W$. The unitary groups $\mathrm U(V)$ and $\mathrm U(W)$ act on their respective tensor factors and form a dual reductive pair. A Hermitian form can be made skew-Hermitian by multiplying it by a nonzero scalar $\delta\in E$ with $\overline\delta=-\delta$, which preserves its unitary group \cite[Section 2]{Kudla1984}.

For a concrete unitary seesaw in the notation of \ref{UA25}, take an orthogonal sum $V=V_1\perp V_2$ with both summands nonzero. In the symplectic space $V\otimes_E W$, the two pairs are
\begin{align*}
(G,H'')&=(\mathrm U(V_1)\times\mathrm U(V_2),\mathrm U(W)\times\mathrm U(W)),\\
(G'',H)&=(\mathrm U(V),\mathrm U(W)).
\end{align*}
The first pair acts separately on $V_1\otimes_E W$ and $V_2\otimes_E W$. The inclusion $G\subseteq G''$ is block diagonal, and $H\subseteq H''$ is diagonal.

In the definite chain of \ref{KF29} and \ref{C4W2}, a step on the spaces denoted by $X_j$ in \cite[Section 4.1]{Zhang} has source $\mathrm U(X_j)$ and target $\mathrm U(X_{j+1})$. This gives a pair $(G,H'')=(\mathrm U(X_j),\mathrm U(X_{j+1}))$ of the unitary tensor-product type above, using a skew-Hermitian form on the target space.', 0)
), placement AS (
  SELECT section_id, position AS siegel_position,
         (SELECT position FROM results WHERE tag = 'UA25') AS seesaw_position,
         (SELECT max(position) FROM results WHERE section_id = anchor.section_id) AS last_position
  FROM results anchor WHERE tag = 'KF26'
), last_result AS (
  SELECT max(last_id) AS id FROM (
    SELECT coalesce(max(id), 0) AS last_id FROM results
    UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )
), numbered AS (
  SELECT *, row_number() OVER (ORDER BY tag) AS offset FROM additions
)
INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT last_result.id + n.offset, n.tag, n.type, n.title, n.statement_tex, NULL, placement.section_id,
       CASE n.tag
         WHEN 'V222' THEN placement.last_position + 1
         WHEN 'V223' THEN placement.siegel_position
         WHEN 'V224' THEN placement.last_position + 2
         WHEN 'V225' THEN placement.seesaw_position
       END,
       'published', 'active', n.listed, 1, '2026-11-29 22:00:00', '2026-11-29 22:00:00', 'codex', 'codex'
FROM numbered n CROSS JOIN placement CROSS JOIN last_result
ORDER BY n.offset;

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-G-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 22:00:00'
FROM results r WHERE r.id IN (270, 277, 279, 282) OR r.tag IN ('V222', 'V223', 'V224', 'V225');

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-G-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 22:00:00'
FROM proofs p WHERE p.id = 189;

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-G-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 22:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-G-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 22:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Targets checked with src/latex.ts renderTex and the baseline macros.
DELETE FROM refs
WHERE (source_proof_id IS NULL AND source_result_id IN (270, 277, 279, 282)) OR source_proof_id = 189;

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('NA25', 'NA24'), ('NA25', 'QA22'), ('NA25', 'QA23'), ('NA25', 'KE22'),
  ('TA24', 'KF22'), ('TA24', 'V222'),
  ('UA22', 'KF22'), ('UA22', 'KF23'),
  ('UA25', 'V224'), ('UA25', 'V225'),
  ('V223', 'KF28'), ('V223', 'KE25'), ('V223', 'KF26'), ('V223', 'UA23'),
  ('V225', 'KE25'), ('V225', 'KF25'), ('V225', 'KD22'), ('V225', 'UA25'), ('V225', 'KF29'), ('V225', 'C4W2')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;

INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (274, 189, 'NA25'), (274, 189, 'KE24'), (274, 189, 'QA22');
