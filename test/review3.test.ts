// Third review: undated years, jumps across suspect years, leftover temp files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { run, accounts, codes } from "./helpers.ts";

const fys = (s: ReturnType<typeof run>) => s.years.map((y) => y.fy);
const dated = [accounts("a", "2019-20", "2020-10-01", 100), accounts("b", "2020-21", "2021-10-01", 110)];

test("a row with no readable date cannot stretch the years", () => {
  for (const fy of ["2091-92", "1902-03"]) {
    const bad = accounts("c", fy, "31/02/2022", 1);
    const ret = { id: "r", form: "Annual return", filed: "x", financial_year: fy, shareholders: 2 };
    for (const row of [bad, ret]) assert.deepEqual(fys(run([...dated, row])), ["2019-20", "2020-21"]);
  }
});

test("a row with no readable date still counts in a neighbouring year", () => {
  for (const fy of ["2018-19", "2021-22"]) {
    const s = run([...dated, accounts("c", fy, "x", 1)]);
    assert.equal(s.years.find((y) => y.fy === fy)!.accountsState, "unreadable");
  }
});

test("a suspect year does not hide a 10x jump between its neighbours", () => {
  const s = run([accounts("a", "2019-20", "2020-10-01", 100), accounts("b", "2020-21", "2021-10-01", 10000), accounts("c", "2021-22", "2022-10-01", 5)]);
  assert.ok(codes(s).includes("LARGE_CHANGE"));
  assert.equal(s.summary.revenueCagrPct.value, null);
});

test("a failed rename leaves no temp file", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const input = join(dir, "in.json");
    writeFileSync(input, JSON.stringify({ company: "C", filings: [] }));
    mkdirSync(join(dir, "out.json"));
    const r = spawnSync(process.execPath, [fileURLToPath(new URL("../src/build.ts", import.meta.url)), input, join(dir, "out.json")]);
    assert.equal(r.status, 1);
    assert.deepEqual(readdirSync(dir).sort(), ["in.json", "out.json"]);
  } finally { rmSync(dir, { recursive: true }); }
});

test("a refused row that is not accounts or a return does not stop the build", () => {
  const loan = { id: "L", form: "Loan registered", filed: "x", financial_year: "2019-20", lender: "B", amount_inr: 5 };
  for (const row of [loan, { financial_year: "2019-20" }]) {
    const s = run([...dated, row]);
    assert.equal(s.rejected.length, 1);
    assert.deepEqual(fys(s), ["2019-20", "2020-21"]);
  }
});

test("with no dated rows, an undated year makes no years", () => {
  const s = run([accounts("p", "1902-03", "x", 1), accounts("q", "2091-92", "x", 1)]);
  assert.deepEqual(fys(s), []);
  assert.equal(s.rejected.length, 2);
});
