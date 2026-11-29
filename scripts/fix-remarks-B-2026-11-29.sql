-- Editor remarks 12–17: Hermitian lattices and theta series.
-- Baseline: backup-before-remark-threads-2026-11-29.sql.
-- Apply in one transaction. The editor handles ai_remarks separately.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision) AS (VALUES
  (239, 'KD25', 1), (240, 'KD27', 1), (245, 'KE22', 1), (246, 'KE26', 1), (252, 'KE2A', 1)
),
new_tags(tag) AS (VALUES ('NA22'), ('NA23'), ('NA24'), ('NA25'))
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags JOIN new_tags USING (tag))
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON upper(a.alias) = n.tag)
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
      AND (s.revision <> 1 OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
      ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 16:30:00'
FROM results r WHERE r.id IN (239, 240, 245, 246, 252);

-- #12
UPDATE results SET
  statement_tex = replace(statement_tex, 'The space is totally definite if every $h_\sigma$ is positive definite. Its unitary group is',
    'The Hermitian space $(V,h)$ over $E$ is totally definite if every $h_\sigma$ is positive definite on $V_\sigma$. The unitary group of $(V,h)$ is'),
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:30:00', updated_by = 'codex'
WHERE id = 239;

-- #13 and #14
UPDATE results SET
  statement_tex = 'Let $E$ be a CM field as in \ref{KD22}, with ring of integers $\mathcal O_E$ and \hyperref[NA22]{discriminant $\Delta_E$}. A Hermitian $\mathcal O_E$-lattice is a finitely generated torsion-free $\mathcal O_E$-module $\Lambda$ equipped, for each embedding $\sigma\colon E\longrightarrow\C$, with a positive definite Hermitian form $h_\sigma$ on $\Lambda_\sigma=\Lambda\otimes_{\mathcal O_E,\sigma}\C$. For all $x,y\in\Lambda$, the forms satisfy
$$
h_{\overline\sigma}(x\otimes1,y\otimes1)
=\overline{h_\sigma(x\otimes1,y\otimes1)}.
$$
The underlying \hyperref[KD26]{Euclidean lattice} $\Lambda_\Z$ is $\Lambda$ with the inner product
$$
\langle x,y\rangle=\frac12\sum_{\sigma:E\hookrightarrow\C}
 h_\sigma(x\otimes1,y\otimes1).
$$
For a nonzero Hermitian lattice $\Lambda$, define its normalized slope, using $\mu$ from \ref{KB22}, by
$$
\mu_E(\Lambda)=2\mu(\Lambda_\Z)-\ln 2+\frac{\ln|\Delta_E|}{[E:\Q]}.
$$
See \cite[Section 4.3]{Zhang} and the \hyperref[NA23]{motivation for this normalization}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:30:00', updated_by = 'codex'
WHERE id = 240;

-- #15
UPDATE results SET
  statement_tex = 'Let $V$ be a real Euclidean space with Lebesgue measure $dx$ from orthonormal coordinates. For $f$ in the \hyperref[NA24]{Schwartz space $\mathcal S(V)$}, its Fourier transform is given for $\xi\in V$ by
$$
\widehat f(\xi)=\int_V f(x)e^{-2\pi i\langle x,\xi\rangle}\,dx.
$$',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:30:00', updated_by = 'codex'
WHERE id = 245;

-- #16
UPDATE results SET
  title = 'Technical bounds for sums over a lattice',
  statement_tex = 'The first bound controls the sums in Poisson summation (\ref{KE23}). The second controls convergence of the theta series (\ref{KE25}).' || char(10) || char(10) || statement_tex,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:30:00', updated_by = 'codex'
WHERE id = 246;

-- #17 is filed on section BSE6. Its quoted wording is in KE2A.
UPDATE results SET
  statement_tex = 'Let $L$ be a Euclidean lattice of rank $n$ and put $V=L_\R$ as in \ref{KA22}, so $\dim_\R V=n$. The \hyperref[NA25]{Weil representation} assigns operators on the Schwartz space $\mathcal S(V)$ to determinant-one real $2\times2$ matrices. For odd $n$, the operators compose up to a scalar, giving a projective action of $\mathrm{SL}_2(\R)$ that lifts to a linear action of its metaplectic double cover \cite{Weil1964}.

The matrix for $\tau\mapsto-1/\tau$ acts by Fourier transform up to a scalar. The matrix for $\tau\mapsto\tau+b$, for real $b$, acts by multiplication by $e^{\pi i b|x|^2}$. Inversion and translation by $1$ give the generators of the modular group.

The functional $f\longmapsto\sum_{x\in L}f(x)$ on $\mathcal S(V)$ gives $\theta_L(\tau)$ at $f=g_\tau$ of \ref{KE24}. Its transformation under Fourier transform is \ref{KE23}. The theta kernels of \ref{C4W2} are the adelic version for the tensor product of a Hermitian and a skew-Hermitian space \cite[Section 4.1]{Zhang}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 16:30:00', updated_by = 'codex'
WHERE id = 252;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('NA22', 'result', '2026-11-29 16:30:00'),
  ('NA23', 'result', '2026-11-29 16:30:00'),
  ('NA24', 'result', '2026-11-29 16:30:00'),
  ('NA25', 'result', '2026-11-29 16:30:00');

WITH additions(tag, parent_tag, type, title, listed, tex) AS (VALUES
  ('NA22', 'KD27', 'definition', 'Discriminant of a number field', 0,
   'Let $E$ be a number field of degree $d=[E:\Q]$ with ring of integers $\mathcal O_E$. For any $\Z$-basis $\omega_1,\ldots,\omega_d$ of $\mathcal O_E$, its discriminant is
$$
\Delta_E=\det\bigl(\operatorname{Tr}_{E/\Q}(\omega_i\omega_j)\bigr)_{1\le i,j\le d},
$$
where $\operatorname{Tr}_{E/\Q}(x)=\sum_{\sigma:E\hookrightarrow\C}\sigma(x)$ for $x\in E$.'),
  ('NA23', 'KD27', 'motivation', 'Why normalize the Hermitian slope?', 1,
   'Use a nonzero Hermitian lattice $\Lambda$ over $E$ from \ref{KD27}. Put $d=[E:\Q]$ and $r=\operatorname{rk}_{\mathcal O_E}\Lambda$. Its underlying Euclidean lattice has rank $dr$ by \ref{KD26}(i). The factor $2$ converts the negative log covolume per real dimension into the negative log covolume per complex dimension, counting one embedding from each conjugate pair.

Use the standard metrics of \ref{KD28} on $\mathcal O_E^r$. Its underlying Euclidean covolume is $(2^{-d/2}|\Delta_E|^{1/2})^r$ by the computation there. Thus $-\ln 2+\ln|\Delta_E|/d$ subtracts twice the Euclidean slope of the standard lattice. Equivalently, the normalization measures the log covolume ratio
$$
\mu_E(\Lambda)=\frac{2}{dr}\ln\frac{\operatorname{covol}((\mathcal O_E^r)_\Z)}{\operatorname{covol}(\Lambda_\Z)}.
$$'),
  ('NA24', 'KE22', 'definition', 'Schwartz space', 0,
   'For any real Euclidean space $V$, the Schwartz space $\mathcal S(V)$ consists of the smooth functions $f\colon V\longrightarrow\C$ for which $(1+|x|)^N|Df(x)|$ is bounded on $V$ for every integer $N\ge0$ and every partial derivative $D$ in orthonormal coordinates, including $Df=f$ at order zero.'),
  ('NA25', 'KE2A', 'definition', 'The real Weil representation', 0,
   'Let $V$ be a real Euclidean space of dimension $n$ and use the \hyperref[NA24]{Schwartz space $\mathcal S(V)$}. The Weil representation on $\mathcal S(V)$ is a linear action of $\operatorname{Mp}_2(\R)$, the metaplectic double cover of $\mathrm{SL}_2(\R)$. The Fourier transform of \ref{KE22} and multiplication by $e^{\pi i b|x|^2}$ give the operators, up to scalars, for the matrices
$$
\begin{pmatrix}0&-1\\1&0\end{pmatrix},
\qquad
\begin{pmatrix}1&b\\0&1\end{pmatrix}\quad(b\in\R),
$$
respectively.

Each matrix in $\mathrm{SL}_2(\R)$ has two lifts to the cover. The two lifts act by operators that differ by the factor $(-1)^n$. For even $n$ this gives a linear action of $\mathrm{SL}_2(\R)$. For odd $n$ it gives a projective action, where operators that differ by a nonzero scalar are identified.')
),
last_result_id(id) AS (
  SELECT max(id) FROM (
    SELECT coalesce(max(id), 0) AS id FROM results
    UNION ALL
    SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )
)
INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT last_result_id.id + row_number() OVER (ORDER BY a.tag), a.tag, a.type, a.title, a.tex, NULL, parent.section_id,
       (SELECT max(position) FROM results WHERE section_id = parent.section_id)
         + row_number() OVER (PARTITION BY parent.section_id ORDER BY a.tag),
       'published', 'active', a.listed, 1, '2026-11-29 16:30:00', '2026-11-29 16:30:00', 'codex', 'codex'
FROM additions a JOIN results parent ON parent.tag = a.parent_tag CROSS JOIN last_result_id;

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 16:30:00'
FROM results r WHERE r.id IN (239, 240, 245, 246, 252) OR r.tag IN ('NA22', 'NA23', 'NA24', 'NA25');

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-B-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 16:30:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-B-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 16:30:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Reference targets extracted by src/latex.ts renderTex with the backup macros.
DELETE FROM refs WHERE source_proof_id IS NULL AND source_result_id IN (239, 240, 245, 246, 252);

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('KD25', 'KD22'),
  ('KD27', 'KD22'), ('KD27', 'KD26'), ('KD27', 'KB22'), ('KD27', 'NA22'), ('KD27', 'NA23'),
  ('KE22', 'NA24'),
  ('KE26', 'KA22'), ('KE26', 'KE23'), ('KE26', 'KE25'),
  ('KE2A', 'KA22'), ('KE2A', 'NA25'), ('KE2A', 'KE24'), ('KE2A', 'KE23'), ('KE2A', 'C4W2'),
  ('NA23', 'KD27'), ('NA23', 'KD26'), ('NA23', 'KD28'),
  ('NA25', 'NA24'), ('NA25', 'KE22')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;
