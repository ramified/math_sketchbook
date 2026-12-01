# Writing conventions for the GRH notes

## GRH notation

- Write the logarithmic derivative with its argument on both terms. Use `\frac{L'(s,\chi)}{L(s,\chi)}` in displays and `\dfrac{L'(s,\chi)}{L(s,\chi)}` inside cases, arrays, or nested fractions. Use `$L'(s,\chi)/L(s,\chi)$` inline. Put a leading minus outside the quotient, as in `-\frac{L'(s,\chi)}{L(s,\chi)}`. Apply the same rules to `\frac{\zeta'(s)}{\zeta(s)}` and at specific points such as `\frac{L'(1,\chi)}{L(1,\chi)}`. Avoid `\frac{L'}{L}(s,\chi)` and `(L'/L)(1,\chi)`. The inline shorthand `$L'/L$` is allowed when referring to the function itself without evaluating it.
- Reserve $\psi$ for characters and write $\Psi_\chi$ for the generalized Chebyshev function. Use calligraphic letters for family-level objects, pairing $G_\chi$ with $\mathcal G_\psi$ and $H_\chi=\mathcal M G_\chi$ with $\mathcal H_\psi=\mathcal M\mathcal G_\psi$.

## Chapter organization

- Organize chapters by logical step: general finite-group tools in their own section, followed by the arithmetic application, each with a small worked numerical example (e.g. `8JVN`, a table of averages, targets and errors).
