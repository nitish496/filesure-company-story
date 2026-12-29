// Expected values come from the separate Python audit done before any code was written.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { real, year, codes } from "./helpers.ts";

const s = real();

test("raw evidence is byte-identical to the official input", () => {
  const sha = createHash("sha256").update(readFileSync(new URL("../data/raw/filings.json", import.meta.url))).digest("hex");
  assert.equal(sha, "ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c");
});

test("19 rows, duplicate S1081 collapsed into 18 events, nothing rejected", () => {
  assert.equal(s.source.recordCount, 19);
  assert.equal(s.events.length, 18);
  assert.deepEqual(s.events.find((e) => e.id === "S1081")!.sourceRows, [6, 7]);
  assert.deepEqual(s.rejected, []);
});

test("events are in filing order, ties by id", () => {
  const keys = s.events.map((e) => `${e.filedOn} ${e.id}`);
  assert.deepEqual(keys, [...keys].sort());
  assert.equal(s.events.find((e) => e.id === "S1081")!.filedOn, "2019-10-29");
});

test("normalised money and margins", () => {
  const got = s.years.map((y) => [y.fy, y.accounts?.revenueInr ?? null, y.accounts?.profitInr ?? null, y.metrics.marginPct.value]);
  assert.deepEqual(got, [
    ["2016-17", 1840000, -310000, -16.85],
    ["2017-18", 9640000, 410000, 4.25],
    ["2018-19", 21470000, 1820000, 8.48],
    ["2019-20", 19830000, -2260000, -11.4],
    ["2020-21", null, null, null],
    ["2021-22", 41290000, 2980000, 7.22],
    ["2022-23", 63800000, 5400000, 8.46],
    ["2023-24", 891000, 77000, 8.64],
    ["2024-25", 112460000, 10230000, 9.1],
  ]);
});

test("growth is blank across the gap and around the suspect year", () => {
  assert.deepEqual(s.years.map((y) => y.metrics.revenueGrowthPct), [
    { value: null, reason: "no_previous_year" },
    { value: 423.91, caveat: "previous_year_partial" },
    { value: 122.72 },
    { value: -7.64 },
    { value: null, reason: "no_accounts" },
    { value: null, reason: "previous_year_unavailable" },
    { value: 54.52 },
    { value: null, reason: "current_year_suspect" },
    { value: null, reason: "previous_year_suspect" },
  ]);
});

test("the suspect value is reported as filed, never corrected", () => {
  const a = year(s, "2023-24").accounts!;
  assert.equal(a.status, "suspect");
  assert.deepEqual(a.reported, { revenue: "8.91", profit: "0.77", unit: "lakhs" });
});

test("revision supersedes and the original stays visible", () => {
  const y = year(s, "2021-22");
  assert.deepEqual(y.versions.map((v) => [v.sourceId, v.revenueInr, v.profitInr, v.current]),
    [["S1166", 40290000, 3150000, false], ["S1171", 41290000, 2980000, true]]);
});

test("long-run growth uses endpoints only", () => {
  assert.deepEqual(s.summary, { revenueCagrPct: { value: 42.04, caveat: "endpoints_only" }, cagrFrom: "2017-18", cagrTo: "2024-25" });
});

test("audit findings are all flagged", () => {
  for (const c of ["DUPLICATE_RECORD", "NORMALISED_DATE", "SUSPECT_SCALE", "REVISED_ACCOUNTS", "REPAID_BEFORE_REGISTERED",
    "MISSING_ACCOUNTS", "MISSING_ANNUAL_RETURN", "PARTIAL_FIRST_YEAR", "LATE_FILING", "ID_DATE_ORDER"])
    assert.ok(codes(s).includes(c), c);
  assert.equal(codes(s).filter((c) => c === "MISSING_ANNUAL_RETURN").length, 6);
  assert.equal(codes(s).filter((c) => c === "ID_DATE_ORDER").length, 2);
  assert.ok(!codes(s).includes("LARGE_CHANGE"));
});

test("every issue reference resolves and every event sits in exactly one year", () => {
  const known = new Set(s.issues.map((i) => i.id));
  for (const x of [...s.events, ...s.years]) for (const id of x.issueIds) assert.ok(known.has(id), id);
  assert.deepEqual(s.years.flatMap((y) => y.eventIds).sort(), s.events.map((e) => e.id).sort());
});
