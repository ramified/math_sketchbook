-- ea24-tower-2026-12-08
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM results WHERE id = 369 AND tag = 'EA24' AND revision = 1
    AND statement_tex = 'Use \ref{S2B4}. The bottom field is $\Q$, $E$ is the given number field, $E_{S_\ell}$ is its maximal extension unramified at finite places away from $\ell$, and $\overline E$ is an algebraic closure of $E$.
\begin{tikzcd}
\Q \ar[r,hook] &
E \ar[r,hook,"G_{E,S_\ell}"] \ar[rr,hook,bend right=22,"G_E"''] &
E_{S_\ell} \ar[r,hook,"H"] & \overline E
\end{tikzcd}
The labels are $G_E=\operatorname{Gal}(\overline E/E)$, $H=\operatorname{Gal}(\overline E/E_{S_\ell})$ and $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)\cong G_E/H$. For each finite $v\notin S_\ell$, the \hyperref[S2BK]{inertia group} $I_v$ lies in $H$.')
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '369' AND revision > 1)
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = 'ea24-tower-2026-12-08');
INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'ea24-tower-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  COALESCE(r.updated_by, '(before history)'), '2026-12-08 00:23:19'
FROM results r WHERE r.id = 369;
UPDATE results SET statement_tex = 'Use \ref{S2B4}. The bottom field is $\Q$, $E$ is the given number field, $E_{S_\ell}$ is its maximal extension unramified at finite places away from $\ell$, and $\overline E$ is an algebraic closure of $E$. For a finite place $v\notin S_\ell$ of $E$, fix a place of $\overline E$ above it, let $I_v$ be its \hyperref[S2BK]{inertia group} and $\overline E^{I_v}$ the fixed field of $I_v$. Larger fields stand higher, and each line carries the Galois group of the upper field over the lower one.
\begin{tikzcd}[column sep=2.4em, row sep=2.2em]
 & \overline E & \\
 & & \overline E^{I_v} \ar[ul, no head, "I_v"''] \\
 & E_{S_\ell} \ar[uu, no head, "H"] \ar[ur, no head] & \\
 & E \ar[u, no head, "G_{E,S_\ell}"''] \ar[uuu, no head, bend left=35, "G_E"] & \\
 & \Q \ar[u, no head] &
\end{tikzcd}
The labels are $G_E=\operatorname{Gal}(\overline E/E)$, $H=\operatorname{Gal}(\overline E/E_{S_\ell})$ and $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)\cong G_E/H$. The line from $E_{S_\ell}$ up to $\overline E^{I_v}$ says $I_v\subseteq H$: the extension $E_{S_\ell}/E$ is unramified at $v$.', statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-12-08 00:23:19', updated_by = 'codex'
WHERE id = 369;
INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'ea24-tower-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  'codex', '2026-12-08 00:23:19'
FROM results r WHERE r.id = 369;
DELETE FROM refs WHERE source_result_id = 369 AND source_proof_id IS NULL;
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (369, NULL, 'S2B4');
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (369, NULL, 'S2BK');
