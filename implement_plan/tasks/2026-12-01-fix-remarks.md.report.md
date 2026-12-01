Implemented remarks #42 and #48–#52 against the local backup. Retired the empty draft `8UBZ` and preserved its tag and history.

**Files added**

- [SQL patch](scripts/fix-remarks-2026-12-01.sql)
- [Acceptance checker](scripts/check-fix-remarks-2026-12-01.mjs)
- [Plot generator](scripts/plot-lemniscate-growth.mjs) and [SVG](public/static/figures/lemniscate-growth.svg)
- [Detailed report with full TeX, changed tags, and editor replies](implement_plan/tasks/2026-12-01-fix-remarks.details.md)

**Tests** — The specified acceptance command passed all five checks. The plot regenerated successfully, and the widest revised display measured 520 px.

**Open issues** — None for the patch. The arithmetic proof still depends on the hypotheses documented in `PRB8`.