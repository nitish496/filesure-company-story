/** Pure and deterministic: raw file text in, CompanyStory out. No clock, network or files. */
import { createIssueLog } from "./issues.ts";
import { cmp, reconcile } from "./reconcile.ts";
import { addTrends } from "./trends.ts";
import { InputError, LIMITS, readDocument, fyName, fyStart, nameKey, type Row } from "./parse.ts";
import type { CompanyStory, EventType, FiscalYear, StoryEvent, Version } from "./types.ts";

export { InputError, LIMITS };

const TITLES: Record<EventType, (r: Row) => string> = {
  incorporation: () => "Company incorporated",
  accounts: (r) => `${r.details.revised ? "Revised accounts" : "Accounts"} for FY${r.fy}`,
  annual_return: (r) => `Annual return for FY${r.fy}`,
  share_allotment: () => "Shares allotted",
  loan_registered: (r) => `Loan registered: ${r.details.lender}`,
  loan_repaid: (r) => `Loan repaid: ${r.details.lender}`,
  director_left: (r) => `Director left: ${r.details.name}`,
  director_joined: (r) => `Director joined: ${r.details.name}`,
  unrecognised: (r) => `Filing: ${r.details.form}`,
};

/** `latest` is the last date a filing can carry (YYYY-MM-DD), passed in so that this stays clock-free. */
export function buildStory(rawText: string, sha256: string, latest: string): CompanyStory {
  const { name, disclaimer, filings } = readDocument(rawText, latest);

  const log = createIssueLog();
  const { flag } = log;

  const { rows, rejected, unused } = reconcile(filings, flag);

  // 3. Per-row notes.
  for (const r of rows) {
    const on = { events: [r.id], years: [r.fy] };
    if (r.dateNormalised) flag("NORMALISED_DATE", "info", r.id, `${r.id} used a DD/MM/YYYY date, read as ${r.filedOn}.`, r.rows, on);
    if (r.type === "unrecognised") flag("UNKNOWN_FORM", "warning", r.id, `${r.id} has a form type this pipeline does not know.`, r.rows, on);
    if (r.unknownFields.length) flag("UNKNOWN_FIELD", "warning", r.id, `${r.id} has fields that were not used: ${r.unknownFields.join(", ")}.`, r.rows, on);
    if (r.ignoredYear) flag("IGNORED_YEAR", "info", r.id, `${r.id} is dated by filing; its financial_year was not used.`, r.rows, on);
    if ((r.type === "accounts" || r.type === "annual_return") && r.filedOn <= `${fyStart(r.fy) + 1}-03-31`)
      flag("FILED_BEFORE_YEAR_END", "warning", r.id, `${r.id} was filed before FY${r.fy} ended.`, r.rows, on);
  }
  // Filing ids usually rise with time; a step back is worth a look, not proof of an error.
  const numbered = rows.filter((r) => /^S\d{1,15}$/.test(r.id)).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  numbered.forEach((r, i) => {
    const before = numbered[i - 1];
    if (before && r.filedOn < before.filedOn)
      flag("ID_DATE_ORDER", "info", r.id, `${r.id} is dated ${r.filedOn}, earlier than ${before.id} (${before.filedOn}).`, r.rows, { events: [r.id] });
  });

  // 4. Events that depend on each other.
  const incorporations = rows.filter((r) => r.type === "incorporation");
  const incorporated = incorporations[0];
  if (incorporations.length > 1) flag("MULTIPLE_INCORPORATION", "error", "company", "There is more than one incorporation filing.", incorporations.flatMap((r) => r.rows), { events: incorporations.map((r) => r.id) });
  const directors = new Set(incorporated?.details.directors?.map(nameKey));
  const loanKey = (r: Row) => JSON.stringify([nameKey(r.details.lender!), r.details.amountInr]);
  const lenders = new Set(rows.filter((r) => r.type === "loan_registered").map((r) => nameKey(r.details.lender!)));
  const open = new Map<string, typeof rows>();
  const orphans: typeof rows = [];
  // Dates have no time of day, so a repayment is matched after every registration of the same date.
  const repayment = (r: Row) => Number(r.type === "loan_repaid");
  for (const r of [...rows].sort((a, b) => cmp(a.filedOn, b.filedOn) || repayment(a) - repayment(b))) {
    const on = { events: [r.id], years: [r.fy] };
    if (incorporated && r.filedOn < incorporated.filedOn) flag("BEFORE_INCORPORATION", "warning", r.id, `${r.id} is dated before the incorporation filing (${incorporated.filedOn}).`, r.rows, on);
    if (r.type === "loan_registered") {
      const queue = open.get(loanKey(r));
      if (queue) queue.push(r); else open.set(loanKey(r), [r]);
    }
    // In this order, only loans registered earlier or on the same day can match.
    if (r.type === "loan_repaid" && !open.get(loanKey(r))?.pop()) orphans.push(r);
    if (incorporated && (r.type === "director_left" || r.type === "director_joined")) {
      const person = r.details.name!;
      const key = nameKey(person);
      if (r.type === "director_left" && !directors.delete(key)) flag("DIRECTOR_NOT_LISTED", "warning", r.id, `${person} left but was not a listed director.`, r.rows, on);
      if (r.type === "director_joined") {
        if (directors.has(key)) flag("DIRECTOR_ALREADY_LISTED", "warning", r.id, `${person} joined but was already a director.`, r.rows, on);
        directors.add(key);
      }
    }
  }
  // A repayment with no earlier registration may match one registered later, which contradicts the dates.
  for (const queue of open.values()) queue.reverse(); // pop() now takes the earliest
  for (const r of orphans) {
    const later = open.get(loanKey(r))?.pop();
    if (later) flag("REPAID_BEFORE_REGISTERED", "error", r.id,
      `Loan repayment ${r.id} is dated ${r.filedOn}, before the matching loan ${later.id} was registered on ${later.filedOn}. Whether the loan is still open cannot be told.`,
      [...r.rows, ...later.rows], { events: [r.id, later.id], years: [r.fy, later.fy] });
    else flag("REPAYMENT_WITHOUT_LOAN", "warning", r.id, lenders.has(nameKey(r.details.lender!))
      ? `${r.id} matches no unrepaid loan of this amount from this lender. The amount may differ, or the loan may already be repaid.`
      : `${r.id} repays a loan that is not registered in this file.`, r.rows, { events: [r.id], years: [r.fy] });
  }

  // 5. Years.
  // Years known only from rows that could not be used still count.
  const unusedYears = [...unused.unreadableAccounts.keys(), ...unused.conflictedAccounts.keys(), ...unused.returnYears];
  const starts = [...rows.map((r) => r.fy), ...unusedYears].map(fyStart);
  const years: FiscalYear[] = [];
  const first = starts.reduce((a, b) => Math.min(a, b), Infinity);
  const last = starts.reduce((a, b) => Math.max(a, b), -Infinity);
  const inYear = new Map<string, typeof rows>();
  for (const r of rows) {
    const list = inYear.get(r.fy);
    if (list) list.push(r); else inYear.set(r.fy, [r]);
  }
  // Nothing is "missing" after the last accounts or annual return. With none at all, every year is expected.
  const periodicYears = [...rows.filter((r) => r.type === "accounts" || r.type === "annual_return").map((r) => r.fy), ...unusedYears];
  const lastExpected = periodicYears.length ? periodicYears.map(fyStart).reduce((a, b) => Math.max(a, b)) : last;

  // The file has the date of the incorporation filing, not of incorporation. Accounts or a return for the
  // year before that filing show the company already existed then, so that was its first year.
  const earlier = incorporated && fyName(fyStart(incorporated.fy) - 1);
  const existedEarlier = earlier !== undefined && periodicYears.includes(earlier);
  const partialFy = !incorporated ? null : existedEarlier ? earlier! : incorporated.filedOn.slice(5) !== "04-01" ? incorporated.fy : null;

  for (let start = first; start <= last; start++) {
    const fy = fyName(start);
    const here = inYear.get(fy) ?? [];
    const on = { years: [fy] };
    const filings = here.filter((r) => r.type === "accounts");
    const versions: Version[] = filings.map((r) => ({
      sourceId: r.id, filedOn: r.filedOn, revenueInr: r.details.revenueInr!, profitInr: r.details.profitInr!,
      reported: r.reported!, revised: r.details.revised!, current: false,
    }));
    const latest = filings.at(-1);
    const same = (r: Row) => r.details.revenueInr === latest!.details.revenueInr && r.details.profitInr === latest!.details.profitInr;
    let current: number | null = null;
    if (latest && !unused.conflictedAccounts.has(fy)) {
      const supersedes = latest.details.revised && filings.slice(0, -1).every((r) => r.filedOn < latest.filedOn);
      if (filings.length === 1) current = 0;
      else if (supersedes) {
        current = filings.length - 1;
        flag("REVISED_ACCOUNTS", "info", fy, `FY${fy} accounts were revised in ${latest.id}. The revised figures are used; earlier ones are kept.`, filings.flatMap((r) => r.rows), { events: filings.map((r) => r.id), years: [fy] });
      } else if (filings.every(same)) {
        current = 0;
        flag("POSSIBLE_DUPLICATE", "warning", fy, `FY${fy} has ${filings.length} filings with the same figures under different ids.`, filings.flatMap((r) => r.rows), { events: filings.map((r) => r.id), years: [fy] });
      }
    }
    if (current !== null) versions[current]!.current = true;

    const conflict = unused.conflictedAccounts.has(fy) || (filings.length > 0 && current === null);
    const accountsState: FiscalYear["accountsState"] =
      conflict ? "conflict" : current !== null ? "reported" : unused.unreadableAccounts.has(fy) ? "unreadable" : start > lastExpected ? "not_yet_expected" : "missing";
    if (accountsState === "conflict") flag("ACCOUNTS_CONFLICT", "error", fy, unused.conflictedAccounts.has(fy)
      ? `FY${fy} has accounts rows that use the same id with different content. No figure is used.`
      : `FY${fy} has accounts that disagree with no clear revision. No figure is used.`,
      [...filings.flatMap((r) => r.rows), ...(unused.conflictedAccounts.get(fy) ?? [])].sort((a, b) => a - b), { events: filings.map((r) => r.id), years: [fy] });
    if (accountsState === "unreadable") flag("UNREADABLE_ACCOUNTS", "error", fy, `FY${fy} accounts are in the file but could not be read.`, unused.unreadableAccounts.get(fy)!, on);
    if (accountsState === "missing") flag("MISSING_ACCOUNTS", "warning", fy, `No accounts for FY${fy} in this file.`, [], on);
    if (unused.unreadableAccounts.has(fy) && (current !== null || accountsState === "conflict"))
      flag("UNREADABLE_VERSION", "warning", fy, current !== null
        ? `Another FY${fy} accounts row could not be read, so the figures shown may not be the latest.`
        : `Another FY${fy} accounts row could not be read.`, unused.unreadableAccounts.get(fy)!, on);

    const returns = here.filter((r) => r.type === "annual_return");
    const holders = new Set(returns.map((r) => r.details.shareholders!));
    if (!returns.length && !unused.returnYears.has(fy) && start <= lastExpected) flag("MISSING_ANNUAL_RETURN", "info", fy, `No annual return for FY${fy} in this file.`, [], on);
    if (holders.size > 1) flag("RETURNS_CONFLICT", "warning", fy, `FY${fy} annual returns give different shareholder counts.`, returns.flatMap((r) => r.rows), { events: returns.map((r) => r.id), years: [fy] });
    if (fy === partialFy) flag("PARTIAL_FIRST_YEAR", "info", fy, `The incorporation filing is dated ${incorporated!.filedOn}, so FY${fy} is taken to be the first year and may not be a full one.`, incorporated!.rows, on);
    const original = filings[0];
    if (original && original.filedOn > `${start + 1}-12-31`)
      flag("LATE_FILING", "info", fy, `FY${fy} accounts were filed on ${original.filedOn}, more than nine months after year end.`, original.rows, { events: [original.id], years: [fy] });

    let accounts: FiscalYear["accounts"] = null;
    if (current !== null) {
      const { current: _, ...v } = versions[current]!;
      accounts = { ...v, status: "ok" };
      if (v.revenueInr > 0 && v.profitInr > v.revenueInr) flag("PROFIT_EXCEEDS_REVENUE", "warning", fy, `FY${fy} profit is larger than revenue as filed.`, filings[current]!.rows, { events: [v.sourceId], years: [fy] });
      if (v.revenueInr < 0) flag("NEGATIVE_REVENUE", "warning", fy, `FY${fy} revenue is negative as filed.`, filings[current]!.rows, { events: [v.sourceId], years: [fy] });
    }
    years.push({
      fy, accountsState, accounts, versions,
      metrics: { marginPct: { value: null, reason: "no_accounts" }, revenueGrowthPct: { value: null, reason: "no_accounts" } },
      shareholders: holders.size === 1 ? [...holders][0]! : null,
      eventIds: here.map((r) => r.id), issueIds: [],
    });
  }

  // 6. Compare years with each other.
  const summary = addTrends(years, partialFy, (sourceId) => rows.find((r) => r.id === sourceId)!.rows, flag);

  const events: StoryEvent[] = rows.map((r) => ({
    id: r.id, type: r.type, filedOn: r.filedOn, fy: r.fy, title: TITLES[r.type](r),
    details: r.details, sourceRows: r.rows, issueIds: log.forEvent(r.id),
  }));
  for (const y of years) y.issueIds = log.forYear(y.fy);
  return {
    schemaVersion: "1.0",
    source: { sha256, recordCount: filings.length, disclaimer },
    company: { name },
    summary, years, events, issues: log.all(), rejected,
  };
}
