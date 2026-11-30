-- Split Chapters 3–4 into three chapters on the 2026-11-30 backup.
-- Apply the entire file in one transaction (same convention as fix-remarks-G).
-- The first statement rolls back that transaction if the baseline has drifted.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_sections(id, tag, kind, revision, parent_id, position, appendix) AS (VALUES
  (105, '8JU2', 'chapter', 6, NULL, 3, 0),
  (111, '8JV5', 'chapter', 5, NULL, 4, 0),
  (113, '8JV7', 'section', 7, 105, 2, 0),
  (114, '8JV8', 'section', 6, 105, 3, 0),
  (106, '8JU3', 'section', 10, 111, 1, 0),
  (107, '8JU4', 'section', 9, 111, 2, 0),
  (109, '8JU6', 'section', 5, 111, 3, 0),
  (112, '8JV6', 'section', 3, 105, 1, 0),
  (108, '8JU5', 'section', 5, 105, 4, 0),
  (120, 'PRB5', 'chapter', 1, NULL, 5, 0),
  (121, 'PRB6', 'section', 1, 120, 1, 0)
),
expected_results(id, tag, revision, section_id, position, listed, state, visibility) AS (VALUES
  (168, '8JVM', 4, 113, 5, 0, 'active', 'published'),
  (161, '8JVD', 5, 113, 6, 1, 'active', 'published'),
  (167, '8JVK', 5, 114, 4, 1, 'active', 'published'),
  (162, '8JVE', 6, 114, 5, 1, 'active', 'published'),
  (163, '8JVF', 4, 114, 6, 1, 'active', 'published'),
  (164, '8JVG', 4, 114, 7, 1, 'active', 'published'),
  (126, '8JU7', 8, 114, 2, 1, 'active', 'published'),
  (184, 'C3R2', 1, 114, 1, 0, 'active', 'published'),
  (185, 'C3T2', 1, 114, 3, 1, 'active', 'published'),
  (132, '8JUD', 5, 108, 4, 1, 'active', 'published'),
  (166, '8JVJ', 2, 108, 5, 1, 'active', 'published'),
  (155, '8JV3', 5, 102, 1, 1, 'active', 'published'),
  (200, 'PRB9', 1, 121, 2, 1, 'active', 'published')
),
new_tags(tag) AS (VALUES
  ('Y222'),
  ('Y223'),
  ('Y224'),
  ('Y225'),
  ('Y226'),
  ('Y227'),
  ('Y228'),
  ('Y229'),
  ('Y22A'),
  ('Y22B'),
  ('Y22C'),
  ('Y22D'),
  ('Y22E'),
  ('Y22F'),
  ('Y22G')
),
new_history_keys(entity, entity_key) AS (VALUES
  ('section', '131'),
  ('section', '132'),
  ('section', '133'),
  ('section', '134'),
  ('section', '135'),
  ('result', '295'),
  ('result', '296'),
  ('result', '297'),
  ('result', '298'),
  ('result', '299'),
  ('result', '300'),
  ('result', '301'),
  ('result', '302'),
  ('result', '303'),
  ('result', '304'),
  ('proof', '193'),
  ('proof', '194'),
  ('proof', '195')
),
section_slots(parent_id, position) AS (VALUES
  (105, 3),
  (105, 4),
  (111, 2),
  (111, 3),
  (111, 4),
  (134, 1),
  (134, 3),
  (NULL, 6),
  (105, 1),
  (105, 2),
  (111, 1),
  (NULL, 5),
  (134, 2)
),
result_slots(section_id, position) AS (VALUES
  (113, 6),
  (113, 7),
  (114, 1),
  (114, 2),
  (114, 3),
  (109, 3),
  (135, 1),
  (135, 2),
  (135, 3),
  (108, 5),
  (108, 6),
  (131, 1),
  (131, 2),
  (131, 3),
  (131, 4),
  (132, 1),
  (132, 2),
  (113, 5),
  (133, 1),
  (133, 2),
  (108, 4)
)
SELECT 0 WHERE
  EXISTS (
    SELECT 1 FROM expected_sections e LEFT JOIN sections s ON s.id = e.id AND s.tag = e.tag
    WHERE s.revision IS NOT e.revision OR s.kind IS NOT e.kind OR s.parent_id IS NOT e.parent_id
      OR s.position IS NOT e.position OR s.appendix IS NOT e.appendix
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'section' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id
      OR r.position IS NOT e.position OR r.listed IS NOT e.listed
      OR r.state IS NOT e.state OR r.visibility IS NOT e.visibility
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR EXISTS (SELECT 1 FROM tags t JOIN new_tags n ON t.tag = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM revisions JOIN new_history_keys USING (entity, entity_key))
  OR EXISTS (SELECT 1 FROM sections WHERE id IN (131, 132, 133, 134, 135))
  OR EXISTS (SELECT 1 FROM results WHERE id IN (295, 296, 297, 298, 299, 300, 301, 302, 303, 304))
  OR EXISTS (SELECT 1 FROM proofs WHERE id IN (193, 194, 195))
  OR EXISTS (
    SELECT 1 FROM sections s JOIN section_slots p ON s.parent_id IS p.parent_id AND s.position = p.position
    WHERE s.id NOT IN (SELECT id FROM expected_sections)
  )
  OR EXISTS (
    SELECT 1 FROM results r JOIN result_slots p ON r.section_id = p.section_id AND r.position = p.position
    WHERE r.id NOT IN (SELECT id FROM expected_results)
  )
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND revision = 1)
  OR EXISTS (
    SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = 'needs_rebuild' AND revision > 1
  );

-- Save any baseline snapshots that are missing. Existing editorial history takes precedence.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(s.id AS TEXT), s.revision, 'ch3-5-restructure-2026-11-30',
       json_object('tag', s.tag, 'kind', s.kind, 'title', s.title, 'intro_tex', s.intro_tex,
                   'parent_id', s.parent_id, 'position', s.position, 'appendix', s.appendix),
       'codex', '2026-11-30 12:00:00'
FROM sections s WHERE s.id IN (105, 111, 113, 114, 106, 107, 109, 112, 108, 120, 121);

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'ch3-5-restructure-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-30 12:00:00'
FROM results r WHERE r.id IN (168, 161, 167, 162, 163, 164, 126, 184, 185, 132, 166, 155, 200);

-- Register the permanent tags.
INSERT INTO tags (tag, kind, created_at) VALUES
  ('Y222', 'section', '2026-11-30 12:00:00'),
  ('Y223', 'section', '2026-11-30 12:00:00'),
  ('Y224', 'section', '2026-11-30 12:00:00'),
  ('Y225', 'section', '2026-11-30 12:00:00'),
  ('Y226', 'section', '2026-11-30 12:00:00'),
  ('Y227', 'result', '2026-11-30 12:00:00'),
  ('Y228', 'result', '2026-11-30 12:00:00'),
  ('Y229', 'result', '2026-11-30 12:00:00'),
  ('Y22A', 'result', '2026-11-30 12:00:00'),
  ('Y22B', 'result', '2026-11-30 12:00:00'),
  ('Y22C', 'result', '2026-11-30 12:00:00'),
  ('Y22D', 'result', '2026-11-30 12:00:00'),
  ('Y22E', 'result', '2026-11-30 12:00:00'),
  ('Y22F', 'result', '2026-11-30 12:00:00'),
  ('Y22G', 'result', '2026-11-30 12:00:00');

-- Establish the new chapter and section hierarchy.
-- PRB5
UPDATE sections SET
  position = 6,
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 120;

-- Y225
INSERT INTO sections (id, tag, parent_id, kind, title, intro_tex, position, intro_html_cache, created_at, updated_at, updated_by) VALUES
  (134, 'Y225', NULL, 'chapter', 'Isolating the target sum', 'Knowing $G_{\mathbf 1}-G_\chi\le U$ leaves open how large $G_{\mathbf 1}$ can be. The corollary in \ref{Y22B} gives an upper bound once $G_\chi$ is controlled. The normalized count of \ref{8JVF} involves $\mathcal G_\psi$, character terms that an average removes, and auxiliary twists.

The exact subgroup average in \ref{8JV6} removes characters. The coset average then gives the target characters their weights. A mean-square argument over candidate primes in \ref{Y226} makes the auxiliary twists small. In \ref{8JU5} we combine the averages and the twist bounds.', 5, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex');

-- Y222
INSERT INTO sections (id, tag, parent_id, kind, title, intro_tex, position, intro_html_cache, created_at, updated_at, updated_by) VALUES
  (131, 'Y222', 105, 'section', 'Selecting inert primes with a character', 'We first count prime powers with a single cutoff. The example in \ref{Y229} shows which terms survive the subtraction. The identity in \ref{Y22A} applies to the weighted count when the weights are constant, as in \ref{Y22D}.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex');

-- Y223
INSERT INTO sections (id, tag, parent_id, kind, title, intro_tex, position, intro_html_cache, created_at, updated_at, updated_by) VALUES
  (132, 'Y223', 105, 'section', 'The plan', 'The identity in \ref{Y22A} shows what an upper bound for the centered count gives and which twist must still be controlled.', 2, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex');

-- Y224
INSERT INTO sections (id, tag, parent_id, kind, title, intro_tex, position, intro_html_cache, created_at, updated_at, updated_by) VALUES
  (133, 'Y224', 111, 'section', 'Divisibility as an upper bound', 'Taking logarithms turns known divisibility into a sum of weights. A bound on the size of the integer then bounds that sum.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex');

-- Y226
INSERT INTO sections (id, tag, parent_id, kind, title, intro_tex, position, intro_html_cache, created_at, updated_at, updated_by) VALUES
  (135, 'Y226', 134, 'section', 'Auxiliary primes and shifts', 'The quadratic twists at $q$ and $d$ survive the subgroup average. At cutoff $x$ we need their smoothed sums to satisfy the square-root bound with an exponent margin in \ref{8JVH}. In \ref{8JU7}, a mean-square estimate over candidate primes, followed by a maximum test on each block of cutoffs, supplies primes whose twists obey the bound throughout the required range.

The sets $T$ and $T_2$ of \ref{C3T2} supply the coset proportions and the density of positions at scale $x$ used in \ref{8JU5}.', 2, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex');

-- 8JU2
UPDATE sections SET
  title = 'Counting inert primes: the count and the strategy',
  intro_tex = 'With only additions and subtractions, how do we single out the prime powers we want?

We define the count and its main term and prove the identity that links them to smoothed prime sums. The strategy is given in \ref{Y22C}. In \ref{8JV5} we bound the count from above by divisibility. In \ref{Y225} we recover $\mathcal G_\psi$ from that bound and control the auxiliary characters.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 105;

-- 8JV5
UPDATE sections SET
  intro_tex = 'If $45$ divides a nonzero integer $D$, an upper bound on $|D|$ limits the prime powers that can divide it. In \ref{Y224} we use this observation to explain the lattice comparison.

The field-existence and chain-record inputs in \ref{C4S2} supply data at each point of a common window. The chain of theta lifts gives the scales and weights in \ref{C4W2}. We bound the centered count $\Delta_u$ for every $u\in A_0$ in \ref{8JUA}, then normalize to obtain $D_\psi(x)\le20x^{1/2+\eta}$ in \ref{8JVG}.

The outlines use the cohomological and chain-record hypotheses in \cite[Hypotheses 17.11 and 18.10]{Adriazola}. The window, the chain and the bound in this chapter are conditional on those inputs.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 111;

-- 8JV7
UPDATE sections SET
  position = 3,
  intro_tex = 'In \ref{Y222} the factor $1-\chi$ selects the inert prime powers. Here the counted coset $B\smallsetminus\Phi$ has $d$-bit $1$, where $\xi_c=-1$. The corresponding quadratic character is $\chi_d=(\tfrac{\cdot}{d})$. The count now assigns a weight to each class label. The equal-weight identity in \ref{Y22A} applies to the specialization established in \ref{Y22D}.

The group $A$ of \ref{8JVC} records residues modulo $2^{e+2}$ up to sign and the value of $\psi$. Its enlargement $B$ in \ref{8JVP} adds the independent quadratic bits at $d$ and $q$. At $p\nmid N$ the prime power has a single class. At $p\mid N$, \ref{8JVQ} uses the residue away from $p$ and distributes the contribution uniformly over a coset. In \ref{8JU9}, the shift $t$ assigns weight labels to the counted classes. The resulting centered count has the character expansion of \ref{8JVD}.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 113;

-- 8JV8
UPDATE sections SET
  position = 4,
  title = 'The normalized count',
  intro_tex = 'Fix data at $x$ as in \ref{8JVE}. For each $u\in A_0$, sum the differences $S(t,\upsilon_t,w_{u,j})-\Re M(\upsilon_t,w_{u,j})$ over $t\in T$ and the levels $1\le j\le m$ to obtain $\Delta_u$. Then average $\Delta_u$ over $u$.

A term of weight $w$ has cutoff $\upsilon_t/w$, from $(\upsilon_t/p^i-w)_+=w((\upsilon_t/w)/p^i-1)_+$. In the positions $\Phi_u$ of \ref{8JVK}, $w$ is close to $b=\exp(x^\varepsilon)$ and $\upsilon_t$ is close to $xb$. These terms have cutoffs near $x$. At the other positions the weights are at most $2b''$, with $b''=xb/X''$ and $X''=\exp(x^{\varepsilon/3})$, giving cutoffs at least $X''/3$. The estimates for these cutoffs are in \ref{8JVH}.

The shifts $u\in A_0$ translate the positions in $\Phi_u$ along $A_0$. Their average removes characters nontrivial on $A_0$ by \ref{8JV9}. The shifts $t\in T$ permute the weight labels as in \ref{8JU9}. Their coset proportions give the surviving target characters the weights of \ref{8JG8}, by \ref{8JVA} with $k=3$.

Each pair $(t,j)$ has $h_2=|T_2|$ positions at scale $x$. Replacing their weights by $b$ gives coefficient $bh_2/f$ at the trivial character, where $f=2n$ and $n=|A|$. The average over $u$ preserves this coefficient. With $h=|T|$, $\delta_2=h_2/n$ and $Q=hmb$, the coefficient summed over the $hm$ pairs is the denominator of \ref{8JVF},
$$
hm\cdot\frac{bh_2}{f}=(hmb)\frac{h_2}{2n}=\frac{Q\delta_2}{2}.
$$
\ref{8JVG} bounds $D_\psi(x)$ from above, and \ref{8JUD} shows how it contains $\mathcal G_\psi(x)$ up to the comparison errors.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 114;

-- 8JU3
UPDATE sections SET
  position = 2,
  intro_tex = 'The field-existence step in \ref{C4S2} gives admissible data on a common window. The cohomological lengths in \ref{8JU8} control the loss in divisibility. The chain records supply the error exponents of \ref{8JV2} for the lattice comparison.

The auxiliary field has group $B$ with the two quadratic bits of \ref{8JVP}. The arithmetic construction supplies the shifts $T$ and columns $T_2$ with the proportions and density used for \ref{8JVE}. It also imposes the orbit restrictions used in the divisibility argument. See \cite[Sections 5.7--5.8 and 18.1]{Adriazola}.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 106;

-- 8JU4
UPDATE sections SET
  position = 3,
  intro_tex = '\ref{C4W2} obtains the scales and weights of \ref{8JVK} from a chain of theta lifts. For each shift $u\in A_0$, the lattice comparison in \ref{8JUA} bounds the centered sum $\Delta_u$ of \ref{8JVF}. The matrix rank estimate \ref{8JUB} controls the loss when combining the period maps. The matching in \ref{8JUC} identifies the main term of \ref{8JU9}.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 107;

-- 8JU6
UPDATE sections SET
  position = 4,
  intro_tex = 'The bound from \ref{8JUA} applies to each shift $u\in A_0$, hence also to their average. After dividing by the normalization of \ref{8JVF}, the four terms in \ref{8JUG} explain the choice of the chain length $m$ and the rank parameter $k$.

The term $a_E/(mb)\le2x/m$ decreases with $m$, while $2nmx^\varepsilon/h$ grows linearly in $m$ with the other parameters fixed. We therefore take $m$ near $\sqrt x$. The term $a_E m/(bk)$ is controlled using $k\ge xm$, and $h_2kx^{2\varepsilon}/(hn^2)$ using $k\le n^2x^{1/2-\varepsilon}$. These bounds give the range for $k$. \ref{8JUF} combines the estimates on the windows of \ref{C4S2}, and \ref{8JVG} states the resulting bound in terms of $\eta$.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 109;

-- 8JV6
UPDATE sections SET
  parent_id = 134,
  intro_tex = 'A character of a finite abelian group $A$ is a homomorphism
$$
\xi\colon A\longrightarrow\C^\times.
$$
If $v\in A$ has order $r$, then $\xi(v)^r=1$, so every character value has absolute value one. We write group elements additively and character values multiplicatively.

The uniform average over a subgroup $A_0$ keeps the characters that are constant on its cosets. The average over a set $T\subseteq A$ then assigns weights according to the proportions of $T$ in those cosets. For the comparison in \ref{8JU5}, we use \ref{8JVA} with $k=3$. Its target values give the weights $a_{\mathbf 1}=1$ and $a_\chi=1/(3\cdot o+1)$ for $\chi\ne\mathbf 1$ of \ref{8JG8}.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 112;

-- 8JU5
UPDATE sections SET
  parent_id = 134,
  position = 3,
  intro_tex = 'The character expansion in \ref{8JVD} expresses the normalized count in terms of $G_\chi$ at cutoffs $\upsilon_t/w_{u,j}(\alpha)$. We replace the weights near $b$ and move their cutoffs to $x$. The large-cutoff estimate in \ref{8JVH} controls the other weights.

The example in \ref{Y22G} computes the four surviving characters when $\psi=\mathbf 1$. In \ref{8JUD}, the averages of \ref{8JV6} give the target characters their weights from \ref{8JG8}. The choice of $q,d$ in \ref{Y226} controls the remaining twists. Finally, \ref{8JVJ} combines the comparison with the arithmetic bound to obtain the interval estimate.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 108;

-- PRB6
UPDATE sections SET
  intro_tex = 'The deduction of GRH in Chapter 1 is complete once the \hyperref[8JK2]{interval estimate} holds. \ref{Y225} derives that estimate from the \hyperref[8JVG]{arithmetic bound}, and \ref{8JV5} outlines the arithmetic bound under two hypotheses of \cite{Adriazola}.',
  intro_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 121;

-- Preserve live TeX when changing positions and section assignments.
-- 8JVM
UPDATE results SET
  position = 6,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 168;

-- 8JVD
UPDATE results SET
  position = 7,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 161;

-- 8JVK
UPDATE results SET
  position = 1,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 167;

-- 8JVE
UPDATE results SET
  position = 2,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 162;

-- 8JVF
UPDATE results SET
  position = 3,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 163;

-- 8JVG
UPDATE results SET
  position = 3,
  section_id = 109,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 164;

-- 8JU7
UPDATE results SET
  position = 1,
  section_id = 135,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 126;

-- C3R2
UPDATE results SET
  position = 2,
  section_id = 135,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 184;

-- C3T2
UPDATE results SET
  position = 3,
  section_id = 135,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 185;

-- 8JUD
UPDATE results SET
  position = 5,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 132;

-- 8JVJ
UPDATE results SET
  position = 6,
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 166;

-- 8JV3
UPDATE results SET
  statement_tex = '\textbf{The von Mangoldt function.} For $\Re s>1$, the Euler factor $L_p(s,\chi)=(1-\chi(p)p^{-s})^{-1}$ of the \hyperref[8JC4]{Dirichlet $L$-function} satisfies
\begin{align*}
-\frac{L_p''(s,\chi)}{L_p(s,\chi)}
  &= \frac{\chi(p)\ln p\;p^{-s}}{1-\chi(p)p^{-s}} \\
  &= \sum_{k\ge1}\chi(p^k)\ln p\;p^{-ks}.
\end{align*}
The \hyperref[8JUR]{von Mangoldt function} assigns weight $\Lambda(p^k)=\ln p$ to every $p^k$. Summing over $p$ gives $-L''(s,\chi)/L(s,\chi)=\sum_{n\ge1}\chi(n)\Lambda(n)n^{-s}$ (\ref{8JUS}). An order-$m$ zero gives a simple pole of residue $-m$, and a principal character gives one of residue $1$ at $s=1$. Thus the coefficients encode the zeros.

\textbf{The Chebyshev function and its Mellin transform.} The \hyperref[8JUT]{generalized Chebyshev function} $\Psi_\chi(x)=\sum_{n\le x}\chi(n)\Lambda(n)$ reduces to Chebyshev''s $\psi(x)$ for $\chi=\mathbf 1$. We write $\Psi_\chi$ for the classical $\psi(x,\chi)$ to reserve $\psi$ for characters. Its \hyperref[8JS2]{Mellin transform} is (\ref{8JUU})
\[ \int_1^\infty \Psi_\chi(x)\,x^{-s-1}\,dx = -\frac1s\,\frac{L''(s,\chi)}{L(s,\chi)} \qquad (\Re s>1). \]
The continuation has poles at the zeros of $L(s,\chi)$, as used in \ref{7HM3}.

\textbf{Why smooth.} $\Psi_\chi$ jumps at prime powers, so its transform is not \hyperref[8JV4]{absolutely integrable} on $\Re s=c>1$: otherwise \hyperref[MCV8]{Mellin inversion} would make $\Psi_\chi$ continuous. Integrating once removes the jumps. For $x\ge1$,
\[ R_\chi(x) = \sum_{n\ge1}\chi(n)\Lambda(n)\Bigl(\frac xn-1\Bigr)_+ = x\int_1^x \Psi_\chi(t)\,\frac{dt}{t^2}, \]
since $\int_n^x t^{-2}\,dt=1/n-1/x$ for $n\le x$. Since $R_\chi=\Psi_\chi\star x$, the \hyperref[MCV3]{convolution theorem} and $\mathcal M(x)(s)=1/(s-1)$ from \ref{MCV4} give, for $\Re s>1$,
\begin{align*}
\int_1^\infty R_\chi(x)\,x^{-s-1}\,dx
  &= \frac{1}{s-1}\int_1^\infty \Psi_\chi(t)\,t^{-s-1}\,dt \\
  &= -\frac{L''(s,\chi)}{L(s,\chi)}\,\frac{1}{s(s-1)}.
\end{align*}
The extra factor $1/(s-1)$ gives $O(|s|^{-2})$ decay on $\Re s=c>1$ and absolute convergence in Mellin inversion. Shifting left gives summable terms $-m\,x^\rho/(\rho(\rho-1))$ from order-$m$ nontrivial zeros $\rho$ (the explicit formula for $\zeta$ is in \ref{8JTA}). The same weight appears in the \hyperref[8JU9]{prime-power count} in \ref{8JU2}.

\textbf{The main term.} For primitive $\chi$, the residue of $-(L''(s,\chi)/L(s,\chi))\frac{x^s}{s(s-1)}$ at $s=1$ gives the main term of \ref{8JS3},
\begin{align*}
M_{\mathbf 1}(x) &= x\ln x-(1+\gamma)x, \\
M_\chi(x) &= -x\,\frac{L''(1,\chi)}{L(1,\chi)} \qquad (\chi\ne\mathbf 1).
\end{align*}
The first formula uses $-\zeta''(s)/\zeta(s)=\frac1{s-1}-\gamma+O(s-1)$. The \hyperref[8JF7]{smoothed prime sum} $G_\chi=R_\chi-M_\chi$ has Mellin transform regular at $s=1$, with poles exactly at the zeros of $L(s,\chi)$ in $\Re s>0$ (\ref{8JN4}).',
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 155;

-- PRB9
UPDATE results SET
  statement_tex = 'Assume \ref{PRB8}. Then \ref{C4S2} supplies windows with admissible chains, \ref{8JV5} outlines the \hyperref[8JVG]{arithmetic bound}, \ref{8JVJ} turns it into the \hyperref[8JK2]{interval estimate}, and \ref{8JR6} gives GRH. The arithmetic chapter follows \cite{Outline} and \cite{Adriazola}; a complete written proof of its steps, from \ref{C4S2} to \ref{8JUF}, is also open.',
  statement_html_cache = NULL,
  revision = revision + 1, updated_at = '2026-11-30 12:00:00', updated_by = 'codex'
WHERE id = 200;

-- Add the new results and proofs.
-- Y227
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (295, 'Y227', 131, 1, 'motivation', 'Two ways of adding', 'Split a list of numbers into a $+$ group of total $P$ and a $-$ group of total $N$. Adding all the numbers gives $P+N$. Adding with the group signs gives $P-N$. Subtracting the two sums gives
$$
(P+N)-(P-N)=2N.
$$
For an imaginary quadratic field $K$, its quadratic character $\chi$ is real and primitive. At split, inert and ramified primes $p$ the character takes the values $1,-1,0$, respectively. By multiplicativity $\chi(p^i)=\chi(p)^i$ for each integer $i\ge1$, so the subtraction gives
\begin{align*}
1-\chi(p^i)&=2 &&(p\text{ inert},\ i\text{ odd}),\\
1-\chi(p^i)&=0 &&(p\text{ split, or }p\text{ inert and }i\text{ even}),\\
1-\chi(p^i)&=1 &&(p\text{ ramified}).
\end{align*}
The inert prime powers force extra divisibility in \ref{8JV5}.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y228
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (296, 'Y228', 131, 2, 'definition', 'The equal-weight count', 'Use the von Mangoldt function $\Lambda$, Euler''s constant $\gamma$ and the positive part $v_+$ from \ref{8JF7}. For any real primitive character $\chi\ne\mathbf 1$ and real $a\ge b>0$, define the real count $S^{\rm eq}_\chi$ and main term $M^{\rm eq}_\chi$ by
\begin{align*}
S^{\rm eq}_\chi(a,b)
  &=\sum_{n\ge1}\Lambda(n)\bigl(1-\chi(n)\bigr)
     \Bigl(\frac an-b\Bigr)_+,\\
M^{\rm eq}_\chi(a,b)
  &=a\Bigl(\ln\frac ab-1-\gamma+\frac{L''(1,\chi)}{L(1,\chi)}\Bigr).
\end{align*}', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y229
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (297, 'Y229', 131, 3, 'example', 'Inert primes below $5$ for $\mathbb Q(\sqrt{-7})$', 'For $K=\mathbb Q(\sqrt{-7})$, take $\chi=(\tfrac{\cdot}{7})$. The nonzero squares modulo $7$ are $1,2,4$. With $a=10$ and $b=2$ in \ref{Y228}, the cutoff is $a/b=5$ and $(10/n-2)_+=2(5/n-1)_+$. The prime powers below the cutoff give
$$
\begin{array}{c|r|c|c|c}
n & \chi(n) & \Lambda(n)(5/n-1)_+ & \chi(n)\Lambda(n)(5/n-1)_+
  & \text{difference}\\ \hline
2 &  1 & \tfrac32\ln 2 & \tfrac32\ln 2 & 0\\
3 & -1 & \tfrac23\ln 3 & -\tfrac23\ln 3 & \tfrac43\ln 3\\
4 &  1 & \tfrac14\ln 2 & \tfrac14\ln 2 & 0
\end{array}
$$
Only the inert prime $3$ survives. Thus $S^{\rm eq}_\chi(10,2)/2=\tfrac43\ln 3$.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y22A
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (298, 'Y22A', 131, 4, 'lemma', 'The equal-weight identity', 'For any real primitive character $\chi\ne\mathbf 1$ and real $a\ge b>0$, use the count and main term of \ref{Y228}. With $y=a/b$ and $G_\chi$ from \ref{8JF7}, one has
$$
\frac{S^{\rm eq}_\chi(a,b)-M^{\rm eq}_\chi(a,b)}{b}
=G_{\mathbf 1}(y)-G_\chi(y).
$$', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y22B
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (299, 'Y22B', 132, 1, 'corollary', 'An upper bound on the count bounds $G_{\mathbf 1}$ up to a twist', 'Use the hypotheses and notation of \ref{Y22A}. For any real $E$ with $S^{\rm eq}_\chi(a,b)-M^{\rm eq}_\chi(a,b)\le E$, one has
$$
G_{\mathbf 1}(y)\le E/b+|G_\chi(y)|.
$$', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y22C
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (300, 'Y22C', 132, 2, 'motivation', 'What the general argument adds', '\begin{enumerate}
\item[(i)] The archimedean parameters of the theta lifts in \ref{C4W2} give weights $w$ that vary across class labels. The cutoffs $a/w$ therefore vary, giving the count $S(t,\upsilon,w)$ of \ref{8JU9} over classes in the group $B$ of \ref{8JVP}.
\item[(ii)] The target is the sum $\mathcal G_\psi$ with weights $a_\chi$ of \ref{8JG8}. The finite-group averages of \ref{8JV6} remove unwanted characters and give the target characters those weights.
\item[(iii)] The averages leave auxiliary quadratic twists at $q,d$. The prime choice in \ref{8JU7} and the estimates in \ref{8JVH} control their contributions.
\end{enumerate}

For fixed primitive $\psi$ and a real margin $\eta>0$, take $\varepsilon$ as in \ref{8JVG}, with $61\varepsilon/8\le\eta$. On sufficiently distant windows with the data of \ref{8JVG}, the two bounds are
\begin{align*}
D_\psi(x)&\le20x^{1/2+\eta},\\
\mathcal G_\psi(x)&\le D_\psi(x)+O_{\psi,\eta}(x^{1/2+\eta}).
\end{align*}
The first bound is \ref{8JVG}. For the second, use \ref{8JUD} and $\delta_2\ge x^{-\varepsilon}$ from \ref{8JVE}. The constants are uniform over the window and its points for the chosen $\varepsilon$. \ref{8JVJ} combines the two bounds to obtain the interval estimate.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y22D
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (301, 'Y22D', 113, 5, 'lemma', 'Constant weights give the equal-weight count', 'Use $A,N,d$ from \ref{8JVC}, $B,\Phi,\xi_c$ from \ref{8JVP}, and the prime-power data of \ref{8JVQ}. Put $\chi_d=(\tfrac{\cdot}{d})$. For any real $\upsilon\ge b>0$ and the constant weight function $w\colon\Phi\to(0,\infty)$ with $w_\alpha=b$, every $t\in A$ satisfies
\begin{align*}
S(t,\upsilon,w)&=S^{\rm eq}_{\chi_d}(\upsilon,b),\\
M(\upsilon,w)&=M^{\rm eq}_{\chi_d}(\upsilon,b),
\end{align*}
where the two pairs are defined in \ref{8JU9} and \ref{Y228}.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y22E
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (302, 'Y22E', 133, 1, 'example', 'Prime factors forced by divisibility', 'Let $D$ be a nonzero integer, and let $X>0$ be real. If $45\mid D$ and $|D|\le X$, then $45=3^2\cdot5$ gives $2\ln3+\ln5\le\ln X$.

More generally, each prime $p$ with exponent $v_p(|D|)$ in $|D|$ contributes $\ln p$ once for each power $p^i\mid D$ with $1\le i\le v_p(|D|)$. Therefore
$$
\sum_{\substack{p\ {\rm prime},\ i\ge1\\p^i\mid D}}\Lambda(p^i)=\ln|D|.
$$
Any set of prime powers known to divide $D$ has total von Mangoldt weight at most $\ln|D|$.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y22F
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (303, 'Y22F', 133, 2, 'motivation', 'From integers to lattices', 'In place of the integer $D$ in \ref{Y22E}, the comparison uses a lattice of automorphic forms at the top of a chain of \hyperref[KF25]{theta lifts}. The inert prime powers counted by $S$ in \ref{8JU9} force divisibility. The upper bound on size comes from the \hyperref[KC24]{Bost-type slope inequality}. Matching its main terms with the divisibility terms in \ref{8JUC} gives the sum of the terms $M$ from \ref{8JU9}. In \ref{8JUA}, the losses in the comparison bound the resulting centered sum $\Delta_u$ by $E_{\rm err}$.', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Y22G
INSERT INTO results (id, tag, section_id, position, type, title, statement_tex, listed, statement_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (304, 'Y22G', 108, 4, 'example', 'The case $\psi=\mathbf 1$', 'Take the primitive character $\psi=\mathbf 1$ of conductor one from \ref{8JH4}, and use data at $x$ as in \ref{8JUD}. In \ref{8JG8}, $o=1$, $\mathcal C_\psi=\{\mathbf 1\}$ and $a_{\mathbf 1}=1$. Thus $A_0=A$ and the coset average has one coset. The set $\mathcal H$ of \ref{8JUW} consists of the four characters on the two quadratic bits, with primitive representatives $\mathbf 1$, $\chi_d$, $\chi_q$, and $\chi_q\chi_d$, where $\chi_r=(\tfrac{\cdot}{r})$ for $r\in\{q,d\}$. Only the trivial character belongs to $\mathcal K$.

In step (b) of the proof of \ref{8JUD}, $p_t$ sends $g=(1,0,z+u-t)$ to $(0,1,z+u)\in\Phi_u$. The kept positions all have $q$-bit $1$ in the weight labels, so they come from counted classes with $q$-bit $0$. The weights thus depend on the $q$-bit and the expansion retains its quadratic character. On these counted classes a character with $d$-bit exponent $j_d\in\{0,1\}$ has coefficient $\sigma_\xi=(-1)^{j_d}$. Step (d) gives $\beta_\xi=1$ for each of the four characters, since all of them are trivial on $A$.

After dividing by $Q\delta_2/2$, the weight change and omitted terms in step (a) cost at most $4/(x\delta_2)$. Moving the cutoffs in step (c) costs at most $4L_x$, with $L_x$ as defined there. Taking real parts gives, with $E(x)$ real,
\begin{align*}
D_{\mathbf 1}(x)&=\Re\bigl(G_{\mathbf 1}(x)-G_{\chi_d}(x)
                   +G_{\chi_q}(x)-G_{\chi_q\chi_d}(x)\bigr)+E(x),\\
|E(x)|&\le\frac{4}{x\delta_2}+4L_x.
\end{align*}', 1, NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, body_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (193, 298, 1, 'The identity $(a/n-b)_+=b(y/n-1)_+$ gives $S^{\rm eq}_\chi(a,b)/b=R_{\mathbf 1}(y)-R_\chi(y)$ by \ref{8JF7}. The main terms of \ref{8JS3} give $M^{\rm eq}_\chi(a,b)/b=M_{\mathbf 1}(y)-M_\chi(y)$. Subtracting yields
\begin{align*}
\frac{S^{\rm eq}_\chi(a,b)-M^{\rm eq}_\chi(a,b)}{b}
  &=(R_{\mathbf 1}(y)-R_\chi(y))-(M_{\mathbf 1}(y)-M_\chi(y))\\
  &=(R_{\mathbf 1}(y)-M_{\mathbf 1}(y))-(R_\chi(y)-M_\chi(y))\\
  &=G_{\mathbf 1}(y)-G_\chi(y).
\end{align*}', 'ai_generated', 'gpt', NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, body_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (194, 299, 1, '\ref{Y22A} gives $G_{\mathbf 1}(y)\le E/b+G_\chi(y)\le E/b+|G_\chi(y)|$.', 'ai_generated', 'gpt', NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

INSERT INTO proofs (id, result_id, position, body_tex, status, generated_by, body_html_cache, created_at, updated_at, updated_by, created_by) VALUES
  (195, 301, 1, 'The pullback $\xi_c\circ\pi$ on units reads the Legendre symbol modulo $d$ by \ref{8JVP}. This character modulo the prime $d$ is nontrivial and primitive, so $\xi_c^*=\chi_d$ in \ref{8JVQ}.

For a prime $p$ and integer $i\ge1$, the shifted weight is $b$ on the whole counted coset by \ref{8JU9}. The coefficient of $\ln p\,(\upsilon/p^i-b)_+$ is twice the fraction of $i\vartheta_p+I_p$ outside $\Phi$. For $p\nmid N$ the coset is a singleton with $\xi_c(i\vartheta_p)=\chi_d(p^i)$. For $p\mid N$ with $p\ne d$, the kernel of $r_p$ fixes the residue modulo $d$, and $u_p\equiv p\pmod d$ by \ref{8JVQ}. Thus all elements of the coset have character value $\chi_d(p^i)$. In both cases the coefficient is $1-\chi_d(p^i)$ by the indicator in \ref{8JVP}. At $p=d$ the Chinese remainder theorem makes $I_d$ the full first bit, so half the coset lies outside $\Phi$. The coefficient is $1=1-\chi_d(d^i)$. This gives the identity for $S$.

In $M(\upsilon,w)$, the mean of $\ln w_\alpha$ is $\ln b$. With $\xi_c^*=\chi_d$, the resulting main term is $M^{\rm eq}_{\chi_d}(\upsilon,b)$.', 'ai_generated', 'gpt', NULL, '2026-11-30 12:00:00', '2026-11-30 12:00:00', 'codex', 'codex');

-- Record the new snapshots.
INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(s.id AS TEXT), s.revision, 'ch3-5-restructure-2026-11-30',
       json_object('tag', s.tag, 'kind', s.kind, 'title', s.title, 'intro_tex', s.intro_tex,
                   'parent_id', s.parent_id, 'position', s.position, 'appendix', s.appendix),
       'codex', '2026-11-30 12:00:00'
FROM sections s WHERE s.id IN (105, 111, 113, 114, 106, 107, 109, 112, 108, 120, 121, 131, 132, 133, 134, 135);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'ch3-5-restructure-2026-11-30',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-30 12:00:00'
FROM results r WHERE r.id IN (168, 161, 167, 162, 163, 164, 126, 184, 185, 132, 166, 155, 200, 295, 296, 297, 298, 299, 300, 301, 302, 303, 304);

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'ch3-5-restructure-2026-11-30',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status,
                   'generated_by', p.generated_by, 'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by,
                   'review_notes', p.review_notes, 'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-30 12:00:00'
FROM proofs p WHERE p.id IN (193, 194, 195);

-- Rebuild the reference edges of rewritten statements and add edges for the new TeX.
DELETE FROM refs WHERE source_proof_id IS NULL AND source_result_id IN (155, 200);
INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (295, NULL, '8JV5'),
  (296, NULL, '8JF7'),
  (297, NULL, 'Y228'),
  (298, NULL, 'Y228'),
  (298, NULL, '8JF7'),
  (299, NULL, 'Y22A'),
  (300, NULL, 'C4W2'),
  (300, NULL, '8JU9'),
  (300, NULL, '8JVP'),
  (300, NULL, '8JG8'),
  (300, NULL, '8JV6'),
  (300, NULL, '8JU7'),
  (300, NULL, '8JVH'),
  (300, NULL, '8JVG'),
  (300, NULL, '8JUD'),
  (300, NULL, '8JVE'),
  (300, NULL, '8JVJ'),
  (301, NULL, '8JVC'),
  (301, NULL, '8JVP'),
  (301, NULL, '8JVQ'),
  (301, NULL, '8JU9'),
  (301, NULL, 'Y228'),
  (303, NULL, 'Y22E'),
  (303, NULL, 'KF25'),
  (303, NULL, '8JU9'),
  (303, NULL, 'KC24'),
  (303, NULL, '8JUC'),
  (303, NULL, '8JUA'),
  (304, NULL, '8JH4'),
  (304, NULL, '8JUD'),
  (304, NULL, '8JG8'),
  (304, NULL, '8JUW'),
  (155, NULL, '8JC4'),
  (155, NULL, '8JUR'),
  (155, NULL, '8JUS'),
  (155, NULL, '8JUT'),
  (155, NULL, '8JS2'),
  (155, NULL, '8JUU'),
  (155, NULL, '7HM3'),
  (155, NULL, '8JV4'),
  (155, NULL, 'MCV8'),
  (155, NULL, 'MCV3'),
  (155, NULL, 'MCV4'),
  (155, NULL, '8JTA'),
  (155, NULL, '8JU9'),
  (155, NULL, '8JU2'),
  (155, NULL, '8JS3'),
  (155, NULL, '8JF7'),
  (155, NULL, '8JN4'),
  (200, NULL, 'PRB8'),
  (200, NULL, 'C4S2'),
  (200, NULL, '8JV5'),
  (200, NULL, '8JVG'),
  (200, NULL, '8JVJ'),
  (200, NULL, '8JK2'),
  (200, NULL, '8JR6'),
  (200, NULL, '8JUF'),
  (298, 193, '8JF7'),
  (298, 193, '8JS3'),
  (299, 194, 'Y22A'),
  (301, 195, '8JVP'),
  (301, 195, '8JVQ'),
  (301, 195, '8JU9');

-- As in Part G, leave the rebuild revision alone if it is already requested.
INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'ch3-5-restructure-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 12:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'ch3-5-restructure-2026-11-30', json_object('key', key, 'value', value),
       'codex', '2026-11-30 12:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;
