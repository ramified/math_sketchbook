# Scheduled tasks (Claude desktop app)

Copies of the scheduled tasks that maintain this repository, so the same schedule can be set up on another computer.

| Task | Schedule | Prompt |
|---|---|---|
| `grh-notes-daily-remarks` — fix open "Remarks for AI" on both books (GRH notes and the private Small problems book), distill remarks from both books into the writing conventions, commit | every day at 22:00 (cron `0 22 * * *`, the app adds a few minutes of jitter) | [`grh-notes-daily-remarks/SKILL.md`](grh-notes-daily-remarks/SKILL.md) |

## Setting it up on another computer

1. Clone the repository, run `npm install`, and log in to Cloudflare with `npx wrangler login` (the task reads and writes
   the remote D1 databases through Wrangler).
2. Make sure the `codex` and `codex-writer` subagents exist there (the prompt delegates SQL/code writing to them). If they
   don't, Claude does the work itself.
3. In the Claude desktop app, open the Code tab with this repository as the working folder and ask Claude:
   "Create a scheduled task named `grh-notes-daily-remarks`, every day at 22:00, with the prompt in
   `docs/scheduled-tasks/grh-notes-daily-remarks/SKILL.md`". You can also create it by hand in the app's scheduled-tasks UI
   and paste the text below the front matter.
4. **Change the repository path** in the prompt (`Repository: G:\...\math_sketchbook`) to where the clone lives on that
   computer.
5. Run it only on **one** computer at a time. Two machines running it on the same evening would both try to fix and mark
   the same remarks.

When the prompt changes on one machine, copy the new `SKILL.md` here and commit it, so the other machine can update.
