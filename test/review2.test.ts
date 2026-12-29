// Second review session, problems 2 (letter case) and 6 to 11. Problems 1 to 5 are in fixes.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, linkSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildStory, InputError } from "../src/story.ts";
import { run, accounts, year, codes } from "./helpers.ts";

const sha = "0".repeat(64);
const loan = (id: string, form: string) => ({ id, form, filed: "2020-05-05", lender: "B", amount_inr: 5 });
const ret = (id: string, fy: string, filed: string, shareholders: unknown = 2) => ({ id, form: "Annual return", filed, financial_year: fy, shareholders });
const states = (s: ReturnType<typeof run>) => s.years.map((y) => `${y.fy}:${y.accountsState}`);

test("2: no way of naming the files lets the build destroy its input", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  const build = fileURLToPath(new URL("../src/build.ts", import.meta.url));
  const body = JSON.stringify({ company: "C", filings: [] });
  const at = (n: string) => join(dir, n);
  const go = (input: string, output: string) => {
    spawnSync(process.execPath, [build, at(input), at(output)]);
    assert.equal(existsSync(at(input)) && readFileSync(at(input), "utf8"), body, `${input} -> ${output}`);
  };
  try {
    writeFileSync(at("data.json"), body);
    go("data.json", "DATA.json");
    writeFileSync(at("in.json.tmp"), body);
    go("in.json.tmp", "in.json");
    writeFileSync(at("real.json"), body);
    symlinkSync(at("real.json"), at("sym.json"));
    go("sym.json", "real.json");
    linkSync(at("real.json"), at("hard.json"));
    go("real.json", "hard.json");
  } finally { rmSync(dir, { recursive: true }); }
});

test("6: nesting has a stated limit, not a stack overflow", () => {
  const deep = (n: number) => `{"company":"T","filings":[{"id":"x","form":"Odd","filed":"2020-01-01","z":${"[".repeat(n)}${"]".repeat(n)}}]}`;
  assert.throws(() => buildStory(deep(3000), sha, "2027-01-01"), (e: Error) => e instanceof InputError && /nested more than/.test(e.message));
  assert.equal(buildStory(deep(50), sha, "2027-01-01").events.length, 1);
  assert.equal(run([{ id: "n", form: "Director joined", filed: "2021-01-01", name: "[".repeat(150) + '\\"{' }]).events.length, 1);
});

test("7: an unreadable row with the same id is a conflict", () => {
  const s = run([loan("x", "Loan registered"), { ...loan("x", "Loan registered"), amount_inr: "9" }]);
  assert.equal(s.events.length, 0);
  assert.deepEqual(s.issues.find((i) => i.code === "CONFLICTING_ID")!.sourceRows, [0, 1]);
});

test("8: a conflict year still mentions its unreadable row", () => {
  const s = run([accounts("a", "2019-20", "2020-10-01", 10), accounts("b", "2019-20", "2020-10-02", 11), { ...accounts("c", "2019-20", "2020-10-03", 1), revenue: "x" }]);
  assert.ok(year(s, "2019-20").issueIds.includes("UNREADABLE_VERSION:2019-20"));
});

test("9: more invisible characters are refused", () => {
  for (const ch of ["\u061c", "\u2028", "\u2029"])
    assert.equal(run([{ ...loan("x", "Loan registered"), lender: `a${ch}b` }]).rejected.length, 1);
});

test("10: a mistyped financial year does not create decades of empty years", () => {
  const s = run([accounts("a", "2019-20", "2020-10-01", 10), accounts("b", "2090-91", "2020-10-01", 10), accounts("c", "1900-01", "2020-10-01", 10)]);
  assert.deepEqual(states(s), ["2019-20:reported"]);
  assert.equal(s.rejected.length, 2);
});

test("11: a fractional head count is described as such", () => {
  assert.equal(run([ret("r", "2019-20", "2020-10-01", 2.5)]).rejected[0]!.reason, "shareholders must be a whole number");
});
