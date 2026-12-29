// Each test reproduces a finding from the second review.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { linkSync, mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildStory } from "../src/story.ts";
import { run, accounts, year, codes } from "./helpers.ts";

test("same-day ids are ordered by number, not as text", () => {
  const day = { filed: "2020-05-05", name: "N" };
  const s = run([{ id: "S1", form: "Incorporation", filed: "2019-04-01", directors: ["A"], capital_inr: 1 },
    { id: "S1000", form: "Director left", ...day }, { id: "S999", form: "Director joined", ...day }]);
  assert.deepEqual(s.events.map((e) => e.id), ["S1", "S999", "S1000"]);
  assert.ok(!codes(s).includes("DIRECTOR_NOT_LISTED"));
});

test("a loan repaid the day it was registered is matched, whatever the ids", () => {
  const loan = { filed: "2020-05-05", lender: "B", amount_inr: 5 };
  for (const [registered, repaid] of [["S999", "S1000"], ["S2", "S1"]]) {
    const s = run([{ id: repaid, form: "Loan repaid", ...loan }, { id: registered, form: "Loan registered", ...loan }]);
    assert.ok(!codes(s).some((c) => c.startsWith("REPA")), `${registered}/${repaid}`);
  }
});

test("the build refuses any output or temp path that is the input file", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  const body = JSON.stringify({ company: "C", filings: [] });
  const build = (from: string, to: string) =>
    spawnSync(process.execPath, [fileURLToPath(new URL("../src/build.ts", import.meta.url)), join(dir, from), join(dir, to)], { encoding: "utf8" });
  try {
    writeFileSync(join(dir, "in.json"), body);
    linkSync(join(dir, "in.json"), join(dir, "hard.json"));
    symlinkSync(join(dir, "in.json"), join(dir, "soft.json"));
    for (const [from, to] of [["in.json", "hard.json"], ["in.json", "soft.json"], ["soft.json", "in.json"]] as const) {
      assert.equal(build(from, to).status, 1, `${from} -> ${to}`);
      assert.equal(readFileSync(join(dir, "in.json"), "utf8"), body);
    }
    writeFileSync(join(dir, "out.json.tmp"), body);
    assert.equal(build("out.json.tmp", "out.json").status, 0);
    assert.equal(readFileSync(join(dir, "out.json.tmp"), "utf8"), body);
  } finally { rmSync(dir, { recursive: true }); }
});

test("a row with a bad id still counts as present in its year", () => {
  const ret = { id: 7, form: "Annual return", filed: "2021-11-01", financial_year: "2020-21", shareholders: 2 };
  const s = run([accounts("a", "2019-20", "2020-10-01", 10), { ...accounts("x", "2020-21", "2021-10-01", 10), id: 1042 }, ret,
    accounts("c", "2021-22", "2022-10-01", 10)]);
  assert.equal(year(s, "2020-21").accountsState, "unreadable");
  assert.ok(!codes(s).includes("MISSING_ACCOUNTS"));
  assert.ok(!s.issues.some((i) => i.id === "MISSING_ANNUAL_RETURN:2020-21"));
});

test("a blank note is no note", () => {
  for (const note of ["", "  \n "]) {
    const s = run([accounts("a", "2019-20", "2020-10-01", 10, { note })]);
    assert.deepEqual(s.rejected, []);
    assert.ok(!("note" in s.events[0]!.details));
    assert.equal(buildStory(JSON.stringify({ note, company: "C", filings: [] }), "0".repeat(64), "2027-01-01").source.disclaimer, "");
  }
  assert.equal(run([accounts("a", "2019-20", "2020-10-01", 10, { note: 5 })]).rejected.length, 1);
});

test("an unusable annual return still extends the years that are expected", () => {
  const ret = { id: "r", form: "Annual return", filed: "2023-10-01", financial_year: "2022-23", shareholders: 2 };
  const base = accounts("a", "2019-20", "2020-10-01", 10);
  for (const rows of [[base, { ...ret, shareholders: 0 }], [base, ret, { ...ret, shareholders: 3 }]]) {
    const s = run(rows);
    assert.deepEqual(s.years.map((y) => y.accountsState), ["reported", "missing", "missing", "missing"]);
    assert.ok(year(s, "2022-23").issueIds.some((id) => !id.startsWith("MISSING")));
  }
});
