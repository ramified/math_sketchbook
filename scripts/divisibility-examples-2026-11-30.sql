-- Apply the entire file in one transaction, as for remarks-38-43.
-- Roll the transaction back if the expected rows, slots, or tags have drifted.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision, section_id, position) AS (VALUES
  (209, 'Q7MN', 2, 123, 1),
  (210, 'Q7MP', 1, 123, 2),
  (211, 'Q7MQ', 1, 123, 3),
  (212, 'Q7MR', 1, 123, 4),
  (303, 'Y22F', 2, 133, 2)
),
new_tags(tag) AS (VALUES ('Y22S'), ('Y22T'), ('Y22U'), ('Y22V')),
expected_refs(id, target_tag) AS (VALUES
  (846, 'C4S2'), (847, 'C4W2'), (848, '8JVE'), (849, 'KF25'), (850, 'KB22'),
  (851, 'WJQV'), (852, 'KA26'), (853, 'KB24'), (854, '8JU9'), (855, '8JF7'),
  (856, '8JVK'), (857, '8JVF'), (858, '8JUD'), (859, '8JUC')
),
current_refs AS (
  SELECT id, target_tag FROM refs WHERE source_result_id = 209 AND source_proof_id IS NULL
)
SELECT 0 WHERE
  NOT EXISTS (SELECT 1 FROM sections WHERE id = 123 AND tag = 'Q7MK' AND parent_id = 115 AND position = 3)
  OR NOT EXISTS (SELECT 1 FROM sections WHERE id = 133 AND tag = 'Y224' AND parent_id = 111 AND position = 1)
  OR NOT EXISTS (
    SELECT 1 FROM results WHERE id = 302 AND tag = 'Y22E' AND section_id = 133 AND position = 1
      AND listed = 1 AND state = 'active' AND visibility = 'published'
  )
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id OR r.position IS NOT e.position
      OR r.listed IS NOT 1 OR r.state IS NOT 'active' OR r.visibility IS NOT 'published'
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (SELECT 1 FROM results WHERE section_id = 123 AND id NOT IN (SELECT id FROM expected_results))
  OR EXISTS (SELECT 1 FROM results WHERE section_id = 133 AND id NOT IN (302, 303))
  OR EXISTS (SELECT 1 FROM tags t JOIN new_tags n ON t.tag = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM results WHERE id IN (313, 314, 315, 316))
  OR EXISTS (SELECT 1 FROM proofs WHERE id IN (202, 203, 204, 205) OR result_id IN (313, 314, 315, 316))
  OR EXISTS (
    SELECT 1 FROM revisions WHERE operation_id = 'divisibility-examples-2026-11-30'
      OR (entity = 'result' AND entity_key IN ('313', '314', '315', '316'))
      OR (entity = 'proof' AND entity_key IN ('202', '203', '204', '205'))
  )
  OR EXISTS (SELECT * FROM current_refs EXCEPT SELECT * FROM expected_refs)
  OR EXISTS (SELECT * FROM expected_refs EXCEPT SELECT * FROM current_refs)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND revision = 1 AND value IN ('0', '1'))
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = 'needs_rebuild' AND revision > 1);

-- Save missing baseline snapshots and retain existing editorial history.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'divisibility-examples-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title,
                   'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position,
                   'listed', r.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-30 18:00:00'
FROM results r WHERE r.id IN (209, 210, 211, 212, 303);

UPDATE results
SET statement_tex = statement_tex || '

See \ref{Y22S}, \ref{Y22T}, and \ref{Y22U} for three computations illustrating the ramp.',
    statement_html_cache = NULL, revision = revision + 1,
    updated_at = '2026-11-30 18:00:00', updated_by = 'codex'
WHERE id = 209;

UPDATE results
SET position = position + 3, statement_html_cache = NULL, revision = revision + 1,
    updated_at = '2026-11-30 18:00:00', updated_by = 'codex'
WHERE id IN (210, 211, 212);

UPDATE results
SET position = 3, statement_html_cache = NULL, revision = revision + 1,
    updated_at = '2026-11-30 18:00:00', updated_by = 'codex'
WHERE id = 303;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('Y22S', 'result', '2026-11-30 18:00:00'),
  ('Y22T', 'result', '2026-11-30 18:00:00'),
  ('Y22U', 'result', '2026-11-30 18:00:00'),
  ('Y22V', 'result', '2026-11-30 18:00:00');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     statement_html_cache, revision, created_at, updated_at, created_by, updated_by) VALUES
  (313, 'Y22S', 123, 2, 1, 'example', 'A parallelogram on grid paper',
   'Let $X=(1,0)$, $Y=(0,1)$ and $u=(1,1)$ in $\mathbb R^2$. For any real $s,t$, the parallelogram spanned by $X+s u$ and $Y+t u$ has oriented area
$$
\det(X+s u,\,Y+t u)=1+s+t .
$$',
   'active', 'published', NULL, 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex'),
  (314, 'Y22T', 123, 3, 1, 'example', 'Forced factors of $3$.',
   'Let $z$ be an indeterminate. The coefficient of $z^5$ in $(1+3z)^5(1+z)^2$ is $1323$ and has $3$-adic valuation $3$.',
   'active', 'published', NULL, 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex'),
  (315, 'Y22U', 123, 4, 1, 'example', 'The count at budget $81$.',
   'Use the positive part from \ref{8JU9}. For $p=3$, $\upsilon=81$, and $W=2$, the sum of the ramps from \ref{Q7MN} over all integers $i\ge1$ is
$$
\sum_{i\ge1}\left(\frac{81}{3^i}-2\right)_+=33 .
$$',
   'active', 'published', NULL, 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex'),
  (316, 'Y22V', 133, 2, 1, 'example', 'Two vectors on grid paper',
   'Let $v=(1,1)$ and $w=(1,7)$ in $\mathbb Z^2$, and put $L=\mathbb Z v+\mathbb Z w$. The covolume of $L$ is $|\det(v,w)|=6$, and
$$
6\mid\det(v,w),\qquad \ln 2+\ln 3\le\ln|\det(v,w)|\le\ln 10 .
$$',
   'active', 'published', NULL, 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by, visibility, revision,
                    created_at, updated_at, created_by, updated_by) VALUES
  (202, 313, 1, 'Draw the unit square spanned by $X$ and $Y$ from the origin. Keep both tails at the origin and move the tips along the same direction $u$, by $s u$ and $t u$ respectively. Complete the parallelogram on the two new arrows. The dashed arrows show the two shifts for $s=t=1$.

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
The first three determinants are $1$. The mixed term vanishes because $\det(u,u)=0$. In the drawing the new arrows are $(2,1)$ and $(1,2)$, and their oriented area is $3=1+1+1$. The local argument in \cite[Theorem 9.6, proof, (C4)]{Adriazola} uses the same multilinearity to bound each minor''s total degree in shifts along a fixed direction by one.',
   NULL, 'ai_generated', 'gpt', 'published', 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex'),
  (203, 314, 1, 'The two factors $1+z$ model two minors. Together they supply at most two of the five copies of $z$, so at least three come from factors $1+3z$. Each carries a factor of $3$, giving divisibility by $3^{5-2}=27$. Taking zero, one, or two copies of $z$ from $(1+z)^2$ gives the coefficient
\begin{align*}
&3^5+2\binom54 3^4+\binom53 3^3\\
&\qquad=243+810+270=1323=27\cdot49 .
\end{align*}
The factor $49$ is prime to $3$.',
   NULL, 'ai_generated', 'gpt', 'published', 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex'),
  (204, 315, 1, 'For $i\ge4$ one has $81/3^i\le1$, so all terms after $i=3$ are zero. The first four scales give
\begin{align*}
&\left(\frac{81}{3}-2\right)_++\left(\frac{81}{9}-2\right)_+
 +\left(\frac{81}{27}-2\right)_++\left(\frac{81}{81}-2\right)_+\\
&\qquad=25+7+1+0=33 .
\end{align*}
The local valuation bound uses an adjusted archimedean weight for the capacity of the minors \cite[Section 12.1, (12.4), and Lemma 12.23]{Adriazola}. As in the toy model \ref{Y22T}, of the $\upsilon/p^i$ units available here at scale $p^i$, at most $W$ can be absorbed and the rest are forced.',
   NULL, 'ai_generated', 'gpt', 'published', 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex'),
  (205, 316, 1, 'For each $p\in\{2,3\}$, the vectors satisfy $v\equiv w\pmod p$, so the two columns of the determinant agree modulo $p$. Thus $6\mid\det(v,w)$. The covolume of $L$ is
$$
|\det(v,w)|=|1\cdot7-1\cdot1|=6 .
$$
The determinant is a nonzero integer, so the divisibility gives $|\det(v,w)|\ge6$. By Hadamard''s inequality, with Euclidean norms,
$$
|\det(v,w)|\le |v|\cdot|w|=\sqrt{2}\cdot\sqrt{50}=10 .
$$
Taking logarithms gives the bounds. Each prime $p$ forced by a congruence contributes $\ln p$ to the lower bound, and the lengths of the lattice generators bound the total. Collinear vectors give determinant zero, so there is no logarithmic bound in that case.',
   NULL, 'ai_generated', 'gpt', 'published', 1, '2026-11-30 18:00:00', '2026-11-30 18:00:00', 'codex', 'codex');

-- Record the new snapshots with the store's result and proof keys.
INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'divisibility-examples-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title,
                   'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position,
                   'listed', r.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-30 18:00:00'
FROM results r WHERE r.id IN (209, 210, 211, 212, 303, 313, 314, 315, 316);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'divisibility-examples-2026-11-30',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status,
                   'generated_by', p.generated_by, 'generator_detail', p.generator_detail,
                   'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes, 'position', p.position,
                   'understanding', p.understanding),
       'codex', '2026-11-30 18:00:00'
FROM proofs p WHERE p.id IN (202, 203, 204, 205);

-- Rebuild the edited statement's edges and add the new statements' and proofs' edges.
DELETE FROM refs WHERE source_result_id = 209 AND source_proof_id IS NULL;
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (209, NULL, 'C4S2'), (209, NULL, 'C4W2'), (209, NULL, '8JVE'), (209, NULL, 'KF25'),
  (209, NULL, 'KB22'), (209, NULL, 'WJQV'), (209, NULL, 'KA26'), (209, NULL, 'KB24'),
  (209, NULL, '8JU9'), (209, NULL, '8JF7'), (209, NULL, '8JVK'), (209, NULL, '8JVF'),
  (209, NULL, '8JUD'), (209, NULL, '8JUC'), (209, NULL, 'Y22S'), (209, NULL, 'Y22T'),
  (209, NULL, 'Y22U'), (315, NULL, '8JU9'), (315, NULL, 'Q7MN'), (315, 204, 'Y22T');

-- Preserve the rebuild revision if a rebuild is already requested.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'divisibility-examples-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 18:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'divisibility-examples-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 18:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;
