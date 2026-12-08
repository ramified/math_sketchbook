// GRH remark #84 (NB2C: no short name, full labels in text size). Main session; Codex unavailable.
// Usage: node scripts/gen-fix-remarks-2026-12-09b.mjs backup-out/2026-12-09b
import { openBackup, runEdits } from "./lib-remark-edits.mjs";

const tex = String.raw;
const db = openBackup(process.argv[2]);
runEdits({
  db, op: "fix-remarks-2026-12-09b", ts: "2026-12-09 12:00:00", title: "GRH remark #84",
  sqlPath: new URL("./fix-remarks-2026-12-09b.sql", import.meta.url),
  edits: [["statement", "NB2C", [
    [tex` For $1\le r\le n$, write $U^{(r)}=U^{(r)}_{\Q_p}$.`, ""],
    [tex`"\textstyle U^{(2)}/U^{(n)}" pos=0.9`, tex`"\textstyle U^{(2)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9`],
    [tex`"\textstyle U^{(1)}/U^{(n)}" pos=0.9`, tex`"\textstyle U^{(1)}_{\Q_p}/U^{(n)}_{\Q_p}" pos=0.9`],
    [tex`"(\Z/p^2\Z)^\times"' pos=0.9`, tex`"\textstyle(\Z/p^2\Z)^\times"' pos=0.9`],
  ]]],
});
