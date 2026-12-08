-- longer-stubs-2026-12-08
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM results WHERE id = 369 AND tag = 'EA24' AND revision = 4)
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '369' AND revision > 4)
  OR NOT EXISTS (SELECT 1 FROM results WHERE id = 405 AND tag = 'NB2C' AND revision = 1)
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '405' AND revision > 1)
  OR NOT EXISTS (SELECT 1 FROM results WHERE id = 410 AND tag = 'NB2H' AND revision = 1)
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = '410' AND revision > 1)
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = 'longer-stubs-2026-12-08');

-- EA24
INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'longer-stubs-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  COALESCE(r.updated_by, '(before history)'), '2026-12-08 13:00:00'
FROM results r WHERE r.id = 369;
UPDATE results SET statement_tex = 'Use \ref{S2B4}. The bottom field is $\Q$, $E$ is the given number field, $E_{S_\ell}$ is its maximal extension unramified at finite places away from $\ell$, and $\overline E$ is an algebraic closure of $E$. For a finite place $v\notin S_\ell$ of $E$, fix a place of $\overline E$ above it, let $I_v$ be its \hyperref[S2BK]{inertia group} and $\overline E^{I_v}$ the fixed field of $I_v$. Larger fields stand higher, and each line carries the Galois group of the upper field over the lower one. The horizontal line at $E$ carries the group of the top field $\overline E$ over $E$.
\begin{tikzcd}[column sep=2.4em, row sep=2.2em]
 & & \overline E & \\
 & & & \overline E^{I_v} \ar[ul, no head, "I_v"''] \\
 & & E_{S_\ell} \ar[uu, no head, "H"] \ar[ur, no head] & \\
{} & & E \ar[u, no head, "G_{E,S_\ell}"''] \ar[ll, no head, "G_E"'' pos=0.9] & \\
 & & \Q \ar[u, no head] &
\end{tikzcd}
The labels are $G_E=\operatorname{Gal}(\overline E/E)$, $H=\operatorname{Gal}(\overline E/E_{S_\ell})$ and $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)\cong G_E/H$. The line from $E_{S_\ell}$ up to $\overline E^{I_v}$ says $I_v\subseteq H$: the extension $E_{S_\ell}/E$ is unramified at $v$.', statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-12-08 13:00:00', updated_by = 'codex'
WHERE id = 369;
INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'longer-stubs-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  'codex', '2026-12-08 13:00:00'
FROM results r WHERE r.id = 369;

-- NB2C
INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'longer-stubs-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  COALESCE(r.updated_by, '(before history)'), '2026-12-08 13:00:00'
FROM results r WHERE r.id = 405;
UPDATE results SET statement_tex = 'Let $n\ge1$ and $m\ge2$ be integers with $p\nmid m$. In $\Q_p(\zeta_{p^n})$ and $\Q_p(\zeta_m)$, with $v$ as in \ref{NB28},
$$
v(1-\zeta_{p^n})=\frac1{\varphi(p^n)},\qquad v(1-\zeta_m)=0.
$$
So $\Q_p(\zeta_{p^n})/\Q_p$ is \hyperref[NB29]{totally ramified} of degree $\varphi(p^n)$ with uniformizer $1-\zeta_{p^n}$, the extension $\Q_p(\zeta_m)/\Q_p$ is unramified, and
$$
\operatorname{Gal}\bigl(\Q_p(\zeta_{p^n})/\Q_p\bigr)\cong(\Z/p^n\Z)^\times.
$$
In the tower below, the step from $\Q_p$ to $\Q_p(\zeta_p)$ is tamely ramified and every step above it is wildly ramified of degree $p$. The horizontal line at $\Q_p(\zeta_p)$ carries the group of the top field over it, which corresponds to $U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}=(1+p\Z_p)/(1+p^n\Z_p)$ in $(\Z/p^n\Z)^\times=\Z_p^\times/U^{(n)}_{\Q_p}$.
\begin{tikzcd}[column sep=2.6em, row sep=1.8em]
\Q_p(\zeta_{p^n}) & & \\
\vdots \ar[u, no head] & & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] & & \\
\Q_p(\zeta_p) \ar[u, no head, "\Z/p\Z"''] \ar[rr, no head, "U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9] & & {} \\
\Q_p \ar[u, no head, "(\Z/p\Z)^\times"''] & &
\end{tikzcd}
See \cite[Chapter IV, \S 4, Proposition 17]{SerreLocalFields}.', statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-12-08 13:00:00', updated_by = 'codex'
WHERE id = 405;
INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'longer-stubs-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  'codex', '2026-12-08 13:00:00'
FROM results r WHERE r.id = 405;

-- NB2H
INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'longer-stubs-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  COALESCE(r.updated_by, '(before history)'), '2026-12-08 13:00:00'
FROM results r WHERE r.id = 410;
UPDATE results SET statement_tex = 'The \hyperref[NB2F]{standard extensions} and the groups of \ref{NB2G} fit into one diagram. Larger fields stand higher, and each line carries the Galois group of the upper field over the lower one. A horizontal line at a field carries, above it, the group of $F^{\mathrm{sep}}$ over that field and, below it, the group of that field over $F$.
\begin{tikzcd}[column sep=2.6em, row sep=2.2em]
{} & & & F^{\mathrm{sep}} & & \\
 & & F^{\mathrm{ab}}\cdot F^{\mathrm{tr}} \ar[ur, no head] & & & \\
 & & & F^{\mathrm{tr}} \ar[uu, no head, "P_F"''] \ar[ul, no head, "U_F^{(1)}"''] \ar[rr, no head, "\widehat\Z^{(p)}\rtimes\widehat\Z"'' pos=0.9] & & {} \\
{} & & F^{\mathrm{ab}} \ar[uu, no head, "(q-1)\widehat\Z^{(p)}"] \ar[ll, no head, "\widehat{F^\times}" pos=0.9] & & & \\
 & & & F^{\mathrm{ur}} \ar[uu, no head, "\widehat\Z^{(p)}"''] \ar[ul, no head, "\mathcal O_F^\times"''] \ar[rr, no head, "I_F" pos=0.9] & & {} \\
 & & & F \ar[u, no head, "\widehat\Z"''] & &
\end{tikzcd}
The label $(q-1)\widehat\Z^{(p)}$ is the subgroup of index $q-1$ in $\operatorname{Gal}(F^{\mathrm{tr}}/F^{\mathrm{ur}})\cong\widehat\Z^{(p)}$ fixing $F^{\mathrm{ab}}\cap F^{\mathrm{tr}}$, since $\operatorname{Gal}(F^{\mathrm{ab}}\cap F^{\mathrm{tr}}/F^{\mathrm{ur}})\cong\mathcal O_F^\times/U_F^{(1)}\cong k_F^\times$ by \ref{NB2G}(iv). For $F=\Q_p$ put $q=p$.', statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-12-08 13:00:00', updated_by = 'codex'
WHERE id = 410;
INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'longer-stubs-2026-12-08',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding,
    'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  'codex', '2026-12-08 13:00:00'
FROM results r WHERE r.id = 410;
