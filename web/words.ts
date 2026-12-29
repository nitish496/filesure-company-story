/** Turns the checked record into plain English. No DOM here. */
import type { CompanyStory, FiscalYear, IssueCode, StoryEvent } from "../src/types.ts";

const num = (n: number, digits = 2) => n.toLocaleString("en-IN", { maximumFractionDigits: digits });

/** Rupees the way an Indian business owner says them. */
export function money(inr: number): string {
  const sign = inr < 0 ? "−" : "";
  const n = Math.abs(inr);
  if (n >= 1e7) return `${sign}₹${num(n / 1e7)} crore`;
  if (n >= 1e5) return `${sign}₹${num(n / 1e5)} lakh`;
  return `${sign}₹${num(n)}`;
}

export const fy = (name: string) => `FY ${name}`;
export const shortFy = (name: string) => `’${name.slice(2, 4)}–${name.slice(5)}`;
export const date = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** The checker writes ISO dates and "FY2019-20"; show them the way the rest of the page does. */
export const tidy = (message: string) => message.replace(/\b\d{4}-\d{2}-\d{2}\b/g, (iso) => date(iso)).replace(/\bFY(?=\d)/g, "FY ");
export const percent = (n: number) => `${num(Math.abs(n), 1)}%`;

const profitLine = (p: number) => (p > 0 ? `Profit ${money(p)}.` : p < 0 ? `Loss of ${money(-p)}.` : "No profit, no loss.");

export function headline(y: FiscalYear): string {
  const a = y.accounts;
  if (!a) {
    return {
      missing: "No accounts in this file for this year",
      conflict: "The accounts disagree, so no figure is shown",
      unreadable: "The accounts could not be read",
      not_yet_expected: "Accounts are not expected yet",
      reported: "No usable figure",
    }[y.accountsState];
  }
  if (a.status === "suspect") return `Revenue filed as ${money(a.revenueInr)}, which looks wrong`;
  const g = y.metrics.revenueGrowthPct;
  if (g.value === null) return `Revenue of ${money(a.revenueInr)}`;
  if (g.value === 0) return `Revenue unchanged at ${money(a.revenueInr)}`;
  return `Revenue ${g.value > 0 ? "rose" : "fell"} ${percent(g.value)} to ${money(a.revenueInr)}`;
}

export function subline(y: FiscalYear): string {
  const a = y.accounts;
  if (!a) return "The chart leaves a gap here. Nothing is estimated.";
  if (a.status === "suspect") return "Shown exactly as filed, kept off the line and out of growth figures.";
  const part = y.metrics.revenueGrowthPct.value !== null && y.metrics.revenueGrowthPct.caveat === "previous_year_partial";
  return profitLine(a.profitInr) + (part ? " The year before was probably a part year, so growth looks bigger than it was." : "");
}

export function eventLine(e: StoryEvent): string {
  const d = e.details;
  switch (e.type) {
    case "incorporation": return `Company incorporated with ${money(d.capitalInr!)} capital. Directors: ${d.directors!.join(", ") || "none listed"}.`;
    case "share_allotment": return `Raised ${money(d.raisedInr!)} by issuing ${num(d.shares!)} shares.`;
    case "loan_registered": return `Borrowed ${money(d.amountInr!)} from ${d.lender}.`;
    case "loan_repaid": return `Repaid ${money(d.amountInr!)} to ${d.lender}.`;
    case "director_joined": return `${d.name} joined as director.`;
    case "director_left": return `${d.name} left as director.`;
    case "accounts": return `${d.revised ? "Revised accounts" : "Accounts"}: revenue ${money(d.revenueInr!)}, profit ${money(d.profitInr!)}.`;
    case "annual_return": return `Annual return: ${num(d.shareholders!)} shareholders.`;
    default: return `Filing of an unfamiliar type: ${d.form}.`;
  }
}

export const isRoutine = (e: StoryEvent) => e.type === "accounts" || e.type === "annual_return";

/** What this page did about each kind of problem. */
export const HANDLED: Record<IssueCode, [title: string, action: string]> = {
  ACCOUNTS_CONFLICT: ["Accounts that disagree", "We show no figure for the year rather than pick one."],
  BEFORE_INCORPORATION: ["Dated before the incorporation filing", "Kept, and flagged."],
  CONFLICTING_ID: ["One filing number, two contents", "Neither version is used."],
  DIRECTOR_ALREADY_LISTED: ["Director joined twice", "Both filings are shown."],
  DIRECTOR_NOT_LISTED: ["Unlisted director left", "Shown as filed, and flagged."],
  DUPLICATE_RECORD: ["The same filing twice", "Counted once."],
  FILED_BEFORE_YEAR_END: ["Filed before the year ended", "Kept, and flagged."],
  ID_DATE_ORDER: ["Filing numbers out of date order", "We go by the date and leave the filing unchanged."],
  IGNORED_YEAR: ["Unneeded year on a filing", "We go by the filing date."],
  LARGE_CHANGE: ["A very large change", "Shown as filed. Not used for long-run growth."],
  LATE_FILING: ["Filed late", "Noted. This is a rule of thumb, not the legal deadline."],
  MISSING_ACCOUNTS: ["A year with no accounts", "We leave a gap. No estimate, no zero, no growth across it."],
  MISSING_ANNUAL_RETURN: ["No annual return", "Noted. It may exist but not be in this file."],
  MULTIPLE_INCORPORATION: ["Incorporated more than once", "All are shown."],
  NEGATIVE_REVENUE: ["Revenue below zero", "Shown as filed."],
  NORMALISED_DATE: ["A date written differently", "Read as day/month/year."],
  PARTIAL_FIRST_YEAR: ["First year was probably short", "Growth from it is marked as inflated."],
  POSSIBLE_DUPLICATE: ["Possible duplicate accounts", "Figures match, so one is used."],
  PROFIT_EXCEEDS_REVENUE: ["Profit larger than revenue", "Shown as filed, and flagged."],
  REJECTED_RECORD: ["A row we could not use", "Left out, and listed at the end of the page."],
  REPAID_BEFORE_REGISTERED: ["Loan repaid before it was registered", "Both dates are kept. We do not say whether the loan is still open."],
  REPAYMENT_WITHOUT_LOAN: ["Repayment with no matching loan", "Shown as filed, and flagged."],
  RETURNS_CONFLICT: ["Annual returns disagree", "No shareholder count is shown."],
  REVISED_ACCOUNTS: ["Accounts were revised", "The revision is used; the original stays visible."],
  SUSPECT_SCALE: ["Revenue looks like a unit mistake", "Shown as filed and not corrected. Kept off the line and out of growth."],
  UNKNOWN_FIELD: ["Extra fields", "Not used."],
  UNKNOWN_FORM: ["Unfamiliar form", "Listed, not interpreted."],
  UNREADABLE_ACCOUNTS: ["Unreadable accounts", "No figure is shown."],
  UNREADABLE_VERSION: ["One version unreadable", "The figures shown may not be the latest."],
};

const anchors = new WeakMap<CompanyStory, Map<string, string>>();
/**
 * The DOM id for an issue, and what links to it. Issue ids carry ":" and filing ids from the file,
 * which do not work as they are in both a link and a selector.
 */
export function anchor(story: CompanyStory, issueId: string): string {
  let map = anchors.get(story);
  if (!map) anchors.set(story, (map = new Map(story.issues.map((i, n) => [i.id, `issue-${n}`]))));
  return map.get(issueId)!;
}

export function overview(s: CompanyStory) {
  const good = s.years.filter((y) => y.accounts?.status === "ok");
  const first = good[0]?.accounts;
  const last = good.at(-1)?.accounts;
  return {
    good,
    first: good[0],
    last: good.at(-1),
    profitable: good.filter((y) => y.accounts!.profitInr > 0).length,
    sentence: !last
      ? "This file has no usable revenue figures"
      : good.length === 1
        ? `Revenue was ${money(last.revenueInr)} in ${fy(good[0]!.fy)}`
        : `Revenue went from ${money(first!.revenueInr)} to ${money(last.revenueInr)}`,
    serious: s.issues.filter((i) => i.severity !== "info"),
  };
}
