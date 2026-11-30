-- Address editorial remarks 38 and 40–43 on the 2026-11-30 backup.
-- Apply the entire file in one transaction, as for the Chapter 3–5 restructure.
-- The first statement rolls that transaction back if the baseline has drifted.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_sections(id, tag, revision, parent_id, position) AS (VALUES
  (107, '8JU4', 10, 111, 3)
),
expected_results(id, tag, revision, section_id, position, listed, state, visibility) AS (VALUES
  (128, '8JU9', 8, 113, 4, 1, 'active', 'published'),
  (301, 'Y22D', 1, 113, 5, 1, 'active', 'published'),
  (168, '8JVM', 5, 113, 6, 0, 'active', 'published'),
  (161, '8JVD', 6, 113, 7, 1, 'active', 'published'),
  (186, 'C4S2', 1, 106, 1, 1, 'active', 'published'),
  (154, '8JV2', 5, 106, 2, 1, 'active', 'published'),
  (127, '8JU8', 5, 106, 3, 0, 'active', 'published'),
  (187, 'C4W2', 2, 107, 1, 1, 'active', 'published'),
  (131, '8JUC', 8, 107, 4, 0, 'active', 'published'),
  (129, '8JUA', 4, 107, 2, 1, 'active', 'published'),
  (130, '8JUB', 4, 107, 3, 0, 'active', 'published'),
  (303, 'Y22F', 1, 133, 2, 1, 'active', 'published'),
  (134, '8JUF', 5, 109, 1, 1, 'active', 'published'),
  (165, '8JVH', 4, 108, 1, 1, 'active', 'published'),
  (132, '8JUD', 6, 108, 5, 1, 'active', 'published'),
  (185, 'C3T2', 2, 135, 3, 1, 'active', 'published'),
  (126, '8JU7', 9, 135, 1, 1, 'active', 'published'),
  (300, 'Y22C', 1, 132, 2, 1, 'active', 'published'),
  (286, 'V225', 2, 130, 14, 0, 'active', 'published'),
  (293, 'D228', 1, 130, 14, 0, 'active', 'published'),
  (294, 'D229', 1, 130, 12, 0, 'active', 'published')
),
expected_proofs(id, result_id, revision, position, status, visibility) AS (VALUES
  (114, 129, 7, 1, 'ai_generated', 'published')
),
new_tags(tag) AS (VALUES
  ('Y22H'),
  ('Y22J'),
  ('Y22K'),
  ('Y22M'),
  ('Y22N'),
  ('Y22P'),
  ('Y22Q'),
  ('Y22R')
),
new_history_keys(entity, entity_key) AS (VALUES
  ('result', '305'),
  ('result', '306'),
  ('result', '307'),
  ('result', '308'),
  ('result', '309'),
  ('result', '310'),
  ('result', '311'),
  ('result', '312'),
  ('proof', '196'),
  ('proof', '197'),
  ('proof', '198'),
  ('proof', '199'),
  ('proof', '200'),
  ('proof', '201')
),
result_slots(section_id, position) AS (VALUES
  (113, 4),
  (113, 5),
  (113, 6),
  (113, 7),
  (113, 8),
  (106, 1),
  (106, 2),
  (106, 3),
  (106, 4),
  (106, 5),
  (107, 1),
  (107, 2),
  (107, 3),
  (107, 4),
  (107, 5),
  (107, 6),
  (107, 7),
  (107, 8),
  (107, 9)
),
proof_slots(result_id, position) AS (VALUES
  (309, 1),
  (310, 1),
  (312, 1),
  (286, 1),
  (293, 1),
  (294, 1)
),
expected_refs(id, source_result_id, source_proof_id, target_tag) AS (VALUES
  (537, 129, NULL, 'C4S2'),
  (538, 129, NULL, 'C4W2'),
  (539, 129, NULL, '8JVE'),
  (540, 129, NULL, '8JVF'),
  (541, 129, NULL, '8JV2'),
  (546, 132, NULL, '8JVH'),
  (547, 132, NULL, '8JVE'),
  (548, 132, NULL, '8JVF'),
  (549, 134, NULL, 'C4S2'),
  (550, 134, NULL, 'C4W2'),
  (551, 134, NULL, '8JUA'),
  (552, 134, NULL, '8JU7'),
  (553, 134, NULL, '8JVE'),
  (576, 165, NULL, '8JVC'),
  (577, 165, NULL, '8JVP'),
  (578, 165, NULL, '8JU7'),
  (579, 165, NULL, '8JVQ'),
  (580, 165, NULL, '8JF7'),
  (581, 165, NULL, '8JUW'),
  (585, 185, NULL, '8JVC'),
  (586, 185, NULL, '8JVA'),
  (587, 186, NULL, '8JU7'),
  (588, 186, NULL, '8JVE'),
  (589, 186, NULL, '8JU8'),
  (590, 186, NULL, '8JV2'),
  (838, 154, NULL, '8JVE'),
  (839, 154, NULL, '8JU9'),
  (840, 154, NULL, 'C4W2'),
  (841, 154, NULL, 'KD27'),
  (842, 187, NULL, 'C4S2'),
  (843, 187, NULL, 'KF25'),
  (844, 187, NULL, 'KD25'),
  (845, 187, NULL, '8JVK'),
  (939, 129, 114, 'KF27'),
  (940, 129, 114, '8JUB'),
  (941, 129, 114, 'KC24'),
  (942, 129, 114, 'C4W2'),
  (943, 129, 114, '8JUC'),
  (944, 129, 114, '8JU9'),
  (945, 129, 114, '8JVF'),
  (946, 129, 114, 'C4S2'),
  (947, 129, 114, '8JUG'),
  (1107, 286, NULL, 'V224'),
  (1108, 286, NULL, 'KE25'),
  (1109, 286, NULL, 'KF25'),
  (1121, 293, NULL, 'KD22'),
  (1122, 293, NULL, 'V224'),
  (1123, 294, NULL, 'D228'),
  (1124, 294, NULL, 'UA25'),
  (1125, 294, NULL, 'KF29'),
  (1126, 294, NULL, 'C4W2'),
  (1133, 300, NULL, 'C4W2'),
  (1134, 300, NULL, '8JU9'),
  (1135, 300, NULL, '8JVP'),
  (1136, 300, NULL, '8JG8'),
  (1137, 300, NULL, '8JV6'),
  (1138, 300, NULL, '8JU7'),
  (1139, 300, NULL, '8JVH'),
  (1140, 300, NULL, '8JVG'),
  (1141, 300, NULL, '8JUD'),
  (1142, 300, NULL, '8JVE'),
  (1143, 300, NULL, '8JVJ'),
  (1149, 303, NULL, 'Y22E'),
  (1150, 303, NULL, 'KF25'),
  (1151, 303, NULL, '8JU9'),
  (1152, 303, NULL, 'KC24'),
  (1153, 303, NULL, '8JUC'),
  (1154, 303, NULL, '8JUA')
),
current_refs AS (
  SELECT id, source_result_id, source_proof_id, target_tag FROM refs
  WHERE (source_proof_id IS NULL AND source_result_id IN (129, 303, 187, 186, 154, 134, 165, 132, 185, 126, 300, 286, 293, 294))
   OR source_proof_id IN (114)
)
SELECT 0 WHERE
  EXISTS (
    SELECT 1 FROM expected_sections e LEFT JOIN sections s ON s.id = e.id AND s.tag = e.tag
    WHERE s.revision IS NOT e.revision OR s.parent_id IS NOT e.parent_id OR s.position IS NOT e.position
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'section' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id OR r.position IS NOT e.position
      OR r.listed IS NOT e.listed OR r.state IS NOT e.state OR r.visibility IS NOT e.visibility
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (
    SELECT 1 FROM expected_proofs e LEFT JOIN proofs p ON p.id = e.id AND p.result_id = e.result_id
    WHERE p.revision IS NOT e.revision OR p.position IS NOT e.position
      OR p.status IS NOT e.status OR p.visibility IS NOT e.visibility
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'proof' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (SELECT 1 FROM tags t JOIN new_tags n ON t.tag = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM revisions JOIN new_history_keys USING (entity, entity_key))
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = 'remarks-38-43-2026-11-30')
  OR EXISTS (SELECT 1 FROM results WHERE id IN (305, 306, 307, 308, 309, 310, 311, 312))
  OR EXISTS (SELECT 1 FROM proofs WHERE id IN (196, 197, 198, 199, 200, 201))
  OR EXISTS (
    SELECT 1 FROM results r JOIN result_slots s USING (section_id, position)
    WHERE r.id NOT IN (SELECT id FROM expected_results)
  )
  OR EXISTS (SELECT 1 FROM proofs JOIN proof_slots USING (result_id, position))
  OR EXISTS (SELECT * FROM current_refs EXCEPT SELECT * FROM expected_refs)
  OR EXISTS (SELECT * FROM expected_refs EXCEPT SELECT * FROM current_refs)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND revision = 1)
  OR EXISTS (
    SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = 'needs_rebuild'
      AND revision > 1
  );

-- Save missing baseline snapshots and retain existing editorial history.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(s.id AS TEXT), s.revision, 'remarks-38-43-2026-11-30',
       json_object('tag', s.tag, 'kind', s.kind, 'title', s.title,
                   'intro_tex', s.intro_tex, 'parent_id', s.parent_id, 'position', s.position,
                   'appendix', s.appendix),
       'codex', '2026-11-30 16:00:00'
FROM sections s WHERE s.id IN (107);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'remarks-38-43-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title,
                   'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position,
                   'listed', r.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)), 'understanding', r.understanding),
       'codex', '2026-11-30 16:00:00'
FROM results r WHERE r.id IN (128, 301, 168, 161, 186, 154, 127, 187, 131, 129, 130, 303, 134, 165, 132, 185, 126, 300, 286, 293, 294);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'remarks-38-43-2026-11-30',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status,
                   'generated_by', p.generated_by, 'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by,
                   'review_notes', p.review_notes, 'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-30 16:00:00'
FROM proofs p WHERE p.id IN (114);

-- Apply the edits and reserve the new result tags and positions.
UPDATE sections SET intro_tex = 'The comparison in \ref{Y22M} starts with the scales and weights from \ref{C4W2}. The divisibility lower bound \ref{Y22N} and the size upper bound \ref{Y22P} constrain the same gain $\Gamma$. The matching in \ref{8JUC} converts the size term to the main term of the weighted count. The allowances in \ref{Y22Q} then give the bound on $\Delta_u$ in \ref{8JUA}. \ref{Y22R} estimates their size before the normalization in \ref{8JU6}.',
       intro_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 107;

UPDATE results SET position = 5,
       listed = 1,
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 128;

UPDATE results SET position = 6,
       listed = 1,
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 301;

UPDATE results SET position = 7,
       listed = 0,
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 168;

UPDATE results SET position = 8,
       listed = 1,
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 161;

UPDATE results SET position = 3,
       listed = 1,
       statement_tex = 'Assume the \hyperref[Y22J]{field-existence input} and the \hyperref[Y22K]{chain-record input} of \ref{PRB8}. For each primitive $\psi$, let $0<\varepsilon_0(\psi)\le1/52$ be the bound $\varepsilon_1$ of Hypothesis 18.10. For each real $0<\varepsilon<\varepsilon_0(\psi)$ there are real numbers $J=J(\psi,\varepsilon)\ge2$ and $x_{\rm chain}=x_{\rm chain}(\psi,\varepsilon)\ge3$, depending only on $\psi,\varepsilon$, such that for every real $Y_0\ge3$ there is a window $[Y,Y^{3/2}]$ with $Y\ge\max(Y_0,x_{\rm chain})$ and a common base $3\le Y_{\rm base}\le Y$ with $Y^2\le Y_{\rm base}^J$. At each real $x$ in this window there are data as in \cite[Definitions 6.1 and 18.1]{Adriazola}, including primes meeting \ref{8JU7} at this base, a tower with $x^{2+8\varepsilon}\le n=|A|\le2x^{2+8\varepsilon}$, and the sets $T,T_2$ satisfying the coset and density conditions in \ref{8JVE}. They give the cohomological bound of \ref{8JU8} and admit chain records with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}. The choice of admissible data with these records is made at each $x$.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 186;

UPDATE results SET position = 4,
       listed = 1,
       statement_tex = 'For a chain of $m$ theta lifts at scale $x$ with parameter $\varepsilon>0$ and translates $t\in T$, write $h=|T|$, $n=|A|$, and $b=\exp(x^\varepsilon)$ as in \ref{8JVE}. The number of large weights per level is $h_2=|T_2|$ in that notation. Write $k$ for the rank-error parameter of the chain. Put
$$
B_0=2nmbx^\varepsilon,\qquad N_c=\frac{h_2 k b x^{2\varepsilon}}{n^2}.
$$
For $u_0\in A_0$, let $S$ be the sum of the \hyperref[8JU9]{weighted prime-power counts} over $t\in T$ and the $m$ levels, with the admissible weight functions $w_{u_0,j}$ from \ref{C4W2}. Let $\Gamma$ be the total divisibility gain of the lifts at the inert primes and $I$ the index loss there.

The nonnegative numbers $e_D,e_L$ are error exponents if there is a constant $C>0$, independent of $x$, such that for the theta-lift chains at all scales $x$ of the construction and for every $u_0\in A_0$,
$$
S-\Gamma\leqslant C\,hmb\,x^{e_L\varepsilon},
\qquad 0\leqslant I\leqslant C\,hmb\,x^{e_L\varepsilon},
$$
and, for every auxiliary prime $T_w$ of the chain,
$$
\mu(R^\vee)+h_w-L\leqslant D_w+C\,h\,\upsilon\Lambda_{\upsilon}+C\,m(B_0+N_c)\,x^{e_D\varepsilon}.
$$
Here $\mu(R^\vee)$ is the \hyperref[KD27]{slope} of the dual of the top lattice $R$ of automorphic forms, $h_w$ bounds the height of the period map at $T_w$, and $L$ is the sum of the local terms of the lifts. With $D_{\rm div}$ and $A_*$ of \ref{8JUC}, put $D_w=D_{\rm div}-A_*\ln T_w$. Here $\upsilon=xb$, and $\Lambda_{\upsilon}=\ln(\upsilon\,\mathrm{rd}_E)$ with $\mathrm{rd}_E$ the root discriminant of the auxiliary field $E$.
See \cite[Definition 18.9(K1), (K4)]{Adriazola}.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 154;

UPDATE results SET position = 5,
       listed = 0,
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 127;

UPDATE results SET position = 2,
       listed = 1,
       statement_tex = 'For each real $0<\varepsilon<1/52$ there is a real number $x_{\rm wt}(\varepsilon)\ge3$, depending only on $\varepsilon$, such that for every real $x\ge x_{\rm wt}(\varepsilon)$ and any admissible arithmetic data as in \ref{C4S2} at $x$, the construction gives a chain of $m\ge1$ successive \hyperref[KF25]{theta lifts} between spaces of automorphic forms on \hyperref[KD25]{definite unitary groups} of increasing rank. Use the scales and weights of \ref{8JVK}. For each $u\in A_0$ and $1\le j\le m$, the weight at a label $\alpha\in\Phi$ is the archimedean parameter of the $j$th lift,
\[
 w_{u,j}(\alpha)=b_1(\alpha)+(j-\tfrac12)h_0,
 \qquad h_0=2\lceil x^{402}\rceil.
\]
Here $b_1(\alpha)$ depends on $u$ and on the admissible arithmetic choices. With $W$ the number of roots of unity in the auxiliary field, the construction meets \ref{8JVK} with $\rho_w=W+mh_0$.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 187;

UPDATE results SET position = 5,
       listed = 1,
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 131;

UPDATE results SET position = 7,
       listed = 1,
       statement_tex = 'Fix a primitive $\psi$ and a real $0<\varepsilon<\varepsilon_0(\psi)$ from \ref{C4S2}. There is a real number $x_{\rm div}(\psi,\varepsilon)\ge x_{\rm wt}(\varepsilon)$, depending only on $\psi,\varepsilon$, such that the following holds for every real $x\ge x_{\rm div}(\psi,\varepsilon)$ with chains of \ref{C4S2} and scales and weights of \ref{C4W2}. Use their \hyperref[8JVE]{Fourier data} and \hyperref[8JVF]{centered sums} $\Delta_u$. Let $a_E=xb$ be the common size parameter and $k$ the rank-error parameter. Set
\[
\mathcal B=h a_E\left(1+\frac{m^2}{k}\right)+m(B_0+N_c),
\]
with $B_0,N_c$ from \ref{8JV2}. For the common error from \ref{Y22Q} and the \hyperref[8JV2]{error exponents} $e_D,e_L$, one has for every $u\in A_0$
\[
\Delta_u\le E_{\rm err}\le x^{(e_D+e_L+3)\varepsilon}\mathcal B .
\]',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 129;

UPDATE results SET position = 9,
       listed = 0,
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 130;

UPDATE results SET statement_tex = 'In place of the integer $D$ in \ref{Y22E}, use the period lattices of a chain of \hyperref[KF25]{theta lifts}. The lower and upper estimates in \ref{Y22N} and \ref{Y22P} compare the same logarithmic gain $\Gamma$. The size side has the main term by \ref{8JUC}. The combined comparison \ref{8JUA} bounds the centered count by the error allowances of \ref{Y22Q}, estimated in \ref{Y22R}.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 303;

UPDATE results SET statement_tex = 'Let $\psi$ be primitive and $0<\varepsilon<\varepsilon_0(\psi)$ from \ref{C4S2}. Put
\[
x_{\rm arith}(\psi,\varepsilon)=
\max\bigl(x_{\rm chain}(\psi,\varepsilon),x_{\rm wt}(\varepsilon),
          x_{\rm div}(\psi,\varepsilon)\bigr),
\]
with the real numbers from \ref{C4S2}, \ref{C4W2}, and \ref{8JUA}. For every real $Y_0\ge3$ there is a window $[Y,Y^{3/2}]$ with $Y\ge\max(Y_0,x_{\rm arith})$. At every real $x$ in the window there are admissible arithmetic data of \ref{C4S2}, with primes satisfying \ref{8JU7} and admissible scales and weights from \ref{C4W2}. For the corresponding Fourier data of \ref{8JVE},
\[
D_\psi(x)\le20x^{1/2+61\varepsilon/8}.
\]',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 134;

UPDATE results SET statement_tex = 'Fix a primitive $\psi$ and $0<\varepsilon<1/52$. There is a real number $x_{\rm aux}(\psi,\varepsilon)\ge3$, depending only on $\psi,\varepsilon$, such that the following holds for every real $x\ge x_{\rm aux}(\psi,\varepsilon)$. Take groups as in \ref{8JVC} and \ref{8JVP} with $n=|A|\le2x^{9/4}$, and primes $q,d$ satisfying the conditions of \ref{8JU7} for some $Y_{\rm base},J$ with $Y_{\rm base}\le x\le Y_{\rm base}^J$. Use the primitive representatives $\xi^*$ of \ref{8JVQ}, the sums $G_{\xi^*}$ of \ref{8JF7}, and $X''=\exp(x^{\varepsilon/3})$.

\begin{enumerate}
\item[(i)] For each $\xi\in\widehat B$ and each real $y\ge X''/3$,
\[
|G_{\xi^*}(y)|\le y\omega_x,\qquad
\omega_x=\exp(-x^{\varepsilon/8}),\qquad
2f(x+1)\omega_x\le 1/x.
\]
\item[(ii)] For every $\xi$ indexing the \hyperref[8JUW]{auxiliary-character sum},
\[
|G_{\xi^*}(x)|\le x^{1/2+\varepsilon},\qquad
\left|\frac{L''(1,\xi^*)}{L(1,\xi^*)}\right|
\le C_{\rm twist}(\psi,\varepsilon)\ln(x+1).
\]
Here $C_{\rm twist}(\psi,\varepsilon)>0$ is independent of the window and of $x$.
\end{enumerate}',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 165;

UPDATE results SET statement_tex = 'Fix a primitive $\psi$ of order $o$ and $0<\varepsilon<1/52$. With $x_{\rm aux}$ from \ref{8JVH}, there is a real number $x_{\rm cmp}(\psi,\varepsilon)\ge x_{\rm aux}(\psi,\varepsilon)$, depending only on $\psi,\varepsilon$, such that the following holds for every real $x\ge x_{\rm cmp}(\psi,\varepsilon)$. Take any Fourier data of \ref{8JVE} whose primes satisfy the hypotheses of \ref{8JVH}. Then
\[
\mathcal G_\psi(x)
\le D_\psi(x)+\frac{4}{x\delta_2}
        +(3o+4)x^{1/2+\varepsilon},
\]
where $D_\psi$ is defined in \ref{8JVF}.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 132;

UPDATE results SET statement_tex = 'Fix a primitive $\psi$ of order $o$, a real $0<\varepsilon<1/52$ and a constant $K\ge2$. There is a real number $x_{\rm col}(\psi,\varepsilon,K)\ge3$, depending only on $\psi,\varepsilon,K$, such that for every real $x\ge x_{\rm col}(\psi,\varepsilon,K)$ one can choose $e$ in \ref{8JVC} so that $n=|A|$ satisfies $x^{2+8\varepsilon}\le n\le 2x^{2+8\varepsilon}$. For every such $e$, the following sets exist.

\begin{enumerate}
\item[(i)] A nonempty $T\subseteq A$ of size between $\tfrac12 n x^{-\varepsilon/8}$ and $n x^{-\varepsilon/8}$, with $\mu_C=\lambda_C$ for all cosets of $A_0$, using $k=3$ in \ref{8JVA}.
\item[(ii)] For every integer $2\le L\le K\ln x$, a subset $T_2\subseteq A_0$ of size at least $n x^{-\varepsilon}$. More precisely, $A_0$ is cyclic, and for a generator $a_0$ one can take $T_2=\left\{s a_0\;\middle|\;s\in S\right\}$, where $S$ consists of integers $0\le s<|A_0|/(4L)$. No distinct $s_1,s_2,s_3\in S$ satisfy $j(s_2-s_1)=i(s_3-s_1)$ modulo $|A_0|$ with $0<|i|,|j|\le L$. Consequently, among any $L$ consecutive terms of a progression with step of order greater than $4L$ in $A$, at most two belong to any given translate of $T_2$. An orbit of a step of order at most $4L$ meets each translate in at most one point.
\end{enumerate}
The Fourier comparison uses only the coset proportion bound $|\mu_C-\lambda_C|\le x^{-1+\varepsilon}$ and the size and containment of $T_2$.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 185;

UPDATE results SET statement_tex = 'Fix a primitive $\psi$ of conductor $N_0$, put $M=8N_0$, and let $0<\varepsilon<1/52$ and $J\ge2$. At a base $Y_{\rm base}\ge3$, put $z=Y_{\rm base}^{\varepsilon/5}$ and $z''=z(\ln Y_{\rm base})^2$. The prime conditions at this base and exponent consist of the following.

\begin{enumerate}
\item[(a)] The primes $q,d$ are distinct and prime to $M$, with $q\equiv3\bmod8$, $d\equiv7\bmod16$, $z/2<\ln q\le z$ and $z''/2<\ln d\le z''$. The prime $q$ and each odd prime $p\le z$ divide $d+1$.
\item[(b)] For every primitive $\nu$ of conductor dividing $M$ and every $(i,j)\in\{0,1\}^2\smallsetminus\{(0,0)\}$, put $\chi=\nu(\frac{\cdot}{q})^i(\frac{\cdot}{d})^j$, taking a factor of exponent zero to be the conductor-one character. This product is primitive and $L(s,\chi)$ has no zeros for
\[
\Re s>1-\frac1{400},\qquad |\Im s|\le M\exp(z+jz'').
\]
\item[(c)] For every such $\chi$ and every real $y\in[Y_{\rm base},Y_{\rm base}^{J}]$,
\[
 |G_\chi(y)|\le y^{1/2+\varepsilon}.
\]
\end{enumerate}

There is a real number $Y_{\rm prime}(\psi,\varepsilon,J)\ge3$, depending only on $\psi,\varepsilon,J$, such that every real $Y_{\rm base}\ge Y_{\rm prime}(\psi,\varepsilon,J)$ admits a pair meeting all these conditions. Condition (c) is the prime-sum part of Estimate B.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 126;

UPDATE results SET statement_tex = '\begin{enumerate}
\item[(i)] The count uses weights that vary across the class labels. \ref{Y22H} explains their role.
\item[(ii)] The target is the sum $\mathcal G_\psi$ with weights $a_\chi$ of \ref{8JG8}. The finite-group averages of \ref{8JV6} remove unwanted characters and give the target characters those weights.
\item[(iii)] The averages leave auxiliary quadratic twists at $q,d$. The prime choice in \ref{8JU7} and the estimates in \ref{8JVH} control their contributions.
\end{enumerate}

For fixed primitive $\psi$ and a real margin $\eta>0$, take $\varepsilon$ as in \ref{8JVG}, with $61\varepsilon/8\le\eta$. On sufficiently distant windows with the data of \ref{8JVG}, the two bounds are
\begin{align*}
D_\psi(x)&\le20x^{1/2+\eta},\\
\mathcal G_\psi(x)&\le D_\psi(x)+O_{\psi,\eta}(x^{1/2+\eta}).
\end{align*}
The first bound is \ref{8JVG}. For the second, use \ref{8JUD} and $\delta_2\ge x^{-\varepsilon}$ from \ref{8JVE}. The constants are uniform over the window and its points for the chosen $\varepsilon$. \ref{8JVJ} combines the two bounds to obtain the interval estimate.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 300;

UPDATE results SET statement_tex = 'Let $V$ be a nonzero nondegenerate real quadratic space, with symmetric bilinear form $B$, and put $W=V\otimes_\R\R^2$. Give $W$ the bilinear form determined on pure tensors by
$$
\langle v\otimes x,v''\otimes x''\rangle=B(v,v'')\det(x,x'')
\qquad (v,v''\in V,\ x,x''\in\R^2).
$$
Then $(\mathrm O(V),\mathrm{SL}_2(\R))$ is a dual reductive pair in $\operatorname{Sp}(W)$ as in \ref{V224}.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 286;

UPDATE results SET statement_tex = 'Use the CM extension $E/E^+$ from \ref{KD22}. Let $V$ be a nonzero nondegenerate Hermitian space over $E$ with form $h_V$, and let $W$ be a nonzero nondegenerate skew-Hermitian space over $E$ with form $h_W$. Take both forms to be linear in the first variable. On $S=V\otimes_E W$, viewed over $E^+$, the form on pure tensors is
$$
\langle v\otimes w,v''\otimes w''\rangle
=\operatorname{Tr}_{E/E^+}\bigl(h_V(v,v'')h_W(w,w'')\bigr).
$$
The groups $\mathrm U(V)$ and $\mathrm U(W)$ acting on the two factors form a dual reductive pair in $\operatorname{Sp}(S)$ as in \ref{V224}.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 293;

UPDATE results SET statement_tex = 'Use the spaces and forms of \ref{D228}, with $V=V_1\perp V_2$ for two nonzero orthogonal summands. In the symplectic space $V\otimes_E W$ the two pairs in the notation of \ref{UA25} are
\begin{align*}
(G,H'')&=(\mathrm U(V_1)\times\mathrm U(V_2),\mathrm U(W)\times\mathrm U(W)),\\
(G'',H)&=(\mathrm U(V),\mathrm U(W)).
\end{align*}
These pairs form a seesaw, with block-diagonal $G\subseteq G''$ and diagonal $H\subseteq H''$.',
       statement_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 294;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('Y22H', 'result', '2026-11-30 16:00:00'),
  ('Y22J', 'result', '2026-11-30 16:00:00'),
  ('Y22K', 'result', '2026-11-30 16:00:00'),
  ('Y22M', 'result', '2026-11-30 16:00:00'),
  ('Y22N', 'result', '2026-11-30 16:00:00'),
  ('Y22P', 'result', '2026-11-30 16:00:00'),
  ('Y22Q', 'result', '2026-11-30 16:00:00'),
  ('Y22R', 'result', '2026-11-30 16:00:00');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (305, 'Y22H', 113, 4, 1, 'motivation', 'Why the count has weights', 'Each weight is an archimedean parameter of a lift. At a label $\alpha\in\Phi$ and level $j$, \ref{C4W2} gives $w_{u,j}(\alpha)=b_1(\alpha)+(j-\tfrac12)h_0$. The local divisibility comparison asks for a contribution from a prime power at scale $\upsilon$ only when $p^i<\upsilon/w$ for its assigned weight $w$. The amount requested is $(\upsilon/p^i-w)_+$ before the class factor and $\ln p$. This is the ramp in \cite[(3.10) and Section 12.5]{Adriazola}. The constant choice of weight recovers the \hyperref[Y228]{equal-weight count} by \ref{Y22D}.

The size comparison produces the average of $-\ln w$ in the main term by \ref{8JUC}. The weights also select which classes contribute at scale $x$ in the centered count. Weights near $b$ give cutoffs near $x$. Weights at most $2b''$ give cutoffs at least $X''/3$, where \ref{8JVH}(i) makes their centered contributions small. Changing $t$ reassigns the labels, and changing $u$ moves the set of large weights. The two averages in \ref{8JV6} use these shifts in the Fourier comparison \ref{8JUD}.', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (306, 'Y22J', 106, 1, 0, 'conjecture', 'The Selmer-bound input', 'This is the first input in \ref{PRB8}. For every primitive $\psi$, every real $0<\varepsilon<1/52$, and every integer-valued $e(x)$ satisfying $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property. For every real $X\ge X_0$ and every window pair $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds. At every real $x$ in the window let $E=E(\psi,e(x),q,d)$ be the fixed field of \cite[Definition 17.10]{Adriazola}, with Galois group $B$ in the notation of \ref{8JVP}, and set $s=\lfloor x^{401}\rfloor$. The groups \hyperref[8JU8]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and
\[
\sum_{\ell}(\ln\ell)\sum_{1\le r<s}
  \operatorname{length}_{\Z_\ell}S_{\ell,r}(E)
\le \exp\bigl(\tfrac12 x^\varepsilon\bigr)=\sqrt b .
\]
Here $b=\exp(x^\varepsilon)$ and window pairs are those in \cite[Definition 17.9]{Adriazola}. See \cite[Hypothesis 17.11 and Lemma 17.4]{Adriazola} for the window bound and the identification of the groups.', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (307, 'Y22K', 106, 2, 0, 'conjecture', 'The chain-record input', 'This is the second input in \ref{PRB8}. A chain record is the data in \cite[Definition 18.9]{Adriazola}: a finite family of auxiliary primes, Hermitian lattices with period-map height bounds, the top lattice, and local terms and slope parameters satisfying (K1)--(K8). In particular it records the gain $\Gamma$, the index loss $I$, and the inequalities with error exponents $e_D,e_L$ in \ref{8JV2}.

The assertion is that there are absolute real $e_D,e_L\ge0$, with $e_D=2$, $e_L=0$ permitted, such that the following holds. For every primitive $\psi$ there is a real $0<\varepsilon_0(\psi)\le1/52$. For every real $0<\varepsilon<\varepsilon_0(\psi)$ and every real $J\ge2$ there are real $C_*\ge1$, $C_H\ge0$ and $x_1\ge3$. At each real $x\ge x_1$ at which admissible data for a given window and base exist for this $J$, there is a choice of admissible data and scale and top weights for that same window and base. For this choice and each $u\in A_0$, every choice of the nodes in \ref{C4W2} from Proposition 18.7 admits a chain record with these constants and exponents. See \cite[Definition 18.1, Proposition 18.7 and Hypothesis 18.10]{Adriazola}.', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (308, 'Y22M', 107, 1, 1, 'motivation', 'How the bound on $\Delta_u$ is obtained', 'The two bounds in the lattice comparison of \ref{Q7MP}--\ref{Q7MR} meet at the logarithmic divisibility gain $\Gamma$. In \ref{Y22N}, local divisibility bounds $\Gamma$ from below by the sum of the weighted counts, up to an allowance for the prime powers the local argument misses. The slope and height comparison in \ref{Y22P} bounds $\Gamma$ from above using the same period lattices. The matching in \ref{8JUC} turns its geometric expression into the sum of the real main terms and the auxiliary-prime counting allowance.

Subtracting the main terms leaves the centered sum $\Delta_u$ bounded above by the combined allowances $E_{\rm err}$ of \ref{Y22Q}. The comparison uses $S$ as a lower bound up to error and requires no evaluation of its prime-power sum. The bound in \ref{8JUA} is an outline conditional on the two hypotheses in \ref{PRB8}.', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (309, 'Y22N', 107, 3, 1, 'proposition', 'Black box A. The divisibility lower bound', 'Use the chain records of \ref{C4S2} with the scales and weights of \ref{C4W2} at a real $x\ge x_{\rm wt}(\varepsilon)$. For a fixed $u\in A_0$ write $S_*=\sum_{t,j} S(t,\upsilon_t,w_{u,j})$ for the sum in \ref{8JV2}. With the record constant $C_*\ge1$, the exponent $e_L$ of \ref{8JV2}, and the counting allowance $e_1=C_*hmb x^{e_L\varepsilon}$, the total logarithmic divisibility gain $\Gamma$ and index loss $I$ satisfy
\[
S_*-e_1\le\Gamma,\qquad 0\le I\le e_1.
\]', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (310, 'Y22P', 107, 4, 1, 'proposition', 'Black box B. The size upper bound', 'Use the data of \ref{Y22N} for any $u\in A_0$. Take the nonnegative allowances $e_2,\ldots,e_7$ of \cite[Section 18.4]{Adriazola}, written in the book''s notation in \ref{Y22Q}. Take $D_{\rm div},A_*,\lambda,g_0$ as in \ref{8JUC}, with the source normalization $v_0=\tfrac12\mathrm{rd}_E$ and $E_{\rm count}=e_6$. The same gain $\Gamma$ satisfies
\begin{align*}
\Gamma&\le D_{\rm div}-A_*\lambda+mA_*g_0\\
      &\quad +e_2+e_3+e_4+e_5+e_7 .
\end{align*}', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (311, 'Y22Q', 107, 6, 1, 'definition', 'The allowances in $E_{\rm err}$', 'Use the data of \ref{Y22N} and fix one chain record for each $u\in A_0$. For a record with constants $C_*,C_H$ and auxiliary-prime index set $\mathcal W$, use $a_E=\upsilon=xb$, $\Lambda=\Lambda_{\upsilon}$, $X''''=xnX''$, $L_\varepsilon=x^\varepsilon$, and $A_*$ from \ref{8JUC}. Take $h,n,m,k,b,B_0,N_c,e_D,e_L$ from \ref{8JV2} and $b'',X''$ from \ref{8JVK}. The seven nonnegative allowances of \cite[Section 18.4]{Adriazola} for this record are
\begin{align*}
e_1&=C_*hmb x^{e_L\varepsilon},\\
e_2&=C_*^2 hmb x^{e_L\varepsilon}
     +C_*^2hm^2(a_E/k+b'')L_\varepsilon+C_*X''''+1,\\
K_F&=C_*h a_E\Lambda(3+m/k)+4C_*mB_0+C_* A_*\ln k,\qquad U=K_F+e_2,\\
e_3&=\ln|\mathcal W|+8\ln(1+x^{C_H})(U+b)+12b,\\
e_4&=C_*h a_E\Lambda+C_*m(B_0+N_c)x^{e_D\varepsilon},\\
e_5&=C_*mB_0,\\
e_6&=C_*\Lambda(1+m^2/k),\qquad e_7=C_*h a_E\Lambda(1+m/k).
\end{align*}
Here $e_1$ allows for the prime-power counting shortfall, $e_2$ for the quotient-lattice loss including the contribution bounded using $I$, and $e_3$ for the mean-slope loss, which includes the effect of rank compression (\hyperref[8JUB]{period matrices}). The term $e_4$ allows for the top covolume and period-map heights, $e_5$ for the local terms at twisted places, $A_*e_6$ for counting the auxiliary primes used in the comparison, and $e_7$ for the base-lattice slope. The \hyperref[8JU8]{cohomological length bound} is a local divisibility input upstream of the record (see \cite[Section 4]{Outline}).

The error for a fixed record is $e_1+e_2+e_3+e_4+e_5+A_*e_6+e_7$. Define the common error $E_{\rm err}$ to be the maximum of these sums over $u\in A_0$.', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     revision, created_at, updated_at, created_by, updated_by)
VALUES (312, 'Y22R', 107, 8, 1, 'lemma', 'The size of $E_{\rm err}$', 'In the setting of \ref{8JUA}, at each real $x\ge x_{\rm div}(\psi,\varepsilon)$ the allowances of \ref{Y22Q} satisfy
\[
E_{\rm err}\le x^{(\kappa+1)\varepsilon}\mathcal B
             \le x^{(e_D+e_L+3)\varepsilon}\mathcal B,\qquad
\kappa=\max(2,e_D,e_L+1).
\]
Here $x_{\rm div}$ and $\mathcal B$ are from \ref{8JUA}.', 'active', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

UPDATE proofs SET body_tex = 'Fix $u\in A_0$ and write $M_*=\sum_{t,j}\Re M(\upsilon_t,w_{u,j})$ and $S_*$ as in \ref{Y22N}. The $S$ of \cite[Proposition 3.3, (3.10), and Corollary 3.4]{Adriazola} is $S_*$ in the book''s notation. With $\upsilon_t=a_t$, the ramified primes other than $d$ have $(p/d)=1$ by the prime choices, quadratic reciprocity and its supplement at $2$ as used in Proposition 3.3. Their cosets lie in $\Phi$. The coset at $d$ contributes with coefficient $1$, as in the proof of \ref{Y22D}.

\begin{alignat*}{2}
S_*-e_1&\le\Gamma &&\qquad\text{(a)}\\
       &\le M_*+e_2+e_3+e_4+e_5+A_*e_6+e_7. &&\qquad\text{(b)}
\end{alignat*}
(a) The divisibility lower bound \ref{Y22N}. (b) The size upper bound \ref{Y22P} with the main-term identity \ref{8JUC} and $E_{\rm count}=e_6$.

Subtract $M_*$ and add $e_1$. The left side is $\Delta_u$ by \ref{8JVF} and the right side is at most $E_{\rm err}$ by \ref{Y22Q}. Take $x_{\rm div}$ to be at least $x_{\rm chain}$, $x_{\rm wt}$, and the lower bounds on $x$ in the proof of \cite[Section 18.6, Theorem A(ii)]{Adriazola} and in the scale inequalities of \ref{8JUG}. The record constants and $J$ can be fixed for $\psi,\varepsilon$ by \ref{C4S2}, so this choice is uniform in the window. The estimate in \ref{Y22R} gives the second inequality and recovers the form of \cite[Section 12, (12.2)]{Outline}.',
       body_html_cache = NULL,
       revision = revision + 1,
       updated_at = '2026-11-30 16:00:00',
       updated_by = 'codex'
WHERE id = 114;

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, visibility, revision,
                    created_at, updated_at, created_by, updated_by)
VALUES (196, 309, 1, 'For an unramified inert prime, the local argument compares the requested ramps with the index gained at that prime. The request is zero unless the power lies below its assigned cutoff. The actual gains are controlled after summing over powers, shifts and levels, with orbit losses and primes outside the local comparison allowed for by the shortfall. For example, the ramified contribution at $d$ is covered by the error in \cite[Theorem 12.27, term (B8)]{Adriazola}. The aggregate inequalities are exactly (K1) of \cite[Definition 18.9]{Adriazola}, supplied here by \ref{C4S2}. See \cite[Section 12.5, (12.3), Proposition 12.26 and Theorem 12.27]{Adriazola} for the local comparison and its error terms.', 'ai_generated', 'gpt', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, visibility, revision,
                    created_at, updated_at, created_by, updated_by)
VALUES (197, 310, 1, 'Use the notation of \cite[Proposition 3.1, (3.2)--(3.7), and Proposition 18.14]{Adriazola}. Average over the auxiliary primes with the ranks of the quotient lattices as weights. Write $\langle\cdot\rangle$ for this mean, $\mu_N$ and $\mu_M$ for the quotient and base slopes, $H_{\rm map}$ for the height bound at each prime, $E_{\rm loc}$ for its sum of twisted-place terms, and $L$ for the common local term. Put $\mu_C=\mu(R^\vee)$ for the slope of the dual of the top lattice. The quotient lower bound, the base-slope bound and then the Bost-type comparison of mean slopes give
\begin{align*}
\Gamma&\le\langle\mu_N-H_{\rm map}\rangle
          +\langle H_{\rm map}+E_{\rm loc}\rangle-L+e_2+e_7\\
      &\le\mu_C+\langle H_{\rm map}+E_{\rm loc}\rangle-L+e_2+e_3+e_7 .
\end{align*}
Insert the bound of \ref{8JV2} for $\mu_C+H_{\rm map}-L$, with $C_*$ and $e_4$ from (K4) of the record. Use $E_{\rm loc}\le mA_*g_0+e_5$, with $g_0$ of \ref{8JUC} denoting the source''s common logarithm $g$ from Section 18.3. The auxiliary-prime lower bound in (3.6) is $\ln T_w\ge\lambda$ at every auxiliary prime $T_w$. Its coefficient in the size expression is $-A_*$ with $A_*>0$. This gives
\begin{alignat*}{2}
\Gamma
&\le D_{\rm div}-A_*\langle\ln T_w\rangle+mA_*g_0
       +e_2+e_3+e_4+e_5+e_7 &&\qquad\text{(a)}\\
&\le D_{\rm div}-A_*\lambda+mA_*g_0+e_2+e_3+e_4+e_5+e_7 .
  &&\qquad\text{(b)}
\end{alignat*}
(a) The covolume and height bound (3.4) and the local-term bound (3.5). (b) The lower bound (3.6). The rank estimate \ref{8JUB} illustrates how the compression step behind the mean-slope bound controls rank loss. See \cite[Theorem 13.15, Lemmas 18.12--18.13 and Proposition 18.14]{Adriazola} and \cite[Sections 6--7]{Outline}.', 'ai_generated', 'gpt', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, visibility, revision,
                    created_at, updated_at, created_by, updated_by)
VALUES (198, 312, 1, 'Put $y=x^\varepsilon$ and write the four terms of $\mathcal B$ from \ref{8JUA} as
\[
\mathcal B_1=h a_E,\qquad \mathcal B_2=h a_E m^2/k,\qquad mB_0,\qquad mN_c.
\]
By \cite[Lemma 18.15]{Adriazola}, $mb\le a_E$, $kb''\le a_E$, $X''''\le a_E$, $\Lambda\le2y$, $A_*\le2h a_E$, and $m\le k$. Substitute in \ref{Y22Q}.
\begin{alignat*}{2}
e_1&\le C_* y^{e_L}\mathcal B_1 &&\qquad\text{(a)}\\
e_2&\le (C_*^2 y^{e_L}+C_*+1)\mathcal B_1
        +2C_*^2 y\mathcal B_2 &&\qquad\text{(b)}\\
e_4&\le 2C_*y\mathcal B_1+C_*y^{e_D}(mB_0+mN_c)
        &&\qquad\text{(c)}\\
e_5&=C_*mB_0 &&\qquad\text{(d)}\\
A_*e_6&\le4C_*y(\mathcal B_1+\mathcal B_2) &&\qquad\text{(e)}\\
e_7&\le4C_*y\mathcal B_1. &&\qquad\text{(f)}
\end{alignat*}
(a) The shortfall uses $e_L$. (b) The index part also uses $e_L$, and the auxiliary-prime term uses $y=L_\varepsilon$. (c) The top covolume term uses $e_D$ on $mB_0+mN_c$. (d) The twisted-place allowance is already a multiple of $mB_0$. (e) The auxiliary-prime count uses $\Lambda\le2y$. (f) The base slope uses the same logarithmic bound and $m\le k$.

For the mean-slope allowance, Lemma 18.15 also gives $\ln k\le5y$, $\ln|\mathcal W|\le k\le a_E$, $b\le a_E$ and $\ln(1+x^{C_H})\le(1+C_H)y$. Thus
\begin{align*}
K_F&\le18C_*y\mathcal B_1+4C_*mB_0\le22C_*y\mathcal B,\\
U+b&\le28C_*^2 y^{\max(1,e_L)}\mathcal B,\\
e_3&\le 237(1+C_H)C_*^2 y^\kappa\mathcal B.
\end{align*}
In the last line the slope logarithm adds one power of $y$, and $1+\max(1,e_L)\le\kappa$. Summing these bounds as in \cite[Proposition 18.16]{Adriazola} gives, for each record,
\begin{align*}
e_1+\cdots+e_5+A_*e_6+e_7
&\le260(1+C_H)C_*^2 y^\kappa\mathcal B\\
&\le y^{\kappa+1}\mathcal B .
\end{align*}
The last inequality uses $y\ge260(1+C_H)C_*^2$ from the lower bound on $x$. The bound holds for the maximum in \ref{Y22Q}. Finally $\kappa+1\le e_D+e_L+3$.', 'ai_generated', 'gpt', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, visibility, revision,
                    created_at, updated_at, created_by, updated_by)
VALUES (199, 286, 1, '\textbf{Idea.} Each group sees the tensor product as repeated copies of its standard representation. A commuting map acts on the factor that indexes those copies.

\emph{(a)} \textbf{The form is alternating and nondegenerate.} Interchanging the pure tensors reverses the determinant and preserves $B$. In the coordinates $W\cong V\oplus V$ given by the standard basis of $\R^2$, the form is $B(v_1,v_2'')-B(v_2,v_1'')$. Pairing $(v_1,v_2)$ with $(0,u)$ and with $(u,0)$ for every $u\in V$ detects both components by nondegeneracy of $B$.

\emph{(b)} \textbf{Both groups act as algebraic subgroups preserving the form.} An element $g\in\mathrm O(V)$ acts by $g\otimes 1$ and preserves $B$. An element $A\in\mathrm{SL}_2(\R)$ acts by $1\otimes A$ and preserves the determinant form. Both tensor actions are faithful algebraic representations with closed image, as can be seen by writing them in the bases of the tensor factors.

\emph{(c)} \textbf{The actions commute.} In either order, $g\otimes 1$ and $1\otimes A$ send $v\otimes x$ to $gv\otimes Ax$.

\emph{(d)} \textbf{The full centralizer of $\mathrm O(V)$ is $\mathrm{SL}_2(\R)$.} Put $n=\dim_\R V$ and choose a $B$-orthogonal basis $v_1,\dots,v_n$. The reflection in any vector $u\in V$ with $B(u,u)\ne0$ is
$$
r_u(v)=v-\frac{2B(v,u)}{B(u,u)}u\qquad(v\in V).
$$
The reflections $r_{v_i}$ change one coordinate sign at a time, so every commuting endomorphism of $V$ is diagonal. For distinct $i,j$, choose a nonzero real $t$ with $B(v_i+tv_j,v_i+tv_j)\ne0$. The reflection in $v_i+tv_j$ has nonzero entries in both off-diagonal positions on their plane. Commuting with it forces the two corresponding diagonal entries to agree. Thus $\operatorname{End}_{\mathrm O(V)}(V)=\R\cdot\operatorname{id}_V$.

The same reflections also show absolute irreducibility. Over $\C$, applying $(1-r_{v_i})/2$ to a vector in a nonzero invariant subspace puts a nonzero multiple of some $v_i$ in that subspace. The mixed reflections and the coordinate projections then put all the other basis lines in it. For $n=1$ the single coordinate line already gives the claim.

On $W\cong V\oplus V$, each of the four blocks of a commuting endomorphism is therefore scalar. Such an endomorphism is $1\otimes A$ for $A\in M_2(\R)$. It scales the form by $\det A$, so belongs to $\operatorname{Sp}(W)$ exactly when $\det A=1$.

\emph{(e)} \textbf{The full centralizer of $\mathrm{SL}_2(\R)$ is $\mathrm O(V)$.} On $\R^2$, the upper and lower shears
$$
\begin{pmatrix}1&1\\0&1\end{pmatrix},\qquad
\begin{pmatrix}1&0\\1&1\end{pmatrix}
$$
have distinct invariant lines. An endomorphism commuting with both preserves their fixed lines and is diagonal in the standard basis. Commuting with the upper shear then forces its diagonal entries to agree. On $W\cong(\R^2)^{\oplus n}$, each block of a commuting map is therefore scalar, giving $T\otimes 1$ for a linear map $T\colon V\to V$. Pairing tensors with the two standard vectors of $\R^2$ gives the condition $B(Tv,Tv'')=B(v,v'')$ for all $v,v''\in V$. This is exactly $T\in\mathrm O(V)$.

\emph{(f)} \textbf{Both actions are completely reducible.} For $\mathrm O(V)$, $W$ is the sum of two copies of the irreducible $V$ from step (d). For $\mathrm{SL}_2(\R)$, $W$ is the sum of $n$ copies of $\R^2$. Each copy is irreducible because the two shears have no common invariant line.

For positive definite $V$ this is the real pair behind the lattice theta series in \ref{KE25} and the lift in \ref{KF25}.', 'ai_generated', 'gpt', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, visibility, revision,
                    created_at, updated_at, created_by, updated_by)
VALUES (200, 293, 1, '\textbf{Idea.} The trace form gives the symplectic structure, and the tensor construction gives the two centralizers.

The tensor product form over $E$ is nondegenerate by invertibility of the two form matrices. Swapping its arguments gives the negative of the conjugate, so its trace is alternating. For a nonzero first argument, one can scale the second argument so the tensor product form has value $1$, of nonzero trace. Hence the trace form is nondegenerate.

The isometry groups $\mathrm U(V)$ and $\mathrm U(W)$ act on their respective factors. They preserve the form and commute, with both compositions sending $v\otimes w$ to $gv\otimes hw$ for $g\in\mathrm U(V)$ and $h\in\mathrm U(W)$. Over an algebraic closure of $E^+$, each unitary group becomes a general linear group and its action on $S$ is a direct sum of copies of the standard representation and its dual. Complete reducibility descends to $E^+$, as the conditions for an equivariant projection onto an invariant subspace are linear. The two groups are each other''s full centralizer in $\operatorname{Sp}(S)$ by the Hermitian and skew-Hermitian tensor-product construction in \cite[Section 2]{Kudla1984}.

A Hermitian form can be made skew-Hermitian by multiplying it by a nonzero $\delta\in E$ with $\overline\delta=-\delta$. The same maps preserve the original and the rescaled forms, so the unitary group stays the same.', 'ai_generated', 'gpt', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, visibility, revision,
                    created_at, updated_at, created_by, updated_by)
VALUES (201, 294, 1, '\textbf{Idea.} A sign change on just one summand forces each centralizer to preserve the tensor decomposition.

The first pair acts separately on the two orthogonal tensor summands $V_1\otimes_E W$ and $V_2\otimes_E W$. Each side contains the sign change on just the first summand. Therefore its centralizer preserves both summands, and the two centralizer identities reduce to the identities on each summand from \ref{D228}. The actions are completely reducible on each summand and hence on their sum. The second pair uses the same construction on all of $V\otimes_E W$. The inclusion $G\subseteq G''$ is block diagonal and $H\subseteq H''$ is diagonal.

In the definite chain of \ref{KF29} and \ref{C4W2}, a step between the spaces $X_j$ and $X_{j+1}$ of \cite[Section 4.1]{Zhang} uses the groups $\mathrm U(X_j)$ and $\mathrm U(X_{j+1})$. They are of the tensor-product type of \ref{D228} after making the form on the target space skew-Hermitian.', 'ai_generated', 'gpt', 'published', 1, '2026-11-30 16:00:00', '2026-11-30 16:00:00', 'codex', 'codex');

-- Record the new snapshots.
INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(s.id AS TEXT), s.revision, 'remarks-38-43-2026-11-30',
       json_object('tag', s.tag, 'kind', s.kind, 'title', s.title,
                   'intro_tex', s.intro_tex, 'parent_id', s.parent_id, 'position', s.position,
                   'appendix', s.appendix),
       'codex', '2026-11-30 16:00:00'
FROM sections s WHERE s.id IN (107);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'remarks-38-43-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title,
                   'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position,
                   'listed', r.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)), 'understanding', r.understanding),
       'codex', '2026-11-30 16:00:00'
FROM results r WHERE r.id IN (128, 301, 168, 161, 186, 154, 127, 187, 131, 129, 130, 303, 134, 165, 132, 185, 126, 300, 286, 293, 294, 305, 306, 307, 308, 309, 310, 311, 312);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'remarks-38-43-2026-11-30',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status,
                   'generated_by', p.generated_by, 'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by,
                   'review_notes', p.review_notes, 'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-30 16:00:00'
FROM proofs p WHERE p.id IN (114, 196, 197, 198, 199, 200, 201);

-- Replace edges for the edited statements and proof, then add the new edges.
DELETE FROM refs WHERE (source_proof_id IS NULL AND source_result_id IN (129, 303, 187, 186, 154, 134, 165, 132, 185, 126, 300, 286, 293, 294))
   OR source_proof_id IN (114);
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (186, NULL, 'Y22J'),
  (186, NULL, 'Y22K'),
  (186, NULL, 'PRB8'),
  (186, NULL, '8JU7'),
  (186, NULL, '8JVE'),
  (186, NULL, '8JU8'),
  (186, NULL, '8JV2'),
  (154, NULL, '8JVE'),
  (154, NULL, '8JU9'),
  (154, NULL, 'C4W2'),
  (154, NULL, 'KD27'),
  (154, NULL, '8JUC'),
  (187, NULL, 'C4S2'),
  (187, NULL, 'KF25'),
  (187, NULL, 'KD25'),
  (187, NULL, '8JVK'),
  (129, NULL, 'C4S2'),
  (129, NULL, 'C4W2'),
  (129, NULL, '8JVE'),
  (129, NULL, '8JVF'),
  (129, NULL, '8JV2'),
  (129, NULL, 'Y22Q'),
  (303, NULL, 'Y22E'),
  (303, NULL, 'KF25'),
  (303, NULL, 'Y22N'),
  (303, NULL, 'Y22P'),
  (303, NULL, '8JUC'),
  (303, NULL, '8JUA'),
  (303, NULL, 'Y22Q'),
  (303, NULL, 'Y22R'),
  (134, NULL, 'C4S2'),
  (134, NULL, 'C4W2'),
  (134, NULL, '8JUA'),
  (134, NULL, '8JU7'),
  (134, NULL, '8JVE'),
  (165, NULL, '8JVC'),
  (165, NULL, '8JVP'),
  (165, NULL, '8JU7'),
  (165, NULL, '8JVQ'),
  (165, NULL, '8JF7'),
  (165, NULL, '8JUW'),
  (132, NULL, '8JVH'),
  (132, NULL, '8JVE'),
  (132, NULL, '8JVF'),
  (185, NULL, '8JVC'),
  (185, NULL, '8JVA'),
  (300, NULL, 'Y22H'),
  (300, NULL, '8JG8'),
  (300, NULL, '8JV6'),
  (300, NULL, '8JU7'),
  (300, NULL, '8JVH'),
  (300, NULL, '8JVG'),
  (300, NULL, '8JUD'),
  (300, NULL, '8JVE'),
  (300, NULL, '8JVJ'),
  (286, NULL, 'V224'),
  (293, NULL, 'KD22'),
  (293, NULL, 'V224'),
  (294, NULL, 'D228'),
  (294, NULL, 'UA25'),
  (305, NULL, 'C4W2'),
  (305, NULL, 'Y228'),
  (305, NULL, 'Y22D'),
  (305, NULL, '8JUC'),
  (305, NULL, '8JVH'),
  (305, NULL, '8JV6'),
  (305, NULL, '8JUD'),
  (306, NULL, 'PRB8'),
  (306, NULL, '8JVP'),
  (306, NULL, '8JU8'),
  (307, NULL, 'PRB8'),
  (307, NULL, '8JV2'),
  (307, NULL, 'C4W2'),
  (308, NULL, 'Q7MP'),
  (308, NULL, 'Q7MR'),
  (308, NULL, 'Y22N'),
  (308, NULL, 'Y22P'),
  (308, NULL, '8JUC'),
  (308, NULL, 'Y22Q'),
  (308, NULL, '8JUA'),
  (308, NULL, 'PRB8'),
  (309, NULL, 'C4S2'),
  (309, NULL, 'C4W2'),
  (309, NULL, '8JV2'),
  (310, NULL, 'Y22N'),
  (310, NULL, 'Y22Q'),
  (310, NULL, '8JUC'),
  (311, NULL, 'Y22N'),
  (311, NULL, '8JUC'),
  (311, NULL, '8JV2'),
  (311, NULL, '8JVK'),
  (311, NULL, '8JUB'),
  (311, NULL, '8JU8'),
  (312, NULL, '8JUA'),
  (312, NULL, 'Y22Q'),
  (129, 114, 'Y22N'),
  (129, 114, 'Y22D'),
  (129, 114, 'Y22P'),
  (129, 114, '8JUC'),
  (129, 114, '8JVF'),
  (129, 114, 'Y22Q'),
  (129, 114, '8JUG'),
  (129, 114, 'C4S2'),
  (129, 114, 'Y22R'),
  (309, 196, 'C4S2'),
  (310, 197, '8JV2'),
  (310, 197, '8JUC'),
  (310, 197, '8JUB'),
  (312, 198, '8JUA'),
  (312, 198, 'Y22Q'),
  (286, 199, 'KE25'),
  (286, 199, 'KF25'),
  (294, 201, 'D228'),
  (294, 201, 'KF29'),
  (294, 201, 'C4W2');

-- Preserve the rebuild revision if a rebuild is already requested.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'remarks-38-43-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 16:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'remarks-38-43-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 16:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;
