import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analyze } from "./engine.mjs";

export function execute(file, command, input) {
  const db = new DatabaseSync(file);
  try {
    db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, action TEXT NOT NULL, input TEXT NOT NULL, result TEXT NOT NULL);
 BEGIN IMMEDIATE;`);
    const latest = db
      .prepare("SELECT * FROM history ORDER BY id DESC LIMIT 1")
      .get();
    if (command === "history")
      return db
        .prepare(
          "SELECT id,created,action FROM history ORDER BY id DESC LIMIT 100",
        )
        .all();
    if (command === "show") {
      const row = db
        .prepare("SELECT * FROM history WHERE id=?")
        .get(Number(input));
      if (!row) throw Error("Unknown run");
      return {
        ...row,
        input: JSON.parse(row.input),
        result: JSON.parse(row.result),
      };
    }
    const save = (result) => {
      const r = db
        .prepare("INSERT INTO history(action,input,result) VALUES (?,?,?)")
        .run(command, JSON.stringify(input ?? null), JSON.stringify(result));
      db.exec("COMMIT");
      return { id: r.lastInsertRowid, ...result };
    };
    if (command !== "baseline" && command !== "review")
      throw Error("Choose baseline or review");
    const manifest = (rows) =>
      rows
        .map(([id, expected, base, , critical, cost]) => [
          id,
          expected,
          base,
          critical,
          cost,
        ])
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    if (command === "baseline") {
      if (latest)
        throw Error(
          "Baseline locked. Start a separate database for a new suite.",
        );
      analyze(input);
      return save({
        manifest: manifest(input.rows),
        budget: input.budget ?? 20,
        minimum: input.minimum ?? 85,
      });
    }
    const first = db.prepare("SELECT result FROM history WHERE id=1").get();
    if (!first) throw Error("Record baseline first");
    const policy = JSON.parse(first.result);
    if ("budget" in input || "minimum" in input) throw Error("Policy locked");
    const result = analyze({
      rows: input.rows,
      budget: policy.budget,
      minimum: policy.minimum,
    });
    if (
      JSON.stringify(manifest(input.rows)) !== JSON.stringify(policy.manifest)
    )
      throw Error("Suite changed");
    return save({ ...result, baselineRun: 1 });
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
    db.close();
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [, , command, arg] = process.argv;
  try {
    const input =
      command === "show"
        ? arg
        : arg
          ? JSON.parse(readFileSync(arg, "utf8"))
          : null;
    const result = execute(
      process.env.RUN_DB || "evalforge.sqlite",
      command,
      input,
    );
    console.log(JSON.stringify(result, null, 2));
    if (result.decision === "Block") process.exitCode = 2;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
