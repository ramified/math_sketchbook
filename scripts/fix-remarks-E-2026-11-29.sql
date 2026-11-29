-- Part E: editor remarks 20, 21, 22 and 24.
-- Baseline: backup-before-fix-remarks-CD-2026-11-29.sql, then Parts C and D.
-- Apply as one transaction. Keep the editor's remark tables out of this patch.

INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected_results(id, tag, revision, section_id, position, listed) AS (VALUES
  (251, 'KE28', 2, 129, 7, 0),
  (253, 'KF22', 2, 130, 1, 1),
  (254, 'KF23', 1, 130, 2, 1),
  (259, 'KF28', 1, 130, 7, 0)
), new_tags(tag) AS (VALUES ('TA22'), ('TA23'), ('TA24'), ('TA25'))
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags JOIN new_tags USING (tag))
  OR EXISTS (SELECT 1 FROM aliases a JOIN new_tags n ON a.alias = n.tag COLLATE NOCASE)
  OR EXISTS (
    SELECT 1 FROM expected_results e LEFT JOIN results r ON r.id = e.id AND r.tag = e.tag
    WHERE r.revision IS NOT e.revision OR r.section_id IS NOT e.section_id
       OR r.position IS NOT e.position OR r.listed IS NOT e.listed
       OR r.state IS NOT 'active' OR r.visibility IS NOT 'published'
       OR EXISTS (
         SELECT 1 FROM revisions WHERE entity = 'result' AND entity_key = CAST(e.id AS TEXT)
           AND revision > e.revision
       )
  )
  OR EXISTS (
    SELECT 1 FROM results r JOIN results finiteness ON finiteness.tag = 'KF23'
      AND r.section_id = finiteness.section_id AND r.position < finiteness.position
    WHERE r.tag <> 'KF22'
  )
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild')
  OR EXISTS (
    SELECT 1 FROM settings s WHERE s.key = 'needs_rebuild' AND s.value <> '1'
    AND (s.revision <> 1 OR EXISTS (
      SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = s.key AND revision > s.revision
    ))
  );

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-E-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 20:00:00'
FROM results r WHERE r.tag IN ('KE28', 'KF22', 'KF23', 'KF28');

-- Make room in the section prefix by moving only the two Part E anchors.
-- The old KF23 slot and every subsequent slot stay available to their existing owners.
UPDATE results SET position = position - CASE tag WHEN 'KF22' THEN 5 ELSE 2 END,
  statement_html_cache = NULL, revision = revision + 1,
  updated_at = '2026-11-29 20:00:00', updated_by = 'codex'
WHERE tag IN ('KF22', 'KF23');

UPDATE results SET statement_tex = statement_tex || '

Here an isometry may reverse orientation. See \ref{TA25}.' WHERE tag = 'KF23';

WITH edits(tag, statement_tex) AS (VALUES
  ('KE28',
   'For the standard lattice $\Z$, put $\theta(\tau)=\theta_\Z(\tau)=\sum_{k\in\Z}e^{\pi i k^2\tau}$. Its dual is itself and its covolume is one, so \ref{KE27} gives $\theta(-1/\tau)=(\tau/i)^{1/2}\theta(\tau)$. For any integer $n\ge1$, $\theta_{\Z^n}=\theta^n$. The coefficient of $t^m$ for $t=e^{\pi i\tau}$ and integer $m\ge0$ counts representations of $m$ as a sum of $n$ squares. For $n=2$ the coefficients from $m=0$ to $m=9$ are $1,4,4,0,4,8,0,0,4,4$.

For the lattice $\Lambda=\Z[\zeta_3]$ of \ref{KA24}, the vector $a+b\zeta_3$ for integers $a,b$ has squared norm $a^2-ab+b^2$. This gives
$$
\theta_\Lambda(\tau)=1+6t+6t^3+6t^4+12t^7+6t^9+O(t^{10}).
$$
The coefficient of $t^m$ counts the lattice points of squared norm $m$, which lie on the circle of radius $\sqrt m$ around the origin.

\begin{center}
Squared-norm shells of the hexagonal lattice $\Z[\zeta_3]$
\end{center}
\includegraphics[width=1, alt=Five dotted circles centered at the origin. From smallest to largest they pass through 6 / 6 / 6 / 12 / 6 lattice points.]{/static/figures/hexagonal-lattice-zeta3-shells.svg}

Scaling by $\sqrt2$ doubles the squared norms, so the even lattice $\sqrt2\Lambda$ has the same expansion in $q=e^{2\pi i\tau}$ instead of $t$.

Using the covolume $\sqrt3/2$ of \ref{KA24} in \ref{KE27} gives
$$
\theta_\Lambda(-1/\tau)=(\tau/i)\,\frac{2}{\sqrt3}\,\theta_{\Lambda^\vee}(\tau).
$$'),
  ('KF28',
   'Let $L_1,L_2$ be even lattices on $\Z^2$. For $k=1,2$ and $(x,y)\in\Z^2$, write $Q_k(x,y)=\langle (x,y),(x,y)\rangle_{L_k}/2$. Take the Gram matrices and forms
\begin{align*}
G_1&=\begin{pmatrix}2&1\\1&12\end{pmatrix},
& Q_1(x,y)&=x^2+xy+6y^2,\\
G_2&=\begin{pmatrix}4&1\\1&6\end{pmatrix},
& Q_2(x,y)&=2x^2+xy+3y^2.
\end{align*}
Both have discriminant $-23$. The basis vectors $u,v$ in each plot have Gram matrix $G_k$ in the standard Euclidean coordinates. Each shaded parallelogram has area $\sqrt{\det G_k}=\sqrt{23}$.

\begin{center}
The two lattices $L_1$ and $L_2$ on identical axes
\end{center}
\includegraphics[width=1, alt=The two lattices are plotted at the same scale. The left cell has a shorter base and greater height than the right cell. The shaded cells both have area square root of 23.]{/static/figures/genus-discriminant-23.svg}

By \ref{TA25}, $L_1$ and $L_2$ represent the two classes of a single genus $\mathcal G$.

Counting possible images of the basis vectors in each lattice gives $|O(L_1)|=4$ and $|O(L_2)|=2$. Thus $m(\mathcal G)=3/4$. Counting vectors as in \ref{KE25} gives
\begin{align*}
\theta_{L_1}&=1+2q+2q^4+4q^6+4q^8+2q^9+O(q^{10}),\\
\theta_{L_2}&=1+2q^2+2q^3+2q^4+2q^6+2q^8+2q^9+O(q^{10}).
\end{align*}
For the constant function $1$, the normalized average of \ref{KF26} is
\begin{align*}
\frac{\Theta(1)}{m(\mathcal G)}
 &=\frac{\theta_{L_1}+2\theta_{L_2}}3\\
 &=1+\frac23\sum_{m=1}^9\left(\sum_{d\mid m}
     \left(\frac d{23}\right)\right)q^m+O(q^{10}).
\end{align*}
Here $\left(\frac d{23}\right)$ is the quadratic symbol modulo $23$. For $f(L_1)=4$ and $f(L_2)=-2$, one has $\langle f,1\rangle_{\mathcal G}=0$. Its lift is $\theta_{L_1}-\theta_{L_2}$, and through $q^9$ it agrees with the doubled eta product
\begin{align*}
2q\prod_{n\ge1}(1-q^n)(1-q^{23n})
 &=2(q-q^2-q^3+q^6+q^8)+O(q^{10}).
\end{align*}')
)
UPDATE results AS r SET statement_tex = e.statement_tex, statement_html_cache = NULL,
  revision = r.revision + 1, updated_at = '2026-11-29 20:00:00', updated_by = 'codex'
FROM edits e WHERE r.tag = e.tag;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('TA22', 'result', '2026-11-29 20:00:00'),
  ('TA23', 'result', '2026-11-29 20:00:00'),
  ('TA24', 'result', '2026-11-29 20:00:00'),
  ('TA25', 'result', '2026-11-29 20:00:00');

WITH new_results(tag, parent_tag, offset, type, title, statement_tex) AS (VALUES
  ('TA22', 'KF22', 1, 'example', 'Two different lattices in the same genus',
   'The two even lattices $L_1,L_2$ of discriminant $-23$ in \ref{KF28} belong to the same genus in the sense of \ref{KF22} and are non-isometric.'),
  ('TA23', 'KF22', 2, 'example', 'Equal determinants and different genera',
   'Let $L_A,L_B$ be the even lattices on $\Z^2$ with Gram matrices and quadratic forms
\begin{align*}
G_A&=\begin{pmatrix}2&0\\0&10\end{pmatrix},
& Q_A(x,y)&=x^2+5y^2,\\
G_B&=\begin{pmatrix}4&2\\2&6\end{pmatrix},
& Q_B(x,y)&=2x^2+2xy+3y^2.
\end{align*}
Both have rank $2$ and determinant $20$. They belong to different genera.'),
  ('TA24', 'KF22', 3, 'remark', 'Genus symbols and class groups',
   'Conway and Sloane group the local lattice invariants of \ref{KF22} into a genus symbol. Its entries encode the isometry type over each $\Z_p$, using orthogonal pieces with scales that are powers of $p$. At $2$ the symbol also records parity and oddity data. See \href{https://doi.org/10.1007/978-1-4757-2016-7}{Conway and Sloane, Chapter 15} and \href{https://arxiv.org/abs/1511.04614}{Allcock, Gal and Mark for the $2$-adic rules}.

The class number of a genus is the number of lattice isometry classes it contains. For an even lattice $L$, put $V=L\otimes_\Z\mathbb Q$ and $L_p=L\otimes_\Z\Z_p$ for each prime $p$. Write $\mathbb A_f$ for the ring of finite adeles of $\mathbb Q$ and $V_{\mathbb A_f}=V\otimes_{\mathbb Q}\mathbb A_f$. The set of classes in the genus of $L$ is
$$
O(V)\backslash O(V_{\mathbb A_f})/\prod_p O(L_p).
$$
The Hasse–Minkowski theorem identifies the rational quadratic space of each lattice in the genus with $V$. An adelic isometry moves the local copies of $L$. Intersecting their product with the diagonal copy of $V$ gives a lattice in the genus. The left quotient identifies lattices related by a rational isometry, and the right quotient accounts for the stabilizers of the local lattices. See \cite{Cassels1978,Gross1999}.

For a negative fundamental discriminant $D$, proper classes of primitive positive definite binary forms correspond to ideal classes in the quadratic field $\mathbb Q(\sqrt D)$. Write $\mathrm{Cl}(D)$ for its ideal class group. Proper equivalence uses changes of basis of determinant $1$. Gauss''s genus theory identifies the genera with cosets of the square subgroup. If $t$ is the number of distinct prime divisors of $D$, then
$$
\#\bigl(\mathrm{Cl}(D)/\mathrm{Cl}(D)^2\bigr)=2^{t-1}.
$$
Reversing orientation inverts the ideal class and leaves its coset unchanged. See \href{https://www.wiley.com/en-gb/primes-of-the-form-x2-ny2-fermat-class-field-theory-and-complex-multiplication-2nd-edition-p-9781118400746}{Cox, Sections 2, 3 and 7}.

A connection with central simple algebras occurs for ternary lattices. The even Clifford algebra of the associated rational quadratic space is a quaternion algebra over $\mathbb Q$, which is definite for a positive definite form. Its local ramification is determined by the local rational quadratic spaces. See \href{https://link.springer.com/chapter/10.1007/978-3-030-56694-4_22}{Voight, Chapter 22}.'),
  ('TA25', 'KF23', 1, 'example', 'A genus with exactly two isometry classes',
   'The genus of either lattice $L_1,L_2$ from \ref{KF28} consists of the two classes $[L_1]$ and $[L_2]$. Here the classes use all lattice isometries as in \ref{KF23}, including those that reverse orientation.')
), last_result AS (
  SELECT max(last_id) AS id FROM (
    SELECT coalesce(max(id), 0) AS last_id FROM results
    UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )
)
INSERT INTO results (id, tag, type, title, statement_tex, statement_html_cache, section_id, position,
                     visibility, state, listed, revision, created_at, updated_at, created_by, updated_by)
SELECT last_result.id + row_number() OVER (ORDER BY n.tag), n.tag, n.type, n.title, n.statement_tex,
       NULL, parent.section_id, parent.position + n.offset,
       'published', 'active', 1, 1, '2026-11-29 20:00:00', '2026-11-29 20:00:00', 'codex', 'codex'
FROM new_results n JOIN results parent ON parent.tag = n.parent_tag CROSS JOIN last_result;

WITH new_proofs(tag, body_tex) AS (VALUES
  ('TA22',
   'The two lattices are isometric over $\Z_p$ at every prime $p$, by the explicit local changes of basis in \ref{TA25}. They are non-isometric over $\Z$, as their smallest positive values of $Q_k(z)=\langle z,z\rangle_{L_k}/2$ for $z\in L_k$ are $1$ and $2$, respectively.'),
  ('TA23',
   'Modulo $5$ the two forms satisfy
$$
Q_A(x,y)\equiv x^2,\qquad Q_B(x,y)\equiv 2(x+3y)^2\pmod 5.
$$
Their nonzero residues are respectively $\{1,-1\}$ and $\{2,-2\}$. An isometry over $\Z_5$ would reduce to a bijection modulo $5$ preserving the represented residues. This violates the condition at $p=5$ in \ref{KF22}.'),
  ('TA25',
   '\textbf{Idea.} The two forms of \ref{KF28} agree up to a change of basis at every prime. Over $\Z$, choosing a shortest vector as the first basis vector reduces the search to a few triples of integers.

\emph{(1)} \textbf{Local isometries.} For every odd prime $p$, use
$$
C=\frac12\begin{pmatrix}1&3\\-1&1\end{pmatrix},
\qquad
\det C=1,\qquad C^{\mathsf T}G_2C=G_1.
$$
The entries of $C$ belong to $\Z_p$, and its determinant is a unit even at $p=23$.

At $p=2$, each of $Q_1(x,1)=x^2+x+6$ and $Q_2(1,y)=2+y+3y^2$ has a simple root $0$ modulo $2$. Hensel''s lemma lifts it to a root in $\Z_2$, giving a primitive vector $v$ of quadratic value zero in each lattice. For either form write $Q$ for the quadratic form and $B$ for its bilinear pairing. The Gram determinant $23$ is odd, so there is a vector $w$ with $B(v,w)$ a unit. Scale $w$ to make $B(v,w)=1$. The vectors are independent modulo $2$, as $B(v,v)=0$ and $B(v,w)=1$. They form a $\Z_2$-basis. Replacing $w$ by $w-Q(w)v$ keeps the pairing one and gives quadratic value zero. In this basis both forms are $Q(xv+yw)=xy$.

\emph{(2)} \textbf{All possible reduced forms.} Every lattice in this genus has Gram determinant $23$. An integral local change of basis has unit determinant, so the valuations of the Gram determinant at every prime agree with those of $23$. The determinant is a positive integer, which determines it from these valuations.

In any even positive definite rank-two lattice of Gram determinant $23$, choose a shortest nonzero vector $v$. It is primitive, so extend it to a positively oriented integral basis $v,w$. The form in this basis is $ax^2+bxy+cy^2$, with $a=Q(v)$, $b=B(v,w)$ and $c=Q(w)$. Replacing $w$ by $w+j\cdot v$ for an integer $j$ changes $b$ by $2j\cdot a$. Choose $j$ so that $-a<b\le a$. The shortest-vector choice gives $a\le c$. Consequently
$$
23=4ac-b^2\ge 3a^2,\qquad a\in\{1,2\}.
$$
The integer $b$ is odd. For $a=1$ this forces $b=1$ and $c=6$. For $a=2$ it gives $b=\pm1$ and $c=3$. The list of reduced triples is $(1,1,6),(2,1,3),(2,-1,3)$.

\emph{(3)} \textbf{Integral isometries.} The map $(x,y)\mapsto(x,-y)$ identifies the two triples with $a=2$ and has determinant $-1$. To see that they are inequivalent by a determinant-one map, observe that such a map composed with this reflection would give a determinant-minus-one automorphism of $L_2$. The identity
$$
Q_2(x,y)=2\left(x+\frac y4\right)^2+\frac{23}8 y^2
$$
shows that the only vectors of smallest positive value $2$ are $\pm e_1$, for the standard basis $e_1,e_2$ of $\Z^2$. After composing with $-I$ if needed, the putative automorphism fixes $e_1$ and sends $e_2$ to $j\cdot e_1-e_2$ for an integer $j$. Preserving the pairing with $e_1$ would require $4j-1=1$, which has no integer solution. Finally,
$$
Q_1(x,y)=\left(x+\frac y2\right)^2+\frac{23}4 y^2
$$
has minimum positive value $1$, attained at $e_1$. Thus $L_1,L_2$ are non-isometric, and the reduced list gives exactly these two isometry classes.')
), last_proof AS (
  SELECT max(last_id) AS id FROM (
    SELECT coalesce(max(id), 0) AS last_id FROM proofs
    UNION ALL SELECT coalesce(max(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'proof'
  )
)
INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by,
                    generator_detail, visibility, revision, created_at, updated_at, created_by, updated_by)
SELECT last_proof.id + row_number() OVER (ORDER BY n.tag),
       r.id, 1, n.body_tex, NULL, 'ai_generated', 'gpt', 'Codex',
       'published', 1, '2026-11-29 20:00:00', '2026-11-29 20:00:00', 'codex', 'codex'
FROM new_proofs n JOIN results r ON r.tag = n.tag CROSS JOIN last_proof;

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-E-2026-11-29',
       json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex,
                   'section_id', r.section_id, 'position', r.position, 'listed', r.listed,
                   'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag)),
                   'understanding', r.understanding),
       'codex', '2026-11-29 20:00:00'
FROM results r WHERE r.tag IN ('KE28', 'KF22', 'KF23', 'KF28', 'TA22', 'TA23', 'TA24', 'TA25');

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(p.id AS TEXT), p.revision, 'fix-remarks-E-2026-11-29',
       json_object('result_id', p.result_id, 'body_tex', p.body_tex, 'status', p.status, 'generated_by', p.generated_by,
                   'generator_detail', p.generator_detail, 'reviewed_by', p.reviewed_by, 'review_notes', p.review_notes,
                   'position', p.position, 'understanding', p.understanding),
       'codex', '2026-11-29 20:00:00'
FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag IN ('TA22', 'TA23', 'TA25');

INSERT OR IGNORE INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-E-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 20:00:00'
FROM settings WHERE key = 'needs_rebuild' AND value <> '1';

UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'setting', key, revision, 'fix-remarks-E-2026-11-29', json_object('key', key, 'value', value),
       'codex', '2026-11-29 20:00:00'
FROM settings WHERE key = 'needs_rebuild' AND changes() = 1;

-- Targets generated by src/latex.ts renderTex with the baseline macros.
DELETE FROM refs WHERE source_proof_id IS NULL AND source_result_id IN (
  SELECT id FROM results WHERE tag IN ('KE28', 'KF22', 'KF23', 'KF28')
);

WITH statement_refs(source_tag, target_tag) AS (VALUES
  ('KE28', 'KA24'), ('KE28', 'KE27'),
  ('KF23', 'KF22'), ('KF23', 'TA25'),
  ('KF28', 'TA25'), ('KF28', 'KE25'), ('KF28', 'KF26'),
  ('TA22', 'KF22'), ('TA22', 'KF28'),
  ('TA24', 'KF22'),
  ('TA25', 'KF28'), ('TA25', 'KF23')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, NULL, f.target_tag FROM statement_refs f JOIN results r ON r.tag = f.source_tag;

WITH proof_refs(source_tag, target_tag) AS (VALUES
  ('TA22', 'TA25'),
  ('TA23', 'KF22'),
  ('TA25', 'KF28')
)
INSERT INTO refs (source_result_id, source_proof_id, target_tag)
SELECT r.id, p.id, f.target_tag FROM proof_refs f
JOIN results r ON r.tag = f.source_tag JOIN proofs p ON p.result_id = r.id;
