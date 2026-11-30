# D1 public backup implementation and verification

Implemented the export script, daily GitHub Actions workflow, restore guide, and `npm run db:backup` command. The workflow publishes to `refs/heads/d1-backup` after the export and safety checks succeed.

## Local acceptance tests

Ran on Windows with Node 26.13.1 and the repository's Wrangler 4.166.0. Wrangler logs went to `.wrangler-test/wrangler-logs/` and telemetry was disabled. `npx.cmd` and `npm.cmd` were used for the Windows CLI commands.

| Command or check | Result |
| --- | --- |
| `npx wrangler d1 migrations apply grh-notes --local --persist-to .wrangler-test/a` | Exit 0. All eight migrations applied. |
| `npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/a --file seed/seed.sql` | Exit 0. Seven statements executed. |
| `npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/a --file seed/dev-user.sql` | Exit 0. One statement executed. |
| `node scripts/backup-d1.mjs --local --persist-to .wrangler-test/a --out .wrangler-test/out` | Exit 0. Wrote `schema.sql`, `data.sql`, and `tables.txt` for 11 public tables. Node assertions confirmed the three private schemas exist, the manifest excludes them, and the data contains neither private inserts nor the seeded editor address. |
| `npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/b --file .wrangler-test/out/schema.sql` | Exit 0. Executed 29 statements in the fresh state directory. |
| `npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/b --file .wrangler-test/out/data.sql` | Exit 0. Executed 60 statements. |
| `npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/b --json --command <COUNT queries and foreign_key_check>` | Exit 0. All 11 public row counts matched `tables.txt`. The three private tables existed with zero rows, and the foreign-key check returned no violations. |
| `npx wrangler d1 migrations list grh-notes --local --persist-to .wrangler-test/b` | Exit 0. Wrangler reported `No migrations to apply!` |
| `node scripts/backup-d1.mjs --check-only .wrangler-test/out/data.sql` | Exit 0. The valid export passed. |
| `node scripts/backup-d1.mjs --check-only .wrangler-test/private.sql` | Exit 1 after appending the specified quoted `users` insert to a copy. The diagnostic identified the private table check and omitted the email. Separate copies also verified rejection and redaction for an unquoted private table insert, a public-table email, and a localhost address. |
| `npx wrangler d1 execute grh-notes --local --persist-to .wrangler-test/a --command <create and seed backup_probe>` followed by `node scripts/backup-d1.mjs --local --persist-to .wrangler-test/a --out ".wrangler-test/rejected backup"` | The script discovered the new public table and counted its row. It exited 1 for the test email, omitted the address from its diagnostic, and removed `data.sql`. |
| `npm test` | Exit 0. All 52 tests passed. |
| `npm run typecheck` | Exit 0. No diagnostics. |
| `node --check scripts/backup-d1.mjs`, `bash -n` on the workflow's publish step, and `git diff --check` | All passed. |
| `Remove-Item -LiteralPath '.wrangler-test' -Recurse` | Removed the test directory and verified its absence. |

## Compatibility and pending verification

Wrangler accepts `--persist-to` for `d1 execute`. A local probe confirmed that `d1 export` rejects the flag, so the script gives export a temporary copy of the config and links its `.wrangler/state` to the requested path. Windows uses a directory junction and invokes npm's `npx.cmd` JavaScript entry point. The initial compound count query exceeded the local D1 compound `SELECT` limit, so the script sends one `SELECT COUNT(*)` per table in a single Wrangler invocation.

No `AGENTS.md` was present in the checkout or its parent directories. Remote export and GitHub publication remain unverified under the local-only test constraint. The owner setup is documented in `docs/BACKUP.md`.
