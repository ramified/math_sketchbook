# Writing conventions (all books)

Book-specific notation lives in `docs/conventions/<book>.md`.

Every new task spec must require following this file.

## Definitions and statements

- State definitions and claims directly. Put explanations, motivation, and proofs in their own results. If a definition needs a claim such as convergence or well-definedness, state it briefly and link the relevant words to an unlisted lemma with `\hyperref[TAG]{converges absolutely}`.
- Define notions before using them. For instance, give the Mellin transform its own definition before the first lemma that uses it. Link auxiliary notions such as absolute integrability to an unlisted definition where they are used.
- Give each claim its own proof. Split independent claims into separate results or into parts (i), (ii), etc., with a corresponding proof paragraph for each part. Group a claim and its immediate consequence in the same part.
- In a statement with parts, start each item with a short bold heading naming what the part gives: `\item[(i)] \textbf{Self-intersections and the special fibre.} …`, ending in a period inside the braces. The site shows a statement's headings as its overview and lets the reader open one part at a time, in step with the proof's parts. (Editor, 2026-12-04.)
- When a statement needs more than a sentence or two of notation before its first claim, put that notation in its own unlisted Definition ("Setup for …") and open the statement with "Use the notation of \ref{TAG}." (Editor, 2026-12-04.)
- Keep a statement to its claims. Move figures to the Example or Remark directly after it, replace explanations such as "Here $e(X)$ is …" by a link to an unlisted definition, and turn pointers such as "(see \ref{TAG})" into a Remark. (Editor, 2026-12-04.)
- Split a statement into several results when it has more than four parts or when one part would be cited on its own. Keep a part with its immediate consequence. (Editor, 2026-12-04.)
- Identify the type of each quantified variable. State quantifiers before the display with their dependencies visible. For example, write that there is a real $\sigma_0$ such that for every $\sigma\ge\sigma_0$ there are $C>0$ and an infinite set $K$ with the displayed property for every $k\in K$ and $\tau\in\mathbb R$.
- Leave evident continuity, measurability, and local integrability implicit.
- Give citable motivation its own listed Motivation result. Link illustrative examples from the results they illustrate and make those examples unlisted. When an example advances the section's main computation, it can be listed.
- Place an example directly after the result it illustrates, not at the end of the section: examples are easier to digest than the lemmas and theorems around them, so readers should meet them right away. (Editor, 2026-11-29.)
- Make an example listed, so it has its own label, when it is essential for understanding a theorem, for example one showing that a hypothesis or the converse fails. Do not hide such an example behind a link on a few words. (Editor, 2026-11-29.)
- Order a section around its computation. Give the general definition, apply it to the objects under study, define the notation needed to read off the answer, and state the result for each object in corresponding parts. Keep unrelated definitions separate. Link an unlisted technical lemma at the exact step that uses it.

## Proofs, estimates, and figures

- Keep short proofs focused on the estimate or identity that does the work and the resulting formula. Omit routine bookkeeping and closing sentences that merely restate the claim. Lemma `8JS3` is a model.
- Begin each numbered proof part in a new paragraph with `\emph{(i)}`, `\emph{(ii)}`, etc., corresponding to the statement's `\item[(i)]`, `\item[(ii)]`, etc. The site's part picker uses those labels.
- Open a long proof with an Idea paragraph, followed by short named steps. Use `\emph{(1)} \textbf{One sentence giving the idea of the step.}` followed by the details. Explain where each key hypothesis is used.
- Keep each step on the main line of the argument. Link routine computations or bounds to unlisted lemmas from the words naming the operation they justify, such as differentiating under the integral. When iterating an operation, show the first few cases before the general formula.
- State qualitative parameter conditions in general results and explain what they accomplish. Use explicit quantifiers for existence and dependence. Keep technical numerical estimates in unlisted lemmas and retain numerical constants in the main argument only when the statement forces them.
- Write multistep estimates as aligned chains in `alignat*{2}` or `align*`, with brief justifications in a right column. If a proof uses several estimates, finish with a chain that combines them. For a delicate estimate, define all objects first and explain their choice. Give the estimate in a single `alignat*{2}` chain with one equality or inequality per row and its justification (e.g. `by \ref{TAG}`) in the right column of that row. Only when a justification is too long for the column, put (a), (b), etc. there and give one phrase per label below, with links to unlisted lemmas. Use a right column for these labels and keep displays within the roughly 680 px text column.
- Put explanatory figures in the proof immediately after introducing the objects they depict. Use one SVG per panel, with each panel's function named in the text and in a centered TeX title above the SVG. Use inline fractions in panel titles so they wrap naturally. Proof `8JT2` and its linked lemmas `8JT3` and `8JT4` are models.
- Before saving an edited statement or definition, check for phrases such as “since,” “because,” and “by Lemma,” and for parenthetical explanations. Put any justifications in proofs or linked unlisted lemmas.

## Notation

- Write the empty set as `\varnothing`, never `\emptyset`. (SP #124)
- Write the removal of a subset with `\smallsetminus`, never `\setminus`, which looks like a quotient. (SP #132)
- Write the tangent sheaf as $\mathcal T_X$ and the tangent space at a point as $T_xX$. Write the fibre of a vector
  bundle at a point as $\mathcal E|_t=\mathcal E\otimes k(t)$ and keep $\mathcal E_t$ for the stalk. When a vector space
  is identified with a fibre (a tangent space with the fibre of a pulled-back bundle), write the identification as a
  formula where it is used. (SP #129, #130)
- Use `\ln` for logarithms and `\le` for the slanted inequality. The shared macros map `\le`, `\leq`, `\ge`, and `\geq` to their slanted forms.
- Prefer `align*` for multiline displays and case splits, with conditions in a right column introduced by `&&`.

## Additions recorded 2026-11-26 (from edits made on another machine, 2026-11-25/26)

- Write products with a single-letter factor that can be read as a word with `\cdot`: `o\cdot r`, `k\cdot o+1`, never `or`, `ko+1`. (The user's own manual edit of `8JVA` changed `or` to `o \cdot r`; a later codex pass reverted it and had to be fixed. Do not undo the user's manual edits.)
- Define a map by giving its domain and codomain, on one display row: `c_k\colon\widehat{A/A_0}\longrightarrow(0,1],\qquad \xi\longmapsto\dots`. Do not split a map definition over an `aligned` block. Two short parallel definitions go on one row separated by `\qquad`, e.g. `\lambda_C=\dots,\qquad \mu_C=\dots`.
- Write sets in set-builder form with their ambient set and a middle bar: `\left\{\xi\in\widehat B \;\middle|\; \xi|_{A_0}=1\right\}`.
- Give each introduced quantity its type or range: "for real $z\ge1$, put $\Theta(z)=\dots\in[0,\infty)$", "for $v\in(0,a]$", "for any $u\in A_0$, $t\in T$ and integer $1\le j\le m$". Use "any" in hypotheses ("$A_0$ any subgroup of index $o$").
- Say where every symbol used in a statement comes from: "Use $B,\Phi,f$ from \ref{8JVP} and the data of \ref{8JVQ}". Replace "since …" in proofs by the reference that gives the fact ("by $p_t$ in \ref{8JU9}").
- Keep the target before the observed quantity in comparisons: $|\lambda_C-\mu_C|$, listing $(\lambda_C)_C$ before $(\mu_C)_C$.
- Prefer a general lemma with a parameter over one with a hard-coded constant: state the coset-average lemma for any real $k\ge0$ and apply it "with $k=3$" where needed.
- Split a definition that bundles objects with different roles into separate definitions (e.g. residue groups `8JVC`, quadratic coordinates `8JVP`, prime-power data `8JVQ`).

## Lessons from the editor's remarks (distilled 2026-12-01 from remarks #1–#52)

The nightly remark run appends to this section. Last distilled through editor message id 233 (GRH book) and 343 (Small problems; `ai_remark_messages.id`). Each bullet is a recurring complaint turned into a rule; the remark
numbers are evidence, not required reading; "SP #n" is remark n of the Small problems book.

- **Display the formula, do not describe it.** When a statement or definition specifies a quantity, write it as a
  displayed equation with every symbol defined, not as a sentence like "the sum over classes weighted by the inverse
  order of the automorphism group". Prose is for what the formula means, after it. The same holds in proofs: name
  each object by a symbol and argue with formulas, not with vague words such as "the quotient" (of what?) or "kill";
  an unexplained equality or "in particular" with no visible reason will be questioned. A proof step that invokes a
  property ("the sequence would split", "the composite is a nonzero constant") names the map that has it and
  displays the identity proving it; when a new map has the same source and target as a map already in the text,
  say whether they coincide and, if not, which property of the new one is used. A claim that every object of a
  kind (every automorphism) comes from a construction proves that each one does, by the universal property or
  adjunction that produces it, not only that the construction gives some. Never point with a bare
  "this" or "the symbols in parentheses": name the object. Write every set in set-builder form in a display (a fixed
  field as $\Q(\mu_N)^H$ with $H$ in set form), every list of conditions in a `cases` environment with parallel
  conditions (formulas for different cases of one quantity go into one such display, with the condition on each
  line, so they never look contradictory), and every logical step that the reader must follow ("finitely many summands are nonzero") as a
  displayed inequality. When a step turns an inequality into an equality (the valuation of a sum), say why. A proof
  that passes through several identifications is a displayed chain of isomorphisms, never a paragraph of sentences
  ("X identifies these with Y"). Call a class by its standard symbol ($\xi=c_1(\mathcal O_X(1))$ and where it lives),
  not by words ("the class of the line bundle"). In proofs, prefer displays to inline math: every defining formula
  of an auxiliary map or polynomial, every key identity and every computed value gets its own display; inline math
  is for naming symbols and short conditions. A proof with a long paragraph of inline formulas will be sent back.
  A formula used again later is displayed in full, never as "it is" or "its value is".
  "The last identity gives" is not an explanation: display the computation that gives it.
  Short numerical hypotheses are symbols too: $\deg f=3$ and $\operatorname{char}k\in\{0,p\}$, never "of degree
  three" or "of characteristic zero or $p$".
  Never describe in words how a section or a vector is obtained from a map: name it and define it by its value at
  a point; the name also keeps the following sentences short.
  (#25, #56, #61, #68, #69, #74, #78, #79, #82, #83, #86, #93, #94, #96; SP #29, #41, #43, #51, #69, #81, #82, #91,
  #105, #113, #116, #126, #135, #136)
- **Every term a bachelor student may not know gets an unlisted (hidden) definition linked from the term**, at its
  first use in a statement: Schwartz space, metaplectic group, automorphic form, genus, dual pair, real cutoff and so
  on. This includes the standard tools of the field, which the editor asks for every time: invariants $M^G$,
  inflation–restriction, Shapiro's lemma, the Teichmüller character, the ramification index, the conductor, the
  Legendre symbol, $\ell$-primary parts, generalized Bernoulli numbers, the Hilbert class field, the Artin map and
  the trace of a finite morphism. Once a hidden definition exists, link it again from the first use of its notation
  in every later chapter or setup, not only at the first use in the book (SP #120). A formula about such a tool (a trace of a pullback) needs its one-line reason.
  Never use private jargon such as "auxiliary
  field", "field-existence input" or "archimedean parameter" without a definition, and give every constructed field
  or extension a name. A hidden definition also lets the statement get shorter. When it is a special case of a
  notion defined elsewhere in the book (a ramification index, a twist), say how the two are related and link the
  general one. An explanation given to the editor in a reply must also be written into the book, in the text the
  remark is about or in a remark or introduction linked from it. (#13, #15, #19, #23, #26, #28, #33, #34, #36,
  #37, #40, #41, #49, #57, #62–#65, #70, #71, #73, #80, #81, #88, #95; SP #23, #24, #80)
- **Define every symbol, including decorated variants.** If $u_c$ is defined, $u_{c,x}$ still needs its own
  definition. Say which object an operator applies to (the degree of a bundle, not of its total space). Give the
  range of every variable explicitly ("for every real $x$ in the window $[Y,Y^{3/2}]$", not "at $x$"), and write
  a bound variable inside a condition with its quantifier ("every odd prime $p\le U^{\varepsilon/5}$ divides
  $d+1$"). Use one letter for one object throughout a book: $B$ is the base space (of any bundle, not only a
  curve), so a bundle is never also called $B$; once a symbol is chosen for a kind of object (a section of a bundle),
  change it in every result of the book, not only in the one remarked on. Call a defined notion by its defined
  name, with no extra adjective ("numerator", not "signed numerator"). When two statements about similar objects on
  different spaces look contradictory, say which space each one is about and explain in a remark how one turns into
  the other. Never name a map or object by a phrase such as "the embedding given by $H^0(\omega_C)$" or "the
  canonical model": display the map with source, target and formula in coordinates, then name its image. When an underived functor stands where a
  derived one is natural (a pushforward, a pullback), say what the derived functor is and why its higher terms
  vanish. Keep general letters ($S$, $X$) for general objects and give a special object its own descriptive name.
  Never use one notation for two operations that can meet in one formula (the sum of points in a group and the sum
  of points as a divisor), and never a symbol whose standard meaning is something else ($\oplus$ for a group law
  reads as a direct sum; $\mathcal A_d$ for a space of sections reads as a moduli space of abelian varieties).
  When two invariants happen to be the same number (an arithmetic genus equal to the degree of a cover), give each its
  own symbol and write the equality with its reason; never call one by the letter of the other ("the arithmetic genus
  $d$"). When a map into a group and the elements of the group or of its Lie algebra appear
  together, give the source and target of each. (#66, #78, #91; SP #26, #42, #62, #66, #68, #85, #98, #103, #104,
  #121, #122, #133, #134)
- **General first, then specialize.** State a definition or result in its natural generality (the Picard group of
  any scheme, the length of a module over any ring, the Tate twist $(n)$ for every $n\in\Z$, restriction along any
  finite Galois extension, all cohomology groups of a twist rather than only its global sections) and then
  specialize to the case at hand, and say exactly what the generality is ($\operatorname{Num}$ needs a proper
  scheme over a field). Do not put a very special case inside a general proposition: give it its own listed
  example. If a result is a special case of a general lemma in the book, its proof applies that lemma in a line or
  two, saying what the lemma's data are in this case (which bundle, which basis element is which curve); never
  reprove it. A formula that is a special case of another part of the same result (a self-intersection as the
  case $D_1=D_2$) is not a separate claim: put it as "In particular" after the general formula. Give a general
  construction (a quotient by an involution, a blow-up) its own section, stated with no special geometry of the
  example, so it can cite the literature and apply to other cases (Kummer surfaces), then specialize. When a chapter
  uses several standard constructions, collect them in one section before the special objects and give each the same
  package in the same order: canonical bundles, direct images, Chow groups and cohomology, canonical class (SP #128). This holds
  for standard tools too (derivations and Kähler differentials for any ring map and module, not only for $\C/\Q$):
  go all the way to the textbook generality, not halfway. Give each lemma the largest natural range of its
  parameters (linearity over all algebraic numbers, not only over $\Q$) so that every later use is covered; when a
  later proof needs a case the lemma does not state, generalize that very lemma, so that the proof cites it alone,
  not an auxiliary lemma behind it. If a law fails in the larger range, state the formula that is true there.
  A bundle construction is stated over any smooth base and in any rank, with its Chow groups, cohomology and
  automorphisms, and the special cases follow in a table. A computed dimension is stated for the whole family of
  objects the standard source treats, not only for the one needed. A formula for the members of a family invites
  the question for pairs: give $\operatorname{Hom}$ and $\operatorname{Ext}$ between two members (two twists) too.
  This holds inside the proof of an example too: a computation for one curve (its genus, a basis of its
  differentials) that is an instance of a standard family result becomes a lemma for the family, with a citation,
  and the example applies it. (#58, #59, #67, #72; SP #60, #61, #67, #73–#77, #90, #92, #99, #108, #110, #123)
- **Motivation starts from what the reader already knows at that point of the book.** No forward references to later
  chapters or outside papers in a Motivation result. Before defining an auxiliary object (a weighted count, a gain),
  say in plain words what problem it solves in the estimate; the reader should know why it exists before reading
  it. Introduce an object where it is first used, not sections earlier. Motivate a group given by formulas by the
  structure whose automorphism group it is, with a diagram, before its multiplication law; then define that
  structure in a definition and prove $\operatorname{Aut}(\text{structure})\cong$ the group in a proposition, since a
  motivation alone proves nothing.
  Before a construction given by a list of formulas, say what it produces and which letters determine which object
  of the problem, and derive the conditions the formulas have to meet. Right after it, give a table with the role of every letter, auxiliary ones
  included. The proof of a polynomial identity opens with where the identity comes from: which side is a general
  formula (a determinant, a resultant) and which part is special to the construction.
  (#42, #43, #46, #47; SP #36, #97, #137)
- **Do not prove the trivial, do not compute the stupid.** Omit proofs of routine linear algebra and of evident
  inequalities or continuity. In a toy example that illustrates an idea, the content is the analogy; drop the
  calculation that only verifies it. (#1, #2, #44)
- **Delete what does not earn its place**: empty lemmas, remarks that confuse more than they clarify, auxiliary
  objects (such as a curve) that are never used later, claims in a lemma that a definition already gives, a short
  name introduced for one diagram only, and table entries that only rewrite a given object in a more complicated
  way. Ask whether each object appears again. Use the simplest notation ($\ell=[F]$, not $c_1(\mathcal O_X(F))$).
  State the basic relation ($\tau g_c=g_{-c}\tau$), not a derived form of it that says the same in a more
  complicated way. (#18, #45, #52, #84; SP #65, #69, #72, #112)
- **Revisions must get shorter, not longer.** When a standard source proves a step concisely, cite it instead of
  rewriting its argument, and prove only what the source does not state. When reworking a proof after a remark,
  compare its length with the previous version; if it grew, cut. Short never means skipping a key step: every
  step the editor would ask "why?" about is written out. If a proof cannot be both short and complete, the
  statement or the logic is badly designed: move a claim the proof establishes into the statement, define once a
  notion used twice (with a diagram), and restructure the proof into named steps, instead of padding or cutting.
  A proposition whose proof runs over about a screen is split: each step with a statement of its own becomes a
  small lemma before it, and the proposition's proof only combines them. When a value is "forced" or a
  construction "works", say why in one displayed line and add a small example. When steps are done in a certain
  order, say why that order and what the other order gives. Define every phrase of private
  jargon ("a map inducing scalars") where it first appears. When a property checked at one point gives a conclusion
  everywhere, say why one point is enough. (SP #70, #82, #83, #88, #91, #111, #117; editor's instruction of
  2026-12-11)
- **Choose the simplest example that is not trivial**: $2\mathbb Z\subset\mathbb Z$ rather than a rank-two lattice,
  $\mathbb Z[\zeta_3]$ rather than a messier ring; but the first case where the phenomenon is visible, e.g. the
  Teichmüller lift for $\ell=5$ written as a $5$-adic expansion, not $\omega(2)=-1$ for $\ell=3$. (#6, #7, #87)
- **Key concepts and theorems come with non-examples**: an object that fails the definition (a non-saturated
  sublattice), and an example showing the converse or a weakened hypothesis fails. Give these their own listed
  Example result. When a characterization is suspected (saturated $\iff$ torsion-free quotient), state it as a
  remark or give a counterexample. Every new notion (a perfect form, $\operatorname{num}$, $\otimes\Z_\ell$) gets a
  toy example a student can check by hand. When a definition depends on a point or a parameter, put a table of
  concrete values right after it, and continue the same examples when a later lemma computes something new for them.
  (#5, #6, #8, #9, #76, #78, #82; SP #95, #96)
- **Worked numbers in full**: when a formula is illustrated numerically, compute every term for one well-chosen
  case in the text and give the remaining cases in a table. A table of the first few terms plus a growth plot helps
  for sequences. Give standard number sequences a reference table of their first values in their definition or a
  listed example right after it (Bernoulli numbers; generalized Bernoulli numbers for the characters modulo $3$
  and $5$), computed exactly by a committed script. A table of a finite family lists every member (all powers of
  a character), not a selection. (#22, #32, #48, #81, #89)
- **Draw it when a picture is cheap**: lattices, number lines of filtrations, theta coefficients as points on
  circles, growth of coefficients. Put objects to be compared in one coordinate system at the same scale, centre the
  origin, and place larger objects higher in a filtration picture. Show arrays of invariants in their usual shape
  (Hodge numbers as a rhombus), also in a general statement with symbolic entries, and put the shapes to be
  compared side by side so that what changes is visible. In a lattice picture every marked class lies on a drawn
  lattice point; if a mark is a projection, draw the projected lattice too and say so in the caption. When the
  picture shows a plane in a lattice of higher rank, say for every drawn cone whether it is the intersection with
  the plane, the projection, or neither, and that the full cone is not the preimage of the drawn one.
  (#10, #20, #24, #48; SP #24, #25, #84, #109)
- **Prove with a chain of commutative diagrams, the editor's own style.** Draw the statement's maps as a diagram
  (spaces in one column, a general point and the marked point in the next columns, `mapsto` arrows). In the proof,
  put each step in its own commutative square (a map, then its differential, then a compatible map), say in one
  line why each square commutes (e.g. $\pi\circ\delta=\pi$ gives $\delta^*\pi^*=\pi^*$), and conclude from the
  squares. Answer in the text the question a reader would ask about each square. (Editor's handwritten proof of
  SP Example 1.1.3, 2026-12-09)
- **Draw diagrams, not ker/coker prose.** Give commutative squares and short exact sequences as `tikzcd` diagrams.
  Show a long exact sequence in full, one row per degree with higher cohomology above lower and the connecting map
  going up, then say which maps are isomorphisms or zero and which spaces they are. Draw a tower of fields
  vertically: a larger field stands above a smaller one, they are joined by plain lines (`\ar[u, no head]`, never
  arrows or hooks), and each line carries the Galois group of the upper field over the lower one. Put a subgroup
  (an inertia group, a kernel) as a side field, its fixed field, joined to the top by a line labelled with the
  subgroup. For the group between a middle field and the top (or bottom) field that no short line joins, never draw
  a long bent line: draw a short horizontal line out of the middle field, to whichever side is free, and write the
  label at the far end of the line, above it for the group of the top over the middle field and below it for the
  group of the middle field over the bottom. Make the line long enough that the label clears the field: run it
  across two columns into an empty cell, e.g. `{} & & E \ar[ll, no head, "G_E"' pos=0.9]` (going left, `'` puts
  the label above). Keep labels short: no stacked sub- and superscripts in a label (introduce a short name such as
  $U^{(r)}$ for $U^{(r)}_{\Q_p}$ in the text first), and look at a screenshot of the rendered diagram before
  finishing. Use `tikzcd` (the site does not render `tikzpicture`). An identity between composites of maps in a
  statement ($f\circ g=h\circ f$) is drawn as a commutative square. (#54, #84; SP #27, #28, #34, #35, #37, #38, #102;
  editor's field diagrams, 2026-12-08)
- **Give abstract objects a concrete model**: e.g. state $M(\mathcal G)\cong\mathbb C^{|\mathcal G|}$ as vector
  spaces instead of describing pointwise operations; say which space ($V$ or $V_\sigma$) an object lives in. Prefer
  a natural, intrinsic description over one that depends on a choice that need not exist, and say what the object
  restricts to on a simple piece (e.g. on a fibre). To identify two objects, prove the isomorphism directly (show
  their "difference" is trivial) rather than only matching invariants. Prove facts about an object defined by a
  universal property (a projective bundle, a representing scheme) from that universal property, not by computing in
  local frames or coordinates. Before writing a long proof, look for the textbook route the editor names (e.g. a
  twist that makes a subbundle trivial, then one fibrewise check) and follow it; a proof that needs a page of
  scheme-theoretic bookkeeping is a sign of the wrong route. Do not explain what the reader already knows
  (intersection numbers, numerical classes): name the object and move on. (#12, #31; SP #53, #56, #69, #70, #71)
- **Keep an order once chosen**: if generators or variables were listed as $w,n,m$, keep that order everywhere. "If it is
  first, it is always first": in a comparison or a list of parallel conditions, the object named first stays first
  in every line, so the reader remembers one pattern ($\min Q=\min Q'$ and $S(Q)\subseteq S(Q')$). (#29, #94)
- **No unexplained numbers in a black box**: state the hypothesis in its natural generality (a fixed $a>0$ with
  $Y^{1-a}\le x\le Y^{1+a}$) rather than with magic constants. Flag a technical bound as technical in its first
  sentence so the reader can skip it. Drop every hypothesis the proof does not use; if a degenerate case (a zero
  degree, an empty set) still satisfies the formula, include it instead of excluding it. (#16, #51; SP #78)
- **Put the idea in the proof, not in the statement.** A statement contains the claim only; the idea paragraph opens
  the proof. (#38)
- **Give maps and bijections as displays**: domain, codomain, then the formula on the next line; write a bijection as
  $A\longleftrightarrow B$ with its map below. Name the objects (line bundles, sections) in formulas. This includes
  characters: $\eta\colon(\Z/N\Z)^\times\to\mathcal O^\times$, never just "a character with values in $\mathcal O$".
  Never write a bare arrow such as $(\Z/N\Z)^\times\to\Gamma$: give the map and say whether it is canonical or a
  choice. (#60, #75, #90; Small problems, 2026-12-02)
- **Do not use the source being learned as a proof.** Write the proof. For any other cited theorem that carries a step,
  state it and sketch why it is true. Never use a standard theorem silently (a rigidity or seesaw argument, a
  descent result, a general degree formula): name it, state it and cite a precise reference where it is used, and
  list the general facts behind a chain of equalities one by one. Every named theorem a remark or proof relies on
  (Poitou–Tate duality, Quillen–Lichtenbaum, the Main Conjecture, Stickelberger, an existence theorem) gets its own
  result with the statement in formulas and a precise citation, before it is used. Say which objects an existence
  theorem produces and which are given in advance. A direct proof replaces a citation only as a proof: keep the source in the
  result's title, e.g. `Lemma (General members of a family) [Author, Proposition 2.12(b)]`. If one result cites two
  sources for two different claims, split it. (#77, #81; Small problems, 2026-12-02; SP #18, #19, #100, #101)
- **Order results by logical dependence.** Basic facts that a result's statement or proof uses (properties of a
  standard object, a cited theorem) come before it, as a proposition stated as a black box with references, never
  as a remark placed after the result that needs them. A remark after a result is only for consequences of it.
  Keep chapters independent: an object another chapter needs (such as a window of scales) gets its own definition
  that can be cited and used as a black box, with what it must satisfy and why it is needed. The standard structure
  of a new object that later proofs use (the short exact sequence of a twist modulo $\ell$) belongs in its
  definition, so proofs cite it instead of restating it. Put a result in the section whose objects it needs: results
  that do not use a section's construction come before that section, in a section of their own if necessary, and an
  auxiliary fact needed only for a construction (a lift, a fixed-point count) goes into the section of that
  construction. (#66, #88; SP #59, #86, #87)
- **Split the key step** into separate lemmas with a short motivation and named proof steps. If one proof part needs
  several steps, or one part is much harder than the other, give it its own lemma. A general fact stated inside a
  proof ("in general, ...") becomes its own hidden proposition before the result, linked from the proof.
  Every lemma that a listed result cites with a plain `\ref` is itself listed: an unlisted result has no number, so
  the citation prints its whole title. Hide only definitions linked from a word with `\hyperref`.
  (Small problems, 2026-12-02; SP #40, #71, #127, #131)
- **Prove "if and only if" in two marked parts**, $\Leftarrow$ and $\Rightarrow$, the easier one first. Open each part
  by saying what is assumed and what must be shown. (SP #30)
- **Proof labels match statement labels**: parts (i), (ii) in the statement are proved under \emph{(i)}, \emph{(ii)},
  in the order of the statement, never under (1), (2); if the proof of (i) needs (iii), reorder the statement. Never
  mix numbered steps with the items: a step shared by several items, or a long chain of steps inside one item, is a
  separate lemma before the result. A statement with several formulas gets one proof paragraph per formula.
  (SP #50, #54, #114, #118)
- **One equality per row** in an aligned chain, each justified in the right column of its own row, e.g.
  `&&\qquad\text{by \ref{TAG}(iii)}`. Do not list the justifications as (a), (b), ... below the display unless one
  is too long for the column. When a proof composes several identifications (a composition of pushforwards, the
  projection formula, a computed direct image, Hom as a tensor), never pack them into prose such as "X and (a)
  give ..."; write one chain from the left-hand side to the answer, applying exactly one named fact per row.
  (SP #46, #49; editor's model proof, 2026-12-08)
- **Collect what moves along a map in one table.** When a section computes pullbacks and pushforwards along
  $f\colon X\to Y$ (line bundles, divisors, canonical sheaves, direct images), end it with one summary display: the
  map drawn vertically on the left with the total space always on top ($X$ over $Y$: a projection points down, a
  section points up, SP #72; the arrow is the map itself, never a functor such as $\rho^*$ drawn upwards), then
  one column per object with the object on $X$ directly above
  its partner on $Y$, the columns grouped under "pullback" and "pushforward". Colour the computed entries
  (`\color{orange}{...}`) so the reader sees at once what was given and what was derived, and name the result behind
  each column right below the display. Use an `array` with `|` between the groups. (Editor's notes on cyclic
  coverings, 2026-12-08)
- **Use the most elementary definition**, without machinery the proof never needs. Say explicitly when a formula is a
  definition. A definition says what the object is, not only a formula it satisfies; a one-line consequence is not a
  definition. Whenever a statement says "there is" or a choice is made, say whether the object is unique. Reserve familiar symbols for their usual meaning and use the
  field's standard ones: $\operatorname{AJ}$ for the Abel–Jacobi map, $\mathcal L$ for a line bundle, and write
  every sheaf or bundle in the same style (calligraphic $\mathcal V$, not plain $V$, next to $\mathcal L$). Never swap
  $\phi$ and $\varphi$; write $\varepsilon$, never $\epsilon$ (the editor's handwriting). Avoid jargon the editor
  dislikes: say "Hodge numbers", never "Hodge diamond".
  (Small problems, 2026-12-02; SP #13, #22, #23, #24, #32, #52, #66, #93, #106)
- **For a new space, give its basic invariants** (for a surface: Hodge numbers, Picard group, intersection matrix,
  Kodaira dimension) and show how each one is computed. A general construction (a quotient, a blow-up) states and
  proves the formula for every invariant, the Hodge numbers included, so that each example only applies it. When the
  answer depends on a group action, the action is the content: give a basis of each space, the action on it and the
  reason for each sign, and keep the formal comparison steps short. Show the invariants of all the spaces in the
  construction side by side, one column per space in the order of the construction (the original, the blow-up, the
  quotient). For a parameter space, describe the natural special loci and their intersections, at least by their
  dimensions, and split them by the natural discrete invariant (genus by genus). For a curve on a surface that comes
  from a map, say which of its invariants the numerical class fixes (arithmetic genus, total delta invariant), how to
  compute the geometric genus from the given data, and where the singular points lie, with one worked example. When
  an invariant has two standard computations, give both if the second one shows the geometry (the genus by
  Riemann–Hurwitz, and by the arithmetic genus of an explicit plane model minus the delta invariants). Say where each hypothesis of a
  theorem is used and whether the result fails without it. Keep a definition intuitive: a condition that only a
  theorem needs (a marked point fixed by an involution) is a hypothesis of that theorem, not part of the name, and
  where this departs from the literature a remark says so. (Small problems, 2026-12-02; SP #44, #47, #84, #88,
  #115, #119, #125)
- **When deleting or retagging a result, fix every reference to it**, and say so in the reply. (SP #5)
