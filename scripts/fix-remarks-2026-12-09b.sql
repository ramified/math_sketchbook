-- fix-remarks-2026-12-09b: GRH remark #84
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM results WHERE id = 405 AND revision = 4) OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '405' AND revision > 4)
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = 'fix-remarks-2026-12-09b');

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-2026-12-09b', json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))), COALESCE(r.updated_by, '(before history)'), '2026-12-09 12:00:00'
FROM results r WHERE r.id = 405;

UPDATE results SET statement_tex = 'Let $n\ge1$ and $m\ge2$ be integers with $p\nmid m$. In $\Q_p(\zeta_{p^n})$ and $\Q_p(\zeta_m)$, with $v$ as in \ref{NB28},
$$
v(1-\zeta_{p^n})=\frac1{\varphi(p^n)},\qquad v(1-\zeta_m)=0.
$$
So $\Q_p(\zeta_{p^n})/\Q_p$ is \hyperref[NB29]{totally ramified} of degree $\varphi(p^n)$ with uniformizer $1-\zeta_{p^n}$, the extension $\Q_p(\zeta_m)/\Q_p$ is unramified, and
$$
\operatorname{Gal}\bigl(\Q_p(\zeta_{p^n})/\Q_p\bigr)\cong(\Z/p^n\Z)^\times.
$$
Write $U^{(r)}_{\Q_p}=1+p^r\Z_p$ for the \hyperref[NB27]{unit filtration}, so that $(\Z/p^n\Z)^\times=\Z_p^\times/U^{(n)}_{\Q_p}$. For $1\le r\le n$ the intermediate fields have
$$
\operatorname{Gal}\bigl(\Q_p(\zeta_{p^n})/\Q_p(\zeta_{p^r})\bigr)\cong U^{(r)}_{\Q_p}/U^{(n)}_{\Q_p},\qquad
\operatorname{Gal}\bigl(\Q_p(\zeta_{p^r})/\Q_p\bigr)\cong(\Z/p^r\Z)^\times .
$$
In the tower below, the step from $\Q_p$ to $\Q_p(\zeta_p)$ is tamely ramified and every step above it is wildly ramified of degree $p$. A horizontal line at a field carries above it the group of the top field over it and below it the group of that field over $\Q_p$.
\begin{tikzcd}[column sep=4em, row sep=2.6em]
\Q_p(\zeta_{p^n}) & & \\
\vdots \ar[u, no head] & & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] \ar[rr, no head, "\textstyle U^{(2)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9, "\textstyle(\Z/p^2\Z)^\times"'' pos=0.9] & & {} \\
\Q_p(\zeta_p) \ar[u, no head, "\Z/p\Z"''] \ar[rr, no head, "\textstyle U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9] & & {} \\
\Q_p \ar[u, no head, "(\Z/p\Z)^\times"''] & &
\end{tikzcd}
See \cite[Chapter IV, \S 4, Proposition 17]{SerreLocalFields}.', statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-09 12:00:00', updated_by = 'codex' WHERE id = 405;

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-2026-12-09b', json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))), 'codex', '2026-12-09 12:00:00'
FROM results r WHERE r.id = 405;

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at) SELECT 'setting', r.key, r.revision, 'fix-remarks-2026-12-09b', json_object('key', r.key, 'value', r.value), 'codex', '2026-12-09 12:00:00' FROM settings r WHERE r.key = 'needs_rebuild' AND r.value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

DELETE FROM refs WHERE source_result_id = 405 AND source_proof_id IS NULL;

INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (405, NULL, 'NB28');

INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (405, NULL, 'NB29');

INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (405, NULL, 'NB27');
