-- Editor remarks 6–11: saturation, the hexagonal lattice, and slope filtrations.
-- Baseline: backup-before-remark-threads-2026-11-29.sql.
-- Apply in one transaction. The editor handles ai_remarks separately.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision, position) AS (VALUES
  (215, 'KA25', 2, 3), (218, 'KA24', 2, 6), (261, 'KA28', 1, 7),
  (226, 'KB29', 1, 8), (227, 'KB27', 1, 9), (228, 'KB2C', 1, 10),
  (230, 'KB2E', 1, 12), (251, 'KE28', 1, 7),
  (234, 'KC27', 1, 4), (235, 'KC28', 1, 5), (236, 'KC29', 1, 6)
), new_tags(tag) AS (VALUES ('MA22'), ('MA23'), ('MA24'), ('MA25'), ('MA26'))
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags JOIN new_tags USING (tag))
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.position IS NOT e.position
      OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
                 AND revision > e.revision)
  )
  OR EXISTS (
    SELECT 1 FROM results r JOIN results anchor ON anchor.tag = 'KC27'
    WHERE r.section_id = anchor.section_id AND r.id NOT IN (234, 235, 236)
      AND r.position BETWEEN anchor.position AND anchor.position + 3
  )
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
    AND (s.revision <> 1 OR EXISTS (
      SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
    ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-A-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 16:00:00'
FROM results r WHERE r.id IN (215, 218, 261, 226, 227, 228, 230, 251, 234, 235, 236);

-- #6: an independent example and a separate equivalence with proof.
UPDATE results SET
  statement_tex = 'Let $L$ be a Euclidean lattice as in \ref{KA22}. A sublattice $L''\subset L$ is a subgroup with the restricted inner product on $L''_\R$. It is \hyperref[KA28]{saturated} if $L''=L\cap L''_\R$. Equivalently, \hyperref[MA22]{$L/L''$ is torsion-free}.

For any saturated sublattice $L''$, the quotient lattice $L/L''$ has the inner product induced by orthogonal projection
$$
\pi\colon L_\R\longrightarrow (L''_\R)^\perp,\qquad x\longmapsto\pi(x).
$$
For any $x\in L$, the quotient norm $|x+L''|=|\pi(x)|$ is the distance from $x$ to $L''_\R$.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 215;

UPDATE results SET
  title = 'Saturation in $\Z$',
  statement_tex = 'Equip $\Z\subset\R$ with the standard inner product. The rank-one sublattice $2\Z$ has real span $\R$. The integer $1$ lies in $\Z\cap\R$ and outside $2\Z$, so $2\Z$ fails the saturation condition of \ref{KA25}. The class of $1$ in $\Z/2\Z$ has order $2$.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 261;

-- #7: use the unit-length Eisenstein basis and propagate its normalization.
UPDATE results SET
  title = 'The hexagonal lattice $\Z[\zeta_3]$',
  statement_tex = 'Take $\Lambda=\Z[\zeta_3]=\Z\cdot1\oplus\Z\cdot\zeta_3$, with $\zeta_3=-\tfrac12+i\tfrac{\sqrt3}{2}$. Equip $\C=\R^2$ with the standard real inner product $\langle z,w\rangle=\Re(z\overline w)$. The basis vectors have norm $1$, and $\langle 1,\zeta_3\rangle=-\tfrac12$.

\begin{center}
A fundamental parallelogram of $\Lambda$ with area $\sqrt3/2$
\end{center}
\includegraphics[width=1, alt=Hexagonal lattice points with arrows for 1 and zeta 3 and the fundamental parallelogram shaded]{/static/figures/hexagonal-lattice-zeta3.svg}

The Gram matrices of the basis and its dual basis are
$$
G=\begin{pmatrix}1&-\tfrac12\\-\tfrac12&1\end{pmatrix},\qquad
G^{-1}=\frac43\begin{pmatrix}1&\tfrac12\\\tfrac12&1\end{pmatrix}.
$$
The covolume is $(\det G)^{1/2}=\sqrt3/2$, also the height of the shaded parallelogram with base $1$. By \ref{KA27}(iii) the dual $\Lambda^\vee$ has covolume $2/\sqrt3$. The sublattice $2\Lambda$ has index $4$ and covolume $2\sqrt3$ by \ref{KA27}(i).

The sublattice $\Z\cdot1$ is saturated and has covolume $1$. The class of $\zeta_3$ generates the quotient, and its norm is the distance $\sqrt3/2$ from $\zeta_3$ to the real axis. The product of the two covolumes is $1\cdot\sqrt3/2=\sqrt3/2$, as in \ref{KA27}(ii).',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 218;

UPDATE results SET
  title = 'Two orthogonal vectors and the hexagonal lattice',
  statement_tex = 'Let $L=\Z e_1\oplus\Z e_2$ with $e_1,e_2$ orthogonal and lengths $0<a=|e_1|\le b=|e_2|$. Its slope is $\mu(L)=-\tfrac12\ln(ab)$. Any primitive vector $xe_1+ye_2$ with integers $x,y$ and $y\ne0$ has norm at least $b$. For $a<b$ this makes $\Z e_1$ the first nonzero piece of the filtration in \ref{KB27}. The two slopes are $-\ln a>-\ln b$, with $\mu_{\max}(L)=-\ln a$ and $\mu_{\min}(L)=-\ln b$. For $a=b$, the lattice is semistable.

The lattice $\Lambda=\Z[\zeta_3]$ of \ref{KA24} has slope $\mu(\Lambda)=-\tfrac12\ln(\sqrt3/2)>0$. For any integers $x,y$ with $(x,y)\ne(0,0)$, the squared norm of $x+y\zeta_3$ is the positive integer $x^2-xy+y^2$. Every nonzero vector therefore has norm at least $1$, and every rank-one sublattice has slope at most $0$. Thus $\Lambda$ is semistable.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 230;

UPDATE results SET
  title = 'Theta series of $\Z^n$ and the hexagonal lattice',
  statement_tex = 'For the standard lattice $\Z$, put $\theta(\tau)=\theta_\Z(\tau)=\sum_{k\in\Z}e^{\pi i k^2\tau}$. Its dual is itself and its covolume is one, so \ref{KE27} gives $\theta(-1/\tau)=(\tau/i)^{1/2}\theta(\tau)$. For any integer $n\ge1$, $\theta_{\Z^n}=\theta^n$. The coefficient of $t^m$ for $t=e^{\pi i\tau}$ and integer $m\ge0$ counts representations of $m$ as a sum of $n$ squares. For $n=2$ the coefficients from $m=0$ to $m=9$ are $1,4,4,0,4,8,0,0,4,4$.

For the lattice $\Lambda=\Z[\zeta_3]$ of \ref{KA24}, the vector $a+b\zeta_3$ for integers $a,b$ has squared norm $a^2-ab+b^2$. This gives
$$
\theta_\Lambda(\tau)=1+6t+6t^3+6t^4+12t^7+6t^9+O(t^{10}).
$$
Scaling by $\sqrt2$ doubles the squared norms, so the even lattice $\sqrt2\Lambda$ has the same expansion in $q=e^{2\pi i\tau}$ instead of $t$.

Using the covolume $\sqrt3/2$ of \ref{KA24} in \ref{KE27} gives
$$
\theta_\Lambda(-1/\tau)=(\tau/i)\,\frac{2}{\sqrt3}\,\theta_{\Lambda^\vee}(\tau).
$$',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 251;

-- #8–#10: link the examples from the terms or claims they illustrate.
UPDATE results SET
  statement_tex = 'Let $L$ be a Euclidean lattice of rank $n\ge1$, with maximal slope as in \ref{KB25}. There is a \hyperref[MA23]{unique saturated sublattice} $L_{\rm des}$ of slope $\mu_{\max}(L)$ that contains every saturated sublattice of this slope.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 226;

UPDATE results SET
  statement_tex = 'Let $L$ be a Euclidean lattice of rank $n\ge1$. Put $L_0=0$. For each integer $i\ge0$ with $L_i\ne L$, let $L_{i+1}$ be the preimage in $L$ of $(L/L_i)_{\rm des}$ from \ref{KB29}. Write $k$ for the terminal index.
\begin{enumerate}
\item[(i)] The chain $0=L_0\subsetneq\cdots\subsetneq L_k=L$ consists of saturated sublattices. The successive quotients are semistable and
$$
\mu(L_1/L_0)>\cdots>\mu(L_k/L_{k-1}).
$$
\item[(ii)] The extremal slopes are $\mu_{\max}(L)=\mu(L_1)$ and $\mu_{\min}(L)=\mu(L/L_{k-1})$.
\item[(iii)] For every integer $1\le i\le k$, the same construction gives $L_0,\dots,L_i$ for $L_i$ and $(L_j/L_i)_{i\le j\le k}$ for $L/L_i$. The filtration of the zero lattice consists of $0$ alone.
\end{enumerate}
This chain is the \hyperref[MA24]{Harder–Narasimhan filtration} \cite{Stuhler1976,Grayson1984}. See \ref{KB2E}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 227;

UPDATE results SET
  statement_tex = 'For a Euclidean lattice $L$ of rank $n\ge1$, use $L_0,\dots,L_k$ from \ref{KB27}. The Harder–Narasimhan slopes $\mu_1(L)\ge\cdots\ge\mu_n(L)$ list each $\mu(L_i/L_{i-1})$ with multiplicity $\operatorname{rk}(L_i/L_{i-1})$, for integers $1\le i\le k$.

For any real $t$, put \hyperref[MA25]{$L_{\ge t}$} equal to $L_i$ for the largest integer $1\le i\le k$ with $\mu(L_i/L_{i-1})\ge t$. If there is no such $i$, put $L_{\ge t}=0$.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 228;

-- #11: open a slot immediately before KC27, keeping the section in order.
UPDATE results SET
  position = position + 1, statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id IN (235, 236);

UPDATE results SET
  statement_tex = 'Let $H$ be a real inner product space of dimension $D\ge1$. Fix an integer $k\ge1$. For each integer $1\le i\le k$, take an integer $r_i\ge1$ and a linear map $B_i\colon\R^{r_i}\longrightarrow H$, where $\R^{r_i}$ has its standard inner product. Put $R=\sum_{i=1}^k r_i$.

Choose positive real weights $\gamma_i$ for $1\le i\le k$. Write $B_i^*$ for the adjoint of $B_i$. Define the operator $K_i$ on the $i$th domain and the operator $Q$ on the common target by
$$
K_i=\gamma_i B_i^*B_i,\qquad Q=\sum_{i=1}^k\gamma_i B_iB_i^*.
$$
Write $I$ for the identity on the space in question. For a linear map $A$ between finite-dimensional real inner product spaces, put $\|A\|_{\rm HS}^2=\operatorname{tr}(A^*A)$, its squared Hilbert–Schmidt norm.

Assume that reals $0\le e\le\tfrac14$ and $\eta\ge0$ satisfy
\begin{align*}
\sum_{i=1}^k\|K_i-I\|_{\rm HS}^2 &\le eR,\\
\operatorname{tr}(Q^2)&\le (1+\eta)(\operatorname{tr}Q)^2/D.
\end{align*}
For any real $\kappa\ge0$ and any choice of subspaces $E_i\subset\R^{r_i}$ for $1\le i\le k$ with $\sum_{i=1}^k\operatorname{codim} E_i\le\kappa R$, one has
$$
\operatorname{codim}_H\sum_{i=1}^k B_iE_i
\le(\eta+4\kappa+4\sqrt{\kappa e})D.
$$
This is the real case of the estimate in \cite[Lemma 4.2]{Zhang}.',
  position = position + 1, statement_html_cache = NULL, revision = revision + 1,
  updated_at = '2026-11-29 16:00:00', updated_by = 'codex'
WHERE id = 234;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('MA22', 'result', '2026-11-29 16:00:00'),
  ('MA23', 'result', '2026-11-29 16:00:00'),
  ('MA24', 'result', '2026-11-29 16:00:00'),
  ('MA25', 'result', '2026-11-29 16:00:00'),
  ('MA26', 'result', '2026-11-29 16:00:00');

WITH new_results(tag, parent_tag, type, title, statement_tex, listed) AS (VALUES
  ('MA22', 'KA25', 'lemma', 'Saturation and torsion',
   'Let $L''$ be any sublattice of a Euclidean lattice $L$. Then $L''$ is saturated in the sense of \ref{KA25} if and only if the abelian group $L/L''$ is torsion-free.', 0),
  ('MA23', 'KB29', 'example', 'Maximal sublattices and minimal quotients',
   'Let $e_1,e_2$ be the standard orthonormal basis of $\R^2$ and take $L=\Z e_1\oplus\Z(3e_2)$. The saturated line $\Z e_1$ has slope $0$. Any other saturated line has a generator with nonzero second coordinate and norm at least $3$, so its slope is at most $-\ln3$. The whole lattice has slope $-\tfrac12\ln3$. Hence $L_{\rm des}=\Z e_1$ in \ref{KB29}.

Simply minimizing the slopes of sublattices gives no minimum even in this $L$. For each integer $m\ge1$, the vector $m e_1+3e_2$ extends to a basis with $e_1$. Its saturated line has slope $-\tfrac12\ln(m^2+9)$, which tends to $-\infty$.

The minimum in \ref{KB25} is taken over quotients. In the standard square lattice $S=\Z e_1\oplus\Z e_2$, both coordinate lines are kernels of rank-one quotients of minimal slope $0$. Indeed, for any saturated line $\Z v\subset S$, the quotient has covolume $1/|v|\le1$ by \ref{KA27}(ii), so its slope is $\ln|v|\ge0$, and $S$ itself also has slope $0$. No proper kernel contains both coordinate lines. Thus there need not be a largest kernel among the quotients of minimal slope, and even among the rank-one quotients the minimum can be attained by distinct kernels.', 0),
  ('MA24', 'KB27', 'example', 'The order and semistability of the filtration pieces',
   'Use $L=\Z e_1\oplus\Z(3e_2)$ in the standard orthonormal coordinates of \ref{MA23}. Its first piece is $\Z e_1$. The remaining quotient is generated by the class of $3e_2$ of norm $3$, so the filtration of \ref{KB27} is $0\subsetneq\Z e_1\subsetneq L$, with rank-one semistable quotients of slopes $0>-\ln3$. These are also the maximal and minimal slopes of $L$, respectively.

Semistability of the quotients alone does not characterize the filtration. The chain $0\subsetneq\Z(3e_2)\subsetneq L$ also has saturated terms and rank-one semistable quotients, but their slopes occur in the order $-\ln3<0$.

Strict decrease alone does not characterize it either. With $e_1,e_2,e_3$ the standard orthonormal basis of $\R^3$, take $M=\Z e_1\oplus\Z(2e_2)\oplus\Z(8e_3)$ and the saturated plane sublattice $P=\Z e_1\oplus\Z(2e_2)$. The slopes in $0\subsetneq P\subsetneq M$ are $-\tfrac12\ln2>-\ln8$, but $P$ contains the saturated line $\Z e_1$ of slope $0$ and is therefore not semistable.', 0),
  ('MA25', 'KB2C', 'example', 'Slope thresholds for $\Z\oplus3\Z$',
   'Take $L=\Z e_1\oplus\Z(3e_2)$ in $\R^2$ with the standard orthonormal basis $e_1,e_2$. By \ref{MA24}, its two slopes are $0$ and $-\ln3$. At equality with a slope, \ref{KB2C} still includes the piece of that slope.

\begin{center}
The sublattice $L_{\ge t}$ as the real threshold $t$ increases
\end{center}
\includegraphics[width=1, alt=The number line has L up to and including minus ln 3. It has Z e1 above minus ln 3 up to and including 0. Above 0 it has the zero lattice.]{/static/figures/hn-threshold-z-plus-3z.svg}', 0),
  ('MA26', 'KC27', 'motivation', 'Why restrict the source maps?',
   'To bound the mean slope of a target lattice from below, keep the directions of high slope in each source lattice and ask how much of the target their images span. The slope inequality \ref{KC24} puts those images in a high-slope piece of the target. A bound on their missing dimension therefore bounds the number of low slopes that can pull the target mean down.

The two hypotheses of \ref{KC27} control different parts of this argument. On each source, the weighted operator $K_i$ measures how the map changes inner products. The first bound says that these operators are close to identities in total, so discarding a few directions removes little of the total trace. On the target, $Q$ combines all the weighted maps. The second bound says that its eigenvalues are close to their mean in squared sum, so a large missing subspace would have to carry a substantial share of the trace. The lower bound for the mean slope in \ref{KC28} applies this estimate at each slope threshold.', 1)
), positioned AS (
  SELECT n.*, p.section_id,
         CASE WHEN n.listed = 1 THEN p.position - 1
              ELSE (SELECT max(position) FROM results WHERE section_id = p.section_id)
                   + row_number() OVER (PARTITION BY p.section_id ORDER BY n.tag)
         END AS position
  FROM new_results n JOIN results p ON p.tag = n.parent_tag
), last_result AS (
  SELECT max(last_id) AS id FROM (
    SELECT coalesce(max(id), 0) AS last_id FROM results
    UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )
)
INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT last_result.id + row_number() OVER (ORDER BY tag),
       tag, type, title, statement_tex, NULL, section_id, position,
       'published', 'active', listed, 1, '2026-11-29 16:00:00', '2026-11-29 16:00:00', 'codex', 'codex'
FROM positioned CROSS JOIN last_result;

INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by,
                    generator_detail, visibility, revision, created_at, updated_at, created_by, updated_by)
SELECT 1 + (SELECT max(last_id) FROM (
         SELECT coalesce(max(id), 0) AS last_id FROM proofs
         UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'proof'
       )),
       id, 1,
       'For any $x\in L$, its class in $L/L''$ is killed by a positive integer exactly when $x$ is in the rational span of $L''$, by clearing denominators. The rational and real spans of $L''$ meet $L$ in the same set: extend a basis of the rational span to a basis of $L\otimes_\Z\Q$ and check that the added coordinates of $x$ are zero. Thus the torsion subgroup of $L/L''$ is $(L\cap L''_\R)/L''$.',
       NULL, 'ai_generated', 'gpt', 'Codex (spec by Claude Opus 5.5)',
       'published', 1, '2026-11-29 16:00:00', '2026-11-29 16:00:00', 'codex', 'codex'
FROM results WHERE tag = 'MA22';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-A-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 16:00:00'
FROM results r
WHERE r.id IN (215, 218, 261, 226, 227, 228, 230, 251, 234, 235, 236)
   OR r.tag IN ('MA22', 'MA23', 'MA24', 'MA25', 'MA26');

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-A-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 16:00:00'
FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag = 'MA22';

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-A-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 16:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-A-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 16:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Reference targets extracted by src/latex.ts renderTex with the backup macros.
DELETE FROM refs WHERE source_proof_id IS NULL AND source_result_id IN (215, 218, 261, 226, 227, 228, 230, 251, 234);

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('KA25', 'KA22'), ('KA25', 'KA28'), ('KA25', 'MA22'), ('KA28', 'KA25'), ('MA22', 'KA25'),
  ('KA24', 'KA27'), ('KB2E', 'KB27'), ('KB2E', 'KA24'),
  ('KE28', 'KE27'), ('KE28', 'KA24'),
  ('KB29', 'KB25'), ('KB29', 'MA23'), ('MA23', 'KB29'), ('MA23', 'KB25'), ('MA23', 'KA27'),
  ('KB27', 'KB29'), ('KB27', 'KB2E'), ('KB27', 'MA24'), ('MA24', 'MA23'), ('MA24', 'KB27'),
  ('KB2C', 'KB27'), ('KB2C', 'MA25'), ('MA25', 'MA24'), ('MA25', 'KB2C'),
  ('MA26', 'KC24'), ('MA26', 'KC27'), ('MA26', 'KC28')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;
