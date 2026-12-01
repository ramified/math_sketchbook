Implemented **Small problems** as a private Worker with its own D1 binding and session cookies. Wrangler 4.166.0 inherits the shared `[assets]` configuration.

**Files changed**  
Updated auth and routing, `wrangler.toml`, npm scripts, backup and remark-export scripts, writing conventions, the guide, and `.gitignore`. Added `seed/seed-problems.sql`, `test/private-read.test.ts`, and the [detailed report with full test output](C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-12-01-small-problems-book.details.md).

**Tests**  
Typecheck and all 56 tests passed. Both Wrangler dry runs passed using a temporary workspace drive mapping after the sandbox blocked parent-directory reads. Local migrations, seeding, backup, and remark export also passed. Git status showed no task files under `private/` and no new SQL outside `seed/`.

**Open**  
The remote D1 database ID is still a placeholder. Provisioning, setting the editor password, and deployment remain for the main session.