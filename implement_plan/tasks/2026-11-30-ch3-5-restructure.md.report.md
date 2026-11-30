Implemented and verified the chapter restructure against the local backup. Chapters 3–5 now cover the count and strategy, the arithmetic bound, and recovery of the target sum. Open problems is Chapter 6.

**Files changed**

- [SQL migration](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/scripts/ch3-5-restructure-2026-11-30.sql)
- [Migration checker](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/scripts/check-ch3-5-restructure-2026-11-30.mjs)
- [Report with outline, full TeX, and test output](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-11-30-ch3-5-restructure.md.report.md)

**Tests.** The migration checker passed, including reference resolution, TeX rendering, the worked example, and rollback on rerun. `npm test` passed all 52 tests. All 18 new or rewritten displays fit the 680 px column.

**Open issues.** Six pre-existing duplicate positions remain in the appendices, outside the requested scope. The migration introduced none. No remote changes, deployment, or commit were made.