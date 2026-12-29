// Release review: each test reproduces one finding.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { buildStory, InputError } from "../src/story.ts";
import { run, accounts, year, codes } from "./helpers.ts";

const sha = "0".repeat(64);
const loan = (id: string, form: string, extra: object = {}) =>
  ({ id, form, filed: form === "Loan repaid" ? "2021-01-01" : "2020-01-01", lender: "B", amount_inr: 100, ...extra });
const inc = (filed: string) => ({ id: "I", form: "Incorporation", filed, directors: ["Arvind Rao"], capital_inr: 1 });
const messages = (s: ReturnType<typeof run>) => s.issues.map((i) => i.message).join("\n");

test("1: accounts filed before their year started are refused", () => {
  assert.equal(run([accounts("a", "2019-20", "2019-03-31", 10)]).rejected.length, 1);
  assert.equal(run([accounts("a", "2019-20", "2019-04-01", 10)]).rejected.length, 0);
});

test("2: a filing date is not stated as the incorporation date", () => {
  const s = run([inc("2019-07-01"), { ...inc("2019-07-01"), id: "D", form: "Director joined", filed: "2019-01-01", name: "X", directors: undefined, capital_inr: undefined }]);
  assert.doesNotMatch(messages(s), /was incorporated/);
});

test("2: accounts for the year before the filing make that the first, partial year", () => {
  const s = run([inc("2019-04-05"), accounts("a", "2018-19", "2019-10-01", 1), accounts("b", "2019-20", "2020-10-01", 5)]);
  assert.ok(year(s, "2018-19").issueIds.includes("PARTIAL_FIRST_YEAR:2018-19"));
  assert.ok(!year(s, "2019-20").issueIds.some((i) => i.startsWith("PARTIAL")));
  assert.deepEqual(year(s, "2019-20").metrics.revenueGrowthPct, { value: 400, caveat: "previous_year_partial" });
});

test("3: invisible characters are refused, Indic joiners and emoji selectors are not", () => {
  for (const ch of ["\u200b", "\u2060", "\ufeff", "\u00ad", "\u{e0041}", "\u3164"])
    assert.equal(run([loan("1", "Loan registered", { lender: `B${ch}` })]).rejected.length, 1, ch.codePointAt(0)!.toString(16));
  for (const ch of ["\u200c", "\u200d", "\ufe0f"])
    assert.equal(run([loan("1", "Loan registered", { lender: `B${ch}C` })]).rejected.length, 0);
});

test("4: spacing, case and joiners do not split a lender, director or id", () => {
  for (const lender of ["B ", " b", "B\u200d"])
    assert.ok(!codes(run([loan("1", "Loan registered"), loan("2", "Loan repaid", { lender })])).includes("REPAYMENT_WITHOUT_LOAN"), lender);
  const s = run([inc("2019-04-01"), { id: "D", form: "Director left", filed: "2020-01-01", name: "arvind  rao " }]);
  assert.ok(!codes(s).includes("DIRECTOR_NOT_LISTED"));
  const twice = run([loan("S1", "Loan registered"), loan("S1 ", "Loan registered")]);
  assert.equal(twice.events.length, 1);
});

test("5: a part repayment is not called an unregistered loan", () => {
  const s = run([loan("1", "Loan registered"), loan("2", "Loan repaid", { amount_inr: 50 })]);
  assert.doesNotMatch(messages(s), /a loan that is not registered/);
  assert.match(messages(s), /of this amount/);
});

test("6: unreadable-accounts issues point at their rows", () => {
  const bad = { ...accounts("b", "2020-21", "2021-10-01", 1), unit: "?" };
  const only = run([accounts("a", "2019-20", "2020-10-01", 10), bad]);
  assert.deepEqual(only.issues.find((i) => i.code === "UNREADABLE_ACCOUNTS")!.sourceRows, [1]);
  const beside = run([accounts("a", "2020-21", "2021-10-01", 10), bad]);
  assert.deepEqual(beside.issues.find((i) => i.code === "UNREADABLE_VERSION")!.sourceRows, [1]);
});

test("7: revenue falling to zero is a large change", () => {
  const s = run([100, 0, 100].map((r, i) => accounts(`a${i}`, `${2019 + i}-${20 + i}`, `${2020 + i}-10-01`, r)));
  assert.equal(s.issues.filter((i) => i.code === "LARGE_CHANGE").length, 2);
  assert.equal(s.summary.revenueCagrPct.value, null);
  const flat = run([0, 0].map((r, i) => accounts(`a${i}`, `${2019 + i}-${20 + i}`, `${2020 + i}-10-01`, r)));
  assert.ok(!codes(flat).includes("LARGE_CHANGE"));
});

test("8: a repeated key stops the build", () => {
  for (const body of ['{"company":"C","company":"D","filings":[]}', '{"company":"C","filings":[{"revenue":1,"reven\\u0075e" : 2}]}'])
    assert.throws(() => buildStory(body, sha, "2030-01-01"), (e: Error) => e instanceof InputError && /appears twice/.test(e.message));
  const same = '{"company":"a\\":b","filings":[{"id":"x"},{"id":"x"}]}';
  assert.equal(buildStory(same, sha, "2030-01-01").rejected.length, 2);
});

test("9: a date after the build day is refused and does not stretch the years", () => {
  const body = JSON.stringify({ company: "C", filings: [accounts("a", "2019-20", "2020-10-01", 10),
    { id: "D", form: "Director joined", filed: "2095-01-01", name: "X" }, accounts("z", "2094-95", "2095-10-01", 1)] });
  const s = buildStory(body, sha, "2027-01-01");
  assert.equal(s.rejected.length, 2);
  assert.deepEqual(s.years.map((y) => y.fy), ["2019-20"]);
});

test("10: the Node version is pinned and CI runs the check", () => {
  const at = (p: string) => new URL(`../${p}`, import.meta.url);
  assert.equal(readFileSync(at(".nvmrc"), "utf8").trim(), "24");
  assert.ok(existsSync(at(".github/workflows/check.yml")));
  assert.match(readFileSync(at(".github/workflows/check.yml"), "utf8"), /npm run check/);
});
