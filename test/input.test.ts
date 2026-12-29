import { test } from "node:test";
import assert from "node:assert/strict";
import { buildStory, InputError, LIMITS } from "../src/story.ts";
import { run, accounts, year, codes } from "./helpers.ts";

const sha = "0".repeat(64);
const wrap = (filings: unknown) => JSON.stringify({ note: "n", company: "C", filings });

test("fatal input stops the build", () => {
  for (const bad of ["", "   ", "{", "[]", "null", '{"company":"C"}', wrap({}), JSON.stringify({ note: "n", filings: [] }),
    JSON.stringify({ note: "n", company: "x".repeat(201), filings: [] }), "[".repeat(100_000),
    wrap(Array(LIMITS.records + 1).fill(0))])
    assert.throws(() => buildStory(bad, sha, "2027-01-01"), InputError, bad.slice(0, 40));
});

test("an empty filings list is a valid empty story", () => {
  const s = run([]);
  assert.deepEqual([s.years, s.events, s.issues, s.rejected], [[], [], [], []]);
  assert.deepEqual(s.summary.revenueCagrPct, { value: null, reason: "not_enough_years" });
});

test("bad records are rejected with a reason and the rest continue", () => {
  const good = accounts("A1", "2020-21", "2021-10-01", 10);
  const s = run([
    null, 5, [], {},
    { ...good, id: "B1", filed: "31/02/2021" },
    { ...good, id: "B2", filed: "2021-1-5" },
    { ...good, id: "B3", financial_year: "2020-22" },
    { ...good, id: "B4", unit: "millions" },
    { ...good, id: "B5", revenue: "96.4" },
    { ...good, id: "B6", revenue: 0.000001 },
    { ...good, id: "B7", revenue: 1e300 },
    { id: "B8", form: "Director joined", filed: "2021-01-01", name: "x".repeat(201) },
    { id: "B9", form: "Director joined", filed: "2021-01-01", name: "a\u202Eb" },
    { id: "B10", form: "Loan registered", filed: "2021-01-01", lender: "L", amount_inr: -5 },
    good,
  ]);
  assert.equal(s.rejected.length, 14);
  assert.ok(s.rejected.every((r) => r.reason.length > 0));
  assert.deepEqual(s.events.map((e) => e.id), ["A1"]);
});

test("unreadable accounts are not reported as missing", () => {
  const s = run([accounts("A1", "2019-20", "2020-10-01", 10), { ...accounts("A2", "2020-21", "2021-10-01", 10), unit: "?" }, accounts("A3", "2021-22", "2022-10-01", 10)]);
  assert.equal(year(s, "2020-21").accountsState, "unreadable");
  assert.ok(codes(s).includes("UNREADABLE_ACCOUNTS"));
  assert.ok(!codes(s).includes("MISSING_ACCOUNTS"));
});

test("unit conversion is exact", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 1124.6, { profit: -4.1 })]);
  assert.equal(s.years[0]!.accounts!.revenueInr, 112460000);
  assert.equal(s.years[0]!.accounts!.profitInr, -410000);
});

test("same id with different content is trusted by neither", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10), accounts("A1", "2020-21", "2021-10-01", 11)]);
  assert.equal(s.rejected.length, 2);
  assert.ok(codes(s).includes("CONFLICTING_ID"));
});

test("two differing accounts with no revision mark leave the year unresolved", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10), accounts("A2", "2020-21", "2021-11-01", 11)]);
  assert.equal(s.years[0]!.accountsState, "conflict");
  assert.equal(s.years[0]!.accounts, null);
  assert.equal(s.years[0]!.versions.length, 2);
});

test("two revisions on the same day are a conflict", () => {
  const r = { note: "Revised" };
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10), accounts("A2", "2020-21", "2021-11-01", 11, r), accounts("A3", "2020-21", "2021-11-01", 12, r)]);
  assert.equal(s.years[0]!.accountsState, "conflict");
});

test("zero and negative revenue do not produce nonsense metrics", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 0), accounts("A2", "2021-22", "2022-10-01", -5), accounts("A3", "2022-23", "2023-10-01", 10)]);
  assert.deepEqual(s.years[0]!.metrics.marginPct, { value: null, reason: "revenue_not_positive" });
  assert.deepEqual(s.years[2]!.metrics.revenueGrowthPct, { value: null, reason: "base_not_positive" });
  assert.ok(codes(s).includes("NEGATIVE_REVENUE"));
});

test("a large jump with one neighbour is a note, not a suspect", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 1), accounts("A2", "2021-22", "2022-10-01", 100)]);
  assert.ok(codes(s).includes("LARGE_CHANGE"));
  assert.equal(s.years[1]!.accounts!.status, "ok");
});

test("unknown forms and fields are kept and flagged", () => {
  const s = run([{ id: "Z1", form: "Charge modified", filed: "2021-01-01", __proto__x: 1 }]);
  assert.equal(s.events[0]!.type, "unrecognised");
  assert.ok(codes(s).includes("UNKNOWN_FORM") && codes(s).includes("UNKNOWN_FIELD"));
});

test("markup in text stays plain text", () => {
  const s = run([{ id: "D1", form: "Director joined", filed: "2021-01-01", name: "<img src=x>" }]);
  assert.equal(s.events[0]!.details.name, "<img src=x>");
});

test("loan repayment matches an earlier registration only", () => {
  const loan = { lender: "L", amount_inr: 100 };
  const ok = run([{ id: "L1", form: "Loan registered", filed: "2020-01-01", ...loan }, { id: "L2", form: "Loan repaid", filed: "2021-01-01", ...loan }]);
  assert.ok(!codes(ok).some((c) => c.startsWith("REPA")));
  const orphan = run([{ id: "L2", form: "Loan repaid", filed: "2021-01-01", ...loan }]);
  assert.ok(codes(orphan).includes("REPAYMENT_WITHOUT_LOAN"));
});

test("same input, same output, whatever the row order within a date", () => {
  const rows = [accounts("A2", "2021-22", "2022-10-01", 10), accounts("A1", "2020-21", "2022-10-01", 10)];
  for (const order of [rows, [...rows].reverse()]) assert.deepEqual(run(order).events.map((e) => e.id), ["A1", "A2"]);
});

test("10,000 rows build in reasonable time", () => {
  const rows = Array.from({ length: 10_000 }, (_, i) => ({ id: `D${i}`, form: "Director joined", filed: "2021-01-01", name: `P${i}` }));
  const t = Date.now();
  assert.equal(run(rows).events.length, 10_000);
  assert.ok(Date.now() - t < 5000);
});

test("worst-case rows do not go quadratic", () => {
  const loans = Array.from({ length: 10_000 }, (_, i) => ({ id: `L${i}`, form: i < 5000 ? "Loan registered" : "Loan repaid",
    filed: i < 5000 ? "01/01/2021" : "01/01/2020", lender: "L", amount_inr: 1, extra: 1 }));
  const t = Date.now();
  assert.equal(run(loans).events.length, 10_000);
  assert.ok(Date.now() - t < 3000, `took ${Date.now() - t} ms`);
});

test("a multi-line note is allowed", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10, { note: "Revised\nsee annexure" })]);
  assert.equal(s.rejected.length, 0);
});

test("hidden characters in a field name do not reach messages", () => {
  const s = run([{ id: "Z1", form: "Director joined", filed: "2021-01-01", name: "A", ["x\u202Ey"]: 1 }]);
  assert.ok(!JSON.stringify(s.issues).includes("\u202E"));
});

test("an unreadable revision is called out beside the older figures", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10), { ...accounts("A2", "2020-21", "2021-11-01", 11), filed: "soon" }]);
  assert.ok(codes(s).includes("UNREADABLE_VERSION"));
});
