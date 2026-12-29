// Each test reproduces a finding from the independent review.
import { test } from "node:test";
import assert from "node:assert/strict";
import { run, accounts, year, codes, real } from "./helpers.ts";

const issue = (s: ReturnType<typeof run>, code: string) => s.issues.find((i) => i.code === code)!;

test("1: rows that differ anywhere are a conflict, not a duplicate", () => {
  const charge = { id: "C1", form: "Charge", filed: "2021-01-01" };
  for (const rows of [
    [{ ...charge, amount: 100 }, { ...charge, amount: 999 }],
    [accounts("A1", "2020-21", "2021-10-01", 10, { note: "Audit clean" }), accounts("A1", "2020-21", "2021-10-01", 10, { note: "Audit qualified" })],
  ]) {
    const s = run(rows);
    assert.ok(codes(s).includes("CONFLICTING_ID"));
    assert.ok(!codes(s).includes("DUPLICATE_RECORD"));
  }
});

test("1: date format, key order and trailing zeros are still the same row", () => {
  const a = accounts("A1", "2020-21", "2021-10-01", 10);
  const { id, ...rest } = a;
  const s = run([a, { ...rest, filed: "01/10/2021", id }]);
  assert.equal(s.events.length, 1);
  assert.ok(codes(s).includes("DUPLICATE_RECORD"));
});

test("1: a revision with identical figures is still the current filing", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10), accounts("A2", "2020-21", "2021-11-01", 10, { note: "Revised" })]);
  assert.equal(year(s, "2020-21").accounts!.sourceId, "A2");
});

test("2: an accounts note survives into the output", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10, { note: "Audit qualified" })]);
  assert.equal(s.events[0]!.details.note, "Audit qualified");
});

test("3: years after the last accounts or return are not called missing", () => {
  const s = run([accounts("A1", "2022-23", "2023-10-01", 10), accounts("A2", "2024-25", "2025-10-01", 12),
    { id: "D1", form: "Director joined", filed: "2026-05-01", name: "X" }]);
  assert.deepEqual(s.years.map((y) => y.accountsState), ["reported", "missing", "reported", "not_yet_expected", "not_yet_expected"]);
  assert.equal(s.issues.filter((i) => i.code.startsWith("MISSING")).length, 4); // 1 accounts, 3 returns
});

test("4: profit above revenue is flagged", () => {
  assert.ok(codes(run([accounts("A1", "2020-21", "2021-10-01", 10, { profit: 5000 })])).includes("PROFIT_EXCEEDS_REVENUE"));
});

test("4: neither side of a 10x jump anchors long-run growth", () => {
  const first = run([accounts("a", "2016-17", "2017-10-01", 1), accounts("b", "2017-18", "2018-10-01", 500), accounts("c", "2018-19", "2019-10-01", 600)]);
  assert.deepEqual(first.summary.revenueCagrPct, { value: null, reason: "not_enough_years" });
  const gap = run([accounts("a", "2016-17", "2017-10-01", 500), accounts("b", "2018-19", "2019-10-01", 5),
    accounts("c", "2019-20", "2020-10-01", 600), accounts("d", "2020-21", "2021-10-01", 700), accounts("e", "2022-23", "2023-10-01", 900)]);
  assert.deepEqual([gap.summary.cagrFrom, gap.summary.cagrTo], ["2020-21", "2022-23"]);
  assert.deepEqual(issue(gap, "LARGE_CHANGE").sourceRows, [0, 1]);
  assert.equal(real().summary.revenueCagrPct.value, 42.04);
});

test("7: a reused id leaves evidence on the year's conflict", () => {
  const s = run([accounts("a", "2016-17", "2017-10-01", 10), accounts("a", "2016-17", "2017-10-01", 11)]);
  assert.deepEqual(issue(s, "ACCOUNTS_CONFLICT").sourceRows, [0, 1]);
  assert.match(issue(s, "ACCOUNTS_CONFLICT").message, /same id/);
});

test("an annual return that could not be used is not called absent", () => {
  const ret = { id: "R1", form: "Annual return", filed: "2021-11-01", financial_year: "2020-21", shareholders: 2 };
  const base = accounts("A1", "2020-21", "2021-10-01", 10);
  for (const [rows, code] of [
    [[base, { ...ret, shareholders: "two" }], "REJECTED_RECORD"],
    [[base, ret, { ...ret, shareholders: 3 }], "CONFLICTING_ID"],
  ] as const) {
    const s = run([...rows]);
    assert.ok(!codes(s).includes("MISSING_ANNUAL_RETURN"), code);
    assert.ok(year(s, "2020-21").issueIds.some((id) => id.startsWith(code)), code);
  }
});

test("a 10x jump between the end years blanks long-run growth", () => {
  const rows = [100, 100, 1, 1].map((revenue, i) => accounts(`a${i}`, `${2016 + i}-${17 + i}`, `${2017 + i}-10-01`, revenue));
  const s = run(rows);
  assert.equal(s.rejected.length, 0);
  assert.deepEqual(s.summary, { revenueCagrPct: { value: null, reason: "large_change_between" }, cagrFrom: null, cagrTo: null });
});
