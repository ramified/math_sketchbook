// New GRH appendix C: extensions of nonarchimedean local fields (editor's request, 2026-12-08).
// Content follows the editor's notes "Extension of NA local field" (2022-05-01), parts 1-4.
// Usage: node scripts/gen-appendix-local-fields-2026-12-08.mjs <backup-dir>   (backup from scripts/backup-d1.mjs)
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildMacros, renderTex } from "../src/latex.ts";
import { TAG_ALPHABET } from "../src/tags.ts";

const tex = String.raw;
const backupDir = process.argv[2];
assert.ok(backupDir, "backup directory argument");
const operation = "appendix-local-fields-2026-12-08";
const timestamp = "2026-12-08 12:00:00";
const PREFIX = "NB";

const chapter = {
  title: "Extensions of nonarchimedean local fields",
  intro: tex`This appendix collects standard facts about finite and infinite extensions of a nonarchimedean local field and fixes the notation used for them in these notes. The results are quoted with references; short arguments are given only where they are elementary.`,
};

const sections = [
  {
    title: "Finite extensions",
    intro: tex`A finite extension of a nonarchimedean local field is again one, with a unique extended valuation. We record how valuations, uniformizers and residue fields change, and the two basic kinds of extensions.`,
    results: [
      {
        key: "notation", type: "definition", title: "Nonarchimedean local fields",
        statement: tex`A \emph{nonarchimedean local field} is a field $F$ complete for a discrete valuation $v_F\colon F\to\Z\cup\{\infty\}$, normalized to be surjective, whose residue field is finite. Write
$$
\begin{gathered}
\mathcal O_F=\{x\in F\mid v_F(x)\ge0\},\qquad \mathfrak p_F=\{x\in F\mid v_F(x)\ge1\},\qquad k_F=\mathcal O_F/\mathfrak p_F,\\
q=|k_F|,\qquad p=\operatorname{char}k_F,\qquad \|x\|_F=q^{-v_F(x)},
\end{gathered}
$$
and fix a uniformizer $\pi_F$, so that $v_F(\pi_F)=1$. Write
$$
U_F^{(0)}=\mathcal O_F^\times,\qquad U_F^{(r)}=1+\mathfrak p_F^{\,r}\quad(r\ge1)
$$
for the unit filtration, $F^{\mathrm{sep}}$ for a separable closure of $F$ and $G_F=\operatorname{Gal}(F^{\mathrm{sep}}/F)$. The model cases are $\Q_p$, with $q=p$ and $\pi_F=p$, and $\mathbb F_q((t))$, with $\pi_F=t$.`,
      },
      {
        key: "finite", type: "proposition", title: "Finite extensions",
        statement: tex`Let $F$ be a \hyperref[@notation]{nonarchimedean local field} and $E/F$ a finite extension of degree $n$. Then $E$ is a nonarchimedean local field, $\mathcal O_E$ is the integral closure of $\mathcal O_F$ in $E$, and the valuation $v=v_F$ extends uniquely to $E$, by
$$
v(x)=\frac1n\,v_F\bigl(N_{E/F}(x)\bigr),\qquad \|x\|=\bigl\|N_{E/F}(x)\bigr\|_F^{1/n}\qquad(x\in E).
$$
Define the \emph{ramification index} $e=e(E/F)$ and the \emph{residue degree} $f=f(E/F)$ by
$$
\mathfrak p_F\mathcal O_E=\mathfrak p_E^{\,e},\qquad f=[k_E:k_F].
$$
Then $n=ef$, and valuations and uniformizers compare as follows:
$$
\begin{array}{c|ccc}
E & v_E=e\,v & \pi_E & v(\pi_E)=\tfrac1e\\
\big| & & & \\
F & v_F=v & \pi_F & v(\pi_F)=1
\end{array}
$$
See \cite[Chapter I, \S 4 and Chapter II, \S 2]{SerreLocalFields} and \cite[Chapter II, \S\S 4 and 6]{NeukirchANT}.`,
      },
      {
        key: "kinds", type: "definition", title: "Unramified and tamely ramified extensions",
        statement: tex`A finite extension $E/F$ of \hyperref[@notation]{nonarchimedean local fields}, with $e=e(E/F)$ and $n=[E:F]$ as in \ref{@finite}, is
$$
\begin{aligned}
&\text{unramified} &&\text{if } e=1, &\qquad &\text{totally ramified} &&\text{if } e=n,\\
&\text{tamely ramified} &&\text{if } p\nmid e, &\qquad &\text{wildly ramified} &&\text{if } p\mid e.
\end{aligned}
$$`,
      },
      {
        key: "q7", type: "example", title: "Two quadratic extensions of $\\Q_7$",
        statement: tex`Let $a,b\in\Q_7$ and write $v$ for the valuation of \ref{@finite}.
\begin{itemize}
\item[(i)] \textbf{An unramified extension.} For $E=\Q_7(\sqrt3)$,
\begin{align*}
v(a+b\sqrt3)&=\tfrac12\,v_7(a^2-3b^2) &&\qquad\text{by \ref{@finite}}\\
&=\tfrac12\min\bigl(2v_7(a),2v_7(b)\bigr) &&\qquad 3\text{ is not a square modulo }7\\
&=\min\bigl(v_7(a),v_7(b)\bigr).
\end{align*}
So $e=1$, $f=2$, $\mathcal O_E=\Z_7[\sqrt3]$ and $k_E=\mathbb F_7(\sqrt3)\cong\mathbb F_{49}$.
\item[(ii)] \textbf{A tamely ramified extension.} For $E=\Q_7(\sqrt7)$,
\begin{align*}
v(a+b\sqrt7)&=\tfrac12\,v_7(a^2-7b^2) &&\qquad\text{by \ref{@finite}}\\
&=\tfrac12\min\bigl(2v_7(a),1+2v_7(b)\bigr) &&\qquad\text{the two valuations have different parity}\\
&=\min\bigl(v_7(a),\tfrac12+v_7(b)\bigr).
\end{align*}
So $e=2$, $\pi_E=\sqrt7$, $\mathcal O_E=\Z_7[\sqrt7]$ and $k_E=\mathbb F_7$.
\end{itemize}`,
      },
      {
        key: "eisenstein", type: "proposition", title: "Generators of the ring of integers",
        statement: tex`Let $E/F$ be a finite extension of \hyperref[@notation]{nonarchimedean local fields} of degree $n$.
\begin{itemize}
\item[(i)] \textbf{Monogenic rings of integers.} There is $\alpha\in\mathcal O_E$ with $\mathcal O_E=\mathcal O_F[\alpha]$. In particular $E\cong F[x]/(g)$ for the minimal polynomial $g$ of $\alpha$.
\item[(ii)] \textbf{Totally ramified extensions.} If $E/F$ is \hyperref[@kinds]{totally ramified}, then $\mathcal O_E=\mathcal O_F[\pi_E]$ and the minimal polynomial of $\pi_E$ is an Eisenstein polynomial. Conversely, a root of an Eisenstein polynomial of degree $n$ over $\mathcal O_F$ generates a totally ramified extension of degree $n$ and is a uniformizer of it.
\end{itemize}
See \cite[Chapter III, \S 6, Proposition 12 and Chapter I, \S 6, Propositions 17 and 18]{SerreLocalFields}.`,
      },
      {
        key: "cyclo", type: "example", title: "Cyclotomic extensions of $\\Q_p$",
        statement: tex`Let $n\ge1$ and $m\ge2$ be integers with $p\nmid m$. In $\Q_p(\zeta_{p^n})$ and $\Q_p(\zeta_m)$, with $v$ as in \ref{@finite},
$$
v(1-\zeta_{p^n})=\frac1{\varphi(p^n)},\qquad v(1-\zeta_m)=0.
$$
So $\Q_p(\zeta_{p^n})/\Q_p$ is \hyperref[@kinds]{totally ramified} of degree $\varphi(p^n)$ with uniformizer $1-\zeta_{p^n}$, the extension $\Q_p(\zeta_m)/\Q_p$ is unramified, and
$$
\operatorname{Gal}\bigl(\Q_p(\zeta_{p^n})/\Q_p\bigr)\cong(\Z/p^n\Z)^\times.
$$
In the tower below, the step from $\Q_p$ to $\Q_p(\zeta_p)$ is tamely ramified and every step above it is wildly ramified of degree $p$. The horizontal line at $\Q_p(\zeta_p)$ carries the group of the top field over it, which corresponds to $U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}=(1+p\Z_p)/(1+p^n\Z_p)$ in $(\Z/p^n\Z)^\times=\Z_p^\times/U^{(n)}_{\Q_p}$.
\begin{tikzcd}[column sep=2.6em, row sep=1.8em]
\Q_p(\zeta_{p^n}) & \\
\vdots \ar[u, no head] & \\
\Q_p(\zeta_{p^2}) \ar[u, no head] & \\
\Q_p(\zeta_p) \ar[u, no head, "\Z/p\Z"'] \ar[r, no head, "U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9] & {} \\
\Q_p \ar[u, no head, "(\Z/p\Z)^\times"'] &
\end{tikzcd}
See \cite[Chapter IV, \S 4, Proposition 17]{SerreLocalFields}.`,
      },
    ],
  },
  {
    title: "Profinite integers",
    intro: tex`The Galois groups of the standard infinite extensions are built from profinite completions of $\Z$.`,
    results: [
      {
        key: "zhat", type: "definition", title: "Profinite integers",
        statement: tex`The \emph{profinite integers} are
$$
\widehat\Z=\varprojlim_m\Z/m\Z\cong\prod_{\ell}\Z_\ell,\qquad \widehat\Z^{(p)}=\prod_{\ell\neq p}\Z_\ell,
$$
the products over primes $\ell$, the isomorphism coming from the Chinese remainder theorem. Their unit groups are
$$
\widehat\Z^\times=\prod_\ell\Z_\ell^\times,\qquad \bigl(\widehat\Z^{(p)}\bigr)^\times=\prod_{\ell\neq p}\Z_\ell^\times.
$$`,
      },
      {
        key: "zhathom", type: "lemma", title: "Homomorphisms between profinite integers",
        statement: tex`Let $\ell$ and $m$ be primes and let $p$ be a prime. Continuous homomorphisms satisfy:
\begin{itemize}
\item[(i)] \textbf{Between $\ell$-adic and $m$-adic integers.}
$$
\operatorname{Hom}_{\mathrm{cont}}(\Z_\ell,\Z_m)=\begin{cases}\Z_\ell, & \ell=m,\\ 0, & \ell\neq m.\end{cases}
$$
\item[(ii)] \textbf{Automorphisms.}
$$
\operatorname{Aut}(\Z_p)=\Z_p^\times,\qquad \operatorname{Aut}\bigl(\widehat\Z\bigr)=\widehat\Z^\times,\qquad \operatorname{Aut}\bigl(\widehat\Z^{(p)}\bigr)=\bigl(\widehat\Z^{(p)}\bigr)^\times.
$$
\item[(iii)] \textbf{Rings of integers are profinite.} For a \hyperref[@notation]{nonarchimedean local field} $F$,
$$
\mathcal O_F=\varprojlim_r\mathcal O_F/\mathfrak p_F^{\,r},\qquad \mathcal O_F^\times=\varprojlim_r\bigl(\mathcal O_F/\mathfrak p_F^{\,r}\bigr)^\times.
$$
\end{itemize}`,
        proof: tex`\emph{(i)} Since $\Z$ is dense in $\Z_\ell$, a continuous homomorphism $\phi$ is $x\mapsto ax$ with $a=\phi(1)\in\Z_m$, and every $a$ gives one when $\ell=m$. If $\ell\neq m$, then $\ell$ is a unit in $\Z_m$, so
$$
v_m\bigl(\phi(\ell^k)\bigr)=v_m(\ell^ka)=v_m(a)\qquad(k\ge1),
$$
while $\phi(\ell^k)\to0$ because $\ell^k\to0$ in $\Z_\ell$. Hence $a=0$.

\emph{(ii)} By the same density argument, every continuous endomorphism of $\Z_p$, $\widehat\Z$ or $\widehat\Z^{(p)}$ is multiplication by the image $a$ of $1$, and it is invertible exactly when $a$ is a unit.

\emph{(iii)} The quotients $\mathcal O_F/\mathfrak p_F^{\,r}$ are finite, and $\mathcal O_F$ is complete for the $\mathfrak p_F$-adic topology.`,
      },
    ],
  },
  {
    title: "The big picture",
    intro: tex`Inside a separable closure, the unramified, tamely ramified and abelian extensions of a nonarchimedean local field fit into one diagram, whose steps have explicit Galois groups.`,
    results: [
      {
        key: "standard", type: "definition", title: "The standard extensions",
        statement: tex`Let $F$ be a \hyperref[@notation]{nonarchimedean local field}. Inside $F^{\mathrm{sep}}$, let $F^{\mathrm{ur}}$, $F^{\mathrm{tr}}$ and $F^{\mathrm{ab}}$ be the composita of all finite \hyperref[@kinds]{unramified}, all finite tamely ramified and all finite abelian extensions of $F$. Define the \emph{inertia group} and the \emph{wild inertia group} by
$$
I_F=\operatorname{Gal}\bigl(F^{\mathrm{sep}}/F^{\mathrm{ur}}\bigr),\qquad P_F=\operatorname{Gal}\bigl(F^{\mathrm{sep}}/F^{\mathrm{tr}}\bigr).
$$`,
      },
      {
        key: "galois", type: "theorem", title: "Galois groups of the standard extensions",
        statement: tex`Let $F$ be a \hyperref[@notation]{nonarchimedean local field} with residue field of size $q$ and characteristic $p$. Choose roots of unity $\zeta_m$ and roots $\pi_F^{1/m}$ for $p\nmid m$ compatibly, that is $\zeta_{mm'}^{m'}=\zeta_m$ and $(\pi_F^{1/mm'})^{m'}=\pi_F^{1/m}$. Use the \hyperref[@standard]{standard extensions}.
\begin{itemize}
\item[(i)] \textbf{Unramified extensions.} $F^{\mathrm{ur}}=\bigcup_{p\nmid m}F(\zeta_m)$, and
$$
\operatorname{Gal}\bigl(F^{\mathrm{ur}}/F\bigr)\cong\operatorname{Gal}\bigl(\overline{k_F}/k_F\bigr)\cong\widehat\Z,
$$
topologically generated by the Frobenius $\sigma$, with $\sigma(\zeta_m)=\zeta_m^{\,q}$.
\item[(ii)] \textbf{Tamely ramified extensions.} $F^{\mathrm{tr}}=F^{\mathrm{ur}}\bigl(\pi_F^{1/m}\;\big|\;p\nmid m\bigr)$. The automorphism $\tau$ with $\tau(\pi_F^{1/m})=\zeta_m\pi_F^{1/m}$ fixing $F^{\mathrm{ur}}$, and the lift of $\sigma$ fixing every $\pi_F^{1/m}$, generate
$$
\operatorname{Gal}\bigl(F^{\mathrm{tr}}/F^{\mathrm{ur}}\bigr)=\overline{\langle\tau\rangle}\cong\widehat\Z^{(p)},\qquad
\operatorname{Gal}\bigl(F^{\mathrm{tr}}/F\bigr)\cong\widehat\Z^{(p)}\rtimes\widehat\Z,\qquad \sigma\tau\sigma^{-1}=\tau^{q}.
$$
\item[(iii)] \textbf{Wild inertia.} $P_F$ is a pro-$p$ group, the unique pro-$p$ Sylow subgroup of $I_F$, and there are exact sequences
$$
\begin{gathered}
1\longrightarrow I_F\longrightarrow G_F\longrightarrow\widehat\Z\longrightarrow1,\\
1\longrightarrow P_F\longrightarrow I_F\longrightarrow\widehat\Z^{(p)}\longrightarrow1.
\end{gathered}
$$
\item[(iv)] \textbf{Abelian extensions.} Local class field theory gives an isomorphism $\operatorname{Gal}(F^{\mathrm{ab}}/F)\cong\widehat{F^\times}$ with the profinite completion of $F^\times$, under which
$$
\operatorname{Gal}\bigl(F^{\mathrm{ab}}/F^{\mathrm{ur}}\bigr)\cong\mathcal O_F^\times,\qquad
\operatorname{Gal}\bigl(F^{\mathrm{ab}}/F^{\mathrm{ab}}\cap F^{\mathrm{tr}}\bigr)\cong U_F^{(1)}.
$$
For $F=\Q_p$ the field $\Q_p^{\mathrm{ab}}=\bigcup_m\Q_p(\zeta_m)$ is generated by all roots of unity.
\end{itemize}
See \cite[Chapter III, \S 5 and Chapter IV, \S 2]{SerreLocalFields}, \cite[Section 7.5]{NeukirchSchmidtWingberg} and, for (iv), \cite[Chapter V, \S\S 1 and 6]{NeukirchANT}.`,
      },
      {
        key: "diagram", type: "remark", title: "The field diagram",
        statement: tex`The \hyperref[@standard]{standard extensions} and the groups of \ref{@galois} fit into one diagram. Larger fields stand higher, and each line carries the Galois group of the upper field over the lower one. A horizontal line at a field carries, above it, the group of $F^{\mathrm{sep}}$ over that field and, below it, the group of that field over $F$.
\begin{tikzcd}[column sep=2.6em, row sep=2.2em]
{} & & F^{\mathrm{sep}} & \\
 & F^{\mathrm{ab}}\cdot F^{\mathrm{tr}} \ar[ur, no head] & & \\
 & & F^{\mathrm{tr}} \ar[uu, no head, "P_F"'] \ar[ul, no head, "U_F^{(1)}"'] \ar[r, no head, "\widehat\Z^{(p)}\rtimes\widehat\Z"' pos=0.9] & {} \\
{} & F^{\mathrm{ab}} \ar[uu, no head, "(q-1)\widehat\Z^{(p)}"] \ar[l, no head, "\widehat{F^\times}" pos=0.9] & & \\
 & & F^{\mathrm{ur}} \ar[uu, no head, "\widehat\Z^{(p)}"'] \ar[ul, no head, "\mathcal O_F^\times"'] \ar[r, no head, "I_F" pos=0.9] & {} \\
 & & F \ar[u, no head, "\widehat\Z"'] &
\end{tikzcd}
The label $(q-1)\widehat\Z^{(p)}$ is the subgroup of index $q-1$ in $\operatorname{Gal}(F^{\mathrm{tr}}/F^{\mathrm{ur}})\cong\widehat\Z^{(p)}$ fixing $F^{\mathrm{ab}}\cap F^{\mathrm{tr}}$, since $\operatorname{Gal}(F^{\mathrm{ab}}\cap F^{\mathrm{tr}}/F^{\mathrm{ur}})\cong\mathcal O_F^\times/U_F^{(1)}\cong k_F^\times$ by \ref{@galois}(iv). For $F=\Q_p$ put $q=p$.`,
      },
    ],
  },
  {
    title: "Ramification groups",
    intro: tex`The Galois group of a finite Galois extension acts on the ring of integers, and the congruences it satisfies give a filtration whose quotients are explicit.`,
    results: [
      {
        key: "ramgroups", type: "definition", title: "Ramification groups",
        statement: tex`Let $E/F$ be a finite Galois extension of \hyperref[@notation]{nonarchimedean local fields} and $G=\operatorname{Gal}(E/F)$. Every $\sigma\in G$ preserves $v_E$, hence $\mathcal O_E$ and $\mathfrak p_E$. For an integer $r\ge-1$, the \emph{$r$-th ramification group} is
$$
G_r=\bigl\{\sigma\in G\;\big|\;\sigma(x)\equiv x\bmod\mathfrak p_E^{\,r+1}\text{ for all }x\in\mathcal O_E\bigr\}.
$$
So $G_{-1}=G$; the \emph{inertia group} is $I(E/F)=G_0$ and the \emph{wild inertia group} is $P(E/F)=G_1$.`,
      },
      {
        key: "filtration", type: "proposition", title: "The ramification filtration",
        statement: tex`Let $E/F$ be a finite Galois extension of \hyperref[@notation]{nonarchimedean local fields} with \hyperref[@ramgroups]{ramification groups} $G_r$, and $e=e(E/F)$ as in \ref{@finite}.
\begin{itemize}
\item[(i)] \textbf{Inertia and the residue field.} There is an exact sequence
$$
1\longrightarrow G_0\longrightarrow G\longrightarrow\operatorname{Gal}(k_E/k_F)\longrightarrow1.
$$
\item[(ii)] \textbf{The tame quotient.} The map
$$
G_0/G_1\longrightarrow k_E^\times,\qquad \sigma\longmapsto\frac{\sigma(\pi_E)}{\pi_E}\bmod\mathfrak p_E
$$
is an injective homomorphism. So $G_0/G_1$ is cyclic of order prime to $p$.
\item[(iii)] \textbf{The wild quotients.} For $r\ge1$, the map
$$
G_r/G_{r+1}\longrightarrow\mathfrak p_E^{\,r}/\mathfrak p_E^{\,r+1}\cong k_E,\qquad \sigma\longmapsto\frac{\sigma(\pi_E)}{\pi_E}-1
$$
is an injective homomorphism. So $G_1$ is a $p$-group, the $p$-Sylow subgroup of $G_0$, and $\bigcap_rG_r=1$.
\item[(iv)] \textbf{Totally and tamely ramified extensions.} If $E/F$ is totally ramified and $p\nmid e$, then $G_1=1$ and $G=G_0\cong\mu_e(k_E)$ is cyclic of order $e$.
\end{itemize}
See \cite[Chapter I, \S 7, Proposition 20 and Chapter IV, \S\S 1 and 2]{SerreLocalFields}.`,
      },
      {
        key: "absolute", type: "remark", title: "Ramification groups of the absolute Galois group",
        statement: tex`For finite Galois subextensions $E/F$ of $F^{\mathrm{sep}}/F$, the groups $I(E/F)$ and $P(E/F)$ of \ref{@ramgroups} are the images of $I_F$ and $P_F$ from \ref{@standard}, so
$$
I_F=\varprojlim_E I(E/F),\qquad P_F=\varprojlim_E P(E/F).
$$
The higher groups $G_r$ in the lower numbering are not compatible with passing to quotients, so one cannot take this limit for $r\ge2$. The upper numbering $G^u$ is compatible with quotients and gives a filtration of $G_F$ with
$$
G_F^{0}=I_F,\qquad P_F=\overline{\bigcup_{u>0}G_F^{u}}.
$$
See \cite[Chapter IV, \S 3]{SerreLocalFields}.`,
      },
    ],
  },
];

const bibliography = tex`\bibitem{SerreLocalFields} Jean-Pierre Serre. \emph{Local Fields}. Graduate Texts in Mathematics 67. Springer, 1979.
\bibitem{NeukirchANT} Jürgen Neukirch. \emph{Algebraic Number Theory}. Grundlehren der mathematischen Wissenschaften 322. Springer, 1999.`;

// ---- database work
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
for (const f of ["schema", "data"]) db.exec(readFileSync(`${backupDir}/${f}.sql`, "utf8"));

const snapshots = {
  section: ["tag", "kind", "title", "intro_tex", "parent_id", "position", "appendix"],
  result: ["tag", "type", "title", "statement_tex", "section_id", "position", "listed", "understanding"],
  proof: ["result_id", "body_tex", "status", "generated_by", "generator_detail", "reviewed_by", "review_notes",
    "position", "understanding"],
  setting: ["key", "value"],
};
const sql = (value) => value === null ? "NULL" : typeof value === "number" ? String(value) : `'${value.replaceAll("'", "''")}'`;
const tuple = (values) => `(${values.map(sql).join(", ")})`;
const op = sql(operation);
const ts = sql(timestamp);
const stamp = `${ts}, ${ts}, 'codex'`;

// Tags: PREFIX followed by two alphabet symbols, in order.
assert.equal(db.prepare("SELECT count(*) AS n FROM tags WHERE tag GLOB ?").get(PREFIX + "*").n, 0);
const tagIter = (function* () { for (const a of TAG_ALPHABET) for (const b of TAG_ALPHABET) yield PREFIX + a + b; })();
chapter.tag = tagIter.next().value;
for (const s of sections) s.tag = tagIter.next().value;
const keyTag = {};
for (const s of sections) for (const r of s.results) { r.tag = tagIter.next().value; keyTag[r.key] = r.tag; }
const resolve = (src) => src.replace(/@([a-z0-9]+)/g, (m, k) => { assert.ok(keyTag[k], `unknown key ${k}`); return keyTag[k]; });
for (const s of sections) for (const r of s.results) {
  r.statement = resolve(r.statement);
  if (r.proof) r.proof = resolve(r.proof);
}

const appendixChapters = db.prepare("SELECT tag, position FROM sections WHERE parent_id IS NULL AND appendix = 1 ORDER BY position").all();
const chapterPosition = Math.max(...appendixChapters.map((c) => c.position)) + 1;

const setting = (key) => db.prepare("SELECT * FROM settings WHERE key = ?").get(key);
const { macros, error } = buildMacros(setting("macros").value);
assert.equal(error, undefined);
const bibKeys = new Set([...setting("bibliography").value.matchAll(/\\bibitem\{([^}]+)\}/g)].map((m) => m[1]));
assert.ok(!bibKeys.has("SerreLocalFields") && !bibKeys.has("NeukirchANT"));
const allBib = new Set([...bibKeys, "SerreLocalFields", "NeukirchANT"]);

const newTags = new Set([chapter.tag, ...sections.map((s) => s.tag), ...Object.values(keyTag)]);
const referenced = new Set();
function render(label, source) {
  const { refs, warnings } = renderTex(source, macros);
  assert.deepEqual(warnings, [], label);
  for (const t of refs) referenced.add(t);
  for (const m of source.matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g)) assert.ok(allBib.has(m[1]), `${label}: cite ${m[1]}`);
  return refs;
}
render("chapter title", chapter.title);
render("chapter intro", chapter.intro);
for (const s of sections) { render(`${s.tag} title`, s.title); render(`${s.tag} intro`, s.intro); }
const resultId = (tag) => `(SELECT id FROM results WHERE tag = ${sql(tag)})`;
const proofId = (tag) => `(SELECT id FROM proofs WHERE result_id = ${resultId(tag)} AND position = 1)`;
const refRows = [];
const resultRows = sections.flatMap((s) => s.results.map((r, i) => ({ ...r, section: s.tag, position: i + 1 })));
for (const r of resultRows) {
  render(`${r.tag} title`, r.title);
  for (const t of render(`${r.tag} statement`, r.statement)) refRows.push(`(${resultId(r.tag)}, NULL, ${sql(t)})`);
  if (r.proof) for (const t of render(`${r.tag} proof`, r.proof)) refRows.push(`(${resultId(r.tag)}, ${proofId(r.tag)}, ${sql(t)})`);
}
for (const t of referenced) assert.ok(newTags.has(t), `reference outside the appendix: ${t}`);

function saveHistory(entity, from, baseline = false) {
  const key = entity === "setting" ? "r.key" : "CAST(r.id AS TEXT)";
  const fields = snapshots[entity].map((name) => `${sql(name)}, r.${name}`);
  if (entity === "result") fields.push("'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))");
  return `INSERT${baseline ? " OR IGNORE" : ""} INTO revisions
  (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT '${entity}', ${key}, r.revision, ${op},
  json_object(${fields.join(", ")}), 'codex', ${ts}
FROM ${from};`;
}

const bib = setting("bibliography");
const rebuild = setting("needs_rebuild");
const guard = `INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE
  EXISTS (SELECT 1 FROM tags WHERE tag GLOB '${PREFIX}*')
  OR EXISTS (SELECT 1 FROM sections WHERE parent_id IS NULL AND position = ${chapterPosition})
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'bibliography' AND revision = ${bib.revision})
  OR EXISTS (SELECT 1 FROM revisions WHERE entity = 'setting' AND entity_key = 'bibliography' AND revision > ${bib.revision})
  OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'needs_rebuild' AND value IN ('0', '1'))
  OR EXISTS (SELECT 1 FROM revisions WHERE operation_id = ${op});`;

const writes = [
  `-- ${operation}. Generated by scripts/gen-appendix-local-fields-2026-12-08.mjs from a fresh backup.`,
  guard,
  saveHistory("setting", "settings r WHERE r.key = 'bibliography'", true),
  `INSERT INTO tags (tag, kind, created_at) VALUES\n  ${[
    tuple([chapter.tag, "section", timestamp]),
    ...sections.map(({ tag }) => tuple([tag, "section", timestamp])),
    ...resultRows.map(({ tag }) => tuple([tag, "result", timestamp])),
  ].join(",\n  ")};`,
  `INSERT INTO sections (tag, parent_id, kind, title, intro_tex, position, appendix, created_at, updated_at, updated_by)
VALUES ${tuple([chapter.tag, null, "chapter", chapter.title, chapter.intro, chapterPosition, 1, timestamp, timestamp, "codex"])};`,
  `WITH new_sections(tag, title, intro, position) AS (VALUES\n  ${sections.map(({ tag, title, intro }, i) => tuple([tag, title, intro, i + 1])).join(",\n  ")}
)
INSERT INTO sections (tag, parent_id, kind, title, intro_tex, position, created_at, updated_at, updated_by)
SELECT s.tag, c.id, 'section', s.title, s.intro, s.position, ${stamp}
FROM new_sections s CROSS JOIN sections c WHERE c.tag = ${sql(chapter.tag)};`,
  `WITH new_results(tag, section_tag, position, type, listed, title, statement) AS (VALUES\n  ${resultRows.map((r) =>
    tuple([r.tag, r.section, r.position, r.type, 1, r.title, r.statement])).join(",\n  ")}
)
INSERT INTO results (tag, section_id, position, type, listed, title, statement_tex, created_at, updated_at, updated_by, created_by)
SELECT r.tag, s.id, r.position, r.type, r.listed, r.title, r.statement, ${stamp}, 'codex'
FROM new_results r JOIN sections s ON s.tag = r.section_tag;`,
  `WITH new_proofs(tag, body) AS (VALUES\n  ${resultRows.filter((r) => r.proof).map((r) => tuple([r.tag, r.proof])).join(",\n  ")}
)
INSERT INTO proofs (result_id, position, body_tex, status, generated_by, created_at, updated_at, updated_by, created_by)
SELECT r.id, 1, p.body, 'ai_generated', 'claude', ${stamp}, 'codex'
FROM new_proofs p JOIN results r ON r.tag = p.tag;`,
  `UPDATE settings SET value = value || ${sql(`\n${bibliography}`)}, revision = revision + 1 WHERE key = 'bibliography';`,
  refRows.length ? `INSERT INTO refs (source_result_id, source_proof_id, target_tag) VALUES\n  ${refRows.join(",\n  ")};` : "",
  saveHistory("section", `sections r WHERE r.tag GLOB '${PREFIX}*'`),
  saveHistory("result", `results r WHERE r.tag GLOB '${PREFIX}*'`),
  saveHistory("proof", `proofs r JOIN results p ON p.id = r.result_id WHERE p.tag GLOB '${PREFIX}*'`),
  saveHistory("setting", "settings r WHERE r.key = 'bibliography'"),
  saveHistory("setting", "settings r WHERE r.key = 'needs_rebuild' AND r.value <> '1'", true),
  "UPDATE settings SET value = '1', revision = revision + 1 WHERE key = 'needs_rebuild' AND value <> '1';",
  saveHistory("setting", "settings r WHERE r.key = 'needs_rebuild' AND changes() = 1"),
].filter(Boolean);
const out = `${writes.join("\n\n")}\n`;

// Test on the in-memory copy, then check that a rerun is refused.
db.exec("PRAGMA foreign_keys = ON");
db.exec("BEGIN;\n" + out + "COMMIT;");
assert.equal(db.prepare("SELECT count(*) n FROM sections WHERE tag GLOB ?").get(PREFIX + "*").n, 1 + sections.length);
assert.equal(db.prepare("SELECT count(*) n FROM results WHERE tag GLOB ?").get(PREFIX + "*").n, resultRows.length);
assert.equal(db.prepare("SELECT count(*) n FROM proofs p JOIN results r ON r.id = p.result_id WHERE r.tag GLOB ?").get(PREFIX + "*").n,
  resultRows.filter((r) => r.proof).length);
assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
assert.ok(setting("bibliography").value.includes("\\bibitem{SerreLocalFields}"));
assert.throws(() => db.exec("BEGIN;\n" + out + "COMMIT;"));
if (db.isTransaction) db.exec("ROLLBACK");

writeFileSync(new URL(`./${operation}.sql`, import.meta.url), out);
console.log(`PASS: appendix ${chapter.tag} at position ${chapterPosition}; sections ${sections.map((s) => s.tag).join(" ")}; ` +
  `results ${resultRows.map((r) => r.tag).join(" ")}; ${refRows.length} refs; rerun refused.`);
writeFileSync(new URL(`../private/ea24/appendix-preview.json`, import.meta.url), JSON.stringify(
  resultRows.map((r) => ({ tag: r.tag, title: r.title, html: renderTex(r.statement, macros).html }))));
