import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execute } from "./record.mjs";
test("durable runs, invalid changes and restart", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "fixture-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "test.sqlite");
  const run = (c, i) => execute(file, c, i);
  const f = JSON.parse(readFileSync("fixture.json"));
  assert.throws(() => run("review", f));
  run("baseline", f);
  assert.throws(() => run("baseline", f));
  assert.throws(() => run("review", { ...f, budget: 999 }));
  assert.throws(() => run("review", { rows: f.rows.slice(1) }));
  const altered = structuredClone(f);
  altered.rows[0][4] = false;
  assert.throws(() => run("review", altered));
  assert.equal(run("review", f).decision, "Block");

  assert.equal(run("history").length, 2);
  assert.deepEqual(run("show", 1).input, f);
  assert.throws(() => run("show", 999));
});
