import test from "node:test";
import assert from "node:assert/strict";
import { analyze, fixture } from "./engine.mjs";
test("flat score masks critical regression", () => {
  const r = analyze({ rows: fixture() });
  assert.equal(r.before, r.after);
  assert.deepEqual(r.blocks, ["Critical miss · Issuer"]);
});
test("corrected and expensive", () => {
  assert.equal(analyze({ rows: fixture(1) }).decision, "Eligible");
  assert.deepEqual(analyze({ rows: fixture(2) }).blocks, [
    "Cost budget exceeded",
  ]);
});
test("reject duplicate IDs, missing answers and invalid costs", () => {
  const rows = fixture();
  assert.throws(() => analyze({ rows: [...rows, rows[0]] }));
  for (const [k, v] of [
    [3, ""],
    [5, -1],
    [6, NaN],
  ]) {
    const f = fixture();
    f[0][k] = v;
    assert.throws(() => analyze({ rows: f }));
  }
});
test("exact cost boundary", () => {
  assert.equal(
    analyze({ rows: [["x", "a", "a", "a", true, 100, 120]] }).decision,
    "Eligible",
  );
});
import handler from "./api/evalforge.mjs";
import { readFileSync } from "node:fs";
test("HTTP fixture and method handling", () => {
  const body = JSON.parse(readFileSync("fixture.json"));
  const res = {
    setHeader() {},
    status(n) {
      this.code = n;
      return this;
    },
    json(obj) {
      return obj;
    },
  };
  assert.deepEqual(handler({ method: "POST", body }, res), analyze(body));
  assert.equal(res.code, 200);
  handler({ method: "GET" }, res);
  assert.equal(res.code, 405);
  handler({ method: "POST", body: {} }, res);
  assert.equal(res.code, 400);
});
