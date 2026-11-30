# Public D1 backup

The GitHub Actions workflow backs up `grh-notes` to the public `d1-backup` branch every day at 03:17 UTC. It saves the full schema in `schema.sql`, public rows in `data.sql`, and public table names and row counts in `tables.txt`. The `users`, `ai_remarks`, and `ai_remark_messages` tables are restored empty to keep editor emails and private discussions out of the public branch.

## One-time setup

1. Create a Cloudflare API token with D1 Edit permission scoped to the account that owns `grh-notes`.
2. In the GitHub repository's Actions secrets, add the token as `CLOUDFLARE_API_TOKEN` and the Cloudflare account ID as `CLOUDFLARE_ACCOUNT_ID`.
3. In the Actions tab, select **Back up public D1 data** and run it once. Check that the `d1-backup` branch contains the three backup files.

Use `npm run db:backup` to save a checked copy in `backup-out/` on your computer.

## Restore to a new database

Download `schema.sql` and `data.sql` from `d1-backup`. Run `npx wrangler d1 create <name>`, then set `database_name` and `database_id` in `wrangler.toml` to the new database's name and ID. Keep the `DB` binding.

Run these commands in order. Replace `<name>` and `<your email>` with your values.

```shell
npx wrangler d1 execute <name> --remote --file schema.sql
npx wrangler d1 execute <name> --remote --file data.sql
npx wrangler d1 execute <name> --remote --command "INSERT INTO users (email, role) VALUES ('<your email>', 'admin');"
```

The backup includes `d1_migrations`, so Wrangler can skip the migrations already recorded there.

D1 Time Travel provides point-in-time recovery within Cloudflare. The GitHub backup supports recovery if access to the Cloudflare account is lost.
