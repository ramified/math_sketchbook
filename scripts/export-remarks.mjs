import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const usage = `Usage: node scripts/export-remarks.mjs [options]
  --remote             Use the remote database (default: local).
  --db <name>           D1 database name (default: grh-notes).
  --env <name>          Wrangler environment.
  --mark-done <id>      Mark a remark done with --reply <text>.
  --mark-wontfix <id>   Mark a remark as wontfix with --reply <text>.
  --help               Show this usage information.`;

function executeD1(command, remote, db, env) {
  const wrangler = join(dirname(require.resolve("wrangler/package.json")), "bin", "wrangler.js");
  const output = execFileSync(process.execPath, [
    wrangler, "d1", "execute", db, remote ? "--remote" : "--local",
    ...(env === undefined ? [] : ["--env", env]), "--json", "--command", command,
  ], { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  const [result] = JSON.parse(output);
  if (!result?.success || !Array.isArray(result.results)) throw new Error("D1 did not return a successful result.");
  return result.results;
}

function fenced(text) {
  const width = (text.match(/`+/g) ?? []).reduce((max, run) => Math.max(max, run.length + 1), 3);
  const fence = "`".repeat(width);
  return `${fence}\n${text}\n${fence}`;
}

function writeExport(path, markdown) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, markdown);
}

export function runExport(args, { execute = executeD1, write = writeExport } = {}) {
  const { values } = parseArgs({ args, options: {
    remote: { type: "boolean" },
    db: { type: "string" },
    env: { type: "string" },
    help: { type: "boolean" },
    "mark-done": { type: "string" },
    "mark-wontfix": { type: "string" },
    reply: { type: "string" },
  } });
  if (values.help) return usage;
  const { db = "grh-notes", env, remote } = values;
  const done = values["mark-done"];
  const wontfix = values["mark-wontfix"];
  if (done !== undefined && wontfix !== undefined) throw new Error("Choose one status to set.");
  const id = done ?? wontfix;
  if (id !== undefined) {
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) throw new Error("Invalid remark id.");
    const reply = values.reply?.trim();
    if (!reply || reply.length > 20_000 || reply.includes("\0")) throw new Error("Supply a reply of 1–20,000 characters.");
    const status = done !== undefined ? "done" : "wontfix";
    const literal = "'" + reply.replaceAll("'", "''") + "'";
    // The migration's reply trigger appends the AI message in the same write.
    const rows = execute(`UPDATE ai_remarks SET status = '${status}', ai_reply = ${literal},
      updated_at = datetime('now'), updated_by = 'AI'
      WHERE id = ${id} AND status IN ('open', '${status}') AND parked = 0 RETURNING id`, remote, db, env);
    if (!rows.length) throw new Error(`Remark #${id} could not be marked ${status}. Check its id, status, and whether it is parked.`);
    return `Remark #${id} marked ${status}.`;
  }
  if (values.reply !== undefined) throw new Error("Use --reply with --mark-done or --mark-wontfix.");

  const remarks = execute(`SELECT a.id, a.target_tag, a.field, a.proof_id, a.quote,
    (SELECT json_group_array(json_object('author', author, 'body', body, 'created_at', created_at))
      FROM (SELECT author, body, created_at FROM ai_remark_messages WHERE remark_id = a.id ORDER BY id)) AS messages
    FROM ai_remarks a WHERE a.status = 'open' AND a.parked = 0 ORDER BY a.id`, remote, db, env);
  const date = new Date().toISOString().slice(0, 10);
  const flags = [
    remote ? " --remote" : "",
    values.db === undefined ? "" : ` --db ${db}`,
    env === undefined ? "" : ` --env ${env}`,
  ].join("");
  const blocks = remarks.map((remark) => [
    `## Remark #${remark.id}`,
    `- Tag \`${remark.target_tag}\`\n- Field \`${remark.field}\`${remark.proof_id === null ? "" : ` (proof #${remark.proof_id})`}`,
    remark.quote ? `Quote\n\n${fenced(remark.quote)}` : "Quote\n\nWhole object (no quote).",
    `Thread\n\n${JSON.parse(remark.messages).map((message) =>
      `**${message.author === "ai" ? "AI" : "Editor"}** · ${message.created_at} UTC\n\n${fenced(message.body)}`,
    ).join("\n\n")}`,
    `After fixing the source, run \`node scripts/export-remarks.mjs${flags} --mark-done ${remark.id} --reply "<text>"\`.` +
      ` When no change is warranted, run \`node scripts/export-remarks.mjs${flags} --mark-wontfix ${remark.id} --reply "<reason>"\`. The editor handles closure and reopening.`,
  ].join("\n\n"));
  const directory = db === "small-problems" || env === "problems" ? "private/small-problems" : "implement_plan/tasks";
  const path = `${directory}/${date}-remarks.md`;
  write(join(root, path), [`# Open AI remarks — ${date}`,
    "Address the latest editor message in the context of the full thread.",
    ...(blocks.length ? blocks : ["No open remarks."]), ""].join("\n\n"));
  return `Exported ${remarks.length} open remark(s) to ${path}.`;
}

if (import.meta.main) {
  try {
    console.log(runExport(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
