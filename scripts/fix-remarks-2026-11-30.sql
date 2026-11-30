-- Address evening remarks #42–#47 on the 2026-11-30 backup.
-- Apply the entire file in one transaction. The first statement rolls it back on drift.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_sections(id, tag, revision, parent_id, position) AS (VALUES
  (107, '8JU4', 11, 111, 3),
  (117, 'WJQV', 6, 115, 2)
),
expected_results(id, tag, revision, section_id, position, listed) AS (VALUES
  (154, '8JV2', 6, 106, 4, 1),
  (308, 'Y22M', 1, 107, 1, 1),
  (187, 'C4W2', 3, 107, 2, 1),
  (309, 'Y22N', 1, 107, 3, 1),
  (310, 'Y22P', 1, 107, 4, 1),
  (131, '8JUC', 9, 107, 5, 1),
  (311, 'Y22Q', 1, 107, 6, 1),
  (129, '8JUA', 5, 107, 7, 1),
  (312, 'Y22R', 1, 107, 8, 1),
  (130, '8JUB', 5, 107, 9, 0),
  (305, 'Y22H', 1, 113, 4, 1),
  (128, '8JU9', 9, 113, 5, 1),
  (208, 'GCHB', 4, 117, 1, 1),
  (177, '9DWZ', 1, 117, 2, 1),
  (178, '6HEC', 1, 117, 3, 1),
  (179, '9QGA', 1, 117, 4, 0),
  (180, '3QUC', 1, 117, 5, 1),
  (181, '9KTS', 1, 117, 6, 1),
  (182, 'ZFM6', 1, 117, 7, 1),
  (183, '4Y6Q', 1, 117, 8, 1),
  (209, 'Q7MN', 3, 123, 1, 1),
  (313, 'Y22S', 1, 123, 2, 1),
  (314, 'Y22T', 1, 123, 3, 1),
  (315, 'Y22U', 1, 123, 4, 1)
),
expected_proofs(id, result_id, revision, position) AS (VALUES
  (202, 313, 1, 1),
  (203, 314, 1, 1),
  (204, 315, 1, 1)
),
new_results(id, tag) AS (VALUES (317, 'F22A'), (318, 'F22B')),
expected_refs(id, source_result_id, source_proof_id, target_tag) AS (VALUES
  (446, 128, NULL, '8JVC'),
  (447, 128, NULL, '8JVP'),
  (448, 128, NULL, '8JVQ'),
  (449, 128, NULL, '8JVD'),
  (450, 128, NULL, '8JF7'),
  (451, 128, NULL, '8JVK'),
  (452, 128, NULL, '8JVF'),
  (508, 178, NULL, '9DWZ'),
  (509, 181, NULL, '6HEC'),
  (510, 183, NULL, '8JU9'),
  (511, 183, NULL, '8JU2'),
  (512, 183, NULL, '8JV7'),
  (513, 183, NULL, '8JV6'),
  (514, 183, NULL, '8JU5'),
  (515, 183, NULL, '8JV5'),
  (516, 183, NULL, '8JU4'),
  (517, 183, NULL, '8JVK'),
  (518, 183, NULL, '8JV2'),
  (519, 183, NULL, '8JUC'),
  (520, 183, NULL, '8JU6'),
  (521, 183, NULL, '8JUG'),
  (542, 131, NULL, '8JVP'),
  (543, 131, NULL, '8JVQ'),
  (544, 131, NULL, 'C4W2'),
  (545, 131, NULL, '8JU9'),
  (1197, 154, NULL, '8JVE'),
  (1198, 154, NULL, '8JU9'),
  (1199, 154, NULL, 'C4W2'),
  (1200, 154, NULL, 'KD27'),
  (1201, 154, NULL, '8JUC'),
  (1206, 129, NULL, 'C4S2'),
  (1207, 129, NULL, 'C4W2'),
  (1208, 129, NULL, '8JVE'),
  (1209, 129, NULL, '8JVF'),
  (1210, 129, NULL, '8JV2'),
  (1211, 129, NULL, 'Y22Q'),
  (1250, 305, NULL, 'C4W2'),
  (1251, 305, NULL, 'Y228'),
  (1252, 305, NULL, 'Y22D'),
  (1253, 305, NULL, '8JUC'),
  (1254, 305, NULL, '8JVH'),
  (1255, 305, NULL, '8JV6'),
  (1256, 305, NULL, '8JUD'),
  (1263, 308, NULL, 'Q7MP'),
  (1264, 308, NULL, 'Q7MR'),
  (1265, 308, NULL, 'Y22N'),
  (1266, 308, NULL, 'Y22P'),
  (1267, 308, NULL, '8JUC'),
  (1268, 308, NULL, 'Y22Q'),
  (1269, 308, NULL, '8JUA'),
  (1270, 308, NULL, 'PRB8'),
  (1271, 309, NULL, 'C4S2'),
  (1272, 309, NULL, 'C4W2'),
  (1273, 309, NULL, '8JV2'),
  (1274, 310, NULL, 'Y22N'),
  (1275, 310, NULL, 'Y22Q'),
  (1276, 310, NULL, '8JUC'),
  (1277, 311, NULL, 'Y22N'),
  (1278, 311, NULL, '8JUC'),
  (1279, 311, NULL, '8JV2'),
  (1280, 311, NULL, '8JVK'),
  (1281, 311, NULL, '8JUB'),
  (1282, 311, NULL, '8JU8'),
  (1283, 312, NULL, '8JUA'),
  (1284, 312, NULL, 'Y22Q'),
  (1305, 209, NULL, 'C4S2'),
  (1306, 209, NULL, 'C4W2'),
  (1307, 209, NULL, '8JVE'),
  (1308, 209, NULL, 'KF25'),
  (1309, 209, NULL, 'KB22'),
  (1310, 209, NULL, 'WJQV'),
  (1311, 209, NULL, 'KA26'),
  (1312, 209, NULL, 'KB24'),
  (1313, 209, NULL, '8JU9'),
  (1314, 209, NULL, '8JF7'),
  (1315, 209, NULL, '8JVK'),
  (1316, 209, NULL, '8JVF'),
  (1317, 209, NULL, '8JUD'),
  (1318, 209, NULL, '8JUC'),
  (1319, 209, NULL, 'Y22S'),
  (1320, 209, NULL, 'Y22T'),
  (1321, 209, NULL, 'Y22U'),
  (1322, 315, NULL, '8JU9'),
  (1323, 315, NULL, 'Q7MN'),
  (1324, 315, 204, 'Y22T')
),
current_refs AS (
  SELECT id, source_result_id, source_proof_id, target_tag FROM refs
  WHERE (source_proof_id IS NULL AND source_result_id IN (154, 308, 309, 310, 131, 311, 129, 312, 130, 305, 128, 177, 178, 179, 180, 181, 182, 183, 209, 313, 314, 315))
     OR source_proof_id IN (202, 203, 204)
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
      OR r.listed IS NOT e.listed OR r.state IS NOT 'active' OR r.visibility IS NOT 'published'
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (
    SELECT 1 FROM results WHERE section_id IN (107, 117) AND id NOT IN (SELECT id FROM expected_results)
  )
  OR EXISTS (
    SELECT 1 FROM expected_proofs e LEFT JOIN proofs p ON p.id = e.id
    WHERE p.revision IS NOT e.revision OR p.result_id IS NOT e.result_id OR p.position IS NOT e.position
      OR p.visibility IS NOT 'published'
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'proof' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (SELECT 1 FROM tags t JOIN new_results n ON t.tag = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_results n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM results WHERE id IN (SELECT id FROM new_results))
  OR EXISTS (
    SELECT 1 FROM revisions WHERE operation_id = 'fix-remarks-2026-11-30'
      OR (entity = 'result' AND entity_key IN (SELECT CAST(id AS TEXT) FROM new_results))
  )
  OR EXISTS (SELECT * FROM current_refs EXCEPT SELECT * FROM expected_refs)
  OR EXISTS (SELECT * FROM expected_refs EXCEPT SELECT * FROM current_refs)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND revision = 1 AND value IN ('0', '1'))
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = 'needs_rebuild' AND revision > 1);

-- Preserve existing history and save any missing baseline snapshots.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(s.id AS TEXT), s.revision, 'fix-remarks-2026-11-30',
       json_object('tag', s.tag, 'kind', s.kind, 'title', s.title, 'intro_tex', s.intro_tex,
                   'parent_id', s.parent_id, 'position', s.position, 'appendix', s.appendix),
       'codex', '2026-11-30 23:00:00'
FROM sections s WHERE s.id IN (107, 117);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title,
                   'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position,
                   'listed', r.listed, 'aliases',
                   json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-30 23:00:00'
FROM results r WHERE r.id IN (154, 308, 309, 310, 131, 311, 129, 312, 130, 305, 128, 177, 178, 179, 180, 181, 182, 183, 209, 313, 314, 315);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-2026-11-30',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status,
                   'generated_by', p.generated_by, 'generator_detail', p.generator_detail,
                   'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes, 'position', p.position,
                   'understanding', p.understanding),
       'codex', '2026-11-30 23:00:00'
FROM proofs p WHERE p.id IN (202, 203, 204);

UPDATE sections SET intro_tex = 'The comparison in \ref{Y22M} starts with the scales and weights from \ref{C4W2}. The divisibility lower bound \ref{Y22N} and the size upper bound \ref{Y22P} constrain the same divisibility gain $\Gamma$, defined in \ref{F22A}. The matching in \ref{8JUC} converts the size term to the main term of the weighted count. The allowances in \ref{Y22Q} then give the bound on $\Delta_u$ in \ref{8JUA}. \ref{Y22R} estimates their size before the normalization in \ref{8JU6}.',
    intro_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 107; -- 8JU4

UPDATE sections SET intro_tex = 'Fix a cutoff $x$. We want an upper bound for a prime-power count $T(x)$ with main term $M(x)$. Chebyshev''s method compares two bounds for the logarithmic size $\ln|N|$ of one object $N$: a nonzero integer in \ref{8V4M}, and later a lattice whose \hyperref[KB22]{slope} replaces $\ln|N|$. The divisibility of $N$ by the counted prime powers gives a lower bound, and the size of $N$ gives an upper bound. Measured on a common scale $B(x)>0$, they read
\[
B(x)\,T(x)-L_{\rm div}(x)\;\le\;\ln|N|\;\le\;B(x)\,M(x)+L_{\rm size}(x).
\]
Here $L_{\rm div}(x)\ge0$ is the loss in the divisibility lower bound, and $L_{\rm size}(x)$ is the excess of the size upper bound over $B(x)M(x)$. Comparing the two ends gives
\[
T(x)-M(x)\le\frac{L_{\rm div}(x)+L_{\rm size}(x)}{B(x)}.
\]
This is the comparison of \ref{8V4M} with three requirements.

\begin{enumerate}
\item[(i)] The divisibility lower bound should have explicit exponents varying smoothly with the prime power, for example $(x/p^h-1)_+$. After summation and division by $B(x)$, the rounding allowance must fit within $O_\eta(x^{1/2+\eta})$.
\item[(ii)] The size upper bound should match the main term of the count through the term linear in $x$. Its normalized error must fit the same budget, which is $O_\eta(x^{-1/2+\eta})$ relative to the linear scale $x$.
\item[(iii)] The counted primes must be all primes or belong to classes whose counts can be combined to give the desired centered sum. For \ref{8JK2} this combination must yield the character weights of $\mathcal G_\psi$ up to errors within the same budget.
\end{enumerate}

For $\psi=\mathbf 1$ and $N=n!$, \ref{GCHB} carries out this comparison and shows how both errors stay of order $n$.

The lemniscate sine gives a new choice of integer for the same comparison. \hyperref[F22B]{Why the lemniscate} explains how its guaranteed divisibility singles out odd powers of inert primes and how the lattice argument uses the same pattern.

The lattice comparison in \ref{Q7MK} gives the two bounds for the theta-lift chain.',
    intro_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 117; -- WJQV

UPDATE results SET statement_tex = 'For a chain of $m$ theta lifts at scale $x$ with parameter $\varepsilon>0$ and translates $t\in T$, write $h=|T|$, $n=|A|$, and $b=\exp(x^\varepsilon)$ as in \ref{8JVE}. The number of large weights per level is $h_2=|T_2|$ in that notation. Write $k$ for the rank-error parameter of the chain. Put
$$
B_0=2nmbx^\varepsilon,\qquad N_c=\frac{h_2 k b x^{2\varepsilon}}{n^2}.
$$
For $u_0\in A_0$, let $S$ be the sum of the \hyperref[8JU9]{weighted prime-power counts} over $t\in T$ and the $m$ levels, with the admissible weight functions $w_{u_0,j}$ from \ref{C4W2}. Let $\Gamma$ be the \hyperref[F22A]{divisibility gain} and $I$ the index loss there.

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
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 154; -- 8JV2

UPDATE results SET statement_tex = 'The two bounds in the lattice comparison of \ref{Q7MP}--\ref{Q7MR} meet at the \hyperref[F22A]{divisibility gain} $\Gamma$. In \ref{Y22N}, local divisibility bounds $\Gamma$ from below by the sum of the weighted counts, up to an allowance for the prime powers the local argument misses.

On the size side, the lattice $N_u$ is built by rescaling a sublattice of the base lattice at each finite place, that is, at each prime of the coefficient field. In the slope comparison with the base lattice, $\Gamma$ is the increase from divisibility. The remaining colength, which measures what was lost in passing to the sublattice, reduces the slope. The comparison also tracks local terms at twisted places and rounding of the rescaling exponents \cite[(3.2) and Section 12.4, Theorem 12.21]{Adriazola}. The slope and height comparison in \ref{Y22P} bounds $\Gamma$ from above. The matching in \ref{8JUC} gives the sum of the real main terms and the auxiliary-prime counting allowance on that side.

Subtracting the main terms leaves the centered sum $\Delta_u$ bounded above by the combined allowances $E_{\rm err}$ of \ref{Y22Q}. The bound in \ref{8JUA} is an outline conditional on the two hypotheses in \ref{PRB8}.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 308; -- Y22M

UPDATE results SET statement_tex = 'Use the chain records of \ref{C4S2} with the scales and weights of \ref{C4W2} at a real $x\ge x_{\rm wt}(\varepsilon)$. For a fixed $u\in A_0$ write $S_*=\sum_{t,j} S(t,\upsilon_t,w_{u,j})$ for the sum in \ref{8JV2}. With the record constant $C_*\ge1$, the exponent $e_L$ of \ref{8JV2}, and the counting allowance $e_1=C_*hmb x^{e_L\varepsilon}$, the \hyperref[F22A]{divisibility gain} $\Gamma$ and index loss $I$ satisfy
\[
S_*-e_1\le\Gamma,\qquad 0\le I\le e_1.
\]',
    position = position + 1, statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 309; -- Y22N

UPDATE results SET statement_tex = 'In the \hyperref[8JF7]{Chapter 1 ramp count}, a prime power $p^i$ carries weight $\ln p\,(x/p^i-1)_+$, where $v_+=\max(v,0)$. There is one cutoff $x$ for every prime power. The \hyperref[Y228]{equal-weight count} also uses one common cutoff.

For a positive budget $\upsilon$ and a positive weight $w$, the same ramp appears with cutoff $\upsilon/w$:
\[
\left(\frac{\upsilon}{p^i}-w\right)_+
=w\left(\frac{\upsilon/w}{p^i}-1\right)_+.
\]
The weighted count adds one Chapter 1 ramp count per class, with its own cutoff and an overall multiplier $w$ for that class. For example, split prime powers into odd and even ones and take $\upsilon=12$:
\begin{align*}
\text{Odd class }(w=1):\quad &\text{cutoff }12, &&3,5,7,9,11;\\
\text{Even class }(w=3):\quad &\text{cutoff }4, &&2.
\end{align*}

The \hyperref[C4W2]{construction in Chapter 4} fixes a positive number $w$ for each class. At a prime power $p^i$, think of $\upsilon/p^i$ as the available amount and $w$ as the amount that can be used up. Only the excess is counted toward the divisibility bound. Each class therefore contributes below its own cutoff, with the ramp shown above \cite[(3.10), (12.4) and Lemma 12.23]{Adriazola}.

The main term contains the average of $-\ln w$, the same average that comes from the \hyperref[8JUC]{size estimate}. The \hyperref[8JVK]{choice of weights} sets a reference weight $b$ so that weights near $b$ have cutoffs near $x$ and carry the sum we want. Small weights have much larger cutoffs and contribute little after subtracting their main terms by \ref{8JVH}(i). The shifts $t$ and $u$ move the weights among the classes. The \hyperref[8JV6]{two averages} in \ref{8JUD} use these moves to isolate the desired class.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 305; -- Y22H

UPDATE results SET statement_tex = 'Use $A,N$ from \ref{8JVC}, the class group $B$, weight labels $\Phi$, count $f$ of those labels, and character $\xi_c$ from \ref{8JVP}. Use $I_p$, $\vartheta_p$, and the primitive character $\xi_c^*$ from \ref{8JVQ}. Write $v_+=\max(v,0)$ for real $v$. For any $t\in A$, define
\[
p_t\colon B\smallsetminus\Phi \longrightarrow \Phi,
\qquad g\longmapsto g+(1,1,t).
\]
For any function $w$ with positive values, use the notation
\[
w\colon\Phi\longrightarrow(0,\infty),\qquad \alpha\longmapsto w_\alpha=w(\alpha).
\]
Translation by $(1,1,t)$ changes the first bit from $1$ to $0$, so $p_t$ is a bijection. Write the weights on the counted coset as
\[
w^t=w\circ p_t\colon B\smallsetminus\Phi\longrightarrow(0,\infty),
\qquad w^t(g)=w_{p_t(g)}.
\]
For any real $\upsilon>0$, define the real-valued count $S$ on triples $(t,\upsilon,w)$ and the main term $M$ with values in $\C$ on pairs $(\upsilon,w)$ by
\begin{align*}
S(t,\upsilon,w)&=\sum_{p\ {\rm prime},\ i\ge1}\ \sum_{g\notin\Phi}
\frac{2\mathbf 1_{g-i\vartheta_p\in I_p}}{|I_p|}\ln p\\
&\quad\cdot\left(\frac{\upsilon}{p^i}-w^t(g)\right)_+,\\
M(\upsilon,w)&=\upsilon\left(\ln\upsilon-1-\gamma
 +\frac{L''(1,\xi_c^*)}{L(1,\xi_c^*)}
 -\frac1f\sum_{\alpha\in\Phi}\ln w_\alpha\right).
\end{align*}
Here $\gamma$ is Euler''s constant, as in \ref{8JF7}.

The count runs over prime powers $p^i$ and the members $g$ of their class coset $i\vartheta_p+I_p$ with $\xi_c(g)=-1$. Each such member contributes its share $1/|I_p|$ with von Mangoldt weight $\ln p$. The factor $2$ accounts for restricting to half of $B$ and turns the Fourier normalization $1/|B|$ into $1/f$ in \ref{8JVD}. At $p\nmid N$, the coset is a singleton, so the class condition selects odd powers of primes with $\xi_c(\vartheta_p)=-1$.

For $W=w^t(g)$, the smoothing identity
\[
\left(\frac{\upsilon}{p^i}-W\right)_+
=W\left(\frac{\upsilon/W}{p^i}-1\right)_+
\]
gives $W$ times the \hyperref[8JF7]{Chapter 1 smoothing} at cutoff $\upsilon/W$. A prime power contributes at that class only when $p^i<\upsilon/W$. At fixed $\upsilon$ and $w$, the count $S(t,\upsilon,w)$ depends on $t$ through the assignment $g\mapsto w^t(g)$. Changing $t$ permutes which counted class receives each weight.

When $w_\alpha\le\upsilon$ for every $\alpha\in\Phi$, the proof of \ref{8JVD} obtains $M(\upsilon,w)$ from the Chapter 1 main terms in the Fourier expansion. The character $\xi_c$ of \ref{8JVP} is $-1$ exactly when the bit $e_1$ at $d$ is $1$. The indicator of the counted coset is $\mathbf 1_{B\smallsetminus\Phi}=(1-\xi_c)/2$, so only the trivial character and $\xi_c$ have nonzero coefficients when averaging characters over $g\notin\Phi$. The trivial character gives the pole term. For $\xi_c$, the weighted Chapter 1 main term at each class is $-\upsilon L''(1,\xi_c^*)/L(1,\xi_c^*)$. The coefficient $-1$ from the coset average gives the plus sign in $M(\upsilon,w)$.

The bijection $p_t$ gives
\[
\sum_{g\notin\Phi}\ln w(p_t(g))=\sum_{\alpha\in\Phi}\ln w_\alpha,
\]
so $M(\upsilon,w)$ is independent of $t$ at fixed $\upsilon$ and $w$. Subtracting $\Re M(\upsilon,w)$ leaves the real Fourier sum of the centered functions $G_{\xi^*}$. With the data of \ref{8JVK}, \ref{8JVF} sums, averages, and normalizes these centered counts to form $D_\psi(x)$.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 128; -- 8JU9

UPDATE results SET statement_tex = 'Take the integer $N=n!$ from \ref{GCHB}. Its prime factors give a lower bound for $\ln|N|$, and its size gives an upper bound, for example $|N|\le n^n$. The comparison in \ref{WJQV} puts those two bounds on the same scale.

Here the object is a lattice $R$ of functions with norms. Its \hyperref[KB22]{slope}, a measure of the size of the lattice, plays the role of $\ln|N|$. The \hyperref[F22A]{divisibility gain} $\Gamma$ replaces the sum $\sum_p v_p(N)\ln p$, and inequalities for slopes and for the sizes of maps between lattices give the upper bound. The cutoff $x$ measures how far the prime-power sum runs, as $n$ does in the factorial example.

For the precise notation used in the next three results, fix an admissible real cutoff $x\ge3$ from \ref{C4S2} and a shift $u_0\in A_0$ from \ref{8JVE}. The construction in \ref{C4W2} gives $m\ge1$ successive \hyperref[KF25]{theta lifts}, which are maps from one space of functions to the next. At the top, $R$ is the lattice of integral automorphic forms with its Hermitian norms, and $R^\vee$ is its \hyperref[KA26]{dual}, with slope \hyperref[KB24]{$-\mu(R)$}. The forward references give the construction and can be read later \cite[Section 6]{Outline}.

Use the \hyperref[8JU9]{weighted count and main term} $S(t,\upsilon,w)$ and $M(\upsilon,w)$. Put $w_j=w_{u_0,j}$ and take the scales $\upsilon_t$ of \ref{8JVK} for $t\in T$. For any counted class $g$ of \ref{8JU9} and integer $1\le j\le m$, its weight is $W=w_j(p_t(g))>0$. At a prime power $p^i$ the relevant ramp is
\[
\left(\frac{\upsilon_t}{p^i}-W\right)_+
=W\left(\frac{\upsilon_t/W}{p^i}-1\right)_+.
\]
At the large-weight labels of \ref{8JVK}, $W$ is close to $b=\exp(x^\varepsilon)$ and $\upsilon_t$ is close to $xb$. Write $h=|T|$, $h_2=|T_2|$, $n=|A|$, and $\delta_2=h_2/n$ as in \ref{8JVE}. Here $n$ is the size of the residue group, not the $n$ of $n!$ above. The large labels occupy a fraction $h_2/f=\delta_2/2$ of the $f=|\Phi|=2n$ labels. The comparison scale in \ref{8JVF} and \ref{8JUD} is
\[
B=Q\delta_2/2>0,\qquad Q=hmb.
\]
The real totals for the fixed shift are
\begin{align*}
S_*&=\sum_{t\in T}\sum_{j=1}^m S(t,\upsilon_t,w_j),\\
M_*&=\sum_{t\in T}\sum_{j=1}^m \Re M(\upsilon_t,w_j).
\end{align*}
For the comparison in \ref{WJQV}, put $T_{\rm cmp}(x)=S_*/B$ and $M_{\rm cmp}(x)=M_*/B$. The main-term identity in \ref{8JUC} accounts for $M_*$ on the size side.

The examples \ref{Y22S}, \ref{Y22T}, and \ref{Y22U} show how a determinant limits what can be absorbed, how prime factors are forced, and how the ramp records the excess.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 209; -- Q7MN

UPDATE results SET statement_tex = 'Start with $X=(1,0)$ and $Y=(0,1)$, and shift both tips along $u=(1,1)$ by real amounts $s$ and $t$. The oriented area changes only linearly in the shifts:
\[
\det(X+s u,\,Y+t u)=1+s+t .
\]
The picture shows $s=t=1$, with oriented area $3$.

\includegraphics[width=0.58\textwidth, alt=The unit square and shifted parallelogram. Dashed arrows move both tips one unit right and one unit up.]{/static/figures/grid-paper-parallelogram.svg}

The same determinant rule applies to the minors, which are determinants of smaller matrices, in the \hyperref[KF25]{theta-lift construction}. Each minor has total degree at most one in shifts along a fixed direction, limiting how much divisibility the minors can absorb \cite[Theorem 9.6, proof, (C4)]{Adriazola}.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 313; -- Y22S

UPDATE results SET statement_tex = 'In the coefficient of $z^5$ in $(1+3z)^5(1+z)^2$, each term takes $z$ from five factors. At most two of those choices can avoid a factor of $3$, so the coefficient is divisible by $3^3$. Its value is $1323$, with $3$-adic valuation $3$. At an inert prime $p$, the arithmetic argument has the same pattern: each available choice at a given prime-power scale offers a factor of $p$, and the minors can absorb only a bounded number \cite[Theorem 9.6 and (12.4)]{Adriazola}. The forced factors contribute to the \hyperref[F22A]{divisibility gain} $\Gamma$.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 314; -- Y22T

UPDATE results SET statement_tex = 'At scale $p^i$, think of $\upsilon/p^i$ as the available units and $W$ as the amount that can be absorbed. The amount forced is the excess $(\upsilon/p^i-W)_+$, using the positive part of \ref{8JU9}. For $p=3$, budget $\upsilon=81$ and capacity $W=2$, the total forced at this prime is
\[
\sum_{i\ge1}\left(\frac{81}{3^i}-2\right)_+=33 .
\]
The sum models the contribution of one prime to the \hyperref[8JU9]{weighted count} $S$, before the class factors and $\ln p$. The count adds the amounts the divisibility argument asks to force across prime-power scales \cite[Section 12.1, (12.4) and Lemma 12.23]{Adriazola}.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id = 315; -- Y22U

-- Make room for the two listed entries.
UPDATE results
SET position = position + 1, statement_html_cache = NULL, revision = revision + 1,
    updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id IN (310, 131, 311, 129, 312, 130, 177, 178, 179, 180, 181, 182, 183);

UPDATE proofs
SET visibility = 'draft', body_html_cache = NULL, revision = revision + 1,
    updated_at = '2026-11-30 23:00:00', updated_by = 'codex'
WHERE id IN (202, 203, 204);

INSERT INTO tags (tag, kind, created_at) VALUES
  ('F22A', 'result', '2026-11-30 23:00:00'),
  ('F22B', 'result', '2026-11-30 23:00:00');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex, state, visibility,
                     statement_html_cache, revision, created_at, updated_at, created_by, updated_by) VALUES
  (317, 'F22A', 107, 3, 1, 'definition', 'The divisibility gain $\Gamma$',
   'Use the chain and the scales and weights of \ref{C4W2}, with a fixed shift $u\in A_0$ from \ref{8JVE}. For each prime $p$ and each integer $1\le j\le m$, let $g_j(p)\ge0$ be the exponent $\mathrm{gain}^D_j(p)$ of \cite[Section 12.1]{Adriazola}. It is the number of extra factors of $p$ credited to the $j$th lift by the valuation estimates of \cite[Theorem 10.7]{Adriazola}. Set $g_j(p)=0$ for dropped primes. Let $\kappa(p)\ge0$ be the local colength correction in \cite[Definition 12.3]{Adriazola}. Both quantities are zero outside the primes of the local construction.

Define the real divisibility gain by the finite sum over primes
\[
\Gamma=\sum_p 2\ln p\left(\sum_{j=1}^m g_j(p)-\kappa(p)\right).
\]
This is \cite[(12.7) and Remark 12.4]{Adriazola}. The factor $2$ is the doubled slope normalization used to match the prime-power count in \cite[(3.10) and Remark 15.1]{Adriazola}. For $N=n!$, the corresponding quantity is $\sum_p v_p(N)\ln p$, the logarithm of the part of $N$ forced by divisibility.',
   'active', 'published', NULL, 1, '2026-11-30 23:00:00', '2026-11-30 23:00:00', 'codex', 'codex'),
  (318, 'F22B', 117, 2, 1, 'motivation', 'Why the lemniscate',
   'The factorial $n!$ gives a divisibility contribution from every prime. The lemniscate sine gives a different integer, the derivative $A_n$ at zero in \ref{9DWZ}, whose guaranteed divisibility picks out a particular pattern of primes and powers.

The lemniscate sine is the elliptic function associated with the curve $y^2=1-z^4$, which has complex multiplication by $\Z[i]$. At a prime $p\equiv3\bmod4$, which stays prime in $\Z[i]$, the curve has a formal group of height two. This means that near the identity, the first nonzero term of multiplication by $p$ modulo $p$ has degree $p^2$. The guaranteed exponent in \ref{3QUC} is the integer part of
\[
\frac{np}{p^2-1}=n\sum_{\substack{h\ge1\\h\ {\rm odd}}}p^{-h}.
\]
For $n\equiv1\bmod4$ the derivative is nonzero, and these odd powers supply the divisibility bound for $\ln|A_n|$ in \ref{ZFM6}. Away from $2$, these are exactly the powers selected by $1-\chi_4$, where $\chi_4$ is the nontrivial character modulo $4$. See \hyperref[Y222]{the character count} in Chapter 3.

Chapter 4 uses the same height-two mechanism for an elliptic curve with complex multiplication by the integers of $\mathbb Q(\sqrt{-d})$ and good reduction at an inert prime. Theta functions of this curve give the kernel used to pass from one space of forms to the next. At weight $a$, its main divisibility exponent is $a\,p/(p^2-1)$, the same sum over odd powers multiplied by $a$. These are the same prime-power scales used in the inert-prime term of the \hyperref[8JU9]{weighted count}, where each scale has a ramp \cite[Section 1.1, Theorem 8.21 and opening of Section 9]{Adriazola}. The lemniscate sine itself does not recur. The losses in \ref{ZFM6} motivate replacing the comparison for $\ln|A_n|$ with the lattice comparison built from the \hyperref[C4S2]{chains in Chapter 4}.',
   'active', 'published', NULL, 1, '2026-11-30 23:00:00', '2026-11-30 23:00:00', 'codex', 'codex');

-- Save the new snapshots with the store's keys.
INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(s.id AS TEXT), s.revision, 'fix-remarks-2026-11-30',
       json_object('tag', s.tag, 'kind', s.kind, 'title', s.title, 'intro_tex', s.intro_tex,
                   'parent_id', s.parent_id, 'position', s.position, 'appendix', s.appendix),
       'codex', '2026-11-30 23:00:00'
FROM sections s WHERE s.id IN (107, 117);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title,
                   'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position,
                   'listed', r.listed, 'aliases',
                   json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-30 23:00:00'
FROM results r WHERE r.id IN (154, 308, 309, 310, 131, 311, 129, 312, 130, 305, 128, 177, 178, 179, 180, 181, 182, 183, 209, 313, 314, 315, 317, 318);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-2026-11-30',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status,
                   'generated_by', p.generated_by, 'generator_detail', p.generator_detail,
                   'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes, 'position', p.position,
                   'understanding', p.understanding),
       'codex', '2026-11-30 23:00:00'
FROM proofs p WHERE p.id IN (202, 203, 204);

-- These edges come from renderTex. Section intros resolve at render time and have no source in the refs table.
DELETE FROM refs WHERE (source_proof_id IS NULL AND source_result_id IN (154, 308, 309, 310, 131, 311, 129, 312, 130, 305, 128, 177, 178, 179, 180, 181, 182, 183, 209, 313, 314, 315))
     OR source_proof_id IN (202, 203, 204);
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (154, NULL, '8JVE'), (154, NULL, '8JU9'), (154, NULL, 'C4W2'), (154, NULL, 'F22A'), (154, NULL, 'KD27'),
  (154, NULL, '8JUC'),
  (308, NULL, 'Q7MP'), (308, NULL, 'Q7MR'), (308, NULL, 'F22A'), (308, NULL, 'Y22N'), (308, NULL, 'Y22P'),
  (308, NULL, '8JUC'), (308, NULL, 'Y22Q'), (308, NULL, '8JUA'), (308, NULL, 'PRB8'),
  (309, NULL, 'C4S2'), (309, NULL, 'C4W2'), (309, NULL, '8JV2'), (309, NULL, 'F22A'),
  (310, NULL, 'Y22N'), (310, NULL, 'Y22Q'), (310, NULL, '8JUC'),
  (131, NULL, '8JVP'), (131, NULL, '8JVQ'), (131, NULL, 'C4W2'), (131, NULL, '8JU9'),
  (311, NULL, 'Y22N'), (311, NULL, '8JUC'), (311, NULL, '8JV2'), (311, NULL, '8JVK'), (311, NULL, '8JUB'),
  (311, NULL, '8JU8'),
  (129, NULL, 'C4S2'), (129, NULL, 'C4W2'), (129, NULL, '8JVE'), (129, NULL, '8JVF'), (129, NULL, '8JV2'),
  (129, NULL, 'Y22Q'),
  (312, NULL, '8JUA'), (312, NULL, 'Y22Q'),
  (305, NULL, '8JF7'), (305, NULL, 'Y228'), (305, NULL, 'C4W2'), (305, NULL, '8JUC'), (305, NULL, '8JVK'),
  (305, NULL, '8JVH'), (305, NULL, '8JV6'), (305, NULL, '8JUD'),
  (128, NULL, '8JVC'), (128, NULL, '8JVP'), (128, NULL, '8JVQ'), (128, NULL, '8JF7'), (128, NULL, '8JVD'),
  (128, NULL, '8JVK'), (128, NULL, '8JVF'),
  (178, NULL, '9DWZ'),
  (181, NULL, '6HEC'),
  (183, NULL, '8JU9'), (183, NULL, '8JU2'), (183, NULL, '8JV7'), (183, NULL, '8JV6'), (183, NULL, '8JU5'),
  (183, NULL, '8JV5'), (183, NULL, '8JU4'), (183, NULL, '8JVK'), (183, NULL, '8JV2'), (183, NULL, '8JUC'),
  (183, NULL, '8JU6'), (183, NULL, '8JUG'),
  (209, NULL, 'GCHB'), (209, NULL, 'WJQV'), (209, NULL, 'KB22'), (209, NULL, 'F22A'), (209, NULL, 'C4S2'),
  (209, NULL, '8JVE'), (209, NULL, 'C4W2'), (209, NULL, 'KF25'), (209, NULL, 'KA26'), (209, NULL, 'KB24'),
  (209, NULL, '8JU9'), (209, NULL, '8JVK'), (209, NULL, '8JVF'), (209, NULL, '8JUD'), (209, NULL, '8JUC'),
  (209, NULL, 'Y22S'), (209, NULL, 'Y22T'), (209, NULL, 'Y22U'),
  (313, NULL, 'KF25'),
  (314, NULL, 'F22A'),
  (315, NULL, '8JU9'),
  (317, NULL, 'C4W2'), (317, NULL, '8JVE'),
  (318, NULL, '9DWZ'), (318, NULL, '3QUC'), (318, NULL, 'ZFM6'), (318, NULL, 'Y222'), (318, NULL, '8JU9'),
  (318, NULL, 'C4S2'),
  (315, 204, 'Y22T');

-- Preserve the setting's revision if a rebuild is already requested.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 23:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 23:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;
