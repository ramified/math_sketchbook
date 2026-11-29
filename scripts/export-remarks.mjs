import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);

function execute(command, remote) {
  const wrangler = join(dirname(require.resolve("wrangler/package.json")), "bin", "wrangler.js");
  const output = execFileSync(process.execPath, [
    wrangler, "d1", "execute", "grh-notes", remote ? "--remote" : "--local", "--json", "--command", command,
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

function main() {
  const { values } = parseArgs({ options: {
    remote: { type: "boolean" },
    "mark-done": { type: "string" },
    "mark-wontfix": { type: "string" },
    reply: { type: "string" },
  } });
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
    const rows = execute(`UPDATE ai_remarks SET status = '${status}', ai_reply = ${literal},
      updated_at = datetime('now'), updated_by = 'AI'
      WHERE id = ${id} AND status IN ('open', '${status}') RETURNING id`, values.remote);
    if (!rows.length) throw new Error(`Remark #${id} could not be marked ${status}. Check its id and current status.`);
    console.log(`Remark #${id} marked ${status}.`);
    return;
  }
  if (values.reply !== undefined) throw new Error("Use --reply with --mark-done or --mark-wontfix.");

  const remarks = execute(`SELECT id, target_tag, field, proof_id, quote, note
    FROM ai_remarks WHERE status = 'open' ORDER BY id`, values.remote);
  const date = new Date().toISOString().slice(0, 10);
  const mode = values.remote ? " --remote" : "";
  const blocks = remarks.map((remark) => [
    `## Remark #${remark.id}`,
    `- Tag \`${remark.target_tag}\`\n- Field \`${remark.field}\`${remark.proof_id === null ? "" : ` (proof #${remark.proof_id})`}`,
    remark.quote ? `Quote\n\n${fenced(remark.quote)}` : "Quote\n\nWhole object (no quote).",
    `Note\n\n${fenced(remark.note)}`,
    `After fixing the source, run \`node scripts/export-remarks.mjs${mode} --mark-done ${remark.id} --reply "<text>"\`.` +
      ` When no change is warranted, run \`node scripts/export-remarks.mjs${mode} --mark-wontfix ${remark.id} --reply "<reason>"\`. The editor handles closure and reopening.`,
  ].join("\n\n"));
  const path = `implement_plan/tasks/${date}-remarks.md`;
  writeFileSync(join(root, path), [`# Open AI remarks — ${date}`, ...(blocks.length ? blocks : ["No open remarks."]), ""].join("\n\n"));
  console.log(`Exported ${remarks.length} open remark(s) to ${path}.`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
