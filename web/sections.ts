/** The year chapters, the data checks and the footer. */
import type { CompanyStory, FiscalYear, Issue } from "../src/types.ts";
import { el } from "./dom.ts";
import { evidence } from "./evidence.ts";
import { HANDLED, anchor, date, eventLine, fy, headline, isRoutine, money, percent, subline, tidy } from "./words.ts";

const FEW = 8;
const MOMENTS = 12;
const PAGE = 50;

/** A long list drawn a page at a time, so a large file cannot lock the tab. `reveal` draws up to one item. */
function paged<T>(list: HTMLElement, items: T[], draw: (item: T, n: number) => Node) {
  let drawn = 0;
  const more = el("button", { type: "button", class: "btn btn--small" });
  const upTo = (count: number) => {
    const end = Math.min(items.length, Math.ceil(count / PAGE) * PAGE);
    if (end > drawn) {
      list.append(...items.slice(drawn, end).map((item, i) => draw(item, drawn + i)));
      drawn = end;
    }
    more.textContent = `Show ${Math.min(PAGE, items.length - drawn)} more (${items.length - drawn} left)`;
    more.hidden = drawn >= items.length;
  };
  more.addEventListener("click", () => upTo(drawn + 1));
  upTo(1);
  return { list, more, reveal: (n: number) => upTo(n + 1) };
}

const indexes = new WeakMap<CompanyStory, { events: Map<string, CompanyStory["events"][number]>; issues: Map<string, Issue> }>();
/** Lookups by id, built once per story: searching the list each time is quadratic. */
function byId(story: CompanyStory) {
  let index = indexes.get(story);
  if (!index) indexes.set(story, (index = { events: new Map(story.events.map((e) => [e.id, e])), issues: new Map(story.issues.map((i) => [i.id, i])) }));
  return index;
}

/** The year in figures, each one read straight from a filing or worked out by the checker. */
function ledger(story: CompanyStory, y: FiscalYear) {
  const a = y.accounts;
  const growth = y.metrics.revenueGrowthPct.value;
  const best = Math.max(1, ...story.years.map((x) => (x.accounts?.status === "ok" ? x.accounts.revenueInr : 0)));
  const items: [string, string | null][] = [
    ["Revenue", a ? money(a.revenueInr) : null],
    [a && a.profitInr < 0 ? "Loss" : "Profit", a ? money(Math.abs(a.profitInr)) : null],
    ["Change on last year", growth === null ? null : `${growth < 0 ? "Down" : "Up"} ${percent(growth)}`],
    ["Shareholders", y.shareholders === null ? null : y.shareholders.toLocaleString("en-IN")],
    ["Filings", String(y.eventIds.length)],
  ];
  const share = a && a.status === "ok" ? Math.max(0, a.revenueInr) / best : null;
  return el("div", { class: "ledger" },
    el("dl", {}, ...items.map(([k, v]) => el("div", { class: v ? "" : "is-none" }, el("dt", {}, k), el("dd", {}, v ?? "Not shown")))),
    share === null ? null : el("p", { class: "ledger__share" },
      el("span", { class: "ledger__bar", "aria-hidden": "true" }, el("i", { style: `width:${Math.max(1, share * 100)}%` })),
      share === 1 ? "The highest revenue in the file" : `${percent(share * 100)} of the highest year’s revenue`));
}

/** What the whole file adds up to, before the years are read one by one. */
export function tally(story: CompanyStory) {
  const of = (type: string) => story.events.filter((e) => e.type === type);
  const sum = (type: string, pick: "raisedInr" | "amountInr") => of(type).reduce((n, e) => n + (e.details[pick] ?? 0), 0);
  const items: [string, string, number][] = [
    [String(story.years.length), "financial years", story.years.length],
    [String(story.events.length), "filings read", story.events.length],
    [money(sum("share_allotment", "raisedInr")), "raised by issuing shares", of("share_allotment").length],
    [money(sum("loan_registered", "amountInr")), "borrowed, on registered loans", of("loan_registered").length],
    [money(sum("loan_repaid", "amountInr")), "repaid", of("loan_repaid").length],
    [`${of("director_joined").length} in, ${of("director_left").length} out`, "directors after incorporation", of("director_joined").length + of("director_left").length],
  ];
  return el("dl", { class: "tally" }, ...items.filter((i) => i[2] > 0).map(([v, k]) => el("div", {}, el("dt", {}, k), el("dd", {}, v))));
}

/** What to ask the company about each kind of problem. Questions only: the file cannot answer them. */
const ASK: Partial<Record<Issue["code"], string>> = {
  REPAID_BEFORE_REGISTERED: "When was this loan actually taken, and why was it registered after the repayment?",
  SUSPECT_SCALE: "Is this revenue figure in the right unit? Check it against the signed accounts",
  MISSING_ACCOUNTS: "Can we see the accounts for the missing year?",
  ACCOUNTS_CONFLICT: "Which of the two sets of accounts is the right one?",
  CONFLICTING_ID: "Which of the two filings under this number is genuine?",
  REPAYMENT_WITHOUT_LOAN: "Which loan did this repayment close?",
  BEFORE_INCORPORATION: "Why is there a filing dated before the incorporation filing?",
  RETURNS_CONFLICT: "How many shareholders did the company have?",
};

/** Any two years side by side. Amounts only: a growth rate across a gap would mislead. */
function compare(story: CompanyStory) {
  const ys = story.years;
  if (ys.length < 2) return null;
  const good = (y: FiscalYear) => y.accounts?.status === "ok" ? y.accounts : null;
  const usable = ys.filter(good);
  const pick = (label: string, at: FiscalYear) => {
    const s = el("select", {}, ...ys.map((y) => el("option", { value: y.fy }, fy(y.fy))));
    s.value = at.fy;
    return { s, box: el("label", {}, label, s) };
  };
  const a = pick("From", usable[0] ?? ys[0]!), b = pick("To", usable.at(-1) ?? ys.at(-1)!);
  const body = el("tbody", {});
  const head = el("tr", {});
  const draw = () => {
    const [x, y] = [a, b].map((p) => ys.find((q) => q.fy === p.s.value)!) as [FiscalYear, FiscalYear];
    const row = (name: string, get: (q: FiscalYear) => number | null, show: (n: number) => string) => {
      const m = get(x), n = get(y);
      const moved = m === null || n === null ? "Cannot compare" : m === n ? "No change" : `${n > m ? "Up" : "Down"} ${show(Math.abs(n - m))}`;
      return el("tr", {}, el("th", { scope: "row" }, name), el("td", { "data-year": fy(x.fy) }, m === null ? "Not shown" : show(m)), el("td", { "data-year": fy(y.fy) }, n === null ? "Not shown" : show(n)), el("td", {}, moved));
    };
    head.replaceChildren(el("td", {}), el("th", { scope: "col" }, fy(x.fy)), el("th", { scope: "col" }, fy(y.fy)), el("th", { scope: "col" }, "Change"));
    body.replaceChildren(
      row("Revenue", (q) => good(q)?.revenueInr ?? null, money),
      row("Profit", (q) => good(q)?.profitInr ?? null, money),
      row("Shareholders", (q) => q.shareholders, String),
      row("Filings", (q) => story.events.filter((e) => e.fy === q.fy).length, String));
  };
  for (const p of [a, b]) p.s.addEventListener("change", draw);
  draw();
  return el("div", { class: "digest__card compare" }, el("h3", {}, "Compare any two years"),
    el("div", { class: "compare__pick" }, a.box, b.box),
    el("table", { "aria-live": "polite" }, el("thead", {}, head), body));
}

/** The last page: the whole file on one sheet, short enough to print. */
export function digest(story: CompanyStory, sentence: string) {
  const best = Math.max(1, ...story.years.map((y) => (y.accounts?.status === "ok" ? y.accounts.revenueInr : 0)));
  const serious = story.issues.filter((i) => i.severity !== "info").sort((a, b) => a.severity.localeCompare(b.severity));
  const bars = story.years.slice(-12).map((y) => {
    const a = y.accounts, odd = a?.status === "suspect";
    return el("li", { class: !a ? "is-gap" : odd ? "is-odd" : a.profitInr < 0 ? "is-loss" : "" },
      el("b", {}, a ? money(a.revenueInr).replace(" crore", " Cr").replace(" lakh", " L") : "None"),
      el("i", { "aria-hidden": "true", style: `height:${a && !odd ? Math.max(3, (a.revenueInr / best) * 100) : 3}%;--w:${a && !odd ? Math.max(3, (a.revenueInr / best) * 100) : 30}%` }),
      el("span", {}, `’${y.fy.slice(2, 4)}–${y.fy.slice(5)}`));
  });
  const questions = serious.slice(0, 6).map((i) => ASK[i.code] ?? `What explains this: ${HANDLED[i.code][0].toLowerCase()}?`);
  const count = el("p", { class: "digest__count", role: "status" }, `0 of ${questions.length} answered`);
  const asks = serious.slice(0, 6).map((i, n) => {
    const lamp = el("button", { type: "button", class: "lamp", "aria-pressed": "false" }, "Open");
    const li = el("li", {}, el("p", {}, questions[n]), el("a", { href: `#${anchor(story, i.id)}` }, "See why"), lamp);
    lamp.addEventListener("click", () => {
      const done = lamp.getAttribute("aria-pressed") !== "true";
      lamp.setAttribute("aria-pressed", String(done));
      lamp.textContent = done ? "Answered" : "Open";
      li.classList.toggle("is-done", done);
      count.textContent = `${asks.filter((a) => a.classList.contains("is-done")).length} of ${questions.length} answered`;
    });
    return li;
  });
  const copy = el("button", { type: "button", class: "btn btn--plain" }, "Copy the questions");
  copy.addEventListener("click", async () => {
    const text = `${story.company.name}\n${questions.map((q, n) => `${n + 1}. ${q}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Could not copy. Select the text above";
    }
    setTimeout(() => { copy.textContent = "Copy the questions"; }, 2500);
  });
  const flaggedIds = new Set(serious.map((i) => i.id));
  const isFlagged = (e: CompanyStory["events"][number]) => e.issueIds.some((id) => flaggedIds.has(id));
  const all = story.events.filter((e) => !isRoutine(e)).sort((a, b) => a.filedOn.localeCompare(b.filedOn));
  // A one-minute sheet: flagged filings first, then the newest, never more than MOMENTS.
  const keep = new Set([...new Set([...all.filter(isFlagged).slice(-MOMENTS), ...[...all].reverse()])].slice(0, MOMENTS));
  const moments = all.filter((e) => keep.has(e));
  const print = el("button", { type: "button", class: "btn" }, "Print or save this summary");
  print.addEventListener("click", () => window.print());
  return el("section", { class: "digest", id: "digest", "aria-labelledby": "digest-title" },
    el("div", { class: "block" },
      el("header", {}, el("h2", { id: "digest-title" }, "The whole file in one minute"), el("p", { class: "lede" }, `${story.company.name}. ${sentence}.`)),
      el("div", { class: "digest__card digest__chart" }, el("h3", {}, "Revenue, year by year"), el("ol", {}, ...bars),
        el("p", {}, "Red is a year with a loss. A dashed year is missing or looks wrong")),
      tally(story),
      compare(story),
      moments.length ? el("div", { class: "digest__card" }, el("h3", {}, "What happened, in order"),
        el("ol", { class: "digest__line" }, ...moments.map((e) => el("li", { class: isFlagged(e) ? "is-flag" : "" },
          el("time", { datetime: e.filedOn }, date(e.filedOn)), el("b", {}, e.title), el("p", {}, eventLine(e))))),
        el("p", { class: "digest__key" }, "Dates are filing dates. A red mark means the filing is part of a problem above. Routine accounts and returns are left out"),
        all.length > moments.length ? el("p", { class: "digest__key" }, `Showing ${moments.length} of ${all.length}: the flagged ones and the newest. All of them are under their years above`) : null) : null,
      questions.length ? el("div", { class: "digest__card" }, el("h3", {}, "Ask before you rely on this"),
        el("ol", { class: "digest__asks" }, ...asks), count) : null,
      el("div", { class: "digest__actions" }, print, questions.length ? copy : null)));
}

/** When this year's filings arrived, on a ruler covering the year and the one after it. */
function arrivals(y: FiscalYear, events: CompanyStory["events"]) {
  const from = Number(y.fy.slice(0, 4));
  const start = Date.UTC(from, 3, 1), end = Date.UTC(from + 2, 3, 1);
  const stacked = new Map<number, number>();
  const marks = events.map((e) => {
    const at = Math.min(1, Math.max(0, (Date.parse(`${e.filedOn}T00:00:00Z`) - start) / (end - start)));
    const slot = Math.round(at * 40);
    const up = stacked.get(slot) ?? 0;
    stacked.set(slot, up + 1);
    const kind = e.type === "accounts" || e.type === "annual_return" ? e.type : "other";
    return el("i", { class: `mark mark--${kind}`, style: `left:${at * 100}%;--up:${up}`, title: `${e.title}, filed ${date(e.filedOn)}` });
  });
  return el("figure", { class: "arrivals", "aria-hidden": "true" },
    el("p", {}, "When the filings arrived"),
    el("div", { class: "arrivals__rule" }, el("span", { class: "arrivals__year" }), ...marks),
    el("div", { class: "arrivals__ends" }, el("span", {}, `Apr ${from}`), el("span", {}, `Year ends Mar ${from + 1}`), el("span", {}, `Mar ${from + 2}`)),
    el("figcaption", {}, el("span", { class: "key key--accounts" }, "Accounts"), el("span", { class: "key key--annual_return" }, "Annual return"), el("span", { class: "key key--other" }, "Other filing")));
}

export function chapter(story: CompanyStory, y: FiscalYear) {
  const events = y.eventIds.map((id) => byId(story).events.get(id)!);
  const issues = y.issueIds.map((id) => byId(story).issues.get(id)!).filter((i) => i.severity !== "info" || i.code === "REVISED_ACCOUNTS" || i.code === "LATE_FILING");
  const moves = events.filter((e) => !isRoutine(e));
  const margin = y.metrics.marginPct;
  const row = (e: (typeof events)[number]) => el("li", {}, el("span", {}, eventLine(e)), el("time", { datetime: e.filedOn }, `filed ${date(e.filedOn)}`));
  const list = (items: typeof events) => el("ul", { class: "events" }, ...items.map(row));
  const folded = (label: string, items: typeof events) => {
    const rest = paged(el("ul", { class: "events" }), items, row);
    return el("details", {}, el("summary", {}, label), rest.list, rest.more);
  };
  // One chip per kind of problem, however many filings have it.
  const kinds = new Map<Issue["code"], Issue[]>();
  for (const i of issues) kinds.get(i.code)?.push(i) ?? kinds.set(i.code, [i]);
  const revised = y.versions.length > 1 ? y.versions.filter((v) => !v.current) : [];

  return el("article", { class: `chapter${y.accounts ? "" : " chapter--gap"}`, id: `fy-${y.fy}` },
    el("p", { class: "eyebrow" }, fy(y.fy)),
    el("h3", {}, headline(y)),
    el("p", { class: "chapter__sub" }, subline(y)),
    ledger(story, y),
    y.accounts && margin.value !== null && y.accounts.status === "ok"
      ? el("p", { class: "chip" }, margin.value >= 0 ? `Kept ${percent(margin.value)} of revenue as profit` : `Lost ${percent(margin.value)} of revenue`) : null,
    ...revised.map((v) => el("p", { class: "was" }, `Earlier filing, replaced: revenue ${money(v.revenueInr)}, profit ${money(v.profitInr)}.`)),
    ...[...kinds.values()].map((same) => el("a", { class: `flag flag--${same[0]!.severity}`, href: `#${anchor(story, same[0]!.id)}` },
      HANDLED[same[0]!.code][0], same.length > 1 ? ` × ${same.length}` : "")),
    events.length ? arrivals(y, events) : null,
    moves.length ? list(moves.slice(0, FEW)) : null,
    moves.length > FEW ? folded(`${moves.length - FEW} more`, moves.slice(FEW)) : null,
    events.length > moves.length
      ? folded(`Routine filings (${events.length - moves.length})`, events.filter(isRoutine)) : null,
    events.length ? null : el("p", { class: "muted" }, "Nothing was filed for this year in this file."));
}

export function checks(story: CompanyStory, rows: unknown[]) {
  const filed = (i: Issue) => {
    const shown = i.sourceRows.filter((r) => r < rows.length).slice(0, 6);
    return shown.length ? el("details", {}, el("summary", {}, "See the filing as filed"),
      el("pre", {}, shown.map((r) => JSON.stringify(rows[r], null, 2)?.slice(0, 1500)).join("\n"))) : null;
  };
  // One finding per row: what is wrong and what we did on one side, the evidence drawn on the other.
  const finding = (i: Issue, n: number) => {
    const [title, action] = HANDLED[i.code];
    return el("li", { class: `finding finding--${i.severity}`, id: anchor(story, i.id) },
      el("span", { class: "finding__n", "aria-hidden": "true" }, String(n + 1)),
      el("div", { class: "finding__text" }, el("h3", {}, title), el("p", {}, tidy(i.message)),
        el("p", { class: "finding__did" }, el("b", {}, "What we did. "), action), filed(i)),
      el("div", { class: "finding__proof" }, evidence(story, i, rows)));
  };
  const note = (i: Issue) => {
    const [title, action] = HANDLED[i.code];
    return el("li", { id: anchor(story, i.id) }, el("h3", {}, title), el("p", {}, `${tidy(i.message)} ${action}`), filed(i));
  };
  const serious = story.issues.filter((i) => i.severity !== "info").sort((a, b) => a.severity.localeCompare(b.severity));
  const minor = story.issues.filter((i) => i.severity === "info");
  const major = paged(el("ol", { class: "findings" }), serious, finding);
  const small = paged(el("ul", { class: "notes" }), minor, note);
  const root = el("section", { class: "sheet-section checks", id: "checks", "aria-labelledby": "checks-title" },
    el("div", { class: "block" },
      el("header", {},
        el("h2", { id: "checks-title" }, serious.length ? "The evidence" : "Nothing major stood out"),
        el("p", { class: "lede" }, "We never correct a filed figure. Here is each problem, the evidence for it, and what this page does about it.")),
      serious.length ? major.list : null, serious.length ? major.more : null,
      minor.length ? el("details", { class: "minor" }, el("summary", {}, `${minor.length} smaller notes`), small.list, small.more) : null,
      story.rejected.length ? el("div", { class: "rejected" }, el("h3", {}, `${story.rejected.length} rows could not be used`),
        el("ul", {}, ...story.rejected.slice(0, 50).map((r) => el("li", {}, `Row ${r.index + 1}${r.id ? ` (${r.id})` : ""}: ${r.reason}.`)))) : null));
  /** Draws the page holding this issue, so a link to it has somewhere to land. */
  const reveal = (target: string) => {
    for (const [items, list] of [[serious, major], [minor, small]] as const) {
      const n = items.findIndex((i) => anchor(story, i.id) === target);
      if (n >= 0) list.reveal(n);
    }
  };
  return { root, reveal };
}

/** The one fact that makes each problem visible from across the room. */
function exhibit(story: CompanyStory, i: Issue): { figure: string; line: string } {
  const events = story.events.filter((e) => e.issueIds.includes(i.id));
  const years = story.years.filter((y) => y.issueIds.includes(i.id));
  if (i.code === "SUSPECT_SCALE") {
    const at = story.years.findIndex((y) => y === years[0]);
    const now = years[0]?.accounts, before = story.years[at - 1]?.accounts;
    if (now) return { figure: money(now.revenueInr), line: `filed as revenue for ${fy(years[0]!.fy)}${before ? `, after ${money(before.revenueInr)} the year before` : ""}` };
  }
  if (i.code === "REPAID_BEFORE_REGISTERED") {
    const taken = events.find((e) => e.type === "loan_registered"), paid = events.find((e) => e.type === "loan_repaid");
    if (taken && paid) {
      const days = Math.round((Date.parse(taken.filedOn) - Date.parse(paid.filedOn)) / 864e5);
      if (days > 0) return { figure: `${days} days`, line: `the repayment was filed on ${date(paid.filedOn)}, before the loan itself on ${date(taken.filedOn)}` };
    }
  }
  if (i.code === "MISSING_ACCOUNTS" && years[0]) return { figure: fy(years[0].fy), line: "has no accounts in this file" };
  return { figure: years[0] ? fy(years[0].fy) : "Check", line: tidy(i.message) };
}

/** The filings behind a problem, laid on the table as slips. */
function slips(story: CompanyStory, i: Issue) {
  let events = story.events.filter((e) => e.issueIds.includes(i.id));
  const years = story.years.filter((y) => y.issueIds.includes(i.id));
  const paper = events.slice(0, 2).map((e) => el("div", { class: "slip" },
    el("b", {}, e.title), el("span", {}, `filed ${date(e.filedOn)}`), el("p", {}, eventLine(e)), el("small", {}, `Filing ${e.id}`)));
  if (i.code === "MISSING_ACCOUNTS" && years[0]) paper.unshift(el("div", { class: "slip slip--empty" }, el("b", {}, "Accounts"), el("span", {}, fy(years[0].fy)), el("p", {}, "Nothing filed")));
  return el("div", { class: "slips", "aria-hidden": "true" }, ...paper.slice(0, 2));
}

/** One drawing per kind of problem, from the figures in the file, and which filings it rests on. */
function proof(story: CompanyStory, i: Issue) {
  const events = story.events.filter((e) => e.issueIds.includes(i.id));
  const at = story.years.findIndex((y) => y.issueIds.includes(i.id));
  const [before, now, after] = [story.years[at - 1], story.years[at], story.years[at + 1]];
  const stop = (label: string, value: string, odd = false) => el("li", { class: odd ? "is-odd" : "" }, el("span", {}, label), el("b", {}, value));
  let stops: HTMLElement[] = [];
  if (i.code === "REPAID_BEFORE_REGISTERED") {
    const paid = events.find((e) => e.type === "loan_repaid"), taken = events.find((e) => e.type === "loan_registered");
    if (paid && taken) stops = [stop("Repaid", date(paid.filedOn), true), stop("Loan registered", date(taken.filedOn))];
  } else if (at >= 0 && (i.code === "SUSPECT_SCALE" || i.code === "MISSING_ACCOUNTS")) {
    const show = (y?: FiscalYear) => y && stop(fy(y.fy), y.accounts ? money(y.accounts.revenueInr) : "No accounts", y === now);
    stops = [show(before), show(now), show(after)].filter((x) => x !== undefined);
  }
  const ids = events.map((e) => e.id);
  return el("div", { class: "proof" },
    stops.length > 1 ? el("ol", {}, ...stops) : null,
    el("p", {}, ids.length ? `Rests on filing${ids.length > 1 ? "s" : ""} ${ids.slice(0, 4).join(", ")}`
      : i.code === "MISSING_ACCOUNTS" ? "No filing to point to: the gap is the finding"
        : `Rests on row${i.sourceRows.length > 1 ? "s" : ""} ${i.sourceRows.slice(0, 4).map((r) => r + 1).join(", ") || "not named"} of the file`,
      ` · ${i.severity === "error" ? "Serious" : "Worth checking"}`));
}

/** The turn from the story to its problems: red spreads over the page, then each problem passes by. */
export function divider(story: CompanyStory) {
  const serious = story.issues.filter((i) => i.severity !== "info").sort((a, b) => a.severity.localeCompare(b.severity));
  if (!serious.length) return null;
  const shown = serious.slice(0, 6);
  const n = serious.length, count = shown.length;
  const panels = shown.map((i, at) => {
    const { figure, line } = exhibit(story, i);
    return el("li", { class: `exhibit exhibit--${i.severity}`, "data-n": String(at + 1) },
      el("p", { class: "exhibit__n" }, el("b", {}, String(at + 1)), `of ${n}`),
      el("p", { class: `exhibit__figure${figure.length > 9 ? " is-long" : ""}` }, figure),
      el("p", { class: "exhibit__line" }, line),
      el("h3", {}, HANDLED[i.code][0]),
      el("a", { class: "btn", href: `#${anchor(story, i.id)}` }, "See the proof"),
      slips(story, i), proof(story, i));
  });
  const title = el("h2", { id: "turn-title" }, `But ${n === 1 ? "one thing doesn’t" : `${n} things don’t`} add up`);
  const lead = el("li", { class: "exhibit exhibit--lead" }, title,
    el("ol", { class: "turn__list" }, ...shown.map((i) => el("li", {}, HANDLED[i.code][0]))),
    el("p", {}, "Keep scrolling to see each one"));
  const track = el("ul", { class: "turn__track" }, lead, ...panels);
  const bar = el("i", { class: "turn__bar", "aria-hidden": "true" });
  const pin = el("div", { class: "turn__pin" }, track, bar);
  const root = el("section", { class: "turn", "aria-labelledby": "turn-title", style: `--count:${count}` }, pin);
  let now = 0;
  // A keyboard user tabbing into a panel that is off to the side scrolls the run to it.
  panels.forEach((p, i) => p.addEventListener("focusin", () => {
    pin.scrollLeft = 0;
    if (Math.round(now) !== i + 1) scrollTo(0, root.offsetTop + (1 + (i + 1) * 0.9) * innerHeight);
  }));
  /**
   * scroll counts viewports since the section reached the top: red spreads (0 to 0.8), then the
   * exhibits pass sideways, holding on each. open runs 0 to 1 as the page swings away like a cover.
   */
  function frame(scroll: number, open: number) {
    const spread = Math.min(1, Math.max(0, scroll / 0.8));
    pin.style.clipPath = spread >= 1 ? "none" : `circle(${spread ** 1.6 * 150}% at 50% 55%)`;
    const raw = Math.min(count, Math.max(0, (scroll - 1) / 0.9));
    const whole = Math.floor(raw), part = Math.min(1, Math.max(0, (raw - whole - 0.2) / 0.6));
    now = whole + part * part * (3 - 2 * part);
    for (const c of lead.children) (c as HTMLElement).style.opacity = String(Math.min(1, Math.max(0, (spread - 0.5) * 2.5)));
    track.style.transform = `translate3d(${-now * 100}%,0,0)`;
    panels.forEach((p, i) => {
      const off = Math.max(-1, Math.min(1, i + 1 - now));
      (p.children[1] as HTMLElement).style.transform = `translate3d(${off * 45}%,0,0) scale(${1 - Math.abs(off) * 0.2})`;
      (p.children[0] as HTMLElement).style.transform = `rotate(${-off * 25}deg)`;
      p.querySelectorAll<HTMLElement>(".slip").forEach((card, n) => {
        card.style.transform = `translate3d(${off * (160 + n * 140)}px,${Math.abs(off) * (n ? -80 : 80)}px,0) rotate(${(n ? 5 : -4) + off * (n ? 16 : -12)}deg)`;
      });
    });
    bar.style.transform = `scaleX(${now / count})`;
    title.style.transform = `scale(${1 + 0.4 * (1 - Math.min(1, scroll / 0.9)) ** 2})`;
    pin.style.transform = open > 0.001 ? `perspective(2200px) rotateY(${-open * open * 96}deg)` : "";
    pin.style.visibility = open >= 0.999 ? "hidden" : "";
  }
  return { root, frame };
}
