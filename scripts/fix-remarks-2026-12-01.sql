-- Address remarks #42 and #48–#52 on the 2026-12-01 backup.
-- Apply the entire file in one transaction. The first statement rolls it back on drift.

INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_sections(id, tag, revision, parent_id, position) AS (VALUES
  (103, '7HH9', 4, 100, 3)
),
expected_results(id, tag, revision, section_id, position, listed, state, visibility) AS (VALUES
  (110, '8JK2', 5, 103, 1, 1, 'active', 'published'),
  (129, '8JUA', 6, 107, 8, 1, 'active', 'published'),
  (130, '8JUB', 6, 107, 10, 0, 'active', 'published'),
  (131, '8JUC', 10, 107, 6, 1, 'active', 'published'),
  (138, '8JT7', 4, 104, 18, 0, 'active', 'published'),
  (141, '8JTA', 10, 110, 2, 1, 'active', 'published'),
  (154, '8JV2', 7, 106, 4, 1, 'active', 'published'),
  (178, '6HEC', 2, 117, 4, 1, 'active', 'published'),
  (179, '9QGA', 2, 117, 5, 0, 'active', 'published'),
  (180, '3QUC', 2, 117, 6, 1, 'active', 'published'),
  (181, '9KTS', 2, 117, 7, 1, 'active', 'published'),
  (182, 'ZFM6', 2, 117, 8, 1, 'active', 'published'),
  (183, '4Y6Q', 2, 117, 9, 1, 'active', 'published'),
  (209, 'Q7MN', 4, 123, 1, 1, 'active', 'published'),
  (210, 'Q7MP', 2, 123, 5, 1, 'active', 'published'),
  (211, 'Q7MQ', 2, 123, 6, 1, 'active', 'published'),
  (212, 'Q7MR', 2, 123, 7, 1, 'active', 'published'),
  (309, 'Y22N', 2, 107, 4, 1, 'active', 'published'),
  (310, 'Y22P', 2, 107, 5, 1, 'active', 'published'),
  (311, 'Y22Q', 2, 107, 7, 1, 'active', 'published'),
  (312, 'Y22R', 2, 107, 9, 1, 'active', 'published'),
  (313, 'Y22S', 2, 123, 2, 1, 'active', 'published'),
  (314, 'Y22T', 2, 123, 3, 1, 'active', 'published'),
  (315, 'Y22U', 2, 123, 4, 1, 'active', 'published'),
  (317, 'F22A', 1, 107, 3, 1, 'active', 'published'),
  (319, '8UBZ', 1, 103, 2, 1, 'active', 'draft')
),
expected_proofs(id, result_id, revision, position) AS (VALUES
  (103, 114, 3, 1),
  (131, 110, 3, 1)
),
affected_slots(section_id, first_position) AS (VALUES
  (107, 3),
  (117, 5),
  (123, 1),
  (103, 2)
),
new_results(id, tag) AS (VALUES
  (320, 'X222'),
  (321, 'X223'),
  (322, 'X224'),
  (323, 'X225'),
  (324, 'X226'),
  (325, 'X227')
),
expected_refs(id, source_result_id, source_proof_id, target_tag) AS (VALUES
  (40, 114, 103, '8JK2'),
  (41, 114, 103, '8JP5'),
  (42, 114, 103, '8JB2'),
  (188, 141, NULL, '8JH4'),
  (189, 141, NULL, '8JG8'),
  (190, 141, NULL, '8JF7'),
  (191, 141, NULL, '8JS9'),
  (192, 141, NULL, '8JS6'),
  (193, 141, NULL, '8JN4'),
  (194, 141, NULL, '8JUH'),
  (195, 141, NULL, '8JT5'),
  (196, 141, NULL, '8JUK'),
  (197, 141, NULL, '8JS2'),
  (198, 141, NULL, '8JUP'),
  (199, 141, NULL, '8JUM'),
  (200, 141, NULL, '8JK2'),
  (201, 141, NULL, '8JUQ'),
  (244, 110, 131, '8JUD'),
  (245, 110, 131, '8JVG'),
  (246, 110, 131, '8JVJ'),
  (491, 110, NULL, '8JG8'),
  (492, 110, NULL, 'UTUF'),
  (493, 110, NULL, '8JU2'),
  (703, 138, NULL, '8JT2'),
  (704, 138, NULL, '8JK2'),
  (705, 138, NULL, '8JT4'),
  (745, 210, NULL, 'C4S2'),
  (746, 210, NULL, 'Q7MN'),
  (747, 210, NULL, '8JUA'),
  (748, 210, NULL, '8JV2'),
  (749, 211, NULL, 'Q7MP'),
  (750, 211, NULL, '8JV2'),
  (751, 211, NULL, '8JUC'),
  (752, 211, NULL, '8JUA'),
  (753, 212, NULL, 'Q7MP'),
  (754, 212, NULL, 'Q7MQ'),
  (755, 212, NULL, 'Q7MN'),
  (756, 212, NULL, '8JVF'),
  (1305, 154, NULL, '8JVE'),
  (1306, 154, NULL, '8JU9'),
  (1307, 154, NULL, 'C4W2'),
  (1308, 154, NULL, 'F22A'),
  (1309, 154, NULL, 'KD27'),
  (1310, 154, NULL, '8JUC'),
  (1320, 309, NULL, 'C4S2'),
  (1321, 309, NULL, 'C4W2'),
  (1322, 309, NULL, '8JV2'),
  (1323, 309, NULL, 'F22A'),
  (1324, 310, NULL, 'Y22N'),
  (1325, 310, NULL, 'Y22Q'),
  (1326, 310, NULL, '8JUC'),
  (1327, 131, NULL, '8JVP'),
  (1328, 131, NULL, '8JVQ'),
  (1329, 131, NULL, 'C4W2'),
  (1330, 131, NULL, '8JU9'),
  (1331, 311, NULL, 'Y22N'),
  (1332, 311, NULL, '8JUC'),
  (1333, 311, NULL, '8JV2'),
  (1334, 311, NULL, '8JVK'),
  (1335, 311, NULL, '8JUB'),
  (1336, 311, NULL, '8JU8'),
  (1337, 129, NULL, 'C4S2'),
  (1338, 129, NULL, 'C4W2'),
  (1339, 129, NULL, '8JVE'),
  (1340, 129, NULL, '8JVF'),
  (1341, 129, NULL, '8JV2'),
  (1342, 129, NULL, 'Y22Q'),
  (1343, 312, NULL, '8JUA'),
  (1344, 312, NULL, 'Y22Q'),
  (1360, 178, NULL, '9DWZ'),
  (1361, 181, NULL, '6HEC'),
  (1362, 183, NULL, '8JU9'),
  (1363, 183, NULL, '8JU2'),
  (1364, 183, NULL, '8JV7'),
  (1365, 183, NULL, '8JV6'),
  (1366, 183, NULL, '8JU5'),
  (1367, 183, NULL, '8JV5'),
  (1368, 183, NULL, '8JU4'),
  (1369, 183, NULL, '8JVK'),
  (1370, 183, NULL, '8JV2'),
  (1371, 183, NULL, '8JUC'),
  (1372, 183, NULL, '8JU6'),
  (1373, 183, NULL, '8JUG'),
  (1374, 209, NULL, 'GCHB'),
  (1375, 209, NULL, 'WJQV'),
  (1376, 209, NULL, 'KB22'),
  (1377, 209, NULL, 'F22A'),
  (1378, 209, NULL, 'C4S2'),
  (1379, 209, NULL, '8JVE'),
  (1380, 209, NULL, 'C4W2'),
  (1381, 209, NULL, 'KF25'),
  (1382, 209, NULL, 'KA26'),
  (1383, 209, NULL, 'KB24'),
  (1384, 209, NULL, '8JU9'),
  (1385, 209, NULL, '8JVK'),
  (1386, 209, NULL, '8JVF'),
  (1387, 209, NULL, '8JUD'),
  (1388, 209, NULL, '8JUC'),
  (1389, 209, NULL, 'Y22S'),
  (1390, 209, NULL, 'Y22T'),
  (1391, 209, NULL, 'Y22U'),
  (1392, 313, NULL, 'KF25'),
  (1393, 314, NULL, 'F22A'),
  (1394, 315, NULL, '8JU9'),
  (1395, 317, NULL, 'C4W2'),
  (1396, 317, NULL, '8JVE')
),
current_refs AS (
  SELECT id, source_result_id, source_proof_id, target_tag FROM refs
  WHERE (source_proof_id IS NULL AND source_result_id IN (110, 129, 130, 131, 138, 141, 154, 178, 179, 180, 181, 182, 183, 209, 210, 211, 212, 309, 310, 311, 312, 313, 314, 315, 317, 319))
     OR source_proof_id IN (103, 131)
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
    SELECT 1 FROM results r JOIN affected_slots a ON a.section_id = r.section_id AND r.position >= a.first_position
    WHERE r.id NOT IN (SELECT id FROM expected_results)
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
  OR NOT EXISTS (SELECT 1 FROM results WHERE id = 319 AND title = '' AND statement_tex = '')
  OR EXISTS (SELECT 1 FROM proofs WHERE result_id = 319)
  OR EXISTS (SELECT 1 FROM refs WHERE target_tag = '8UBZ')
  OR EXISTS (SELECT 1 FROM tags t JOIN new_results n ON t.tag = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_results n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM results WHERE id IN (SELECT id FROM new_results))
  OR EXISTS (SELECT 1 FROM proofs WHERE id = 206)
  OR EXISTS (
    SELECT 1 FROM revisions WHERE operation_id = 'fix-remarks-2026-12-01'
      OR (entity = 'result' AND entity_key IN (SELECT CAST(id AS TEXT) FROM new_results))
      OR (entity = 'proof' AND entity_key = '206')
  )
  OR EXISTS (SELECT * FROM current_refs EXCEPT SELECT * FROM expected_refs)
  OR EXISTS (SELECT * FROM expected_refs EXCEPT SELECT * FROM current_refs)
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND revision = 1 AND value IN ('0', '1'))
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = 'needs_rebuild' AND revision > 1);

-- Preserve existing history and save any missing baseline snapshots.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-01',
       json_object('tag', row.tag, 'kind', row.kind, 'title', row.title,
                   'intro_tex', row.intro_tex, 'parent_id', row.parent_id, 'position', row.position,
                   'appendix', row.appendix),
       'codex', '2026-12-01 15:00:00'
FROM sections row WHERE row.id IN (103);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-01',
       json_object('tag', row.tag, 'type', row.type, 'title', row.title,
                   'statement_tex', row.statement_tex, 'section_id', row.section_id, 'position', row.position,
                   'listed', row.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = row.tag)), 'understanding', row.understanding),
       'codex', '2026-12-01 15:00:00'
FROM results row WHERE row.id IN (110, 129, 130, 131, 138, 141, 154, 178, 179, 180, 181, 182, 183, 209, 210, 211, 212, 309, 310, 311, 312, 313, 314, 315, 317, 319);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-01',
       json_object('result_id', row.result_id, 'body_tex', row.body_tex, 'status', row.status,
                   'generated_by', row.generated_by, 'generator_detail', row.generator_detail, 'reviewed_by', row.reviewed_by,
                   'review_notes', row.review_notes, 'position', row.position, 'understanding', row.understanding),
       'codex', '2026-12-01 15:00:00'
FROM proofs row WHERE row.id IN (103, 131);

-- Revise the existing rows and make room for the additions.
UPDATE sections
SET intro_tex = 'This is the arithmetic input for Chapter~1. \ref{UTUF} motivates the comparison behind the estimate. The Fourier deduction is in \ref{8JU2}, and the proof outline for its arithmetic input is in \ref{8JV5}. The deduction in \ref{7HM3} uses classical properties of Dirichlet $L$-functions. The theorem asks for square-root precision only on arbitrarily distant windows, a weaker requirement than a bound at every large $x$, and \ref{8JP5} makes the window estimate for every primitive character equivalent to \hyperref[8JD5]{GRH}.',
    intro_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 103; -- 7HH9

UPDATE results
SET statement_tex = 'For every primitive character $\psi$, there is a real $0<a<1$ such that for every real $\varepsilon>0$ and every real $Y_0\ge1$ there is a real $Y\ge Y_0$ for which the \hyperref[8JG8]{weighted sum} satisfies
\[
\mathcal G_\psi(x)\le x^{1/2+\varepsilon}
\qquad\text{for every real }Y^{1-a}\le x\le Y^{1+a}.
\]',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 110; -- 8JK2

UPDATE results
SET statement_tex = 'Let $0 < a < 1$, $U > 0$ and $W = [(1-a)U, (1+a)U]$, and let $c > 0$ and a positive integer $k$ satisfy $k/c = U$, so that the kernel $K_k(u) = u^k e^{-cu}/k!$ peaks at the centre of $W$, as in the \hyperref[8JT2]{one-sided bound} up to rounding. Rescaled to peak value $1$, the kernel is
\[ \frac{K_k(u)}{K_k(k/c)} = \Bigl(\frac{cu}{k}\Bigr)^{k} e^{k - cu}, \]
which depends only on $k$ and $u/U$. The graphs show it for $k = 3, 30, 300$ and $a = \frac15$, with the corresponding window $W$ shaded. As $k$ grows, the kernel concentrates in $W$; part (ii) of the \hyperref[8JT4]{concentration of the kernel} is a quantitative version of this.
\includegraphics[width=1, alt=Rescaled kernels for k = 3, 30, 300 peaking at U, the centre of the shaded interval W from 4U/5 to 6U/5]{/static/figures/gamma-kernel-b.svg}',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 138; -- 8JT7

UPDATE results
SET statement_tex = 'Take $\psi = \mathbf 1$, the \hyperref[8JH4]{trivial character}, so that $L(s, \mathbf 1) = \zeta(s)$ and $o = 1$. The \hyperref[8JG8]{cyclic family} is $\mathcal C_{\mathbf 1} = \{\mathbf 1\}$ with weight $a_{\mathbf 1} = 1$, so the weighted sum is the \hyperref[8JF7]{smoothed prime sum} of the \hyperref[8JS9]{trivial character}:
\[ \mathcal G_{\mathbf 1}(x) = G_{\mathbf 1}(x) = \sum_{n \le x} \Lambda(n)\Bigl(\frac xn - 1\Bigr) - x\ln x + (1+\gamma)x. \]

\emph{Poles.} By \ref{8JS6} and \ref{8JN4}, the Mellin transform
\[ H_{\mathbf 1}(s) = -\frac{\zeta''(s)}{\zeta(s)}\,\frac{1}{s(s-1)} - \frac{1}{(s-1)^2} + \frac{1+\gamma}{s-1} \]
has a simple pole at each nontrivial zero $\rho$ of $\zeta$, with residue $-m(\rho)/(\rho(\rho-1))$, where $m(\rho)$ is the multiplicity. Moreover, \hyperref[8JUH]{none of these poles is real}. So for $\zeta$ only case (a) in the proof of the \hyperref[8JT5]{lower bound} can occur.

\emph{Explicit formula.} The \hyperref[8JUK]{residue theorem} gives, for $x \ge 1$,
\[ G_{\mathbf 1}(x) = \ln 2\pi - \sum_\rho \frac{x^\rho}{\rho(\rho - 1)} - \sum_{n \ge 1} \frac{x^{-2n}}{2n(2n+1)}, \]
where $\rho$ runs over the nontrivial zeros of $\zeta$, counted with multiplicity. Each zero $\rho = \beta + i\gamma$ contributes an oscillation $x^\rho = x^\beta e^{i\gamma\ln x}$ of size $x^\beta$.

\emph{Taylor coefficients.} Since $\int_1^\infty x^\rho\, x^{-s-1}\,dx = \frac{1}{s - \rho}$ for $\Re s > \Re\rho$, the \hyperref[8JS2]{Mellin transform} of the explicit formula is
\begin{align*}
H_{\mathbf 1}(s) = \frac{\ln 2\pi}{s} &- \sum_\rho \frac{1}{\rho(\rho-1)(s - \rho)} \\
&- \sum_{n \ge 1} \frac{1}{2n(2n+1)(s + 2n)}.
\end{align*}
Hence, for $\Re z > 1$ and $k \ge 0$, the coefficients $A_k(z) = \frac{(-1)^k}{k!}H_{\mathbf 1}^{(k)}(z)$ are
\begin{align*}
A_k(z) = \frac{\ln 2\pi}{z^{k+1}} &- \sum_\rho \frac{1}{\rho(\rho-1)(z - \rho)^{k+1}} \\
&- \sum_{n \ge 1} \frac{1}{2n(2n+1)(z + 2n)^{k+1}}.
\end{align*}
Each pole $p$ of $H_{\mathbf 1}$, with residue $\operatorname{Res}_p$, contributes $\operatorname{Res}_p/(z - p)^{k+1}$, so for large $k$ the poles nearest to $z$ dominate. The \hyperref[8JUP]{one-sided bound} uses the integral for $A_k$, and the \hyperref[8JUM]{lower bound} uses this series directly.

\emph{What the theorem says here.} For $\psi = \mathbf 1$ the \hyperref[8JK2]{interval estimate} only asks that $G_{\mathbf 1}(x) \le x^{1/2 + \varepsilon}$ on arbitrarily distant windows $[Y^{1-a},Y^{1+a}]$ for the fixed $a$ in the theorem. The \hyperref[8JUQ]{zeta interval criterion}, applied with this $a$ and $\theta=1/2+\varepsilon$ for every real $0<\varepsilon<\frac12$, rules out nontrivial zeros to the right of the critical line. The functional equation then gives the Riemann hypothesis. Conversely, if the Riemann hypothesis holds, then $|x^\rho| = \sqrt x$ and $\rho(1 - \rho) = |\rho|^2$ for every zero, and $\sum_\rho \frac{1}{\rho(1-\rho)} = 2 + \gamma - \ln 4\pi \approx 0.0462$ \cite{Davenport}. With $\sum_{n \ge 1} \frac{1}{2n(2n+1)} = 1 - \ln 2 < 0.307$, the explicit formula then gives the much stronger two-sided bound
\[ |G_{\mathbf 1}(x) - \ln 2\pi| \le 0.0462\sqrt x + 0.307 \qquad (x \ge 1). \]

\emph{Graphs.} Panel (a) shows $G_{\mathbf 1}(x)$ for $1 \le x \le 10^7$, on a logarithmic $x$-axis, with this bound dashed.
\begin{center}
\textbf{(a)} $G_{\mathbf 1}(x)$ and the bound $\ln 2\pi \pm (0.0462\sqrt x + 0.307)$, for $1 \le x \le 10^7$
\end{center}
\includegraphics[width=1, alt=G_1(x) for x from 1 to 10 million on a logarithmic axis, oscillating with amplitude up to about 45, well inside the dashed curves ln 2 pi plus or minus (0.0462 sqrt x + 0.307)]{/static/figures/zeta-smoothed-sum.svg}
Panel (b) shows $(G_{\mathbf 1}(x) - \ln 2\pi)/\sqrt x$ for $10 \le x \le 10^7$, together with the explicit formula cut off after the first zero pair $\frac12 \pm 14.1347\,i$, which is a pure wave in $\ln x$, and after the first ten zero pairs, which already follows the data closely.
\begin{center}
\textbf{(b)} $\bigl(G_{\mathbf 1}(x) - \ln 2\pi\bigr)/\sqrt x$ and the explicit formula with the first one and ten zero pairs, for $10 \le x \le 10^7$
\end{center}
\includegraphics[width=1, alt=The normalized smoothed sum oscillating with size about 0.01 to 0.02, the first zero pair giving a pure wave and the first ten zero pairs following the data closely]{/static/figures/zeta-oscillation.svg}
Panel (c) shows $|A_k(\frac32 + iy)|$ for $k = 0, 1, 2, 3$ and $0 \le y \le 50$, on a logarithmic scale; the dotted lines mark the heights $\gamma$ of the zeros $\frac12 + i\gamma$. Here $c - \frac12 = 1$, so at $y = \gamma$ the zero $\rho = \frac12 + i\gamma$ contributes a term of size $1/|\rho|^2$ for every $k$, while the terms of the farther poles shrink as $k$ grows. For $k = 0$ and $1$ the pole at $s = 0$, with its comparatively large residue $\ln 2\pi \approx 1.84$, still dominates, and the zeros only make small dents. From $k = 2$ on, peaks of height about $1/|\rho|^2$ appear at the zeros. A zero $\beta + i\gamma$ with $\beta > \frac12$ would instead give peaks growing like $(\frac32 - \beta)^{-k}$, which is what the \hyperref[8JT5]{lower bound} detects.
\begin{center}
\textbf{(c)} $|A_k(\frac32 + iy)|$ for $k = 0, 1, 2, 3$ and $0 \le y \le 50$; dotted lines at the zero heights $\gamma$
\end{center}
\includegraphics[width=1, alt=The absolute values of A_0 to A_3 on the line Re s = 3/2 for y from 0 to 50 on a logarithmic scale, with peaks at the heights of the zeros of zeta appearing from k = 2 on]{/static/figures/zeta-taylor-coefficients.svg}',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 141; -- 8JTA

UPDATE results
SET statement_tex = 'For a chain of $m$ theta lifts at scale $x$ with parameter $\varepsilon>0$ and translates $t\in T$, write $h=|T|$, $n=|A|$, and $b=\exp(x^\varepsilon)$ as in \ref{8JVE}. The number of large weights per level is $h_2=|T_2|$ in that notation. Write $k$ for the rank-error parameter of the chain. Put
$$
B_0=2nmbx^\varepsilon,\qquad N_c=\frac{h_2 k b x^{2\varepsilon}}{n^2}.
$$
For $u_0\in A_0$, let $S$ be the sum of the \hyperref[8JU9]{weighted prime-power counts} over $t\in T$ and the $m$ levels, with the admissible weight functions $w_{u_0,j}$ from \ref{C4W2}. Let $\Gamma$ be the \hyperref[F22A]{divisibility gain} and $I$ the \hyperref[X223]{index loss}.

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
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 154; -- 8JV2

UPDATE results
SET statement_tex = 'The coefficients $A_n$ of \ref{9DWZ} are integers. They satisfy $A_0=0$, $A_1=1$ and, for every integer $m\ge0$,
\[
A_{m+2}=-2\sum_{i+j+k=m}\binom{m}{i,j,k}A_iA_jA_k,
\]
where $i,j,k$ range over nonnegative integers. Also $A_n=0$ unless $n\equiv1\bmod 4$. See the \hyperref[X225]{first values} and a plot of their growth.',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 178; -- 6HEC

UPDATE results
SET position = position + 3, statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id IN (129, 130, 131, 310, 311, 312); -- 8JUA, 8JUB, 8JUC, Y22P, Y22Q, Y22R

UPDATE results
SET position = position + 1, statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id IN (179, 180, 181, 182, 183, 210, 211, 212, 313, 314, 315); -- 9QGA, 3QUC, 9KTS, ZFM6, 4Y6Q, Q7MP, Q7MQ, Q7MR, Y22S, Y22T, Y22U

UPDATE results
SET statement_tex = 'Take the integer $N=n!$ from \ref{GCHB}. Its prime factors give a lower bound for $\ln|N|$, and its size gives an upper bound, for example $|N|\le n^n$. The comparison in \ref{WJQV} puts those two bounds on the same scale.

Here the object is a lattice $R$ of functions with norms. Its \hyperref[KB22]{slope}, a measure of the size of the lattice, plays the role of $\ln|N|$. The \hyperref[F22A]{divisibility gain} $\Gamma$ replaces the sum $\sum_p v_p(N)\ln p$, and inequalities for slopes and for the sizes of maps between lattices give the upper bound. \hyperref[X226]{The cutoff $x$} measures how far the prime-power sum runs, as $n$ does in the factorial example.

For the precise notation used in the next three results, fix an \hyperref[X226]{admissible real cutoff} $x\ge3$ from \ref{C4S2} and a shift $u_0\in A_0$ from \ref{8JVE}. The construction in \ref{C4W2} gives $m\ge1$ successive \hyperref[KF25]{theta lifts}, which are maps from one space of functions to the next. At the top, $R$ is the lattice of integral automorphic forms with its Hermitian norms, and $R^\vee$ is its \hyperref[KA26]{dual}, with slope \hyperref[KB24]{$-\mu(R)$}. The forward references give the construction and can be read later \cite[Section 6]{Outline}.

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
    position = 2,
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 209; -- Q7MN

UPDATE results
SET statement_tex = 'Use the chain records of \ref{C4S2} with the scales and weights of \ref{C4W2} at a real $x\ge x_{\rm wt}(\varepsilon)$. For a fixed $u\in A_0$ write $S_*=\sum_{t,j} S(t,\upsilon_t,w_{u,j})$ for the sum in \ref{8JV2}. With the record constant $C_*\ge1$, the exponent $e_L$ of \ref{8JV2}, and the counting allowance $e_1=C_*hmb x^{e_L\varepsilon}$, the \hyperref[F22A]{divisibility gain} $\Gamma$ and \hyperref[X223]{index loss} $I$ satisfy
\[
S_*-e_1\le\Gamma,\qquad 0\le I\le e_1.
\]',
    position = 7,
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 309; -- Y22N

UPDATE results
SET statement_tex = 'Use the chain of $m$ lifts and the shift $u\in A_0$ of \ref{C4W2}. For each prime $p$ and each integer $1\le j\le m$, let \hyperref[X222]{$g_j(p)$} count the extra factors of $p$ credited to step $j$. Let \hyperref[X223]{$\kappa(p)$} be the local deduction at $p$. Define the real divisibility gain by the finite sum over primes
\[
\Gamma=\sum_p 2\ln p\left(\sum_{j=1}^m g_j(p)-\kappa(p)\right).
\]',
    position = 6,
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 317; -- F22A

UPDATE results
SET position = 3,
    state = 'retired',
    statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 319; -- 8UBZ

UPDATE proofs
SET body_tex = '\emph{Primitive characters.} Let $\psi$ be primitive and $L(\rho, \psi) = 0$ with $\beta = \Re\rho > \frac12$. By classical non-vanishing $\beta < 1$. Put
\[ \theta = \frac{\beta + \frac12}{2} \in \bigl(\tfrac12, \beta\bigr). \]
The \hyperref[8JK2]{interval estimate} with $\varepsilon = \theta - \frac12$ gives $\mathcal G_\psi(x) \le x^\theta$ on arbitrarily distant windows $[Y^{1-a},Y^{1+a}]$ for the fixed $a$ in that estimate. These are the windows required by the \hyperref[8JP5]{interval criterion} for this $\theta$ and $a$. As $\psi \in \mathcal C_\psi$, we have $\rho \in Z$, and the criterion gives $\beta \le \theta < \beta$, a contradiction.

\emph{All moduli (H).} If $\chi$ modulo $N$ is \hyperref[8JB2]{induced} by the primitive $\chi^*$ of conductor $f \mid N$, then
\[ L(s, \chi) = L(s, \chi^*) \prod_{p \mid N,\ p \nmid f} \bigl(1 - \chi^*(p) p^{-s}\bigr), \]
and for $\Re s > 0$ each factor is nonzero since $|\chi^*(p)p^{-s}| < 1$. So $L(s,\chi)$ and $L(s,\chi^*)$ have the same zeros in $\Re s > 0$, which proves (H).

\emph{The critical line (G).} By the factorization, a zero $\rho$ of $L(s,\chi)$ with $0 < \Re\rho < 1$ is a zero of $L(s,\chi^*)$. Let $a \in \{0, 1\}$ with $\chi^*(-1) = (-1)^a$. The completed function
\[ \Lambda(s, \chi^*) = \Bigl(\frac f\pi\Bigr)^{(s+a)/2}\, \Gamma\Bigl(\frac{s+a}{2}\Bigr) L(s, \chi^*) \]
satisfies \cite{Davenport}
\[ \Lambda(s, \chi^*) = \omega\,\Lambda(1 - s, \bar\chi^*), \qquad |\omega| = 1. \]
The gamma and power factors are finite and nonzero in the strip, so $L(1 - \rho, \bar\chi^*) = 0$. If $\Re\rho < \frac12$, then $\Re(1-\rho) > \frac12$, contradicting (H) for the primitive $\bar\chi^*$. If $\Re\rho > \frac12$, (H) is contradicted directly. Hence $\Re\rho = \frac12$.',
    body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 103; -- 8JR6

UPDATE proofs
SET body_tex = 'Let $\varepsilon_0(\psi)$ be as in \ref{8JVG} and put $\varepsilon''=\min\bigl(\varepsilon/9,\varepsilon_0(\psi)/2\bigr)$. Apply \ref{8JVJ}, the estimate (W) of \cite{Outline}, with $\varepsilon''$ and lower bound $Y_0^{4/5}$ to get a real $Z\ge Y_0^{4/5}$ such that $\mathcal G_\psi(x)\le x^{1/2+9\varepsilon''}$ throughout $[Z,Z^{3/2}]$. With $Y=Z^{5/4}$ and $a=1/5$, the endpoints are $Z=Y^{1-a}$ and $Z^{3/2}=Y^{1+a}$, and $Y\ge Y_0$. On this window $9\varepsilon''\le\varepsilon$ and $x\ge1$. Thus $\mathcal G_\psi(x)\le x^{1/2+\varepsilon}$.',
    body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-01 15:00:00', updated_by = 'codex'
WHERE id = 131; -- 8JK2

INSERT INTO tags (tag, kind, created_at) VALUES
  ('X222', 'result', '2026-12-01 15:00:00'),
  ('X223', 'result', '2026-12-01 15:00:00'),
  ('X224', 'result', '2026-12-01 15:00:00'),
  ('X225', 'result', '2026-12-01 15:00:00'),
  ('X226', 'result', '2026-12-01 15:00:00'),
  ('X227', 'result', '2026-12-01 15:00:00');

INSERT INTO results (id, tag, section_id, position, listed, type, title, statement_tex,
                     state, visibility, statement_html_cache, revision,
                     created_at, updated_at, created_by, updated_by) VALUES
  (320, 'X222', 107, 3, 0, 'definition', 'Factors credited to each lift', 'Fix the chain and shift $u\in A_0$ of \ref{C4W2}. For each prime $p$ and integer $1\le j\le m$, let $g_j(p)\ge0$ be $\mathrm{gain}_j^D(p)$ of \cite[Section 12.1, Definition 12.3 and the dropped-prime convention following it]{Adriazola}. This is the contribution at level $j$ and prime $p$ to the valuation exponent $T$ of \cite[Theorem 10.7]{Adriazola}, with dropped primes and primes outside the local construction assigned zero.', 'active', 'published', NULL, 1, '2026-12-01 15:00:00', '2026-12-01 15:00:00', 'codex', 'codex'),
  (321, 'X223', 107, 4, 0, 'definition', 'The local deduction and index loss', 'Fix the chain and shift $u\in A_0$ of \ref{C4W2}. For each prime $p$ let $\kappa(p)=\tau(p)\ge0$, the local colength deduction of \cite[Definition 12.3]{Adriazola}, with value zero outside the local construction. Let $I\ge0$ be the index loss of \cite[Proposition 18.11]{Adriazola}, given by
\[
I=\sum_p \ln p\,\operatorname{io}(p),
\]
where $\operatorname{io}(p)$ is the orbit contribution of \cite[Definition 12.3]{Adriazola}, with value zero outside the local construction. The gain in \cite[(12.7) and Remark 12.4]{Adriazola} uses the doubled slope normalization of \cite[(3.10) and Remark 15.1]{Adriazola}, with weight $2\ln p$.', 'active', 'published', NULL, 1, '2026-12-01 15:00:00', '2026-12-01 15:00:00', 'codex', 'codex'),
  (322, 'X224', 107, 5, 1, 'motivation', 'What the gain measures', 'Take $N=10!$, the product of the integers from $1$ to $10$. Counting the copies of each prime in those integers gives
\[
10!=2^8\cdot3^4\cdot5^2\cdot7=3628800.
\]
If $v_p(N)$ counts the copies of the prime $p$ in $N$, the gain is $\sum_p v_p(N)\ln p$, the logarithm of the part of $N$ guaranteed by divisibility alone. Taking the logarithm turns the product of those factors into a sum.

The construction here builds an object in $m$ steps. Each step guarantees some extra factors of primes. The gain $\Gamma$ adds up $\ln p$ for each guaranteed factor $p$, with a deduction for losses and a fixed scaling. Divisibility gives a lower bound for the gain, while an estimate of size gives an upper bound.', 'active', 'published', NULL, 1, '2026-12-01 15:00:00', '2026-12-01 15:00:00', 'codex', 'codex'),
  (323, 'X225', 117, 5, 0, 'example', 'The first lemniscate derivatives', 'The first eight nonzero values from the recurrence in \ref{6HEC} are
\[
\begin{array}{r|r}
n & A_n\\ \hline
1 & 1 \\
5 & -12 \\
9 & 3024 \\
13 & -4390848 \\
17 & 21224560896 \\
21 & -257991277243392 \\
25 & 6628234834692624384 \\
29 & -319729080846260095008768 \\
\end{array}
\]
\begin{center}
\textbf{Growth of the lemniscate derivatives and factorials}\\
$\log_{10}|A_n|$ (solid) and $\log_{10}(n!)$ (dashed) against $n$
\end{center}
\includegraphics[width=1, alt=The logarithms of absolute derivatives and factorials rise through index 200 with the derivative curve below the factorial curve after index 1]{/static/figures/lemniscate-growth.svg}
At $n=197$, the last nonzero derivative shown has $316$ digits in absolute value, and $197!$ has $369$ digits.', 'active', 'published', NULL, 1, '2026-12-01 15:00:00', '2026-12-01 15:00:00', 'codex', 'codex'),
  (324, 'X226', 123, 1, 0, 'definition', 'The cutoff', 'The cutoff is the real number $x$ that sets how far the prime-power sum runs. For a prime $p$ and positive integer $i$, the weight $\ln p\,(x/p^i-1)_+$ counts the power $p^i$ only when $p^i<x$, where $v_+=\max(v,0)$. A real cutoff $x$ is admissible when it belongs to a window with the arithmetic data specified in \ref{C4S2}.', 'active', 'published', NULL, 1, '2026-12-01 15:00:00', '2026-12-01 15:00:00', 'codex', 'codex'),
  (325, 'X227', 103, 2, 1, 'remark', 'Under GRH the estimate holds for all large $x$', 'Let $\psi$ be a primitive character and assume GRH for every $L(s,\chi)$ with $\chi$ in the cyclic family $\mathcal C_\psi$ of \ref{8JG8}. For every real $\varepsilon>0$ there is a real $X=X(\psi,\varepsilon)\ge2$ such that
\[
\mathcal G_\psi(x)\le x^{1/2+\varepsilon}
\qquad\text{for every real }x\ge X.
\]', 'active', 'published', NULL, 1, '2026-12-01 15:00:00', '2026-12-01 15:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by,
                    generator_detail, visibility, revision, created_at, updated_at, created_by, updated_by)
VALUES (206, 325, 1, 'Fix $\chi\in\mathcal C_\psi$. Use $H_\chi$ from \ref{8JS6}(i) and the contour shift described in \ref{8JV3} and \cite[Section 19, (19.1)]{Outline}. Stop on $\Re s=1/4$, halfway between the imaginary axis and the critical line. The logarithmic derivative is $O_\chi(\ln(2+|\Im s|))$ there by GRH and the local zero estimate in \cite[Sections 15--16]{Davenport}. The factor $1/(s(s-1))$ makes the new integral $O_\chi(x^{1/4})$. By \ref{8JN4} the only poles crossed are at the nontrivial zeros $\rho$. Counting them with multiplicity gives
\[
G_\chi(x)=-\sum_\rho\frac{x^\rho}{\rho(\rho-1)}+O_\chi(x^{1/4})
\qquad(x\ge2),
\]
and the zero count $O_\chi(T\ln T)$ up to height $T$ makes $\sum_\rho |\rho(\rho-1)|^{-1}$ finite. Under GRH, $|x^\rho|=\sqrt{x}$. The finite weighted sum in \ref{8JG8} therefore satisfies $|\mathcal G_\psi(x)|\ll_\psi\sqrt{x}$ for every real $x\ge2$. The factor $x^\varepsilon$ absorbs the implied constant for all sufficiently large $x$.', NULL, 'ai_generated', 'gpt', 'Codex', 'published', 1, '2026-12-01 15:00:00', '2026-12-01 15:00:00', 'codex', 'codex');

-- Save the new snapshots with the store's keys.
INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-01',
       json_object('tag', row.tag, 'kind', row.kind, 'title', row.title,
                   'intro_tex', row.intro_tex, 'parent_id', row.parent_id, 'position', row.position,
                   'appendix', row.appendix),
       'codex', '2026-12-01 15:00:00'
FROM sections row WHERE row.id IN (103);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-01',
       json_object('tag', row.tag, 'type', row.type, 'title', row.title,
                   'statement_tex', row.statement_tex, 'section_id', row.section_id, 'position', row.position,
                   'listed', row.listed, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = row.tag)), 'understanding', row.understanding),
       'codex', '2026-12-01 15:00:00'
FROM results row WHERE row.id IN (110, 129, 130, 131, 138, 141, 154, 178, 179, 180, 181, 182, 183, 209, 210, 211, 212, 309, 310, 311, 312, 313, 314, 315, 317, 319, 320, 321, 322, 323, 324, 325);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(row.id AS TEXT), row.revision, 'fix-remarks-2026-12-01',
       json_object('result_id', row.result_id, 'body_tex', row.body_tex, 'status', row.status,
                   'generated_by', row.generated_by, 'generator_detail', row.generator_detail, 'reviewed_by', row.reviewed_by,
                   'review_notes', row.review_notes, 'position', row.position, 'understanding', row.understanding),
       'codex', '2026-12-01 15:00:00'
FROM proofs row WHERE row.id IN (103, 131, 206);

-- Rebuild the outgoing edges with renderTex. Section intros resolve at render time.
DELETE FROM refs WHERE (source_proof_id IS NULL AND source_result_id IN (110, 129, 130, 131, 138, 141, 154, 178, 179, 180, 181, 182, 183, 209, 210, 211, 212, 309, 310, 311, 312, 313, 314, 315, 317, 319))
     OR source_proof_id IN (103, 131);
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (110, NULL, '8JG8'),
  (129, NULL, 'C4S2'),
  (129, NULL, 'C4W2'),
  (129, NULL, '8JVE'),
  (129, NULL, '8JVF'),
  (129, NULL, '8JV2'),
  (129, NULL, 'Y22Q'),
  (131, NULL, '8JVP'),
  (131, NULL, '8JVQ'),
  (131, NULL, 'C4W2'),
  (131, NULL, '8JU9'),
  (138, NULL, '8JT2'),
  (138, NULL, '8JT4'),
  (141, NULL, '8JH4'),
  (141, NULL, '8JG8'),
  (141, NULL, '8JF7'),
  (141, NULL, '8JS9'),
  (141, NULL, '8JS6'),
  (141, NULL, '8JN4'),
  (141, NULL, '8JUH'),
  (141, NULL, '8JT5'),
  (141, NULL, '8JUK'),
  (141, NULL, '8JS2'),
  (141, NULL, '8JUP'),
  (141, NULL, '8JUM'),
  (141, NULL, '8JK2'),
  (141, NULL, '8JUQ'),
  (154, NULL, '8JVE'),
  (154, NULL, '8JU9'),
  (154, NULL, 'C4W2'),
  (154, NULL, 'F22A'),
  (154, NULL, 'X223'),
  (154, NULL, 'KD27'),
  (154, NULL, '8JUC'),
  (178, NULL, '9DWZ'),
  (178, NULL, 'X225'),
  (181, NULL, '6HEC'),
  (183, NULL, '8JU9'),
  (183, NULL, '8JU2'),
  (183, NULL, '8JV7'),
  (183, NULL, '8JV6'),
  (183, NULL, '8JU5'),
  (183, NULL, '8JV5'),
  (183, NULL, '8JU4'),
  (183, NULL, '8JVK'),
  (183, NULL, '8JV2'),
  (183, NULL, '8JUC'),
  (183, NULL, '8JU6'),
  (183, NULL, '8JUG'),
  (209, NULL, 'GCHB'),
  (209, NULL, 'WJQV'),
  (209, NULL, 'KB22'),
  (209, NULL, 'F22A'),
  (209, NULL, 'X226'),
  (209, NULL, 'C4S2'),
  (209, NULL, '8JVE'),
  (209, NULL, 'C4W2'),
  (209, NULL, 'KF25'),
  (209, NULL, 'KA26'),
  (209, NULL, 'KB24'),
  (209, NULL, '8JU9'),
  (209, NULL, '8JVK'),
  (209, NULL, '8JVF'),
  (209, NULL, '8JUD'),
  (209, NULL, '8JUC'),
  (209, NULL, 'Y22S'),
  (209, NULL, 'Y22T'),
  (209, NULL, 'Y22U'),
  (210, NULL, 'C4S2'),
  (210, NULL, 'Q7MN'),
  (210, NULL, '8JUA'),
  (210, NULL, '8JV2'),
  (211, NULL, 'Q7MP'),
  (211, NULL, '8JV2'),
  (211, NULL, '8JUC'),
  (211, NULL, '8JUA'),
  (212, NULL, 'Q7MP'),
  (212, NULL, 'Q7MQ'),
  (212, NULL, 'Q7MN'),
  (212, NULL, '8JVF'),
  (309, NULL, 'C4S2'),
  (309, NULL, 'C4W2'),
  (309, NULL, '8JV2'),
  (309, NULL, 'F22A'),
  (309, NULL, 'X223'),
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
  (313, NULL, 'KF25'),
  (314, NULL, 'F22A'),
  (315, NULL, '8JU9'),
  (317, NULL, 'C4W2'),
  (317, NULL, 'X222'),
  (317, NULL, 'X223'),
  (114, 103, '8JK2'),
  (114, 103, '8JP5'),
  (114, 103, '8JB2'),
  (110, 131, '8JVG'),
  (110, 131, '8JVJ'),
  (320, NULL, 'C4W2'),
  (321, NULL, 'C4W2'),
  (323, NULL, '6HEC'),
  (324, NULL, 'C4S2'),
  (325, NULL, '8JG8'),
  (325, 206, '8JS6'),
  (325, 206, '8JV3'),
  (325, 206, '8JN4'),
  (325, 206, '8JG8');

-- The baseline already requests a rebuild. If the flag has been cleared, version its change.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-2026-12-01', json_object('key', key, 'value', value),
       'codex', '2026-12-01 15:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-2026-12-01', json_object('key', key, 'value', value),
       'codex', '2026-12-01 15:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;
