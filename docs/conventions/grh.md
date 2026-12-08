# Writing conventions for the GRH notes

## GRH notation

- Write the logarithmic derivative with its argument on both terms. Use `\frac{L'(s,\chi)}{L(s,\chi)}` in displays and `\dfrac{L'(s,\chi)}{L(s,\chi)}` inside cases, arrays, or nested fractions. Use `$L'(s,\chi)/L(s,\chi)$` inline. Put a leading minus outside the quotient, as in `-\frac{L'(s,\chi)}{L(s,\chi)}`. Apply the same rules to `\frac{\zeta'(s)}{\zeta(s)}` and at specific points such as `\frac{L'(1,\chi)}{L(1,\chi)}`. Avoid `\frac{L'}{L}(s,\chi)` and `(L'/L)(1,\chi)`. The inline shorthand `$L'/L$` is allowed when referring to the function itself without evaluating it.
- Write Legendre and Kronecker symbols with the book macro `\legendre{a}{q}` (`\genfrac(){}{}{a}{q}`, fixed-size
  brackets like `\binom`), never `\left(\frac aq\right)`, whose brackets change size with the letters. (#92)
- Reserve $\psi$ for characters and write $\Psi_\chi$ for the generalized Chebyshev function. Use calligraphic letters for family-level objects, pairing $G_\chi$ with $\mathcal G_\psi$ and $H_\chi=\mathcal M G_\chi$ with $\mathcal H_\psi=\mathcal M\mathcal G_\psi$.

- Galois theory of local fields follows the editor's notes (2026-12-08). For a nonarchimedean local field $F$ with
  residue field of size $q$ and characteristic $p$: $F^{\mathrm{sep}}\supset F^{\mathrm{ab}}\cdot F^{\mathrm{tr}}$,
  $F^{\mathrm{tr}}$ (maximal tamely ramified) $\supset F^{\mathrm{ur}}\supset F$, and $F^{\mathrm{ab}}\supset
  F(\zeta_{p^\infty})$. Write $I_F=\operatorname{Gal}(F^{\mathrm{sep}}/F^{\mathrm{ur}})$ for inertia,
  $P_F=\operatorname{Gal}(F^{\mathrm{sep}}/F^{\mathrm{tr}})$ for wild inertia,
  $\operatorname{Gal}(F^{\mathrm{ur}}/F)\cong\widehat\Z\ni\sigma$,
  $\operatorname{Gal}(F^{\mathrm{tr}}/F^{\mathrm{ur}})\cong\widehat\Z^{(p)}\ni\tau$ and
  $\operatorname{Gal}(F^{\mathrm{tr}}/F)\cong\widehat\Z^{(p)}\rtimes\widehat\Z$ with $\sigma\tau\sigma^{-1}=\tau^q$ for the
  arithmetic Frobenius $\sigma$ ($\sigma^{-1}\tau\sigma=\tau^q$ if $\sigma$ is the geometric one);
  on the abelian side $\operatorname{Gal}(F^{\mathrm{ab}}/F)\cong\widehat{F^\times}$,
  $\operatorname{Gal}(F^{\mathrm{ab}}/F^{\mathrm{ur}})\cong\mathcal O_F^\times$ and $U_F^{(1)}$ for the
  principal units. Use $\mathbb Q_p$ as the model case. Prefer these names over ad hoc ones in field diagrams.
  Appendix C (chapter `NB22`, "Extensions of nonarchimedean local fields") states all of this with references:
  notation `NB27`, finite extensions `NB28`, unramified/tame `NB29`, standard extensions `NB2F`, their Galois groups
  `NB2G`, the field diagram `NB2H`, ramification groups `NB2J`, `NB2K`, `NB2M`. Cite these tags instead of restating the facts.

## Chapter organization

- Organize chapters by logical step: general finite-group tools in their own section, followed by the arithmetic application, each with a small worked numerical example (e.g. `8JVN`, a table of averages, targets and errors).
