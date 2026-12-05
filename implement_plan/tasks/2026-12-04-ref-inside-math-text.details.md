# References in math text

- `src/latex.ts` renders references in KaTeX text groups using the existing reference placeholders. MathML shows the tags, and the annotation preserves the TeX source. The renderer and alias rewriter share the original source offsets.
- `src/book.ts` bumps the render version to 9.
- `test/latex.test.ts` covers aligned displays, inline and nested math, reference lists, link text, broken links, aliases, and preview output.
- `docs/GUIDE.md` documents references in math text groups.

## Verification

- `npm test` passed all 81 tests.
- `npm run typecheck` passed.

## Open issues

Previously stored math citations enter the persisted reference graph when the source is saved again or the editor runs the existing graph rebuild.

The initial read-only `git status` started in the same batch as the spec read, before its no-git constraint was known.
