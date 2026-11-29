-- Editor remarks 1–5: growth bounds, covolume, and saturation.
-- Baseline: backup-before-ai-remarks-deploy-2026-11-29.sql.
-- Apply in one transaction. The editor handles ai_remarks separately.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision) AS (VALUES
  (116, '8JS3', 7), (213, 'KA22', 1), (218, 'KA24', 1), (215, 'KA25', 1)
)
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags WHERE tag = 'KA28')
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision
      OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
                 AND revision > e.revision)
  )
  OR NOT EXISTS (SELECT 1 FROM proofs WHERE id = 104 AND result_id = 116 AND revision = 6)
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'proof' AND entity_key = '104' AND revision > 6)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
    AND (s.revision <> 1 OR EXISTS (
      SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
    ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-1-5-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 14:00:00'
FROM results r WHERE r.id IN (116, 213, 218, 215);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-1-5-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 14:00:00'
FROM proofs p WHERE p.id = 104;

UPDATE results SET
  statement_tex = 'Fix a \hyperref[8JH4]{primitive character} $\chi$ and use $R_\chi$, $G_\chi$, and $\gamma$ from the \hyperref[8JF7]{definition of the smoothed prime sum}. For real $x\ge1$, the main term $M_\chi(x)=R_\chi(x)-G_\chi(x)$ is
\begin{align*}
M_\chi(x)&=x\ln x-(1+\gamma)x &&(\chi=\mathbf 1),\\
M_\chi(x)&=-x\frac{L''(1,\chi)}{L(1,\chi)} &&(\chi\ne\mathbf 1).
\end{align*}
For real $x\ge1$, one has $G_\chi(x)=O\bigl(x(1+\ln x)^2\bigr)$ and hence $G_\chi(x)=O_\varepsilon(x^{1+\varepsilon})$ for every real $\varepsilon>0$.

See the \hyperref[8JS9]{example} of the trivial character.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 14:00:00', updated_by = 'codex'
WHERE id = 116;

UPDATE proofs SET
  body_tex = 'For real $x\ge1$, the bounds $|\chi(n)|\le1$ and $0\le\Lambda(n)\le\ln n$ and the harmonic sum $\sum_{n\le x}1/n=O(1+\ln x)$ give
\[
|R_\chi(x)|\le x\ln x\sum_{n\le x}\frac1n=O\bigl(x(1+\ln x)^2\bigr).
\]
The formula for $M_\chi$ gives $M_\chi(x)=O\bigl(x(1+\ln x)\bigr)$, so $G_\chi=R_\chi-M_\chi$ is $O\bigl(x(1+\ln x)^2\bigr)$.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 14:00:00', updated_by = 'codex'
WHERE id = 104;

UPDATE results SET
  statement_tex = 'A Euclidean lattice is a pair $(L,\langle\cdot,\cdot\rangle)$ consisting of a free $\Z$-module $L$ of finite rank $n\ge0$ and a symmetric positive definite bilinear form on $L_\R=L\otimes_\Z\R$. For $x\in L_\R$, write $|x|=\langle x,x\rangle^{1/2}$.

The covolume $\operatorname{covol}(L)$ is the volume of the torus $L_\R/L$ for the Lebesgue measure induced by the inner product. For $n=0$ it is $1$. For any $\Z$-basis $e_1,\dots,e_n$ of $L$ with Gram matrix $G=(\langle e_i,e_j\rangle)_{1\le i,j\le n}$, it equals $(\det G)^{1/2}$. The standard inner product on $\Z^n$ gives covolume $1$. See \ref{KA24} for another example.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 14:00:00', updated_by = 'codex'
WHERE id = 213;

UPDATE results SET
  statement_tex = 'In $\R^2$ with the standard inner product, take $A_2=\Z e_1+\Z e_2$ with
$$
e_1=(\sqrt2,0),\qquad e_2=(1/\sqrt2,\sqrt{3/2}).
$$
\begin{center}
A fundamental parallelogram of $A_2$ with area $\sqrt3$
\end{center}
\includegraphics[width=1, alt=Hexagonal lattice points with arrows e1 and e2 from the origin and the fundamental parallelogram shaded]{/static/figures/hexagonal-lattice-a2.svg}
The shaded parallelogram has area $\sqrt2\cdot\sqrt{3/2}=\sqrt3$, the covolume of $A_2$.

The basis $e_1,e_2$ and its dual basis have Gram matrices
$$
G=\begin{pmatrix}2&1\\1&2\end{pmatrix},\qquad
G^{-1}=\frac13\begin{pmatrix}2&-1\\-1&2\end{pmatrix}.
$$
The dual $A_2^\vee$ has covolume $1/\sqrt3$. The sublattice $2A_2$ has index $4$ and covolume $4\sqrt3$.

The sublattice $\Z e_1$ is saturated and has covolume $\sqrt2$. The class of $e_2$ generates the quotient and its norm is the distance $\sqrt{3/2}$ from $e_2$ to $\R e_1$. The two covolumes multiply to $\sqrt2\cdot\sqrt{3/2}=\sqrt3$, as in \ref{KA27}(ii).',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 14:00:00', updated_by = 'codex'
WHERE id = 218;

UPDATE results SET
  statement_tex = 'Let $L$ be a Euclidean lattice as in \ref{KA22}. A sublattice $L''\subset L$ is a subgroup with the restricted inner product on $L''_\R$. It is \hyperref[KA28]{saturated} if $L''=L\cap L''_\R$.

For any saturated sublattice $L''$, the quotient lattice $L/L''$ has the inner product induced by orthogonal projection
$$
\pi\colon L_\R\longrightarrow (L''_\R)^\perp,\qquad x\longmapsto\pi(x).
$$
For any $x\in L$, the quotient norm $|x+L''|=|\pi(x)|$ is the distance from $x$ to $L''_\R$.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 14:00:00', updated_by = 'codex'
WHERE id = 215;

INSERT INTO tags (tag, kind, created_at) VALUES ('KA28', 'result', '2026-11-29 14:00:00');

INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT
  1 + (SELECT max(last_id) FROM (
         SELECT coalesce(max(id), 0) AS last_id FROM results
         UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
       )),
  'KA28', 'example', 'Saturation in $\Z^2$',
  'In $\Z^2$ with the standard inner product, the sublattice $L''=\Z(2,0)$ is not saturated in the sense of \ref{KA25} because $(1,0)\in\Z^2\cap L''_\R$ but $(1,0)\notin L''$. The sublattice $\Z(1,0)$ is saturated because $\Z^2\cap(\R\times\{0\})=\Z(1,0)$. The quotient $\Z^2/L''\cong(\Z/2\Z)\oplus\Z$ has torsion and is therefore not a lattice.',
  NULL, parent.section_id, (SELECT max(position) + 1 FROM results WHERE section_id = parent.section_id),
  'published', 'active', 0, 1, '2026-11-29 14:00:00', '2026-11-29 14:00:00', 'codex', 'codex'
FROM results parent WHERE parent.tag = 'KA25';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-1-5-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 14:00:00'
FROM results r WHERE r.id IN (116, 213, 218, 215) OR r.tag = 'KA28';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-1-5-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 14:00:00'
FROM proofs p WHERE p.id = 104;

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-1-5-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 14:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-1-5-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 14:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Reference targets extracted by src/latex.ts renderTex with the backup macros.
DELETE FROM refs WHERE source_proof_id IS NULL AND source_result_id IN (116, 213, 218, 215);
DELETE FROM refs WHERE source_proof_id = 104;

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('8JS3', '8JH4'), ('8JS3', '8JF7'), ('8JS3', '8JS9'),
  ('KA22', 'KA24'),
  ('KA24', 'KA27'),
  ('KA25', 'KA22'), ('KA25', 'KA28'),
  ('KA28', 'KA25')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;
