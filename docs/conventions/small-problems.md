# Writing conventions for Small problems

- The site is split into books. The book "Small problems" holds one-chapter problems: each chapter treats one problem.
  A larger problem gets its own book (for example "Schanuel's conjecture"): its first chapter is the Motivation and
  statement, each later chapter is one step of the proof, and the last chapter holds references and open points.
  The structure below then applies to the book as a whole. Numbering restarts in each book; a `\ref` to another book
  shows the book's short title.
- In a one-chapter problem: Start with Motivation, which states the problem and where it comes from. Introduce the setting and notation, then give the main results with proofs and place examples right after the results they illustrate. Follow with references and comments explaining how the proof here differs from the literature. End with open points.
- Put tools used by several chapters in appendix chapters.
- Work over $\mathbb C$ unless a chapter says otherwise.
- Write $d$ for the degree of a map or cover. Keep $n$ for the dimension of an abelian variety. (SP #107)
- On an elliptic curve or abelian variety, write the group law as $x+y$, $x-y$, $mx$, and $[m]$ for the map
  $x\mapsto mx$; never $\oplus$, which reads as a direct sum. Write divisors on it with brackets, $[x]-[0]$,
  $\mathcal O_E([0])$. On a curve without a group law, a sum of points is a divisor. (SP #104)
- Name a special projective bundle after its vector bundle, $\mathbb P\mathcal V$, with $X$ as its abbreviation
  within a chapter. Do not use a bare $S$ for a special surface. (SP #103)
