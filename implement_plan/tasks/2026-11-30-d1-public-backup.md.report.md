Implemented the daily public D1 backup to `d1-backup`. It exports the full schema, excludes rows from the three private tables, and blocks publication if the safety checks fail.

**Files changed**  
`scripts/backup-d1.mjs`, `.github/workflows/backup-d1.yml`, `docs/BACKUP.md`, `package.json`, `.gitignore`, and the [detailed test report](/C:/Users/bbh8149/xiaoxiang_zhou/structured/github/math_sketchbook/implement_plan/tasks/2026-11-30-d1-public-backup.details.md).

**Tests**  
All local acceptance checks passed. The restore matched all 11 public table counts, all three private tables were empty, and the safety checks rejected the test data without printing it. `npm test` passed all 52 tests, `npm run typecheck` passed, and `.wrangler-test/` was removed.

**Open issues**  
The first remote workflow run remains unverified and requires the documented owner setup. No `AGENTS.md` was found. Changes are uncommitted.