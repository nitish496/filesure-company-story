/** Compares years: suspect values, large changes, margins and growth. */
import type { IssueLog } from "./issues.ts";
import { fyStart } from "./parse.ts";
import type { CompanyStory, FiscalYear, Metric } from "./types.ts";

/** num/den as a percentage, 2 places, halves rounded away from zero, without float error. */
function percent(num: number, den: number): number {
  const n = BigInt(num) * 10000n;
  const d = BigInt(den);
  const q = ((n < 0n ? -n : n) * 2n + d) / (d * 2n);
  return (Number(n < 0n ? -q : q) / 100) + 0;
}

/** Sets each year's status and metrics in place, and returns the long-run summary. Years must be consecutive. */
export function addTrends(years: FiscalYear[], partialFy: string | null,
  rowsOf: (sourceId: string) => number[], flag: IssueLog["flag"]): CompanyStory["summary"] {
  // Suspect values: 10x or more away from both neighbouring years, in the same direction.
  const rev = (i: number) => years[i]?.accounts?.revenueInr ?? 0;
  const tenTimes = (a: number, b: number) => BigInt(a) >= BigInt(b) * 10n;
  const sourceRowsOf = (y: FiscalYear) => rowsOf(y.accounts!.sourceId);
  const suspects = new Set<number>();
  years.forEach((_, i) => {
    const [a, b, c] = [rev(i - 1), rev(i), rev(i + 1)];
    if (a > 0 && b > 0 && c > 0 && ((tenTimes(a, b) && tenTimes(c, b)) || (tenTimes(b, a) && tenTimes(b, c)))) suspects.add(i);
  });
  for (const i of suspects) {
    const y = years[i]!;
    y.accounts!.status = "suspect";
    const r = y.accounts!.reported;
    flag("SUSPECT_SCALE", "error", y.fy,
      `FY${y.fy} revenue (filed as ${r.revenue} ${r.unit}) is at least 10 times away from both neighbouring years. The unit may be wrong. Shown as filed, not corrected.`,
      sourceRowsOf(y), { events: [y.accounts!.sourceId], years: [y.fy] });
  }
  // Large changes (10x, or to or from nothing), compared with the last year that has good figures, so a gap or a suspect year does not hide one.
  const jumped = new Set<string>();
  let before: FiscalYear | undefined;
  for (const y of years) {
    if (!y.accounts || y.accounts.status !== "ok") continue;
    const [a, b] = [before?.accounts!.revenueInr, y.accounts.revenueInr];
    const fromNothing = a !== undefined && a > 0 !== b > 0;
    if (before && a !== undefined && (fromNothing || (a > 0 && b > 0 && (tenTimes(a, b) || tenTimes(b, a))))) {
      jumped.add(before.fy).add(y.fy);
      flag("LARGE_CHANGE", "warning", y.fy, fromNothing
        ? `Revenue is above zero in only one of FY${before.fy} and FY${y.fy}.`
        : `Revenue changed at least 10 times between FY${before.fy} and FY${y.fy}.`,
        [...sourceRowsOf(before), ...sourceRowsOf(y)], { years: [before.fy, y.fy] });
    }
    before = y;
  }

  // Metrics.
  years.forEach((y, i) => {
    const a = y.accounts;
    const prev = years[i - 1];
    if (!a) return;
    const margin: Metric = a.revenueInr <= 0 ? { value: null, reason: "revenue_not_positive" }
      : { value: percent(a.profitInr, a.revenueInr), ...(a.status === "suspect" && { caveat: "suspect_figures" }) };
    const growth: Metric = !prev ? { value: null, reason: "no_previous_year" }
      : !prev.accounts ? { value: null, reason: "previous_year_unavailable" }
      : a.status === "suspect" ? { value: null, reason: "current_year_suspect" }
      : prev.accounts.status === "suspect" ? { value: null, reason: "previous_year_suspect" }
      : prev.accounts.revenueInr <= 0 ? { value: null, reason: "base_not_positive" }
      : { value: percent(a.revenueInr - prev.accounts.revenueInr, prev.accounts.revenueInr), ...(prev.fy === partialFy && { caveat: "previous_year_partial" }) };
    y.metrics = { marginPct: margin, revenueGrowthPct: growth };
  });

  // Long-run growth: first full good year to the latest good year, never one beside a 10x jump.
  // A jump between those two makes a yearly rate meaningless, so none is given. It says nothing else about the years between.
  const usable = years.filter((y) => y.fy !== partialFy && !jumped.has(y.fy) && y.accounts?.status === "ok" && y.accounts.revenueInr > 0);
  const from = usable[0];
  const to = usable.at(-1);
  const span = from && to ? fyStart(to.fy) - fyStart(from.fy) : 0;
  if (span >= 2 && [...jumped].some((fy) => fy > from!.fy && fy < to!.fy))
    return { revenueCagrPct: { value: null, reason: "large_change_between" }, cagrFrom: null, cagrTo: null };
  return span >= 2
    ? {
        revenueCagrPct: { value: Math.round(((to!.accounts!.revenueInr / from!.accounts!.revenueInr) ** (1 / span) - 1) * 10000) / 100, caveat: "endpoints_only" },
        cagrFrom: from!.fy, cagrTo: to!.fy,
      }
    : { revenueCagrPct: { value: null, reason: "not_enough_years" }, cagrFrom: null, cagrTo: null };
}
