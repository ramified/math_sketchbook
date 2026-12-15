import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const PRIVATE_TABLES = new Set(["users", "ai_remarks", "ai_remark_messages", "edit_locks", "edit_lock_guard"]);
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const TABLE_QUERY = "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name";

function checkData(path) {
  const data = readFileSync(path, "utf8");
  for (const table of PRIVATE_TABLES) {
    const insert = new RegExp(`\\bINSERT\\s+INTO\\s+(?:"${table}"|${table})(?=\\s|\\(|;|$)`, "i");
    if (insert.test(data)) throw new Error(`Safety check failed: private table insert (${table}).`);
  }
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/.test(data)) {
    throw new Error("Safety check failed: email pattern.");
  }
  if (/@localhost/i.test(data)) throw new Error("Safety check failed: localhost pattern.");
}

function npxCommand() {
  if (process.platform !== "win32") return ["npx"];

  // Invoke npm's npx.cmd entry point directly so cmd.exe cannot expand SQL or paths.
  const [shim] = execFileSync("where.exe", ["npx.cmd"], { encoding: "utf8" }).trim().split(/\r?\n/);
  return [process.execPath, join(dirname(shim), "node_modules", "npm", "bin", "npx-cli.js")];
}

function backup({ local, out, db = "grh-notes", env, "persist-to": persistTo }) {
  const outputDir = resolve(out);
  const dataPath = join(outputDir, "data.sql");
  const persistence = persistTo && resolve(persistTo);
  const mode = local ? "--local" : "--remote";
  const envArgs = env === undefined ? [] : ["--env", env];
  const [npx, ...prefix] = npxCommand();
  mkdirSync(outputDir, { recursive: true });

  function wrangler(operation, args) {
    const result = spawnSync(npx, [...prefix, "--no-install", "wrangler", "d1", operation, db, mode, ...envArgs, ...args], {
      cwd: ROOT,
      encoding: "utf8",
      windowsHide: true,
      maxBuffer: 16 * 1024 * 1024,
    });
    // Wrangler can print signed export URLs and query contents. Keep them out of logs.
    if (result.status !== 0) {
      throw new Error(`Wrangler d1 ${operation} failed (${result.error?.code ?? result.signal ?? `exit ${result.status}`}).`);
    }
    return result.stdout;
  }

  function query(sql) {
    const args = persistence ? ["--persist-to", persistence] : [];
    const response = wrangler("execute", [...args, "--json", "--command", sql]);
    let results;
    try {
      results = JSON.parse(response);
    } catch {
      throw new Error("Wrangler returned invalid JSON for a D1 query.");
    }
    if (!Array.isArray(results) || !results.length || results.some((result) =>
      !result?.success || !Array.isArray(result.results))) {
      throw new Error("Wrangler did not return a successful D1 query result.");
    }
    return results.flatMap((result) => result.results);
  }

  let exportConfigDir;
  try {
    const tables = query(TABLE_QUERY).map(({ name }) => name)
      .filter((name) => !PRIVATE_TABLES.has(name.toLowerCase()));
    if (!tables.length) throw new Error("No public tables found. A D1 export without a table filter would include all tables.");

    const exportArgs = local ? [] : ["--skip-confirmation"];
    if (persistence) {
      // Wrangler export uses .wrangler/state next to its config and lacks --persist-to.
      exportConfigDir = mkdtempSync(join(outputDir, ".wrangler-export-"));
      const config = join(exportConfigDir, "wrangler.toml");
      copyFileSync(join(ROOT, "wrangler.toml"), config);
      mkdirSync(join(exportConfigDir, ".wrangler"));
      symlinkSync(persistence, join(exportConfigDir, ".wrangler", "state"), process.platform === "win32" ? "junction" : "dir");
      exportArgs.push("--config", config);
    }

    wrangler("export", [...exportArgs, "--no-data", "--output", join(outputDir, "schema.sql")]);
    wrangler("export", [...exportArgs, "--no-schema", "--output", dataPath, ...tables.flatMap((table) => ["--table", table])]);

    const counts = query(tables.map((table) =>
      `SELECT '${table.replaceAll("'", "''")}' AS name, COUNT(*) AS row_count FROM "${table.replaceAll('"', '""')}"`
    ).join("; "));
    if (counts.length !== tables.length || counts.some(({ name, row_count }, index) =>
      name !== tables[index] || !Number.isSafeInteger(row_count) || row_count < 0)) {
      throw new Error("Wrangler did not return a row count for every public table.");
    }
    writeFileSync(join(outputDir, "tables.txt"), counts.map(({ name, row_count }) => `${name}\t${row_count}\n`).join(""));
    checkData(dataPath);
    console.log(`Backed up ${tables.length} public tables to ${outputDir}.`);
  } catch (error) {
    rmSync(dataPath, { force: true });
    throw error;
  } finally {
    if (exportConfigDir) rmSync(exportConfigDir, { recursive: true, force: true });
  }
}

try {
  const { values } = parseArgs({ options: {
    local: { type: "boolean" },
    remote: { type: "boolean" },
    db: { type: "string" },
    env: { type: "string" },
    out: { type: "string" },
    "persist-to": { type: "string" },
    "check-only": { type: "string" },
  } });
  if (values["check-only"] && Object.keys(values).length === 1) {
    checkData(values["check-only"]);
    console.log("Data safety checks passed.");
  } else if (values.local !== values.remote && values.out &&
    (values["persist-to"] === undefined || (values.local && values["persist-to"])) && values["check-only"] === undefined) {
    backup(values);
  } else {
    throw new Error("Usage: node scripts/backup-d1.mjs (--local | --remote) --out <dir> [--db <name>] [--env <name>] [--persist-to <path>]\n       node scripts/backup-d1.mjs --check-only <file>\nDatabase defaults to grh-notes.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
