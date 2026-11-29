-- Editor remarks 18–19: Schwartz space and the real Weil representation.
-- Baseline: backup-before-fix-remarks-6-17-2026-11-29.sql with Parts A and B applied.
-- Apply in one transaction. The editor handles ai_remarks separately.
INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision, section_id, position) AS (VALUES
  (269, 'NA24', 1, 129, 9), (270, 'NA25', 1, 129, 10)
), new_tags(tag) AS (VALUES ('QA22'), ('QA23'))
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags JOIN new_tags USING (tag))
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id OR r.position IS NOT e.position
      OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
          AND revision > e.revision
      )
  )
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
      AND (s.revision <> 1 OR EXISTS (
        SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
      ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-D-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 18:30:00'
FROM results r WHERE r.id IN (269, 270);

-- #18
UPDATE results SET
  statement_tex = 'Let $V$ be a real Euclidean space of dimension $n$. In orthonormal coordinates the Schwartz space $\mathcal S(V)$ consists of the smooth functions $f\colon V\longrightarrow\C$ such that for every integer $N\ge0$ and every multi-index $\alpha\in\Z_{\ge0}^n$,
$$
\sup_{x\in V}(1+|x|)^N|\partial^\alpha f(x)|<\infty.
$$',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 18:30:00', updated_by = 'codex'
WHERE id = 269;

-- #19
UPDATE results SET
  statement_tex = 'Let $V$ be a real Euclidean space of dimension $n$ and use the \hyperref[NA24]{Schwartz space $\mathcal S(V)$}. Use the square-root model of \hyperref[QA22]{$\operatorname{Mp}_2(\R)$}. For $b\in\R$ and $a\in\R\setminus\{0\}$, put
$$
w=\begin{pmatrix}0&-1\\1&0\end{pmatrix},\qquad
n(b)=\begin{pmatrix}1&b\\0&1\end{pmatrix},\qquad
m(a)=\begin{pmatrix}a&0\\0&a^{-1}\end{pmatrix}.
$$
Use the lifts $\widetilde w=(w,\sqrt{\tau})$, with the principal square root, $\widetilde n(b)=(n(b),1)$ and $\widetilde m(a)=(m(a),s(a))$, where
\begin{align*}
s(a)&=a^{-1/2} &&(a>0),\\
s(a)&=i|a|^{-1/2} &&(a<0).
\end{align*}
With the Fourier transform of \ref{KE22}, the Weil representation $\omega$ is the \hyperref[QA23]{left action determined by these generators} on $f\in\mathcal S(V)$:
\begin{align*}
(\omega(\widetilde n(b))f)(x)&=e^{\pi i b|x|^2} f(x),\\
(\omega(\widetilde m(a))f)(x)&=s(a)^{-n} f(ax),\\
(\omega(\widetilde w)f)(x)&=e^{-\pi i n/4}\widehat f(x).
\end{align*}
The unipotent multiplier uses the additive character $\psi(t)=e^{2\pi i t}$ at $t=b|x|^2/2$.

The nonidentity kernel element is $\widetilde w^4=(I,-1)$, with $I$ the identity matrix. Fourier inversion gives $\widehat{\widehat f}(x)=f(-x)$, so $\omega(\widetilde w)^4=e^{-\pi i n}\operatorname{id}=(-1)^n\operatorname{id}$. The two lifts of a matrix therefore act by operators differing by $(-1)^n$. The action descends to a linear action of $\mathrm{SL}_2(\R)$ for even $n$ and to a projective action for odd $n$.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-11-29 18:30:00', updated_by = 'codex'
WHERE id = 270;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('QA22', 'result', '2026-11-29 18:30:00'),
  ('QA23', 'result', '2026-11-29 18:30:00');

WITH additions(tag, type, title, statement_tex) AS (VALUES
  ('QA22', 'definition', 'The real metaplectic group',
   'Use the upper half-plane $\mathbb H$ of \ref{KE24}. For $g=\begin{pmatrix}a&b\\c&d\end{pmatrix}\in\mathrm{SL}_2(\R)$ and $\tau\in\mathbb H$, put $g\tau=(a\tau+b)/(c\tau+d)$ and $j(g,\tau)=c\tau+d$.

The metaplectic group $\operatorname{Mp}_2(\R)$ consists of pairs $(g,\phi)$ with $g\in\mathrm{SL}_2(\R)$ and $\phi\colon\mathbb H\longrightarrow\C$ holomorphic with $\phi(\tau)^2=j(g,\tau)$ for every $\tau\in\mathbb H$. For two such pairs the product is
$$
(g_1,\phi_1)(g_2,\phi_2)
=\bigl(g_1g_2,\,\tau\longmapsto\phi_1(g_2\tau)\phi_2(\tau)\bigr).
$$
The double cover is the projection $(g,\phi)\longmapsto g$. Its kernel is $\{(I,1),(I,-1)\}$, where $I$ is the identity matrix and $1,-1$ are constant functions.'),
  ('QA23', 'lemma', 'The generator formulas for the Weil representation',
   'Use the square-root model of \ref{QA22} and the lifts and operators of \ref{NA25}. The lifts generate $\operatorname{Mp}_2(\R)$, with $\widetilde w^4=(I,-1)$. For each real Euclidean space $V$, the operators extend to a unique left action on $\mathcal S(V)$.')
), last_result AS (
  SELECT max(id) AS id FROM (
    SELECT coalesce(max(id), 0) AS id FROM results
    UNION ALL
    SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )
), last_position AS (
  SELECT section_id, max(position) AS position FROM results
  WHERE section_id = (SELECT section_id FROM results WHERE tag = 'NA25')
  GROUP BY section_id
)
INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT last_result.id + row_number() OVER (ORDER BY tag), tag, type, title, statement_tex, NULL,
       last_position.section_id, last_position.position + row_number() OVER (ORDER BY tag),
       'published', 'active', 0, 1, '2026-11-29 18:30:00', '2026-11-29 18:30:00', 'codex', 'codex'
FROM additions CROSS JOIN last_result CROSS JOIN last_position;

INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by,
                    generator_detail, visibility, revision, created_at, updated_at, created_by, updated_by)
SELECT 1 + (SELECT max(id) FROM (
         SELECT coalesce(max(id), 0) AS id FROM proofs
         UNION ALL
         SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'proof'
       )),
       id, 1,
       'For $g=\begin{pmatrix}a&b\\c&d\end{pmatrix}\in\mathrm{SL}_2(\R)$ with $c=0$, write $g=m(a)n(b/a)$. For $c\ne0$, write $g=n(a/c)m(1/c)w n(d/c)$. In the square-root model, $\widetilde w^2=(-I,i)$: its square-root component is constant and its value at the fixed point $\tau=i$ is $(\sqrt i)^2=i$. Thus $\widetilde w^4=(I,-1)$, so the chosen lifts generate both lifts of every matrix.

Extend $\langle\cdot,\cdot\rangle$ complex bilinearly to $V_\C=V\otimes_\R\C$. For $\tau\in\mathbb H$ and $z\in V_\C$, put $G_{\tau,z}(x)=e^{\pi i\tau|x|^2+2\pi i\langle x,z\rangle}$ for $x\in V$. For each of the generator lifts $(g,\phi)$ the operator in \ref{NA25} acts by
$$
G_{\tau,z}\longmapsto
\phi(\tau)^{-n}e^{-\pi i c\langle z,z\rangle/j(g,\tau)}
G_{g\tau,z/j(g,\tau)}.
$$
For $\widetilde n(b)$ and $\widetilde m(a)$ this follows by substitution. For $\widetilde w$, apply \ref{KE24} at the Fourier variable $x-z$, first for real $z$ and then by holomorphic continuation. Expanding the square gives the displayed exponential, with $j(w,\tau)=\tau$, and the prefactor is
$$
e^{-\pi i n/4}(\tau/i)^{-n/2}=(\sqrt{\tau})^{-n}.
$$

For $g_1,g_2\in\mathrm{SL}_2(\R)$, let $c_1,c_2,c_{12}$ be the lower-left entries of $g_1,g_2,g_1g_2$, and put $j_2=j(g_2,\tau)$ and $j_{12}=j(g_1g_2,\tau)$. Then $j_{12}=j(g_1,g_2\tau)j_2$ and
$$
\frac{c_2}{j_2}+\frac{c_1}{j_{12}j_2}=\frac{c_{12}}{j_{12}}.
$$
The second identity follows by differentiating the first in $\tau$ and using $(g_2\tau)''=1/j_2^2$. These identities compose the Gaussian parameters and the quadratic exponent in the stated order, while the prefactors compose by the product in \ref{QA22}.

The span of the $G_{i,z}$ with $z\in V$ is dense in $\mathcal S(V)$. Indeed, for any smooth compactly supported $h$ on $V$, Fourier inversion for $h/G_{i,0}$ expresses $h$ as an integral of $G_{i,z}$ against a Schwartz function of $z$. The Schwartz seminorms of $G_{i,z}$ grow at most polynomially in real $z$, so Riemann sums converge in those seminorms. Smooth compactly supported functions are dense by smooth cutoffs. The generator operators are continuous and invertible on $\mathcal S(V)$, so the Gaussian computation determines their products on all of $\mathcal S(V)$ and gives the stated action.',
       NULL, 'ai_generated', 'gpt', 'Codex (spec by Claude Opus 5.5)',
       'published', 1, '2026-11-29 18:30:00', '2026-11-29 18:30:00', 'codex', 'codex'
FROM results WHERE tag = 'QA23';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-D-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 18:30:00'
FROM results r WHERE r.tag IN ('NA24', 'NA25', 'QA22', 'QA23');

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-D-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 18:30:00'
FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag = 'QA23';

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-D-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 18:30:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-D-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 18:30:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Reference targets from src/latex.ts renderTex with the baseline macros.
DELETE FROM refs WHERE source_proof_id IS NULL AND source_result_id IN (269, 270);

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('NA25', 'NA24'), ('NA25', 'QA22'), ('NA25', 'QA23'), ('NA25', 'KE22'),
  ('QA22', 'KE24'), ('QA23', 'QA22'), ('QA23', 'NA25')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;

WITH proof_refs(target_tag) AS (VALUES ('NA25'), ('KE24'), ('QA22'))
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, p.id, f.target_tag
FROM results r JOIN proofs p ON p.result_id = r.id CROSS JOIN proof_refs f
WHERE r.tag = 'QA23' AND p.position = 1;
