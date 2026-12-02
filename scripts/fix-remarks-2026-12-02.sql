-- Address GRH remark #50 on the 2026-12-02 backup.
-- Apply the entire file in one transaction. The first statement rolls it back on drift.

INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, type, revision, position) AS (VALUES
  (110, '8JK2', 'theorem', 6, 1),
  (325, 'X227', 'remark', 1, 2)
),
expected_refs(id, source_result_id, source_proof_id, target_tag) AS (VALUES
  (1404, 110, NULL, '8JG8'),
  (1515, 325, NULL, '8JG8'),
  (1516, 325, 206, '8JS6'),
  (1517, 325, 206, '8JV3'),
  (1518, 325, 206, '8JN4'),
  (1519, 325, 206, '8JG8')
),
current_refs AS (
  SELECT id, source_result_id, source_proof_id, target_tag FROM refs
  WHERE (source_proof_id IS NULL AND source_result_id IN (110, 325)) OR source_proof_id = 206
)
SELECT 0 WHERE
  NOT EXISTS (
    SELECT 1 FROM sections WHERE id = 103 AND tag = '7HH9' AND kind = 'section'
      AND parent_id = 100 AND position = 3 AND revision = 5
  )
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.type IS NOT e.type OR r.revision IS NOT e.revision OR r.position IS NOT e.position
      OR r.section_id IS NOT 103 OR r.listed IS NOT 1 OR r.state IS NOT 'active'
      OR r.visibility IS NOT 'published'
  )
  OR EXISTS (SELECT 1 FROM results WHERE section_id = 103 AND position <= 2 AND id NOT IN (110, 325))
  OR NOT EXISTS (
    SELECT 1 FROM proofs WHERE id = 206 AND result_id = 325 AND revision = 1
      AND position = 1 AND visibility = 'published'
  )
  OR EXISTS (
    SELECT 1 FROM revisions
    WHERE operation_id = 'fix-remarks-2026-12-02'
      OR (entity = 'section' AND entity_key = '103' AND revision > 5)
      OR (entity = 'result' AND entity_key = '110' AND revision > 6)
      OR (entity = 'result' AND entity_key = '325' AND revision > 1)
      OR (entity = 'proof' AND entity_key = '206' AND revision > 1)
      OR (entity = 'setting' AND entity_key = 'needs_rebuild' AND revision > 1)
  )
  OR EXISTS (SELECT * FROM current_refs EXCEPT SELECT * FROM expected_refs)
  OR EXISTS (SELECT * FROM expected_refs EXCEPT SELECT * FROM current_refs)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND revision = 1 AND value IN ('0', '1'));

-- Preserve existing history and save any missing baseline snapshots.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-02',
       json_object('tag', row.tag, 'type', row.type, 'title', row.title,
                   'statement_tex', row.statement_tex, 'section_id', row.section_id, 'position', row.position,
                   'listed', row.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = row.tag)), 'understanding', row.understanding),
       'codex', '2026-12-02 12:00:00'
FROM results row WHERE row.id IN (110, 325);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-02',
       json_object('result_id', row.result_id, 'body_tex', row.body_tex, 'status', row.status,
                   'generated_by', row.generated_by, 'generator_detail', row.generator_detail, 'reviewed_by', row.reviewed_by,
                   'review_notes', row.review_notes, 'position', row.position, 'understanding', row.understanding),
       'codex', '2026-12-02 12:00:00'
FROM proofs row WHERE row.id = 206;

UPDATE results
SET statement_tex = statement_tex || '

Under GRH, see \ref{X227}.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-02 12:00:00', updated_by = 'codex'
WHERE id = 110; -- 8JK2

UPDATE results
SET title = 'Why the bound is reasonable under GRH',
    statement_tex = 'Let $\psi$ be a primitive character and assume GRH for every $L(s,\chi)$ with $\chi$ in the cyclic family $\mathcal C_\psi$ of \ref{8JG8}. There is a real $C_\psi>0$ such that
\[
|\mathcal G_\psi(x)|\le C_\psi\sqrt{x}
\qquad\text{for every real }x\ge2.
\]
For every real $\varepsilon>0$ there is a real $X=X(\psi,\varepsilon)\ge2$ such that
\[
\mathcal G_\psi(x)\le x^{1/2+\varepsilon}
\qquad\text{for every real }x\ge X.
\]',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-02 12:00:00', updated_by = 'codex'
WHERE id = 325; -- X227

UPDATE proofs
SET body_tex = '\textbf{Idea.} Under GRH, each zero contributes an oscillation of size $\sqrt{x}$ times a fixed weight. The weights have a finite absolute sum.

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
\end{align*}',
    body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-02 12:00:00', updated_by = 'codex'
WHERE id = 206;

-- Save the new snapshots with the store's keys.
INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-02',
       json_object('tag', row.tag, 'type', row.type, 'title', row.title,
                   'statement_tex', row.statement_tex, 'section_id', row.section_id, 'position', row.position,
                   'listed', row.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = row.tag)), 'understanding', row.understanding),
       'codex', '2026-12-02 12:00:00'
FROM results row WHERE row.id IN (110, 325);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-02',
       json_object('result_id', row.result_id, 'body_tex', row.body_tex, 'status', row.status,
                   'generated_by', row.generated_by, 'generator_detail', row.generator_detail, 'reviewed_by', row.reviewed_by,
                   'review_notes', row.review_notes, 'position', row.position, 'understanding', row.understanding),
       'codex', '2026-12-02 12:00:00'
FROM proofs row WHERE row.id = 206;

-- Rebuild the outgoing edges for the edited statements and proof.
DELETE FROM refs
WHERE (source_proof_id IS NULL AND source_result_id IN (110, 325)) OR source_proof_id = 206;

INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (110, NULL, '8JG8'),
  (110, NULL, 'X227'),
  (325, NULL, '8JG8'),
  (325, 206, '8JS6'),
  (325, 206, '8JV3'),
  (325, 206, '8JN4'),
  (325, 206, '8JG8');

-- The baseline already requests a rebuild. If the flag has been cleared, version its change.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-2026-12-02', json_object('key', key, 'value', value),
       'codex', '2026-12-02 12:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-2026-12-02', json_object('key', key, 'value', value),
       'codex', '2026-12-02 12:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;
