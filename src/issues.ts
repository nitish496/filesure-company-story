/** Collects data-quality issues and remembers which events and years each one belongs to. */
import type { Issue, IssueCode } from "./types.ts";

export function createIssueLog() {
  const issues: Issue[] = [];
  const ids = new Set<string>();
  const events = new Map<string, Set<string>>();
  const years = new Map<string, Set<string>>();
  const link = (map: Map<string, Set<string>>, key: string, id: string) => map.set(key, (map.get(key) ?? new Set<string>()).add(id));
  const sorted = (set: Set<string> | undefined) => [...(set ?? [])].sort();

  return {
    /** The id is code:key, numbered from 2 if that is already taken. */
    flag(code: IssueCode, severity: Issue["severity"], key: string, message: string,
      sourceRows: number[], on: { events?: string[]; years?: string[] } = {}): void {
      let id = `${code}:${key}`;
      for (let n = 2; ids.has(id); n++) id = `${code}:${key}:${n}`;
      ids.add(id);
      issues.push({ id, code, severity, message, sourceRows });
      for (const e of on.events ?? []) link(events, e, id);
      for (const y of on.years ?? []) link(years, y, id);
    },
    forEvent: (eventId: string) => sorted(events.get(eventId)),
    forYear: (fy: string) => sorted(years.get(fy)),
    all: () => [...issues].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  };
}

export type IssueLog = ReturnType<typeof createIssueLog>;
