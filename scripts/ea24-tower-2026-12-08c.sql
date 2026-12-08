-- ea24-tower-2026-12-08c
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM results WHERE id = 369 AND tag = 'EA24' AND revision = 3
    AND statement_tex = 'Use \ref{S2B4}. The bottom field is $\Q$, $E$ is the given number field, $E_{S_\ell}$ is its maximal extension unramified at finite places away from $\ell$, and $\overline E$ is an algebraic closure of $E$. For a finite place $v\notin S_\ell$ of $E$, fix a place of $\overline E$ above it, let $I_v$ be its \hyperref[S2BK]{inertia group} and $\overline E^{I_v}$ the fixed field of $I_v$. Larger fields stand higher, and each line carries the Galois group of the upper field over the lower one. The horizontal line at $E$ carries the group of the top field $\overline E$ over $E$.
\begin{tikzcd}[column sep=2.4em, row sep=2.2em]
 & \overline E & \\
 & & \overline E^{I_v} \ar[ul, no head, "I_v"''] \\
 & E_{S_\ell} \ar[uu, no head, "H"] \ar[ur, no head] & \\
 & E \ar[u, no head, "G_{E,S_\ell}"''] \ar[r, no head, "G_E"] & {} \\
 & \Q \ar[u, no head] &
\end{tikzcd}
The labels are $G_E=\operatorname{Gal}(\overline E/E)$, $H=\operatorname{Gal}(\overline E/E_{S_\ell})$ and $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)\cong G_E/H$. The line from $E_{S_\ell}$ up to $\overline E^{I_v}$ says $I_v\subseteq H$: the extension $E_{S_\ell}/E$ is unramified at $v$.')
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '369' AND revision > 3)
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = 'ea24-tower-2026-12-08c');
INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'ea24-tower-2026-12-08c',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  COALESCE(r.updated_by, '(before history)'), '2026-12-08 00:34:38'
FROM results r WHERE r.id = 369;
UPDATE results SET statement_tex = 'Use \ref{S2B4}. The bottom field is $\Q$, $E$ is the given number field, $E_{S_\ell}$ is its maximal extension unramified at finite places away from $\ell$, and $\overline E$ is an algebraic closure of $E$. For a finite place $v\notin S_\ell$ of $E$, fix a place of $\overline E$ above it, let $I_v$ be its \hyperref[S2BK]{inertia group} and $\overline E^{I_v}$ the fixed field of $I_v$. Larger fields stand higher, and each line carries the Galois group of the upper field over the lower one. The horizontal line at $E$ carries the group of the top field $\overline E$ over $E$.
\begin{tikzcd}[column sep=2.4em, row sep=2.2em]
 & \overline E & \\
 & & \overline E^{I_v} \ar[ul, no head, "I_v"''] \\
 & E_{S_\ell} \ar[uu, no head, "H"] \ar[ur, no head] & \\
{} & E \ar[u, no head, "G_{E,S_\ell}"''] \ar[l, no head, "G_E"'' pos=0.9] & \\
 & \Q \ar[u, no head] &
\end{tikzcd}
The labels are $G_E=\operatorname{Gal}(\overline E/E)$, $H=\operatorname{Gal}(\overline E/E_{S_\ell})$ and $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)\cong G_E/H$. The line from $E_{S_\ell}$ up to $\overline E^{I_v}$ says $I_v\subseteq H$: the extension $E_{S_\ell}/E$ is unramified at $v$.', statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-12-08 00:34:38', updated_by = 'codex'
WHERE id = 369;
INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'ea24-tower-2026-12-08c',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  'codex', '2026-12-08 00:34:38'
FROM results r WHERE r.id = 369;
DELETE FROM refs WHERE source_result_id = 369 AND source_proof_id IS NULL;
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (369, NULL, 'S2B4');
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES (369, NULL, 'S2BK');
