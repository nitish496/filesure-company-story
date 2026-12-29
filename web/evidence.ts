/** Each problem drawn from the filings themselves, so the reader can see it rather than take our word. */
import type { CompanyStory, FiscalYear, Issue } from "../src/types.ts";
import { el } from "./dom.ts";
import { date, money, shortFy } from "./words.ts";

/** Two filings in the order their dates put them. */
function order(story: CompanyStory, issue: Issue) {
  const events = story.events.filter((e) => e.sourceRows.some((r) => issue.sourceRows.includes(r))).slice(0, 4);
  if (events.length < 2) return null;
  events.sort((a, b) => (a.filedOn < b.filedOn ? -1 : 1));
  const what: Record<string, string> = { loan_repaid: "Loan repaid", loan_registered: "Loan registered", accounts: "Accounts filed" };
  return el("ol", { class: "ev ev--order" }, ...events.map((e, i) => el("li", { style: `--i:${i}` },
    el("b", {}, what[e.type] ?? e.title), el("time", { datetime: e.filedOn }, date(e.filedOn)))));
}

/** The doubtful figure next to its neighbours, all on one scale. */
function scale(years: FiscalYear[], at: number) {
  const near = years.slice(Math.max(0, at - 2), at + 2);
  const max = Math.max(1, ...near.map((y) => y.accounts?.revenueInr ?? 0));
  return el("div", { class: "ev ev--scale" }, ...near.map((y, i) => {
    const a = y.accounts;
    return el("div", { class: y === years[at] ? "ev__col ev__col--odd" : "ev__col", style: `--i:${i};--h:${a ? Math.max(0.012, a.revenueInr / max) : 0}` },
      el("span", {}, a ? money(a.revenueInr).replace(" crore", " Cr").replace(" lakh", " L") : "none"), el("i", {}), el("small", {}, shortFy(y.fy)));
  }));
}

/** A run of years with the empty one left open. */
function gap(years: FiscalYear[], at: number) {
  return el("ol", { class: "ev ev--gap" }, ...years.slice(Math.max(0, at - 3), at + 4).map((y, i) =>
    el("li", { class: y.accounts ? "" : "is-empty", style: `--i:${i}` }, el("b", {}, y.accounts ? "Filed" : "?"), el("small", {}, shortFy(y.fy)))));
}

/** Anything else: the row itself, as a filing slip. */
function slip(row: unknown) {
  // A kept number is an object with no prototype; it is not a row.
  if (typeof row !== "object" || row === null || Object.getPrototypeOf(row) === null) return null;
  return el("dl", { class: "ev ev--slip" }, ...Object.entries(row).slice(0, 7).map(([k, v], i) =>
    el("div", { style: `--i:${i}` }, el("dt", {}, k.replace(/_/g, " ").slice(0, 40)), el("dd", {}, JSON.stringify(v)?.slice(0, 80) ?? ""))));
}

export function evidence(story: CompanyStory, issue: Issue, rows: unknown[]) {
  const at = story.years.findIndex((y) => y.issueIds.includes(issue.id));
  if (issue.code === "REPAID_BEFORE_REGISTERED") return order(story, issue) ?? slip(rows[issue.sourceRows[0]!]);
  if (issue.code === "SUSPECT_SCALE" && at >= 0) return scale(story.years, at);
  if (issue.code === "MISSING_ACCOUNTS" && at >= 0) return gap(story.years, at);
  return issue.sourceRows.length ? slip(rows[issue.sourceRows[0]!]) : null;
}
