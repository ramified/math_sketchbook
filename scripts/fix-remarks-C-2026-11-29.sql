-- Part C: editor remarks 8–10 and the book-wide example placement audit.
-- Baseline: backup-before-fix-remarks-6-17-2026-11-29.sql, then Part A, then Part B.
-- Apply as one transaction. The editor handles remark replies separately.

INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(section_id, id, tag, revision, position, listed) AS (VALUES
  (104, 136, '8JT5', 3, 10, 1),
  (104, 114, '8JR6', 2, 11, 1),
  (104, 118, '8JS5', 3, 12, 0),
  (104, 124, '8JT3', 1, 14, 0),
  (104, 125, '8JT4', 5, 15, 0),
  (104, 137, '8JT6', 3, 16, 0),
  (104, 138, '8JT7', 3, 17, 0),
  (104, 139, '8JT8', 3, 18, 0),
  (104, 140, '8JT9', 3, 19, 0),

  (113, 128, '8JU9', 8, 4, 1),
  (113, 161, '8JVD', 4, 5, 1),
  (113, 168, '8JVM', 3, 6, 0),

  (125, 215, 'KA25', 3, 3, 1),
  (125, 216, 'KA26', 1, 4, 1),
  (125, 217, 'KA27', 1, 5, 1),
  (125, 218, 'KA24', 3, 6, 0),
  (125, 261, 'KA28', 2, 7, 0),

  (126, 226, 'KB29', 2, 8, 1),
  (126, 227, 'KB27', 2, 9, 1),
  (126, 228, 'KB2C', 2, 10, 1),
  (126, 229, 'KB2D', 1, 11, 1),
  (126, 230, 'KB2E', 2, 12, 0),
  (126, 263, 'MA23', 1, 13, 0),
  (126, 264, 'MA24', 1, 14, 0),
  (126, 265, 'MA25', 1, 15, 0),

  (128, 241, 'KD26', 1, 5, 1),
  (128, 242, 'KD28', 1, 6, 1),
  (128, 243, 'KD24', 1, 7, 0)
), guarded_ranges(section_id, first_position, last_position) AS (VALUES
  (104, 10, 19), (113, 4, 6), (125, 3, 7), (126, 8, 17), (128, 5, 7)
), new_tags(tag) AS (VALUES ('PA22'), ('PA23'))
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags JOIN new_tags USING (tag))
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id
       OR r.position IS NOT e.position OR r.listed IS NOT e.listed
       OR EXISTS (
         SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
           AND revision > e.revision
       )
  )
  OR EXISTS (
    SELECT 1 FROM results r JOIN guarded_ranges g ON r.section_id = g.section_id
      AND r.position BETWEEN g.first_position AND g.last_position
    WHERE NOT EXISTS (SELECT 1 FROM expected_results e WHERE e.id = r.id)
  )
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
    AND (s.revision <> 1 OR EXISTS (
      SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
    ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-C-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 18:00:00'
FROM results r WHERE r.id IN (
  114, 118, 124, 125, 137, 138, 139, 140,
  161, 168,
  216, 217, 218, 261,
  226, 227, 228, 229, 230, 263, 264, 265,
  242, 243
);

-- NULL edit fields keep the corresponding content or listing flag.
WITH edits(id, position, listed, title, statement_tex) AS (VALUES
  (114, 13, NULL, NULL, NULL), -- 8JR6
  (118, 14, NULL, NULL, NULL), -- 8JS5
  (124, 15, NULL, NULL, NULL), -- 8JT3
  (125, 16, NULL, NULL, NULL), -- 8JT4
  (137, 17, NULL, NULL, NULL), -- 8JT6
  (138, 18, NULL, NULL, NULL), -- 8JT7
  (139, 11, NULL, NULL, NULL), -- 8JT8
  (140, 12, NULL, NULL, NULL), -- 8JT9
  (161, 6, NULL, NULL, NULL), -- 8JVD
  (168, 5, NULL, NULL, NULL), -- 8JVM
  (216, 5, NULL, NULL, NULL), -- KA26
  (217, 6, NULL, NULL, NULL), -- KA27
  (218, 7, NULL, NULL, NULL), -- KA24
  (261, 4, NULL, NULL, NULL), -- KA28
  (226, NULL, NULL, NULL,
   'Let $L$ be a Euclidean lattice of rank $n\ge1$, with maximal slope as in \ref{KB25}. There is a unique saturated sublattice $L_{\rm des}$ of slope $\mu_{\max}(L)$ that contains every saturated sublattice of this slope. See \ref{MA23}.'), -- KB29
  (227, 11, NULL, NULL,
   'Let $L$ be a Euclidean lattice of rank $n\ge1$. Put $L_0=0$. For each integer $i\ge0$ with $L_i\ne L$, let $L_{i+1}$ be the preimage in $L$ of $(L/L_i)_{\rm des}$ from \ref{KB29}. Write $k$ for the terminal index.
\begin{enumerate}
\item[(i)] The chain $0=L_0\subsetneq\cdots\subsetneq L_k=L$ consists of saturated sublattices. The successive quotients are semistable and
$$
\mu(L_1/L_0)>\cdots>\mu(L_k/L_{k-1}).
$$
\item[(ii)] The extremal slopes are $\mu_{\max}(L)=\mu(L_1)$ and $\mu_{\min}(L)=\mu(L/L_{k-1})$.
\item[(iii)] For every integer $1\le i\le k$, the same construction gives $L_0,\dots,L_i$ for $L_i$ and $(L_j/L_i)_{i\le j\le k}$ for $L/L_i$. The filtration of the zero lattice consists of $0$ alone.
\end{enumerate}
This chain is the Harder–Narasimhan filtration \cite{Stuhler1976,Grayson1984}. See \ref{MA24}, \ref{PA23} and \ref{KB2E}.'), -- KB27
  (228, 15, NULL, NULL,
   'For a Euclidean lattice $L$ of rank $n\ge1$, use $L_0,\dots,L_k$ from \ref{KB27}. The Harder–Narasimhan slopes $\mu_1(L)\ge\cdots\ge\mu_n(L)$ list each $\mu(L_i/L_{i-1})$ with multiplicity $\operatorname{rk}(L_i/L_{i-1})$, for integers $1\le i\le k$.

For any real $t$, put $L_{\ge t}$ equal to $L_i$ for the largest integer $1\le i\le k$ with $\mu(L_i/L_{i-1})\ge t$. If there is no such $i$, put $L_{\ge t}=0$. See \ref{MA25}.'), -- KB2C
  (229, 17, NULL, NULL, NULL), -- KB2D
  (230, 14, NULL, NULL, NULL), -- KB2E
  (263, 9, 1, NULL, NULL), -- MA23
  (264, 12, 1, 'The filtration of $\Z\oplus3\Z$',
   'Use $L=\Z e_1\oplus\Z(3e_2)$ in the standard orthonormal coordinates of \ref{MA23}. Its first piece is $\Z e_1$. The quotient $L/\Z e_1$ is generated by the class of $3e_2$, which has norm $3$. Thus the filtration of \ref{KB27} is
$$
0\subsetneq\Z e_1\subsetneq L.
$$
Its rank-one quotients are semistable, with slopes $0>-\ln3$. These are respectively $\mu_{\max}(L)$ and $\mu_{\min}(L)$.'), -- MA24
  (265, 16, 1, NULL,
   'Use $L=\Z e_1\oplus\Z(3e_2)$ and its filtration from \ref{MA24}. The two slopes are $0$ and $-\ln 3$. The threshold in \ref{KB2C} includes a piece when $t$ equals its slope, so
$$
L_{\ge t}=
\begin{cases}
L, & t\le-\ln 3,\\
\Z e_1, & -\ln 3<t\le0,\\
\{0\}, & t>0.
\end{cases}
$$

\begin{center}
The sublattice $L_{\ge t}$ as the real threshold $t$ increases
\end{center}
\includegraphics[width=1, alt=Three levels show L on top through minus ln 3. The middle level is Z e1 from just above minus ln 3 through 0. The bottom level is the zero lattice above 0.]{/static/figures/hn-threshold-z-plus-3z.svg}'), -- MA25
  (242, 7, NULL, NULL, NULL), -- KD28
  (243, 6, NULL, NULL, NULL) -- KD24
)
UPDATE results AS r SET
  position = coalesce(e.position, r.position),
  listed = coalesce(e.listed, r.listed),
  title = coalesce(e.title, r.title),
  statement_tex = coalesce(e.statement_tex, r.statement_tex),
  statement_html_cache = NULL, revision = r.revision + 1,
  updated_at = '2026-11-29 18:00:00', updated_by = 'codex'
FROM edits e WHERE r.id = e.id;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('PA22', 'result', '2026-11-29 18:00:00'),
  ('PA23', 'result', '2026-11-29 18:00:00');

WITH new_results(tag, parent_tag, position, type, title, statement_tex) AS (VALUES
  ('PA22', 'KB29', 10, 'proposition', 'Semistability from irreducible symmetry',
   '\begin{enumerate}
\item[(i)] Let $L$ be a Euclidean lattice of positive rank. If a subgroup of its lattice isometries acts irreducibly on $L_\R$, then $L$ is semistable in the sense of \ref{KB25}.
\item[(ii)] Let $\mathfrak g$ be a simple complex Lie algebra with Cartan subalgebra $\mathfrak h$, Weyl group $W$, and real span of the roots $\mathfrak h^*_\R$. Give $\mathfrak h^*_\R$ a $W$-invariant positive definite inner product. Every full-rank $W$-stable lattice in $\mathfrak h^*_\R$ is semistable, including the root lattice, the weight lattice, and every lattice between them.
\item[(iii)] The hexagonal lattice $\Z[\zeta_3]$ of \ref{KA24}, a realization of the root lattice of type $A_2$, is semistable.
\end{enumerate}'),
  ('PA23', 'KB27', 13, 'example', 'Why both filtration conditions are needed',
   'Consider saturated chains from zero to a Euclidean lattice as in \ref{KB27}.
\begin{enumerate}
\item[(i)] Let $L=\Z e_1\oplus\Z(3e_2)$ be as in \ref{MA24}. The chain $0\subsetneq\Z(3e_2)\subsetneq L$ has semistable successive quotients with slopes in increasing order.
\item[(ii)] Let $e_1,e_2,e_3$ be the standard orthonormal basis of $\R^3$, let $M=\Z e_1\oplus\Z(2e_2)\oplus\Z(8e_3)$, and put $P=\Z e_1\oplus\Z(2e_2)$. The chain $0\subsetneq P\subsetneq M$ has strictly decreasing slopes, and its first quotient $P$ fails semistability.
\end{enumerate}')
), last_result AS (
  SELECT max(last_id) AS id FROM (
    SELECT coalesce(max(id), 0) AS last_id FROM results
    UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )
)
INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT last_result.id + row_number() OVER (ORDER BY n.tag),
       n.tag, n.type, n.title, n.statement_tex, NULL, parent.section_id, n.position,
       'published', 'active', 1, 1, '2026-11-29 18:00:00', '2026-11-29 18:00:00', 'codex', 'codex'
FROM new_results n JOIN results parent ON parent.tag = n.parent_tag CROSS JOIN last_result;

WITH new_proofs(tag, body_tex) AS (VALUES
  ('PA22',
   '\emph{(i)} A lattice isometry preserves saturation, rank, and covolume, so it preserves slopes by \ref{KB22}. The sublattice $L_{\rm des}$ of \ref{KB29} is uniquely determined by these properties and maximality under inclusion. Every lattice isometry thus preserves $L_{\rm des}$. Its real span is nonzero and invariant under the subgroup in (i), so it is all of $L_\R$. Saturation gives $L_{\rm des}=L$, whence $\mu_{\max}(L)=\mu(L)$.

\emph{(ii)} The root system of a simple Lie algebra is irreducible. If a proper nonzero $W$-invariant subspace $U$ existed, then $U^\perp$ would also be invariant. Each root reflection has a one-dimensional $(-1)$-eigenspace spanned by its root. The orthogonal projections to $U$ and $U^\perp$ commute with the reflection, so that line lies in one of the two summands. The roots span $\mathfrak h^*_\R$, so both summands would contain roots, giving an orthogonal decomposition of the root system. Thus $W$ acts irreducibly. Part (i) applies to every full-rank $W$-stable lattice with the given inner product.

For any weight $\lambda$ and root $\alpha$, the difference $s_\alpha(\lambda)-\lambda=-\langle\lambda,\alpha^\vee\rangle\alpha$ lies in the root lattice. Every lattice between the root and weight lattices is therefore preserved by the root reflections that generate $W$.

\emph{(iii)} In \ref{KA24} the unit vectors $1,\zeta_3$ have inner product $-1/2$, giving the simple-root Gram matrix of type $A_2$ with unit root lengths. Multiplication by $\zeta_3$ preserves $\Z[\zeta_3]$ and is rotation by $2\pi/3$ on $\R^2$. It has no invariant real line, so (i) applies.'),
  ('PA23',
   '\emph{(i)} The first piece is generated by $3e_2$ of norm $3$. The second is generated by the class of $e_1$ of norm $1$. Both have rank one and are semistable. Their slopes are $-\ln 3<0$ in that order.

\emph{(ii)} The covolumes of $P$ and $M/P$ are $2$ and $8$, respectively. Their slopes are $-\tfrac12\ln 2>-\ln 8$. The saturated line $\Z e_1$ in $P$ has slope $0>\mu(P)$, so $P$ fails semistability by \ref{KB25}.')
), last_proof AS (
  SELECT max(last_id) AS id FROM (
    SELECT coalesce(max(id), 0) AS last_id FROM proofs
    UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'proof'
  )
)
INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by,
                    generator_detail, visibility, revision, created_at, updated_at, created_by, updated_by)
SELECT last_proof.id + row_number() OVER (ORDER BY n.tag),
       r.id, 1, n.body_tex, NULL, 'ai_generated', 'gpt', 'Codex (spec by Claude Opus 5.5)',
       'published', 1, '2026-11-29 18:00:00', '2026-11-29 18:00:00', 'codex', 'codex'
FROM new_proofs n JOIN results r ON r.tag = n.tag CROSS JOIN last_proof;

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-C-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 18:00:00'
FROM results r
WHERE r.id IN (
  114, 118, 124, 125, 137, 138, 139, 140,
  161, 168,
  216, 217, 218, 261,
  226, 227, 228, 229, 230, 263, 264, 265,
  242, 243
) OR r.tag IN ('PA22', 'PA23');

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-C-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 18:00:00'
FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag IN ('PA22', 'PA23');

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-C-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 18:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-C-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 18:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Targets generated with src/latex.ts renderTex and the baseline macros.
DELETE FROM refs WHERE source_proof_id IS NULL AND source_result_id IN (226, 227, 228, 264, 265);

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('KB29', 'KB25'), ('KB29', 'MA23'),
  ('KB27', 'KB29'), ('KB27', 'MA24'), ('KB27', 'PA23'), ('KB27', 'KB2E'),
  ('KB2C', 'KB27'), ('KB2C', 'MA25'),
  ('MA24', 'MA23'), ('MA24', 'KB27'),
  ('MA25', 'MA24'), ('MA25', 'KB2C'),
  ('PA22', 'KB25'), ('PA22', 'KA24'),
  ('PA23', 'KB27'), ('PA23', 'MA24')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;

WITH proof_refs(source_tag, target_tag) AS (VALUES
  ('PA22', 'KB22'), ('PA22', 'KB29'), ('PA22', 'KA24'),
  ('PA23', 'KB25')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, p.id, f.target_tag FROM proof_refs f
JOIN results r ON r.tag = f.source_tag JOIN proofs p ON p.result_id = r.id;
