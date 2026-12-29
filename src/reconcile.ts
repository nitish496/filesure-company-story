/** Which rows can be trusted: repeated ids are merged or refused, and refused rows are still remembered by year. */
import type { IssueLog } from "./issues.ts";
import type { Document, Row } from "./parse.ts";
import type { Rejected } from "./types.ts";

export type UsableRow = Row & { rows: number[] };

export interface Reconciled {
  /** In filing order. `rows` holds every raw row that was merged into this one. */
  rows: UsableRow[];
  rejected: Rejected[];
  /** What was in the file but could not be used, so that it is not reported as absent. */
  unused: {
    /** Accounts rows that could not be read, by year. */
    unreadableAccounts: Map<string, number[]>;
    /** Accounts rows refused over a shared id, by year. */
    conflictedAccounts: Map<string, number[]>;
    returnYears: Set<string>;
  };
}

export const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
// Numbers inside ids compare as numbers, so S999 comes before S1000.
const byNumber = new Intl.Collator("en", { numeric: true });
const byFiling = (a: Row, b: Row) => cmp(a.filedOn, b.filedOn) || byNumber.compare(a.id, b.id) || cmp(a.id, b.id) || a.index - b.index;

export function reconcile(filings: Document["filings"], flag: IssueLog["flag"]): Reconciled {
  // Set aside what could not be read.
  const rejected: Rejected[] = [];
  const unreadableRows = new Map<string, number[]>(); // accounts rows, by year
  const unusedReturns = new Map<number, string>(); // rejected annual return rows: row -> year
  const conflictedReturns = new Set<string>();
  const byId = new Map<string, Row[]>();
  filings.forEach((r, index) => {
    if ("reason" in r) {
      rejected.push({ index, id: r.id, reason: r.reason });
      if (r.accountsFy) unreadableRows.set(r.accountsFy, [...(unreadableRows.get(r.accountsFy) ?? []), index]);
      if (r.returnFy) unusedReturns.set(index, r.returnFy);
    } else {
      const group = byId.get(r.id);
      if (group) group.push(r); else byId.set(r.id, [r]);
    }
  });

  // Same id: identical rows collapse; differing rows are trusted by neither.
  const rows: (Row & { rows: number[] })[] = [];
  const conflictedRows = new Map<string, number[]>(); // accounts rows, by year
  const unreadableTwins = new Map<string, number[]>(); // rows that could not be read, by id
  for (const r of rejected) if (r.id !== null) unreadableTwins.set(r.id, [...(unreadableTwins.get(r.id) ?? []), r.index]);
  for (const [id, group] of byId) {
    const first = group[0]!;
    const twins = unreadableTwins.get(id) ?? [];
    if (!twins.length && group.every((r) => r.fingerprint === first.fingerprint)) {
      const indexes = group.map((r) => r.index);
      rows.push({ ...first, rows: indexes, dateNormalised: group.some((r) => r.dateNormalised) });
      if (group.length > 1) flag("DUPLICATE_RECORD", "info", id, `${id} appears ${group.length} times with the same content. Counted once.`, indexes, { events: [id], years: [first.fy] });
    } else {
      for (const r of group) {
        rejected.push({ index: r.index, id, reason: "same id has different content" });
        if (r.type === "annual_return") conflictedReturns.add(r.fy);
        if (r.type === "accounts") conflictedRows.set(r.fy, [...(conflictedRows.get(r.fy) ?? []), r.index]);
      }
      flag("CONFLICTING_ID", "error", id, `${id} appears with different content. None of its rows are used.`, [...group.map((r) => r.index), ...twins].sort((a, b) => a - b), { years: group.map((r) => r.fy) });
    }
  }
  rows.sort(byFiling);
  rejected.sort((a, b) => a.index - b.index);
  for (const r of rejected) {
    const fy = unusedReturns.get(r.index);
    flag("REJECTED_RECORD", "error", `row${r.index}`, `Row ${r.index}${fy ? ` (annual return for FY${fy})` : ""} was not used: ${r.reason}.`, [r.index], { years: fy ? [fy] : [] });
  }

  return {
    rows, rejected,
    unused: {
      unreadableAccounts: unreadableRows,
      conflictedAccounts: conflictedRows,
      returnYears: new Set([...unusedReturns.values(), ...conflictedReturns]),
    },
  };
}
