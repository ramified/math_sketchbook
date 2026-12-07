-- GRH round 2, Part B. Generated from the supplied local baseline.

-- Apply in one transaction. A failed guard rolls it back.

-- The baseline already has needs_rebuild = 1. This patch leaves settings untouched.

INSERT OR ROLLBACK INTO write_guard (ok)
WITH expected(entity, id, tag, revision) AS (VALUES
  ('section', 106, '8JU3', 11),
  ('section', 111, '8JV5', 6),
  ('section', 121, 'PRB6', 2),
  ('result', 127, '8JU8', 6),
  ('result', 345, 'S2C2', 1),
  ('result', 351, 'S2C8', 1),
  ('result', 355, 'S2D4', 1),
  ('result', 356, 'S2D5', 1),
  ('result', 306, 'Y22J', 2),
  ('result', 307, 'Y22K', 1),
  ('result', 199, 'PRB8', 1),
  ('result', 200, 'PRB9', 2),
  ('result', 186, 'C4S2', 2),
  ('result', 308, 'Y22M', 2),
  ('result', 210, 'Q7MP', 3),
  ('result', 311, 'Y22Q', 3),
  ('result', 358, 'S2D7', 1),
  ('result', 362, 'S2E4', 1),
  ('result', 367, 'S2E9', 1),
  ('result', 346, 'S2C3', 1),
  ('result', 347, 'S2C4', 1),
  ('result', 348, 'S2C5', 1),
  ('result', 349, 'S2C6', 1),
  ('result', 350, 'S2C7', 1),
  ('result', 352, 'S2C9', 1),
  ('result', 357, 'S2D6', 1),
  ('result', 359, 'S2D8', 1),
  ('proof', 113, NULL, 2),
  ('proof', 151, NULL, 1),
  ('proof', 161, NULL, 1),
  ('proof', 162, NULL, 2),
  ('proof', 135, NULL, 3),
  ('proof', 214, NULL, 1),
  ('result', 154, '8JV2', 8),
  ('result', 170, '8JVP', 4),
  ('result', 162, '8JVE', 7),
  ('section', 133, 'Y224', 1),
  ('result', 187, 'C4W2', 3),
  ('result', 129, '8JUA', 7),
  ('result', 164, '8JVG', 5),
  ('result', 110, '8JK2', 7),
  ('section', 134, 'Y225', 1),
  ('result', 330, 'S2B4', NULL),
  ('result', 331, 'S2B5', NULL),
  ('result', 328, 'S2B3', NULL),
  ('result', 166, '8JVJ', 3),
  ('result', 114, '8JR6', 3),
  ('result', 134, '8JUF', 6),
  ('result', 126, '8JU7', 10),
  ('result', 212, 'Q7MR', 3),
  ('result', 317, 'F22A', 2),
  ('result', 309, 'Y22N', 3),
  ('result', 310, 'Y22P', 3),
  ('result', 131, '8JUC', 11),
  ('result', 209, 'Q7MN', 5),
  ('result', 167, '8JVK', 6),
  ('result', 130, '8JUB', 7),
  ('result', 332, 'S2B6', NULL),
  ('result', 363, 'S2E5', 1),
  ('result', 235, 'KC28', 2),
  ('result', 336, 'S2BA', NULL),
  ('result', 334, 'S2B8', NULL),
  ('result', 340, 'S2BE', NULL),
  ('section', 141, 'S227', 1),
  ('section', 139, 'S225', 1),
  ('section', 140, 'S226', 1)
), expected_layout(section_id, id, revision, position) AS (VALUES
  (139, 345, 1, 1),
  (139, 346, 1, 2),
  (139, 347, 1, 3),
  (139, 348, 1, 4),
  (139, 349, 1, 5),
  (139, 350, 1, 6),
  (139, 351, 1, 7),
  (139, 352, 1, 8),
  (140, 353, 1, 1),
  (140, 354, 1, 2),
  (140, 355, 1, 3),
  (140, 356, 1, 4),
  (140, 357, 1, 5),
  (140, 358, 1, 6),
  (140, 359, 1, 7)
), current_layout AS (
  SELECT section_id, id, revision, position FROM results WHERE section_id IN (139, 140)
), expected_refs(source_result_id, source_proof_id, target_tag) AS (VALUES
  (127, NULL, 'C4S2'),
  (164, 135, '8JV5'),
  (164, 135, 'C4S2'),
  (164, 135, '8JUF'),
  (164, 135, '8JU7'),
  (164, 135, '8JVE'),
  (186, 151, '8JU7'),
  (210, 161, '8JV2'),
  (210, 161, 'C4S2'),
  (210, 161, '8JU8'),
  (210, 161, '8JUA'),
  (211, 162, '8JV2'),
  (211, 162, 'C4S2'),
  (211, 162, '8JUA'),
  (211, 162, '8JUC'),
  (211, 162, 'KC28'),
  (200, NULL, 'PRB8'),
  (200, NULL, 'C4S2'),
  (200, NULL, '8JV5'),
  (200, NULL, '8JVG'),
  (200, NULL, '8JVJ'),
  (200, NULL, '8JK2'),
  (200, NULL, '8JR6'),
  (200, NULL, '8JUF'),
  (186, NULL, 'Y22J'),
  (186, NULL, 'Y22K'),
  (186, NULL, 'PRB8'),
  (186, NULL, '8JU7'),
  (186, NULL, '8JVE'),
  (186, NULL, '8JU8'),
  (186, NULL, '8JV2'),
  (307, NULL, 'PRB8'),
  (307, NULL, '8JV2'),
  (307, NULL, 'C4W2'),
  (308, NULL, 'Q7MP'),
  (308, NULL, 'Q7MR'),
  (308, NULL, 'F22A'),
  (308, NULL, 'Y22N'),
  (308, NULL, 'Y22P'),
  (308, NULL, '8JUC'),
  (308, NULL, 'Y22Q'),
  (308, NULL, '8JUA'),
  (308, NULL, 'PRB8'),
  (210, NULL, 'C4S2'),
  (210, NULL, 'Q7MN'),
  (210, NULL, '8JUA'),
  (210, NULL, '8JV2'),
  (311, NULL, 'Y22N'),
  (311, NULL, '8JUC'),
  (311, NULL, '8JV2'),
  (311, NULL, '8JVK'),
  (311, NULL, '8JUB'),
  (311, NULL, '8JU8'),
  (306, NULL, 'PRB8'),
  (306, NULL, '8JVP'),
  (306, NULL, '8JU8'),
  (306, NULL, 'S222'),
  (351, NULL, 'S2BH'),
  (356, NULL, 'S2D4'),
  (358, NULL, 'Y22J'),
  (358, NULL, 'S2C2'),
  (358, NULL, 'S2D6'),
  (358, 214, 'Y22J'),
  (358, 214, 'S2C2'),
  (358, 214, 'S2BA'),
  (358, 214, 'S2B8'),
  (362, NULL, 'Y22J'),
  (362, NULL, 'S2B6'),
  (362, NULL, '8JU8'),
  (362, NULL, 'C4S2'),
  (367, NULL, 'S2C7'),
  (367, NULL, 'Y22J'),
  (367, NULL, 'S2E5')
), current_refs AS (
  SELECT source_result_id, source_proof_id, target_tag FROM refs WHERE (source_result_id = 127 AND source_proof_id IS NULL) OR (source_result_id = 345 AND source_proof_id IS NULL) OR (source_result_id = 351 AND source_proof_id IS NULL) OR (source_result_id = 355 AND source_proof_id IS NULL) OR (source_result_id = 356 AND source_proof_id IS NULL) OR (source_result_id = 306 AND source_proof_id IS NULL) OR (source_result_id = 307 AND source_proof_id IS NULL) OR (source_result_id = 199 AND source_proof_id IS NULL) OR (source_result_id = 200 AND source_proof_id IS NULL) OR (source_result_id = 186 AND source_proof_id IS NULL) OR (source_result_id = 308 AND source_proof_id IS NULL) OR (source_result_id = 210 AND source_proof_id IS NULL) OR (source_result_id = 311 AND source_proof_id IS NULL) OR (source_result_id = 358 AND source_proof_id IS NULL) OR (source_result_id = 362 AND source_proof_id IS NULL) OR (source_result_id = 367 AND source_proof_id IS NULL) OR (source_result_id = 127 AND source_proof_id IS 113) OR (source_result_id = 186 AND source_proof_id IS 151) OR (source_result_id = 210 AND source_proof_id IS 161) OR (source_result_id = 211 AND source_proof_id IS 162) OR (source_result_id = 164 AND source_proof_id IS 135) OR (source_result_id = 358 AND source_proof_id IS 214)
)
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags WHERE tag IN ('EC22', 'EC2C', 'EC23', 'EC24', 'EC25', 'EC2B', 'EC26', 'EC27', 'EC28', 'EC29', 'EC2A'))
  OR EXISTS (SELECT 1 FROM aliases WHERE alias IN ('legendre-symbol', 'kronecker-weber-theorem', 'abelian-field-conductor', 'legendre-symbol-and-conductor-example', 'generalized-bernoulli-numbers', 'bernoulli-number-modulo-three-example', 'stickelberger-annihilation', 'cyclotomic-main-conjecture-finite-level', 'kolyvagin-gauss-sums', 'perfect-and-nonperfect-binary-forms', 'voronoi-cells-of-perfect-forms'))
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = 'fix-remarks-B-2026-12-07b')
  OR EXISTS (SELECT 1 FROM proofs WHERE result_id = (SELECT id FROM results WHERE tag = 'Y22J'))
  OR EXISTS (
    SELECT 1 FROM expected e WHERE
      (e.entity = 'section' AND NOT EXISTS (
        SELECT 1 FROM sections r WHERE r.id = e.id AND (e.revision IS NULL OR r.revision = e.revision) AND r.tag = e.tag
      )) OR (e.entity = 'result' AND NOT EXISTS (
        SELECT 1 FROM results r WHERE r.id = e.id AND (e.revision IS NULL OR r.revision = e.revision) AND r.tag = e.tag AND r.state = 'active'
      )) OR (e.entity = 'proof' AND NOT EXISTS (
        SELECT 1 FROM proofs r WHERE r.id = e.id AND (e.revision IS NULL OR r.revision = e.revision)
      ))
      OR EXISTS (
        SELECT 1 FROM revisions h WHERE h.entity = e.entity
          AND h.entity_key = CAST(e.id AS TEXT) AND h.revision > e.revision
      )
  )
  OR EXISTS (SELECT * FROM current_layout EXCEPT SELECT * FROM expected_layout)
  OR EXISTS (SELECT * FROM expected_layout EXCEPT SELECT * FROM current_layout)
  OR EXISTS (SELECT * FROM current_refs EXCEPT SELECT * FROM expected_refs)
  OR EXISTS (SELECT * FROM expected_refs EXCEPT SELECT * FROM current_refs);

INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('tag', r.tag, 'kind', r.kind, 'title', r.title, 'intro_tex', r.intro_tex, 'parent_id', r.parent_id, 'position', r.position, 'appendix', r.appendix), 'codex', '2026-12-07 21:30:00'
FROM sections r WHERE r.id IN (106, 111, 121);

INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))), 'codex', '2026-12-07 21:30:00'
FROM results r WHERE r.id IN (127, 345, 351, 355, 356, 306, 307, 199, 200, 186, 308, 210, 311, 358, 362, 367, 346, 347, 348, 349, 350, 352, 357, 359);

INSERT OR IGNORE INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('result_id', r.result_id, 'body_tex', r.body_tex, 'status', r.status, 'generated_by', r.generated_by, 'generator_detail', r.generator_detail, 'reviewed_by', r.reviewed_by, 'review_notes', r.review_notes, 'position', r.position, 'understanding', r.understanding), 'codex', '2026-12-07 21:30:00'
FROM proofs r WHERE r.id IN (113, 151, 161, 162, 135, 214);

UPDATE sections SET intro_tex = 'The Selmer bound \ref{Y22J} gives the cohomological estimate for admissible data on the common window of \ref{C4S2}. The cohomological lengths in \ref{8JU8} control the loss in divisibility. The \hyperref[Y22K]{chain-record hypothesis} supplies the error exponents of \ref{8JV2} for the lattice comparison.

The auxiliary field has group $B$ with the two quadratic bits of \ref{8JVP}. The arithmetic construction supplies the shifts $T$ and columns $T_2$ with the proportions and density used for \ref{8JVE}. It also imposes the orbit restrictions used in the divisibility argument. See \cite[Sections 5.7--5.8 and 18.1]{Adriazola}.',
  intro_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 106;

UPDATE sections SET intro_tex = 'If $45$ divides a nonzero integer $D$, an upper bound on $|D|$ limits the prime powers that can divide it. In \ref{Y224} we use this observation to explain the lattice comparison.

The Selmer bound \ref{Y22J} and the \hyperref[Y22K]{chain-record hypothesis} give the data at each point of the common window in \ref{C4S2}. The chain of theta lifts gives the scales and weights in \ref{C4W2}. We bound the centered count $\Delta_u$ for every $u\in A_0$ in \ref{8JUA}, then normalize to obtain $D_\psi(x)\le20x^{1/2+\eta}$ in \ref{8JVG}.

The arithmetic bound outlined here is conditional on the \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola}.',
  intro_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 111;

UPDATE sections SET intro_tex = 'The deduction of GRH in Chapter 1 is complete once the \hyperref[8JK2]{interval estimate} holds. \ref{Y225} derives that estimate from the \hyperref[8JVG]{arithmetic bound}, and \ref{8JV5} outlines the arithmetic bound using the Selmer bound \ref{Y22J} under the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.',
  intro_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 121;

UPDATE results SET statement_tex = 'Take a window $[Y,Y^{3/2}]$ of \ref{C4S2}. For every real $x\in[Y,Y^{3/2}]$, use the admissible data chosen there at $x$. Let the auxiliary field be \hyperref[S2C2]{$E=E(\psi,e(x),q,d)$} of \cite[Definition 17.10]{Adriazola}. For a prime $\ell$, let $S_\ell$ be the set of finite places of $E$ above $\ell$, and let $G_{E,S_\ell}=\operatorname{Gal}(E_{S_\ell}/E)$ for the \hyperref[S2B4]{maximal extension $E_{S_\ell}$ of $E$ unramified outside $S_\ell$}. Write $E_v$ for the completion of $E$ at $v\in S_\ell$. For every integer $r\ge1$, the group \hyperref[EA22]{$S_{\ell,r}(E)$} is
$$
S_{\ell,r}(E)=\ker\left(
 H^1(G_{E,S_\ell},\Q_\ell/\Z_\ell(-r))
 \longrightarrow \prod_{v\mid\ell}H^1(E_v,\Q_\ell/\Z_\ell(-r))
\right).
$$
Here $H^1$ is \hyperref[S2B5]{continuous first cohomology}, and $\Q_\ell/\Z_\ell(-r)$ is the \hyperref[S2B3]{negative Tate twist}. Put $s=\lfloor x^{400}\rfloor$ and $b=\exp(x^\varepsilon)$ with $\varepsilon$ as in \ref{C4S2}. For every finite set $P$ of primes the groups in the sum are finite and satisfy
$$
\sum_{\ell\in P}(\ln\ell)\sum_{1\le r<s}
 \operatorname{length}_{\Z_\ell} S_{\ell,r}(E)\le\sqrt b.
$$',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 127;

UPDATE results SET statement_tex = 'Let $\psi$ be a primitive Dirichlet character of conductor $N_0$, let $0<\varepsilon<1/52$ and $U\ge2$ be real, and let $e\ge0$ be an integer. A window pair $(q,d)$ at scale $U$ is a pair of primes satisfying
\begin{align*}
q&\equiv3\pmod8, & \tfrac12 U^{\varepsilon/5}&<\ln q\le U^{\varepsilon/5},\\
d&\equiv7\pmod{16}, & \tfrac12 U^{\varepsilon/5}(\ln U)^2&<\ln d\le U^{\varepsilon/5}(\ln U)^2,\\
q&\mid d+1, & p&\mid d+1\quad(p\le U^{\varepsilon/5}\text{ an odd prime}).
\end{align*}
For odd primes $q,d$, put $N=\operatorname{lcm}(2^{e+2},N_0,q,d)$. Let $\left(\frac aq\right)$ and $\left(\frac ad\right)$ be the \hyperref[EC22]{Legendre symbols} at $q$ and $d$. The field $E(\psi,e,q,d)$ is the subfield of $\Q(\mu_N)$ fixed by classes $a\in(\Z/N\Z)^\times$ satisfying
$$
a\equiv\pm1\pmod{2^{e+2}},\qquad \psi(a)=1,\qquad
\left(\frac a q\right)=\left(\frac a d\right)=1.
$$
For $E=E(\psi,e,q,d)$, write $f=\operatorname{cond}(E)$ for its \hyperref[EC23]{conductor} and $n=[E:\Q]$ for its degree. These are the data of \cite[Definitions 17.9 and 17.10]{Adriazola}.', position = 4,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 345;

UPDATE results SET statement_tex = 'For the minus part in \ref{S2C6}, \ref{EC26} gives annihilation relations on cyclotomic ideal classes. The finite-level Main Conjecture in \ref{EC27} illustrates how the order of an odd class-group eigenspace is measured by a \hyperref[EC25]{generalized Bernoulli number}. For an explicit coefficient of the defining series, see \ref{EC2B}.

In the cyclotomic tower the Main Conjecture relates the class groups to an $\ell$-adic $L$-function. The vanishing of the Iwasawa $\mu$-invariant removes the term proportional to the layer degree in the valuation of the class number \cite[Chapter 13]{WashingtonCyclotomic}. See also \cite{MazurWiles,Wiles,FerreroWashington} for the general results discussed in \cite[after Theorem 17.12]{Adriazola}. Adriazola describes the use of the \hyperref[EC28]{Gauss-sum system} in the minus bound. The blueprint states the resulting cohomological bound in terms of Bernoulli valuations in \cite[Proposition 6.7]{LeanBlueprint}.', position = 16,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 351;

UPDATE results SET title = 'Perfect forms', statement_tex = 'Let $d\ge1$ be an integer and $Q$ a positive definite quadratic form on $\R^d$. Its lattice minimum and set of minimal vectors are
$$
\min Q=\min_{v\in\Z^d\setminus\{0\}}Q(v),\qquad
S(Q)=\left\{v\in\Z^d\setminus\{0\}\;\middle|\;Q(v)=\min Q\right\}.
$$
The form $Q$ is perfect if every positive definite quadratic form $Q''$ on $\R^d$ satisfies
$$
\left[\min Q''=\min Q\text{ and }Q''(v)=\min Q\text{ for every }v\in S(Q)\right]
\ \Longrightarrow\ Q''=Q.
$$
See \cite{VanWoerden}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 355;

UPDATE results SET statement_tex = 'In the comparison in \cite[Section 17.4]{Adriazola}, the threshold is on $\ln\ell$. The estimates concern even integers $r\ge2$, with the character restrictions in the respective results.
$$
\begin{array}{l|c|l}
\text{Result} & \text{Twist }r & \text{Threshold on }\ln\ell\\ \hline
\text{Kurihara} & 2 & \text{none}\\
\text{Soulé} & \text{even} & \exp(O(r^4\ln r))\\
\text{de la Torre Durán} & \text{even} & \exp(O(r^2\ln r))\\
\text{(V)} & \text{even} & C(r+1)^A
\end{array}
$$
Kurihara obtains the twist $2$ through $K_4(\Z)=0$. Soulé and de la Torre Durán estimate torsion from cells in the \hyperref[EC2A]{Voronoi complex}. See \cite{Kurihara,SouleVandiver,DeLaTorreDuran}.

Let $p_d$ be the number of perfect forms in dimension $d$ up to the equivalence in \ref{EC2A}. The bound cited in the comparison is Van Woerden''s upper bound. His paper also records Bacher''s exponential lower bound. In asymptotic notation these give
$$
\exp(\Omega(d))\le p_d\le\exp(O(d^2\ln d)).
$$
A uniform estimate that pays for every perfect form already pays a superpolynomial cost, even before accounting for all the faces. The polynomial target in (V) calls for more than counting all those cells. See \cite[Introduction and Section 3]{VanWoerden}.', position = 6,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 356;

UPDATE results SET title = 'The Selmer bound', type = 'theorem', statement_tex = 'For every primitive Dirichlet character $\psi$, every real $0<\varepsilon<1/52$, and every function $e\colon[1,\infty)\longrightarrow\Z_{\ge0}$ with $x^{2+8\varepsilon}\le 2^{e(x)}\le2x^{2+8\varepsilon}$ for real $x\ge1$, there are real numbers $J\ge1$ and $X_0\ge1$ with the following property. For every real $X\ge X_0$ and every \hyperref[S2C2]{window pair} $(q,d)$ at scale $X^{1/J}$ there is a real $W_0\in[X^{1/J},X^{1/2}]$ on whose window $[W_0,W_0^2]$ the following holds. At every real $x$ in the window let $E=E(\psi,e(x),q,d)$ be the fixed field of \cite[Definition 17.10]{Adriazola}, with Galois group $B$ in the notation of \ref{8JVP}, and set $s=\lfloor x^{401}\rfloor$. The groups \hyperref[EA22]{$S_{\ell,r}(E)$} are finite for all primes $\ell$ and integers $1\le r<s$, and
\[
\sum_{\ell}(\ln\ell)\sum_{1\le r<s}
  \operatorname{length}_{\Z_\ell}S_{\ell,r}(E)
\le \exp\bigl(\tfrac12 x^\varepsilon\bigr)=\sqrt b .
\]
Here $b=\exp(x^\varepsilon)$. The formal result is \cite[Theorem 6.4]{LeanBlueprint}. The written form of the bound is \cite[Hypothesis 17.11]{Adriazola}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 306;

UPDATE results SET title = 'The chain-record hypothesis', statement_tex = 'A chain record is the data in \cite[Definition 18.9]{Adriazola}: a finite family of auxiliary primes, Hermitian lattices with period-map height bounds, the top lattice, and local terms and slope parameters satisfying (K1)--(K8). In particular it records the gain $\Gamma$, the index loss $I$, and the inequalities with error exponents $e_D,e_L$ in \ref{8JV2}.

The assertion is that there are absolute real $e_D,e_L\ge0$, with $e_D=2$, $e_L=0$ permitted, such that the following holds. For every primitive $\psi$ there is a real $0<\varepsilon_0(\psi)\le1/52$. For every real $0<\varepsilon<\varepsilon_0(\psi)$ and every real $J\ge2$ there are real $C_*\ge1$, $C_H\ge0$ and $x_1\ge3$. At each real $x\ge x_1$ at which admissible data for a given window and base exist for this $J$, there is a choice of admissible data and scale and top weights for that same window and base. For this choice and each $u\in A_0$, every choice of the nodes in \ref{C4W2} from Proposition 18.7 admits a chain record with these constants and exponents. See \cite[Definition 18.1, Proposition 18.7 and Hypothesis 18.10]{Adriazola}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 307;

UPDATE results SET title = 'The chain-record hypothesis', statement_tex = 'The \hyperref[Y22K]{chain-record hypothesis} of \cite[Hypothesis 18.10]{Adriazola} holds.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 199;

UPDATE results SET title = 'What the chain-record hypothesis gives', statement_tex = 'The Selmer bound is \ref{Y22J}. Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Then \ref{C4S2} supplies windows with admissible chains, \ref{8JV5} outlines the \hyperref[8JVG]{arithmetic bound}, \ref{8JVJ} turns it into the \hyperref[8JK2]{interval estimate}, and \ref{8JR6} gives GRH. The arithmetic chapter follows \cite{Outline} and \cite{Adriazola}; a complete written proof of its steps, from \ref{C4S2} to \ref{8JUF}, is also open.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 200;

UPDATE results SET statement_tex = 'Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. For each primitive $\psi$, let $0<\varepsilon_0(\psi)\le1/52$ be the bound $\varepsilon_1$ of Hypothesis 18.10. For each real $0<\varepsilon<\varepsilon_0(\psi)$ there are real numbers $J=J(\psi,\varepsilon)\ge2$ and $x_{\rm chain}=x_{\rm chain}(\psi,\varepsilon)\ge3$, depending only on $\psi,\varepsilon$, such that for every real $Y_0\ge3$ there is a window $[Y,Y^{3/2}]$ with $Y\ge\max(Y_0,x_{\rm chain})$ and a common base $3\le Y_{\rm base}\le Y$ with $Y^2\le Y_{\rm base}^J$. At each real $x$ in this window there are data as in \cite[Definitions 6.1 and 18.1]{Adriazola}, including primes meeting \ref{8JU7} at this base, a tower with $x^{2+8\varepsilon}\le n=|A|\le2x^{2+8\varepsilon}$, and the sets $T,T_2$ satisfying the coset and density conditions in \ref{8JVE}. The cohomological bound for these data is \ref{8JU8}. The data admit \hyperref[Y22K]{chain records} with the error exponents $e_D=2$, $e_L=0$ of \ref{8JV2}. The choice of admissible data with these records is made at each $x$.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 186;

UPDATE results SET statement_tex = 'The two bounds in the lattice comparison of \ref{Q7MP}--\ref{Q7MR} meet at the \hyperref[F22A]{divisibility gain} $\Gamma$. In \ref{Y22N}, local divisibility bounds $\Gamma$ from below by the sum of the weighted counts, up to an allowance for the prime powers the local argument misses.

On the size side, the lattice $N_u$ is built by rescaling a sublattice of the base lattice at each finite place, that is, at each prime of the coefficient field. In the slope comparison with the base lattice, $\Gamma$ is the increase from divisibility. The remaining colength, which measures what was lost in passing to the sublattice, reduces the slope. The comparison also tracks local terms at twisted places and rounding of the rescaling exponents \cite[(3.2) and Section 12.4, Theorem 12.21]{Adriazola}. The slope and height comparison in \ref{Y22P} bounds $\Gamma$ from above. The matching in \ref{8JUC} gives the sum of the real main terms and the auxiliary-prime counting allowance on that side.

Subtracting the main terms leaves the centered sum $\Delta_u$ bounded above by the combined allowances $E_{\rm err}$ of \ref{Y22Q}. The bound in \ref{8JUA} is an outline conditional on the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 308;

UPDATE results SET statement_tex = 'Assume the \hyperref[Y22K]{chain-record hypothesis} in \ref{PRB8}. Use the data and notation of \ref{Q7MN} at any point $x\ge x_{\rm div}(\psi,\varepsilon)$ of an admissible window, with $x_{\rm div}$ from \ref{8JUA}. Use the nonnegative error exponent $e_L$ and the index loss $I$ of \ref{8JV2}. The chain record supplies a constant $C>0$, uniform in $x$ and $u_0$ for fixed $\psi,\varepsilon$, with
\[
L_{\rm div}=C Q x^{e_L\varepsilon},\qquad
S_*-L_{\rm div}\le\Gamma,\qquad 0\le I\le L_{\rm div}.
\]',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 210;

UPDATE results SET statement_tex = 'Use the data of \ref{Y22N} and fix one chain record for each $u\in A_0$. For a record with constants $C_*,C_H$ and auxiliary-prime index set $\mathcal W$, use $a_E=\upsilon=xb$, $\Lambda=\Lambda_{\upsilon}$, $X''''=xnX''$, $L_\varepsilon=x^\varepsilon$, and $A_*$ from \ref{8JUC}. Take $h,n,m,k,b,B_0,N_c,e_D,e_L$ from \ref{8JV2} and $b'',X''$ from \ref{8JVK}. The seven nonnegative allowances of \cite[Section 18.4]{Adriazola} for this record are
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
Here $e_1$ allows for the prime-power counting shortfall, $e_2$ for the quotient-lattice loss including the contribution bounded using $I$, and $e_3$ for the mean-slope loss, which includes the effect of rank compression (\hyperref[8JUB]{period matrices}). The term $e_4$ allows for the top covolume and period-map heights, $e_5$ for the local terms at twisted places, $A_*e_6$ for counting the auxiliary primes used in the comparison, and $e_7$ for the base-lattice slope. The local divisibility argument uses the \hyperref[8JU8]{cohomological length bound} from \ref{Y22J}. See \cite[Section 4]{Outline}.

The error for a fixed record is $e_1+e_2+e_3+e_4+e_5+A_*e_6+e_7$. Define the common error $E_{\rm err}$ to be the maximum of these sums over $u\in A_0$.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 311;

UPDATE results SET statement_tex = 'Fix a primitive Dirichlet character $\psi$ of conductor $N_0$. For every real $0<\varepsilon<1/52$ there are arbitrarily large real $x$ and primes $q_x,d_x$ such that, with $T=\lfloor x^{401}\rfloor$, every finite set $P$ of odd primes $\ell\nmid N_0q_xd_x$ satisfies
$$
\sum_{\ell\in P}\sum_{\substack{1\le r<T\\(\ell-1)\nmid r}}\ln|S_{\ell,r}(\Q)|
\le \exp(\tfrac12x^\varepsilon).
$$
For every real $\delta>0$ there are arbitrarily large integers $T$ at which the \hyperref[S2D6]{product} $P(T)$, with the two primes chosen at $T$, satisfies $\ln\ln P(T)\le T^\delta$ whenever $P(T)>1$.', position = 8,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 358;

UPDATE results SET title = 'The two cutoffs in the Selmer bound', statement_tex = 'In \cite[Theorem 6.4]{LeanBlueprint}, \texttt{UpperTheory.Top.VWin} is the proposition $\forall\psi,\ \operatorname{VWinAt}(\psi,401)$, in \texttt{CharacterBoxes/ExistsPageN.lean}. Specializing to the field of \ref{Y22J} and taking increasing finite prime sets gives the theorem in its written form \cite[Hypothesis 17.11]{Adriazola}, with the group identification of \ref{S2B6}. The domains of the exponent functions agree by extending $e(x)$ arbitrarily for $x<1$. Both statements and \ref{Y22J} use
$$
t=\lfloor x^{401}\rfloor,\qquad \sqrt{\exp(x^\varepsilon)}=\exp(\tfrac12 x^\varepsilon).
$$
The admissible field in \ref{8JU8} uses the tower normalization in \ref{C4S2}. In \cite[Proposition 18.3]{Adriazola} this has the form $x^\alpha\le c_*2^{e(x)}\le2x^\alpha$ with $\alpha=2+8\varepsilon$ and an integer $c_*\ge1$ fixed for the character. Set $k=c_*^{1/\alpha}$ and $y=x/k$. For sufficiently large $y$,
\begin{alignat*}{2}
y^\alpha&\le2^{e(ky)}\le2y^\alpha &&\qquad\text{by }k^\alpha=c_*,\\
\lfloor x^{400}\rfloor&\le\lfloor y^{401}\rfloor &&\qquad\text{by }k^{400}\le y,\\
\exp(\tfrac12 y^\varepsilon)&\le\exp(\tfrac12 x^\varepsilon) &&\qquad\text{by }y\le x.
\end{alignat*}
For a window $[W_0,W_0^2]$ of \ref{Y22J}, the new base is $Y=kW_0$. On $x\in[Y,Y^{3/2}]$ the scale $x/k$ lies in $[W_0,W_0^2]$ once $W_0\ge k$, since its upper endpoint is $k^{1/2}W_0^{3/2}$. The fixing subgroups defining the fields agree by the square conditions at $q,d$ in Proposition 18.3. Shortening the twist sum and using the last inequality gives the bound of \ref{8JU8} at scale $x$. Remark 6.5 of \cite{LeanBlueprint} describes this use of the extra power in \texttt{WinPairs.lean} and \texttt{TwistForm.lean}. It also identifies \verb|error_terms_le_sqrt_exp_rpow| in \texttt{ErrorTermsLeSqrtExpRpow.lean} as the absorption estimate giving the square-root bound.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 362;

UPDATE results SET statement_tex = 'The Selmer bound \ref{Y22J} is proved in the Lean development. The proof in \cite[Theorem 6.4]{LeanBlueprint} obtains the window inequality using the count and automorphy theorems. The written account formulates the inequality as \cite[Hypothesis 17.11]{Adriazola} and gives the reduction to (I) and (II) in \ref{S2C7}.

The blueprint distinguishes a carried input of an intermediate theorem from a premise of the final result. \texttt{Row0b} is carried into \verb|vwin_of_row| and supplied by Theorem 6.18. Base change and the fourteen named fields in \ref{S2E5} are supplied by the library. Section 6.5 calls Ferrero–Washington, $p$-adic Hodge theory and étale cohomology outside inputs, and Section 7 describes the input theorems as proved in the development, often in specialized forms. Those inputs have the scope of their formal statements. For example, Cautions 6.17 and 6.27 describe \texttt{Row0b} and \texttt{IsRecT} as using weak local compatibility, and Caution 6.15 restricts the automorphy theorem to its host data. See \cite[Cautions 6.15, 6.17 and 6.27 and Sections 6.5 and 7]{LeanBlueprint}.',
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 367;

UPDATE results SET position = 6,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 346;

UPDATE results SET position = 7,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 347;

UPDATE results SET position = 8,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 348;

UPDATE results SET position = 9,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 349;

UPDATE results SET position = 10,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 350;

UPDATE results SET position = 17,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 352;

UPDATE results SET position = 7,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 357;

UPDATE results SET position = 9,
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 359;

UPDATE proofs SET body_tex = 'In the notation of \cite[Definition 18.1(D6) and Proposition 18.3]{Adriazola}, the groups in the statement identify with $X_\ell(E,r)$, with weight $(\ln\ell)\operatorname{length}_{\Z_\ell}X_\ell(E,r)$, by Lemma 17.4. Admissibility supplies finiteness and the bound by $\sqrt b$ at the stated cutoff. In the construction of the window in \ref{C4S2}, the bound comes from \ref{Y22J} by the rescaling in \ref{S2E4}.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 113;

UPDATE proofs SET body_tex = 'Apply the Selmer bound \ref{Y22J} in the construction of admissible fields in \cite[Propositions 18.3--18.4]{Adriazola}. Put $J=J(\psi,\varepsilon)$ from Proposition 18.4, and let $x_{\rm chain}$ be the chain-record threshold of Hypothesis 18.10, increased to at least $3$. Proposition 18.4 gives admissibility on windows arbitrarily far out with $Y_{\rm base}\le Y$ and $Y^2\le Y_{\rm base}^J$. In Proposition 18.3 the field input is applied to a tower parameter at $x/\kappa$ for a fixed $\kappa\ge1$. If the cohomological interval starts at $W_0$, choose $Y=\kappa W_0$ and take $W_0\ge\kappa^3$. Then both $x$ and $x/\kappa$ belong to $[W_0,W_0^2]$ for $x\in[Y,Y^{3/2}]$. From the threshold in Proposition 18.3, $(x/\kappa)^{401}\ge x^{400}$, which supplies the required twist range after rescaling.

Above $x_{\rm chain}$, Hypothesis 18.10 supplies admissible data and weights with chain records at each point of this window, using the same $J$ and base. Definition 18.1 uses Theorems 5.10 and 5.12 at $Y_{\rm base}$ with initial conductor modulus $8N_0$ in our notation. Their box and prime-sum conditions are exactly those of \ref{8JU7} used in the Fourier argument. The exponent condition gives $Y_{\rm base}\le x\le Y_{\rm base}^J$, and the tower bound implies $n\le2x^{9/4}$. The admissible sets satisfy the stated bounds by \cite[Definition 6.1(D3)--(D4), Lemma 5.18 and Propositions 5.17 and 5.20]{Adriazola}. Those conditions include the orbit restrictions on $T$ needed in the lattice argument. The chain-record constants depend on $\psi,\varepsilon,J$. Since $J$ is fixed once $\psi,\varepsilon$ are fixed, the threshold and those constants are uniform in the window and its points.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 151;

UPDATE proofs SET body_tex = 'The \hyperref[Y22K]{chain-record hypothesis} and \ref{C4S2} supply the record satisfying the two finite-place estimates of \cite[Definition 18.9(K1)]{Adriazola} in \ref{8JV2}. The bound \ref{8JU8} follows from the Selmer theorem \ref{Y22J}. The comparison in \ref{8JUA} uses these estimates.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 161;

UPDATE proofs SET body_tex = 'The size inequality in \ref{8JV2} is \cite[Definition 18.9(K4)]{Adriazola} for the record supplied by \ref{C4S2} under the \hyperref[Y22K]{chain-record hypothesis}. The comparison in \ref{8JUA} follows \cite[Section 3.1, (A2)--(A7)]{Adriazola}, with the main-term cancellation written in \ref{8JUC}. The total error is bounded in \cite[Section 18.6, Theorem A(ii)]{Adriazola}.

The appendix result \ref{KC28} shows how a lower bound of this kind for a mean slope is proved.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 162;

UPDATE proofs SET body_tex = 'The arithmetic argument is outlined in \ref{8JV5} under the \hyperref[Y22K]{chain-record hypothesis}, with $\varepsilon_0(\psi)$ as in \ref{C4S2}. Apply \ref{8JUF} with requested lower bound $\max(Y_0,x_{\rm aux}(\psi,\varepsilon))$. Its data meet \ref{8JU7} and \ref{8JVE} at each point, and its bound $20x^{1/2+61\varepsilon/8}$ is at most $20x^{1/2+\eta}$ since $x\ge3$.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 135;

UPDATE proofs SET body_tex = 'Take $e(x)=\lceil(2+8\varepsilon)\ln x/\ln2\rceil$ for $x\ge1$ and use the constants $J,X_0$ of \ref{Y22J}. The prime choices in the proof of \cite[Proposition 18.4]{Adriazola} give a \hyperref[S2C2]{window pair} at every sufficiently large scale $X^{1/J}$. For each such real $X\ge X_0$, take $x$ to be the left endpoint of the window supplied by \ref{Y22J} and denote the pair by $(q_x,d_x)$. Then $x\ge X^{1/J}$ tends to infinity. For $E=E(\psi,e(x),q_x,d_x)$, a prime $\ell$ in the sum is prime to the cyclotomic modulus in \ref{S2C2}. The injection in \ref{S2BA} gives finiteness and
\begin{alignat*}{2}
\ln |S_{\ell,r}(\Q)|&\le\ln|S_{\ell,r}(E)| &&\qquad\text{by restriction},\\
&=(\ln\ell)\operatorname{length}_{\Z_\ell} S_{\ell,r}(E) &&\qquad\text{by \ref{S2B8}}.
\end{alignat*}
The required finite sum is bounded by the full sum in \ref{Y22J}. By the argument in \ref{S2B8}, only finitely many of the factors of $P(T)$ differ from $1$. Thus, for $P(T)>1$,
$$
\ln P(T)\le\exp(\tfrac12x^\varepsilon),\qquad
\ln\ln P(T)\le\tfrac12x^\varepsilon\le\tfrac12(T+1)^{\varepsilon/401}.
$$
For a prescribed $\delta>0$, choose $0<\varepsilon<\min(1/52,401\delta)$. The last bound is at most $T^\delta$ for large $T$.',
  body_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-07 21:30:00', updated_by = 'codex'
WHERE id = 214;

INSERT INTO tags (tag, kind, created_at) VALUES
  ('EC22', 'result', '2026-12-07 21:30:00'),
  ('EC2C', 'result', '2026-12-07 21:30:00'),
  ('EC23', 'result', '2026-12-07 21:30:00'),
  ('EC24', 'result', '2026-12-07 21:30:00'),
  ('EC25', 'result', '2026-12-07 21:30:00'),
  ('EC2B', 'result', '2026-12-07 21:30:00'),
  ('EC26', 'result', '2026-12-07 21:30:00'),
  ('EC27', 'result', '2026-12-07 21:30:00'),
  ('EC28', 'result', '2026-12-07 21:30:00'),
  ('EC29', 'result', '2026-12-07 21:30:00'),
  ('EC2A', 'result', '2026-12-07 21:30:00');

INSERT INTO aliases (alias, tag, created_at) VALUES
  ('legendre-symbol', 'EC22', '2026-12-07 21:30:00'),
  ('kronecker-weber-theorem', 'EC2C', '2026-12-07 21:30:00'),
  ('abelian-field-conductor', 'EC23', '2026-12-07 21:30:00'),
  ('legendre-symbol-and-conductor-example', 'EC24', '2026-12-07 21:30:00'),
  ('generalized-bernoulli-numbers', 'EC25', '2026-12-07 21:30:00'),
  ('bernoulli-number-modulo-three-example', 'EC2B', '2026-12-07 21:30:00'),
  ('stickelberger-annihilation', 'EC26', '2026-12-07 21:30:00'),
  ('cyclotomic-main-conjecture-finite-level', 'EC27', '2026-12-07 21:30:00'),
  ('kolyvagin-gauss-sums', 'EC28', '2026-12-07 21:30:00'),
  ('perfect-and-nonperfect-binary-forms', 'EC29', '2026-12-07 21:30:00'),
  ('voronoi-cells-of-perfect-forms', 'EC2A', '2026-12-07 21:30:00');

WITH new_results (tag, section_id, position, type, listed, title, statement_tex) AS (VALUES
  ('EC22', 139, 1, 'definition', 0, 'The Legendre symbol', 'Let $q$ be an odd prime. The Legendre symbol $\left(\frac{\cdot}{q}\right)\colon\Z\longrightarrow\{0,1,-1\}$ is given, for $a\in\Z$, by
\begin{align*}
\left(\frac aq\right)&=0 && q\mid a,\\
\left(\frac aq\right)&=1 && q\nmid a\text{ and }b^2\equiv a\pmod q\text{ for some }b\in\Z,\\
\left(\frac aq\right)&=-1 && q\nmid a\text{ and }b^2\not\equiv a\pmod q\text{ for every }b\in\Z.
\end{align*}'),
  ('EC2C', 139, 2, 'theorem', 0, 'The Kronecker–Weber theorem', 'Let $E/\Q$ be a finite abelian extension in $\C$. There is an integer $m\ge1$ with
$$
E\subseteq\Q(\mu_m),\qquad \mu_m=\left\{z\in\C\;\middle|\;z^m=1\right\}.
$$
See \cite[Chapter 14]{WashingtonCyclotomic}.'),
  ('EC23', 139, 3, 'definition', 0, 'The conductor of an abelian field', 'For a finite abelian extension $E/\Q$ in $\C$, use the cyclotomic fields of the \hyperref[EC2C]{Kronecker--Weber theorem}. The conductor is
$$
\operatorname{cond}(E)=\min\left\{m\in\Z_{\ge1}\;\middle|\;E\subseteq\Q(\mu_m)\right\}.
$$'),
  ('EC24', 139, 5, 'example', 1, 'The quadratic character modulo three', 'Modulo $3$, both units have square $1$. Thus the \hyperref[EC22]{Legendre symbol} has values
$$
\left(\frac{0}{3}\right)=0,\qquad
\left(\frac{1}{3}\right)=1,\qquad
\left(\frac{2}{3}\right)=-1.
$$
The kernel of the symbol on $(\Z/3\Z)^\times$ is $\{1\}$. Its fixed field in $\Q(\mu_3)$ is the full quadratic field $\Q(\mu_3)$, with \hyperref[EC23]{conductor} $3$ because $\Q(\mu_1)=\Q(\mu_2)=\Q$.'),
  ('EC25', 139, 11, 'definition', 0, 'Generalized Bernoulli numbers', 'Let $K$ be a field of characteristic zero, $f\ge1$ an integer and $\chi\colon(\Z/f\Z)^\times\longrightarrow K^\times$ a Dirichlet character modulo $f$, extended periodically to $\Z$ and by zero on nonunits. For integers $n\ge0$, the generalized Bernoulli numbers $B_{n,\chi}\in K$ are given by the formal power series
$$
\sum_{a=1}^{f}\chi(a)\frac{te^{at}}{e^{ft}-1}
=\sum_{n\ge0}B_{n,\chi}\frac{t^n}{n!}.
$$
For each integer $j\ge1$ the ordinary even Bernoulli number is $B_{2j}=B_{2j,\mathbf{1}}$, with $\mathbf{1}$ the trivial character modulo $1$. See \cite[Chapters 4 and 5]{WashingtonCyclotomic}.'),
  ('EC2B', 139, 12, 'example', 0, 'A Bernoulli number for the character modulo three', 'For $\chi(a)=\left(\frac a3\right)$ of \ref{EC24}, the series defining the \hyperref[EC25]{generalized Bernoulli numbers} starts with
$$
\frac{t(e^t-e^{2t})}{e^{3t}-1}=-\tfrac13 t+O(t^2),
\qquad B_{0,\chi}=0,\quad B_{1,\chi}=-\tfrac13.
$$'),
  ('EC26', 139, 13, 'theorem', 1, 'Stickelberger''s theorem', 'Let $m\ge2$ be an integer, $F=\Q(\mu_m)$ and $G=\operatorname{Gal}(F/\Q)$. For integers $a$ prime to $m$ let $\sigma_a\in G$ act by $\sigma_a(\zeta)=\zeta^a$ on $\mu_m$. Define the Stickelberger element $\theta_m$ and the Stickelberger ideal $I_m$ by
\begin{align*}
\theta_m&=\frac1m\sum_{\substack{1\le a\le m\\(a,m)=1}}a\,\sigma_a^{-1}\in\Q[G],\\
I_m&=\Z[G]\cap\theta_m\Z[G].
\end{align*}
For the \hyperref[S2BE]{ideal class group} $\operatorname{Cl}(F)$, Stickelberger''s theorem gives
$$
I_m\cdot\operatorname{Cl}(F)=0.
$$
See \cite[Chapters 6 and 15]{WashingtonCyclotomic}.'),
  ('EC27', 139, 14, 'theorem', 1, 'Finite-level consequence of the cyclotomic Main Conjecture', 'Let $\ell$ be an odd prime and $k$ an even integer with $2\le k\le\ell-3$. Use the eigenspaces of \ref{S2BE}, so $\sigma_a$ acts on $A_\ell(\omega^{1-k})$ by $\omega(a)^{1-k}$. Use the \hyperref[EC25]{generalized Bernoulli number} of the inverse character $\omega^{k-1}$ modulo $\ell$, with values in $\Q_\ell$. The finite-level formula from the Main Conjecture of \cite{MazurWiles} is
$$
|A_\ell(\omega^{1-k})|=|B_{1,\omega^{k-1}}|_\ell^{-1},
$$
where $|\ell|_\ell=\ell^{-1}$. With the ordinary even Bernoulli number $B_k$ of \ref{EC25}, one has
$$
B_{1,\omega^{k-1}}\equiv\frac{B_k}{k}\pmod{\ell\Z_\ell}.
$$
In particular $A_\ell(\omega^{1-k})\ne0$ if and only if $B_k/k\in\ell\Z_\ell$. See \cite[Chapters 6, 13 and 15]{WashingtonCyclotomic}.'),
  ('EC28', 139, 15, 'remark', 1, 'Euler systems and Kolyvagin''s Gauss sums', 'A Gauss sum over a finite field $\mathbb F$ has the form
$$
\tau(\lambda,\rho)=\sum_{u\in\mathbb F^\times}\lambda(u)\rho(u),
\qquad
\lambda\colon\mathbb F^\times\longrightarrow\C^\times,\quad
\rho\colon(\mathbb F,+)\longrightarrow\C^\times,
$$
with multiplicative character $\lambda$ and additive character $\rho$. For the character modulo $3$ of \ref{EC24} and $\rho(u)=\exp(2\pi i u/3)$ on $\Z/3\Z$, the sum is $\exp(2\pi i/3)-\exp(4\pi i/3)$.

An Euler system uses classes over varying fields linked by norm relations. For the cyclotomic elements $u_n=1-\zeta_n$, take an integer $n\ge3$, a prime $p\nmid n$ and primitive roots with $\zeta_{np}^{p}=\zeta_n$. An example of a norm relation is
$$
\operatorname{N}_{\Q(\mu_{np})/\Q(\mu_n)}(u_{np})
=\frac{u_n}{\sigma_p^{-1}(u_n)},
$$
where $\sigma_p$ acts by $\zeta_n\mapsto\zeta_n^p$. Kolyvagin derives relations on ideal classes from such systems. Washington presents Rubin''s proof of the cyclotomic Main Conjecture using cyclotomic units \cite[Chapter 15]{WashingtonCyclotomic}. For the minus bound of \ref{S2C6}, the route described in \cite[after Theorem 17.12]{Adriazola} uses Kolyvagin''s system built from Gauss sums together with \ref{EC26}.'),
  ('EC29', 140, 4, 'example', 1, 'A perfect form and a non-perfect form in dimension two', 'In the notation of \ref{S2D4}, for $Q(x,y)=x^2+xy+y^2$ we have
$$
\min Q=1,\qquad S(Q)=\{\pm(1,0),\,\pm(0,1),\,\pm(1,-1)\}.
$$
The equations for $Q''(x,y)=ax^2+bxy+cy^2$ on $S(Q)$ are
$$
a=1,\qquad c=1,\qquad a-b+c=1.
$$
They give $b=1$, so $Q$ is perfect.

For $Q_0(x,y)=x^2+y^2$ we have $\min Q_0=1$ and $S(Q_0)=\{\pm(1,0),\,\pm(0,1)\}$. The equations are $a=c=1$. Every form $x^2+bxy+y^2$ with $|b|<1$ has minimum $1$ and these same minimal vectors. Indeed, for nonzero integers $x,y$ its value is at least $(1-|b|/2)(x^2+y^2)>1$. Thus $Q_0$ is not perfect.'),
  ('EC2A', 140, 5, 'definition', 0, 'Voronoi cells and equivalence of forms', 'Let $d\ge1$ be an integer and $Q$ a \hyperref[S2D4]{perfect form} on $\R^d$. The cone of $Q$ in Voronoi''s decomposition is
$$
\left\{\sum_{v\in S(Q)}t_v vv^{\mathsf T}\;\middle|\;t_v\in\R_{\ge0}\text{ for }v\in S(Q)\right\}.
$$
The cones and their faces give the Voronoi cells up to positive scaling. For counting perfect forms, two forms $Q,Q''$ are equivalent if
$$
Q''(x)=uQ(Ax)\quad(x\in\R^d)
\qquad\text{for some }u\in\R_{>0},\ A\in\operatorname{GL}_d(\Z).
$$
See \cite{VanWoerden}.')
)
INSERT INTO results (id, tag, section_id, position, type, listed, title, statement_tex, statement_html_cache,
  created_at, updated_at, created_by, updated_by)
SELECT (SELECT MAX(last_id) FROM (
    SELECT COALESCE(MAX(id), 0) AS last_id FROM results
    UNION ALL SELECT COALESCE(MAX(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'result'
  )) + ROW_NUMBER() OVER (ORDER BY section_id, position),
  tag, section_id, position, type, listed, title, statement_tex, NULL, '2026-12-07 21:30:00', '2026-12-07 21:30:00', 'codex', 'codex'
FROM new_results;

INSERT INTO proofs (id, result_id, position, body_tex, body_html_cache, status, generated_by,
  created_at, updated_at, created_by, updated_by)
VALUES ((SELECT MAX(last_id) FROM (
    SELECT COALESCE(MAX(id), 0) AS last_id FROM proofs
    UNION ALL SELECT COALESCE(MAX(CAST(entity_key AS INTEGER)), 0) FROM revisions WHERE entity = 'proof'
  )) + 1, (SELECT id FROM results WHERE tag = 'Y22J'), 1, 'The proof is the formal proof of \cite[Theorem 6.4]{LeanBlueprint}. Chapter 6, \ref{S227}, traces the proof in Lean and explains the identification with the displayed bound in \ref{S2E4}.', NULL, 'ai_generated', 'gpt',
  '2026-12-07 21:30:00', '2026-12-07 21:30:00', 'codex', 'codex');

DELETE FROM refs WHERE (source_result_id = 127 AND source_proof_id IS NULL) OR (source_result_id = 345 AND source_proof_id IS NULL) OR (source_result_id = 351 AND source_proof_id IS NULL) OR (source_result_id = 355 AND source_proof_id IS NULL) OR (source_result_id = 356 AND source_proof_id IS NULL) OR (source_result_id = 306 AND source_proof_id IS NULL) OR (source_result_id = 307 AND source_proof_id IS NULL) OR (source_result_id = 199 AND source_proof_id IS NULL) OR (source_result_id = 200 AND source_proof_id IS NULL) OR (source_result_id = 186 AND source_proof_id IS NULL) OR (source_result_id = 308 AND source_proof_id IS NULL) OR (source_result_id = 210 AND source_proof_id IS NULL) OR (source_result_id = 311 AND source_proof_id IS NULL) OR (source_result_id = 358 AND source_proof_id IS NULL) OR (source_result_id = 362 AND source_proof_id IS NULL) OR (source_result_id = 367 AND source_proof_id IS NULL) OR (source_result_id = 127 AND source_proof_id IS 113) OR (source_result_id = 186 AND source_proof_id IS 151) OR (source_result_id = 210 AND source_proof_id IS 161) OR (source_result_id = 211 AND source_proof_id IS 162) OR (source_result_id = 164 AND source_proof_id IS 135) OR (source_result_id = 358 AND source_proof_id IS 214);

INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES
  (127, NULL, 'C4S2'),
  (127, NULL, 'S2C2'),
  (127, NULL, 'S2B4'),
  (127, NULL, 'EA22'),
  (127, NULL, 'S2B5'),
  (127, NULL, 'S2B3'),
  (345, NULL, 'EC22'),
  (345, NULL, 'EC23'),
  (351, NULL, 'S2C6'),
  (351, NULL, 'EC26'),
  (351, NULL, 'EC27'),
  (351, NULL, 'EC25'),
  (351, NULL, 'EC2B'),
  (351, NULL, 'EC28'),
  (356, NULL, 'EC2A'),
  (306, NULL, 'S2C2'),
  (306, NULL, '8JVP'),
  (306, NULL, 'EA22'),
  (307, NULL, '8JV2'),
  (307, NULL, 'C4W2'),
  (199, NULL, 'Y22K'),
  (200, NULL, 'Y22J'),
  (200, NULL, 'Y22K'),
  (200, NULL, 'PRB8'),
  (200, NULL, 'C4S2'),
  (200, NULL, '8JV5'),
  (200, NULL, '8JVG'),
  (200, NULL, '8JVJ'),
  (200, NULL, '8JK2'),
  (200, NULL, '8JR6'),
  (200, NULL, '8JUF'),
  (186, NULL, 'Y22K'),
  (186, NULL, 'PRB8'),
  (186, NULL, '8JU7'),
  (186, NULL, '8JVE'),
  (186, NULL, '8JU8'),
  (186, NULL, '8JV2'),
  (308, NULL, 'Q7MP'),
  (308, NULL, 'Q7MR'),
  (308, NULL, 'F22A'),
  (308, NULL, 'Y22N'),
  (308, NULL, 'Y22P'),
  (308, NULL, '8JUC'),
  (308, NULL, 'Y22Q'),
  (308, NULL, '8JUA'),
  (308, NULL, 'Y22K'),
  (308, NULL, 'PRB8'),
  (210, NULL, 'Y22K'),
  (210, NULL, 'PRB8'),
  (210, NULL, 'Q7MN'),
  (210, NULL, '8JUA'),
  (210, NULL, '8JV2'),
  (311, NULL, 'Y22N'),
  (311, NULL, '8JUC'),
  (311, NULL, '8JV2'),
  (311, NULL, '8JVK'),
  (311, NULL, '8JUB'),
  (311, NULL, '8JU8'),
  (311, NULL, 'Y22J'),
  (358, NULL, 'S2D6'),
  (362, NULL, 'Y22J'),
  (362, NULL, 'S2B6'),
  (362, NULL, '8JU8'),
  (362, NULL, 'C4S2'),
  (367, NULL, 'Y22J'),
  (367, NULL, 'S2C7'),
  (367, NULL, 'S2E5'),
  (127, 113, 'C4S2'),
  (127, 113, 'Y22J'),
  (127, 113, 'S2E4'),
  (186, 151, 'Y22J'),
  (186, 151, '8JU7'),
  (210, 161, 'Y22K'),
  (210, 161, 'C4S2'),
  (210, 161, '8JV2'),
  (210, 161, '8JU8'),
  (210, 161, 'Y22J'),
  (210, 161, '8JUA'),
  (211, 162, '8JV2'),
  (211, 162, 'C4S2'),
  (211, 162, 'Y22K'),
  (211, 162, '8JUA'),
  (211, 162, '8JUC'),
  (211, 162, 'KC28'),
  (164, 135, '8JV5'),
  (164, 135, 'Y22K'),
  (164, 135, 'C4S2'),
  (164, 135, '8JUF'),
  (164, 135, '8JU7'),
  (164, 135, '8JVE'),
  (358, 214, 'Y22J'),
  (358, 214, 'S2C2'),
  (358, 214, 'S2BA'),
  (358, 214, 'S2B8'),
  ((SELECT id FROM results WHERE tag = 'EC23'), NULL, 'EC2C'),
  ((SELECT id FROM results WHERE tag = 'EC24'), NULL, 'EC22'),
  ((SELECT id FROM results WHERE tag = 'EC24'), NULL, 'EC23'),
  ((SELECT id FROM results WHERE tag = 'EC2B'), NULL, 'EC24'),
  ((SELECT id FROM results WHERE tag = 'EC2B'), NULL, 'EC25'),
  ((SELECT id FROM results WHERE tag = 'EC26'), NULL, 'S2BE'),
  ((SELECT id FROM results WHERE tag = 'EC27'), NULL, 'S2BE'),
  ((SELECT id FROM results WHERE tag = 'EC27'), NULL, 'EC25'),
  ((SELECT id FROM results WHERE tag = 'EC28'), NULL, 'EC24'),
  ((SELECT id FROM results WHERE tag = 'EC28'), NULL, 'S2C6'),
  ((SELECT id FROM results WHERE tag = 'EC28'), NULL, 'EC26'),
  ((SELECT id FROM results WHERE tag = 'EC29'), NULL, 'S2D4'),
  ((SELECT id FROM results WHERE tag = 'EC2A'), NULL, 'S2D4'),
  ((SELECT id FROM results WHERE tag = 'Y22J'), (SELECT id FROM proofs WHERE result_id = (SELECT id FROM results WHERE tag = 'Y22J') AND position = 1), 'S227'),
  ((SELECT id FROM results WHERE tag = 'Y22J'), (SELECT id FROM proofs WHERE result_id = (SELECT id FROM results WHERE tag = 'Y22J') AND position = 1), 'S2E4');

INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'section', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('tag', r.tag, 'kind', r.kind, 'title', r.title, 'intro_tex', r.intro_tex, 'parent_id', r.parent_id, 'position', r.position, 'appendix', r.appendix), 'codex', '2026-12-07 21:30:00'
FROM sections r WHERE r.id IN (106, 111, 121);

INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))), 'codex', '2026-12-07 21:30:00'
FROM results r WHERE r.id IN (127, 345, 351, 355, 356, 306, 307, 199, 200, 186, 308, 210, 311, 358, 362, 367, 346, 347, 348, 349, 350, 352, 357, 359);

INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('result_id', r.result_id, 'body_tex', r.body_tex, 'status', r.status, 'generated_by', r.generated_by, 'generator_detail', r.generator_detail, 'reviewed_by', r.reviewed_by, 'review_notes', r.review_notes, 'position', r.position, 'understanding', r.understanding), 'codex', '2026-12-07 21:30:00'
FROM proofs r WHERE r.id IN (113, 151, 161, 162, 135, 214);

INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position, 'listed', r.listed, 'understanding', r.understanding, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))), 'codex', '2026-12-07 21:30:00'
FROM results r WHERE r.tag IN ('EC22', 'EC2C', 'EC23', 'EC24', 'EC25', 'EC2B', 'EC26', 'EC27', 'EC28', 'EC29', 'EC2A');

INSERT INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'proof', CAST(r.id AS TEXT), r.revision, 'fix-remarks-B-2026-12-07b',
  json_object('result_id', r.result_id, 'body_tex', r.body_tex, 'status', r.status, 'generated_by', r.generated_by, 'generator_detail', r.generator_detail, 'reviewed_by', r.reviewed_by, 'review_notes', r.review_notes, 'position', r.position, 'understanding', r.understanding), 'codex', '2026-12-07 21:30:00'
FROM proofs r WHERE r.id = (SELECT id FROM proofs WHERE result_id = (SELECT id FROM results WHERE tag = 'Y22J') AND position = 1);
