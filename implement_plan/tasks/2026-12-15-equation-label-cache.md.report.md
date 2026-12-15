Implemented the equation-label cache for statements, proofs, and section introductions. Readers reuse labels when the source TeX matches, and the existing numbering and anchor tests still pass.

**Files changed**

- [0011_equation_labels.sql](migrations/0011_equation_labels.sql) adds the cache columns.
- [src/book.ts](src/book.ts) and [src/store.ts](src/store.ts) handle cache reads, refreshes, and saves.
- [test/remarks.test.ts](test/remarks.test.ts) adds four tests. [AGENTS.md](AGENTS.md) records the deployment prerequisites.

**Verification** — `npx tsc --noEmit` passed. `npm test` passed all 110 tests. A local D1 backup and restore preserved both cache columns in all three tables.

**Open issue** — Migration `0011` starts with an empty cache. Steinberg’s first request may still hit the Worker CPU limit before writing the extracted labels. Production behavior remains unverified.