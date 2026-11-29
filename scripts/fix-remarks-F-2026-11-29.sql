-- Part F: editor remarks 23, 25, 26, 27 and 28.
-- Baseline: backup-before-fix-remarks-CD-2026-11-29.sql, then Parts C and D.
-- Apply in one transaction. The editor handles remark replies separately.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision, section_id, listed) AS (VALUES
  (255, 'KF24', 1, 130, 1), (258, 'KF26', 1, 130, 1), (260, 'KF29', 1, 130, 1)
), new_tags(tag) AS (VALUES ('UA22'), ('UA23'), ('UA24'), ('UA25'))
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags JOIN new_tags USING (tag))
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id OR r.listed IS NOT e.listed
      OR r.state IS NOT 'active' OR r.visibility IS NOT 'published'
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR NOT EXISTS (SELECT 1 FROM proofs WHERE id = 185 AND result_id = 258 AND revision = 1 AND position = 1)
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'proof' AND entity_key = '185' AND revision > 1)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
      AND (s.revision <> 1 OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
      ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-F-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 20:30:00'
FROM results r WHERE r.id IN (255, 258, 260);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-F-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 20:30:00'
FROM proofs p WHERE p.id = 185;

-- #23, #25, #26, #27, #28.
WITH edits(id, title, statement_tex) AS (VALUES
  (255, 'Inner product and mass of a genus',
   'Let $\mathcal G$ be a genus as in \ref{KF22} with class representatives $L_1,\dots,L_h$ as in \ref{KF23}. For any $f,g$ in the \hyperref[UA22]{space $M(\mathcal G)$ of functions on the classes}, the inner product and mass are
\begin{align*}
\langle f,g\rangle_{\mathcal G}
 &=\sum_{i=1}^h\frac{f(L_i)\overline{g(L_i)}}{|O(L_i)|},\\
m(\mathcal G)&=\sum_{i=1}^h\frac{1}{|O(L_i)|}.
\end{align*}
See \ref{KF28}.'),
  (258, NULL,
   'Let $L$ be an even Euclidean lattice of rank $n\ge2$, with Gram matrix $G$ in a $\Z$-basis. Use its genus $\mathcal G$ and representatives $L_1,\dots,L_h$ from \ref{KF24}, and let $1$ be the constant function of value one on $\mathcal G$. With the theta lift of \ref{KF25} and $q=e^{2\pi i\tau}$, set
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
This is Siegel''s representation formula \cite{Siegel1935}.

For $n>4$, $E$ is the weight-$n/2$ Eisenstein series attached to $L$ by the absolutely convergent Siegel–Weil formula. See \ref{KF28} for the coefficient formula in rank two.'),
  (260, NULL,
   'The chain in \ref{C4W2} uses the definite unitary groups of \ref{KD25}. At the level used here and at trivial weight, an \hyperref[UA24]{automorphic form} on such a group assigns a complex number to each of finitely many classes of Hermitian lattices. In other weights the values can be vectors \cite{Gross1999}.

Each step takes a form on one group and produces a form on the next. The recipe is a weighted sum over lattice classes. For each class, multiply the input value by the corresponding theta function, called the theta kernel, then sum with the class weights, as in \ref{KF25}. These successive lifts give the forms used in \ref{Q7MN} \cite[Section 4.1]{Zhang}.

\hyperref[UA25]{Kudla''s seesaw identities} compare two ways of integrating against the same theta kernel \cite{Kudla1984}. The product calculation in \ref{KF27}(ii) illustrates the underlying rearrangement for finite sums. In step (1) of \ref{8JUA}, a period is an integral of a form against fixed test data. The seesaw identity lets the proof express the periods using a common choice of test data and compare the resulting period maps.')
)
UPDATE results AS r SET
  title = coalesce(e.title, r.title), statement_tex = e.statement_tex,
  statement_html_cache = NULL, revision = r.revision + 1,
  updated_at = '2026-11-29 20:30:00', updated_by = 'codex'
FROM edits e WHERE r.id = e.id;

UPDATE proofs SET
  body_tex = 'At index zero, each theta series contributes one. By \ref{KF27}(i), each positive coefficient is the mass-normalized weighted average of the representation numbers $r_{L_i}(m)$ from \ref{KE25}. Apply Siegel''s representation theorem \cite{Siegel1935} with the rank-one form $u\longmapsto m u^2$. Its densities are those of \ref{UA23}, with the factor $1/2$ in the theorem when the source lattice has rank two.

In the chosen basis, $Q(x)=x^{\mathsf T}Gx/2$. The change of coordinates $y=G^{1/2}x$ takes $Q(x)\le t$ to the ball of radius $\sqrt{2t}$ and contributes the Jacobian factor $(\det G)^{-1/2}$ to the volume in $x$-coordinates. For real $t>0$ this gives
$$
\operatorname{vol}\{x\in\R^n\mid Q(x)\le t\}
=\frac{(2\pi)^{n/2}t^{n/2}}{\Gamma(n/2+1)\sqrt{\det G}}.
$$
Differentiating at $t=m$ gives the stated real factor.

For $n>4$, the degree-one Siegel–Weil identity identifies the mass-normalized theta average with the Eisenstein series for the lattice data. The theta integral uses the Gaussian at the real place and the indicator of $L\otimes_{\Z}\Z_p$ at every prime $p$. With the measure of total mass one, the class $L_i$ contributes with weight $1/(m(\mathcal G)|O(L_i)|)$. See \href{https://doi.org/10.1007/BF02391774}{Weil (1965), Theorem 5}.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 20:30:00', updated_by = 'codex'
WHERE id = 185;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('UA22', 'result', '2026-11-29 20:30:00'),
  ('UA23', 'result', '2026-11-29 20:30:00'),
  ('UA24', 'result', '2026-11-29 20:30:00'),
  ('UA25', 'result', '2026-11-29 20:30:00');

-- Append unlisted definitions to the section without moving existing results.
WITH definitions(tag, title, statement_tex) AS (VALUES
  ('UA22', 'Functions on a genus',
   'Let $\mathcal G$ be a genus as in \ref{KF22} and let $L_1,\dots,L_h$ represent its isometry classes as in \ref{KF23}. The complex vector space $M(\mathcal G)$ consists of all functions $f\colon\mathcal G\longrightarrow\C$, with pointwise addition and scalar multiplication. Write $f(L_i)$ for $f([L_i])$.

In this setting these are the algebraic modular forms of trivial weight for the definite orthogonal group of the genus \cite{Gross1999}.'),
  ('UA23', 'Local representation density',
   'Let $L$ be an even Euclidean lattice of rank $n$, with $Q(x)=\langle x,x\rangle/2$. For any integer $m\ge1$ and any prime $p$, the local representation density at $p$ is
$$
\alpha_p(m)=\lim_{k\to\infty}p^{k(1-n)}
 \#\left\{x\in L/p^kL\;\middle|\;Q(x)\equiv m\pmod{p^k}\right\}.
$$
At the real place, use the volume on $L_{\R}=L\otimes_{\Z}\R$ for which a fundamental parallelepiped of $L$ has volume one. The real representation density is
$$
\alpha_\infty(m)=\left.\frac{d}{dt}
  \operatorname{vol}\{x\in L_{\R}\mid Q(x)\le t\}\right|_{t=m}.
$$'),
  ('UA24', 'Automorphic forms',
   'Let $G$ be a reductive algebraic group over $\Q$ and let $\mathbb A$ be the ring of adeles of $\Q$. An adele has a real component and one component in each $\Q_p$, with the latter in $\Z_p$ for all but finitely many primes $p$.

An automorphic form on $G$ is a complex-valued function on $G(\Q)\backslash G(\mathbb A)$, so it is invariant under left multiplication by $G(\Q)$. It is smooth in the real variables, invariant under right translation by some open compact subgroup at the finite places, and of moderate growth. It is finite under right translations by a maximal compact subgroup of $G(\R)$ and under the algebra of central invariant differential operators at the real place. Here finiteness means that the resulting functions span a finite-dimensional space.

Classical integral-weight modular forms are the holomorphic case for $G=\mathrm{SL}_2$, with weight recorded by the action of the real rotation subgroup. The lattice theta series of \ref{KE25} give automorphic forms, on $\mathrm{SL}_2$ in even rank and on its metaplectic double cover in odd rank. See \ref{QA22} for the real double cover.'),
  ('UA25', 'Kudla''s seesaw identity',
   'A dual reductive pair consists of two reductive subgroups of a symplectic group that are mutual centralizers. A seesaw consists of two such pairs $(G,H'')$ and $(G'',H)$ in the same symplectic group, with $G\subseteq G''$ and $H\subseteq H''$.

Let $f$ be a form on $H$ and $g$ a form on $G$. Use compatible covers or splittings and integration measures, and suppose the integrals converge absolutely. Let $\theta(f)$ be the lift from $H$ to $G''$, and $\theta^*(g)$ the lift from $G$ to $H''$ using the conjugate theta kernel. The kernels agree before conjugation when restricted to $G\times H$. Kudla''s identity is
$$
\langle\theta(f)|_G,g\rangle_G
=\langle f,\theta^*(g)|_H\rangle_H.
$$
Each pairing is the integral of the first form times the complex conjugate of the second over the corresponding automorphic quotient \cite[Section 1, equation (1.14)]{Kudla1984}.')
), placement AS (
  SELECT section_id, (SELECT max(position) FROM results WHERE section_id = anchor.section_id) AS last_position
  FROM results anchor WHERE tag = 'KF29'
), last_result AS (
  SELECT max(last_id) AS id FROM (
    SELECT coalesce(max(id), 0) AS last_id FROM results
    UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )
), numbered AS (
  SELECT *, row_number() OVER (ORDER BY tag) AS offset FROM definitions
)
INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT last_result.id + n.offset, n.tag, 'definition', n.title, n.statement_tex, NULL,
       placement.section_id, placement.last_position + n.offset,
       'published', 'active', 0, 1, '2026-11-29 20:30:00', '2026-11-29 20:30:00', 'codex', 'codex'
FROM numbered n CROSS JOIN placement CROSS JOIN last_result;

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-F-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 20:30:00'
FROM results r WHERE r.tag IN ('KF24', 'KF26', 'KF29', 'UA22', 'UA23', 'UA24', 'UA25');

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-F-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 20:30:00'
FROM proofs p WHERE p.id = 185;

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-F-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 20:30:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-F-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 20:30:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Targets generated with src/latex.ts renderTex and the baseline macros.
DELETE FROM refs
WHERE (source_proof_id IS NULL AND source_result_id IN (255, 258, 260)) OR source_proof_id = 185;

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('KF24', 'KF22'), ('KF24', 'KF23'), ('KF24', 'UA22'), ('KF24', 'KF28'),
  ('KF26', 'KF24'), ('KF26', 'KF25'), ('KF26', 'UA23'), ('KF26', 'KF28'),
  ('KF29', 'C4W2'), ('KF29', 'KD25'), ('KF29', 'UA24'), ('KF29', 'KF25'),
  ('KF29', 'Q7MN'), ('KF29', 'UA25'), ('KF29', 'KF27'), ('KF29', '8JUA'),
  ('UA22', 'KF22'), ('UA22', 'KF23'), ('UA24', 'KE25'), ('UA24', 'QA22')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;

INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (258, 185, 'KF27'), (258, 185, 'KE25'), (258, 185, 'UA23');
