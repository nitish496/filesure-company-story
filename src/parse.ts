/** Trust boundary: turns the untrusted file into checked records. Nothing past here sees raw input. */
import type { EventDetails, EventType, Unit } from "./types.ts";

export class InputError extends Error {}
class RowError extends Error {}

export const LIMITS = { bytes: 5 * 1024 * 1024, records: 10_000, name: 200, note: 2000, id: 64, directors: 100, depth: 100, reportingLag: 30 };

/** A JSON number kept as its original text, so money never passes through floating point. */
class NumberText {
  readonly source: string;
  constructor(source: string) { this.source = source; }
}

/**
 * Refuses what JSON.parse would accept and should not: a repeated key (the last one silently wins)
 * and deep nesting. Counted here, so the limit does not depend on how big this machine's stack is.
 * Anything malformed is left for JSON.parse to report.
 */
function scan(text: string): void {
  const open: (Set<string> | null)[] = []; // one per bracket: the keys seen in an object, null for a list
  const colonNext = /\s*:/y;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      const start = i;
      for (i++; i < text.length && text[i] !== '"'; i++) if (text[i] === "\\") i++;
      const keys = open.at(-1);
      colonNext.lastIndex = i + 1;
      if (!keys || !colonNext.test(text)) continue;
      let key: string;
      try {
        key = JSON.parse(text.slice(start, i + 1)) as string;
      } catch {
        continue;
      }
      if (keys.has(key)) throw new InputError(`The key "${key.slice(0, 40).replace(HIDDEN, "?")}" appears twice in one object.`);
      keys.add(key);
    } else if (c === "[" || c === "{") {
      if (open.push(c === "{" ? new Set() : null) > LIMITS.depth) throw new InputError(`The file is nested more than ${LIMITS.depth} levels deep.`);
    } else if (c === "]" || c === "}") open.pop();
  }
}

function parseJson(text: string): unknown {
  scan(text);
  const reviver = (_key: string, value: unknown, context?: { source: string }) => {
    if (typeof value !== "number") return value;
    if (!context) throw new InputError("This browser or Node version cannot read exact numbers. Use an up-to-date one (Node 24 or newer).");
    return new NumberText(context.source);
  };
  try {
    return JSON.parse(text, reviver as (key: string, value: unknown) => unknown);
  } catch (e) {
    if (e instanceof InputError) throw e;
    throw new InputError(`Not readable JSON: ${(e as Error).message.slice(0, 200)}`);
  }
}

type Obj = Record<string, unknown>;
const isObject = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v) && !(v instanceof NumberText);
const get = (o: Obj, k: string): unknown => (Object.hasOwn(o, k) ? o[k] : undefined);

/**
 * Anything invisible or direction-changing can disguise what a reader sees. Taken from Unicode's own
 * categories, not a hand-written list. Joiners (Indic scripts) and variation selectors (emoji) stay.
 */
const HIDDEN = /[[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]--[\u200c\u200d\p{Variation_Selector}]]/gv;

function text(value: unknown, field: string, max: number, multiline = false): string {
  if (typeof value !== "string" || !value.trim()) throw new RowError(`${field} must be non-empty text`);
  if (value.length > max) throw new RowError(`${field} is longer than ${max} characters`);
  const checked = multiline ? value.replace(/[\t\r\n]/g, " ") : value;
  if (checked.search(HIDDEN) >= 0)
    throw new RowError(`${field} contains control characters`);
  return value;
}

/** For matching only, never for display: spacing, letter case and joiners do not make a different name. */
export const nameKey = (name: string) =>
  name.normalize("NFKC").replace(/[\u200c\u200d\p{Variation_Selector}]/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

const SCALE: Record<Unit, number> = { rupees: 0, lakhs: 5, crores: 7 };

/** Exact decimal text times 10^power, which must come out as a whole, safe number of rupees. */
function rupees(value: unknown, field: string, unit: Unit = "rupees"): number {
  const m = value instanceof NumberText ? /^(-?)(\d{1,20})(?:\.(\d{1,20}))?$/.exec(value.source) : null;
  if (!m) throw new RowError(`${field} must be a plain number`);
  const [, sign = "", whole = "", fraction = ""] = m;
  const used = fraction.replace(/0+$/, "");
  if (used.length > SCALE[unit]) throw new RowError(`${field} is finer than one rupee`);
  const out = Number(sign + whole + used.padEnd(SCALE[unit], "0"));
  if (!Number.isSafeInteger(out)) throw new RowError(`${field} is too large`);
  return out + 0; // turns -0 into 0
}

const positive = (n: number, field: string): number => {
  if (n <= 0) throw new RowError(`${field} must be greater than zero`);
  return n;
};
const count = (value: unknown, field: string) => positive(rupees(value, field), field);

function headCount(value: unknown, field: string): number {
  if (value instanceof NumberText && /\.\d*[1-9]/.test(value.source)) throw new RowError(`${field} must be a whole number`);
  return count(value, field);
}

function isoDate(value: unknown, latest: string): { date: string; normalised: boolean } {
  const s = typeof value === "string" ? value : "";
  const indian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  const date = indian ? `${indian[3]}-${indian[2]}-${indian[1]}` : s;
  const ms = /^(19|20)\d{2}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== date)
    throw new RowError("filed must be a real date as YYYY-MM-DD or DD/MM/YYYY");
  if (date > latest) throw new RowError("filed is in the future");
  return { date, normalised: indian !== null };
}

export const fyName = (start: number) => `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
export const fyStart = (fy: string) => Number(fy.slice(0, 4));
/** Indian financial year, April to March. */
const fyOfDate = (date: string) => fyName(Number(date.slice(0, 4)) - (date.slice(5, 7) < "04" ? 1 : 0));

const isReportingYear = (value: unknown): value is string =>
  typeof value === "string" && /^(19|20)\d{2}-\d{2}$/.test(value) && fyName(fyStart(value)) === value;

function reportingYear(value: unknown): string {
  if (!isReportingYear(value))
    throw new RowError("financial_year must look like 2019-20");
  return value;
}

const FORMS = new Map<string, { type: EventType; fields: string[] }>([
  ["Incorporation", { type: "incorporation", fields: ["directors", "capital_inr"] }],
  ["Accounts", { type: "accounts", fields: ["unit", "revenue", "profit", "note"] }],
  ["Annual return", { type: "annual_return", fields: ["shareholders"] }],
  ["Share allotment", { type: "share_allotment", fields: ["shares", "raised_inr"] }],
  ["Loan registered", { type: "loan_registered", fields: ["lender", "amount_inr"] }],
  ["Loan repaid", { type: "loan_repaid", fields: ["lender", "amount_inr"] }],
  ["Director left", { type: "director_left", fields: ["name"] }],
  ["Director joined", { type: "director_joined", fields: ["name"] }],
]);
const COMMON = ["id", "form", "filed", "financial_year"];

const isBlank = (v: unknown) => v == null || (typeof v === "string" && !v.trim());

/** Key order, trailing zeros and date format do not make two rows different. Anything else does. */
function fingerprintOf(raw: Obj, id: string, filedOn: string): string {
  return JSON.stringify({ ...raw, id, filed: filedOn }, (_key, v: unknown) => {
    if (v instanceof NumberText) return { number: v.source.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "") };
    return isObject(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v;
  });
}

export interface Row {
  id: string;
  type: EventType;
  filedOn: string;
  fy: string;
  details: EventDetails;
  reported?: { revenue: string; profit: string; unit: Unit };
  index: number;
  /** The whole raw row, so only identical rows are ever merged. */
  fingerprint: string;
  dateNormalised: boolean;
  unknownFields: string[];
  ignoredYear: boolean;
}

/** A reporting year that starts after the filing date, or decades before it, is a typing mistake. */
function fitsFiling(fy: string, filed: unknown, latest: string): boolean | null {
  let date: string;
  try {
    date = isoDate(filed, latest).date;
  } catch {
    return null; // nothing to check the year against; the date is refused on its own
  }
  const start = fyStart(fy);
  return date >= `${start}-04-01` && Number(date.slice(0, 4)) - start <= LIMITS.reportingLag;
}

function parseRow(raw: unknown, index: number, latest: string): Row | { index: number; id: string | null; reason: string; accountsFy: string | null; returnFy: string | null; undated: boolean } {
  let id: string | null = null;
  let accountsFy: string | null = null;
  let returnFy: string | null = null;
  let undated = false;
  try {
    if (!isObject(raw)) throw new RowError("record is not an object");
    // Read the year first, so a row refused for something else still counts as present in it.
    const rawForm = get(raw, "form");
    const kind = typeof rawForm === "string" ? FORMS.get(rawForm)?.type : undefined;
    const year = get(raw, "financial_year");
    const fits = isReportingYear(year) ? fitsFiling(year, get(raw, "filed"), latest) : false;
    if (isReportingYear(year) && fits !== false) {
      undated = fits === null;
      if (kind === "accounts") accountsFy = year;
      if (kind === "annual_return") returnFy = year;
    }
    id = text(get(raw, "id"), "id", LIMITS.id).trim();
    const form = text(get(raw, "form"), "form", LIMITS.name);
    const known = FORMS.get(form);
    const type = known?.type ?? "unrecognised";
    const periodic = type === "accounts" || type === "annual_return";
    if (periodic) reportingYear(year);
    const { date: filedOn, normalised } = isoDate(get(raw, "filed"), latest);
    if (periodic && !fitsFiling(year as string, filedOn, latest)) throw new RowError("financial_year does not fit the filing date");
    const details: EventDetails = {};
    let reported: Row["reported"];
    if (type === "incorporation") {
      const list = get(raw, "directors");
      if (!Array.isArray(list) || list.length > LIMITS.directors) throw new RowError("directors must be a list of names");
      details.directors = list.map((n) => text(n, "director name", LIMITS.name));
      details.capitalInr = count(get(raw, "capital_inr"), "capital_inr");
    } else if (type === "accounts") {
      const unit = get(raw, "unit");
      if (unit !== "rupees" && unit !== "lakhs" && unit !== "crores") throw new RowError("unit must be rupees, lakhs or crores");
      details.unit = unit;
      details.revenueInr = rupees(get(raw, "revenue"), "revenue", unit);
      details.profitInr = rupees(get(raw, "profit"), "profit", unit);
      const note = get(raw, "note");
      if (!isBlank(note)) details.note = text(note, "note", LIMITS.note, true);
      details.revised = /^\s*revised\b/i.test(details.note ?? "");
      reported = { revenue: (get(raw, "revenue") as NumberText).source, profit: (get(raw, "profit") as NumberText).source, unit };
    } else if (type === "annual_return") {
      details.shareholders = headCount(get(raw, "shareholders"), "shareholders");
    } else if (type === "share_allotment") {
      details.shares = headCount(get(raw, "shares"), "shares");
      details.raisedInr = count(get(raw, "raised_inr"), "raised_inr");
    } else if (type === "loan_registered" || type === "loan_repaid") {
      details.lender = text(get(raw, "lender"), "lender", LIMITS.name);
      details.amountInr = count(get(raw, "amount_inr"), "amount_inr");
    } else if (type === "director_left" || type === "director_joined") {
      details.name = text(get(raw, "name"), "name", LIMITS.name);
    } else {
      details.form = form;
    }
    const allowed = [...COMMON, ...(known?.fields ?? [])];
    return {
      id, type, filedOn, details, reported, index, dateNormalised: normalised, fingerprint: fingerprintOf(raw, id, filedOn),
      fy: periodic ? (year as string) : fyOfDate(filedOn),
      unknownFields: Object.keys(raw).filter((k) => !allowed.includes(k)).slice(0, 10).map((k) => k.slice(0, 40).replace(HIDDEN, "?")),
      ignoredYear: !periodic && year != null,
    };
  } catch (e) {
    if (!(e instanceof RowError)) throw e;
    return { index, id, reason: e.message, accountsFy, returnFy, undated };
  }
}

/** A year that no date backs up may add a neighbouring year, but must not stretch the story further. */
function dropStrayYears(filings: ReturnType<typeof parseRow>[]): ReturnType<typeof parseRow>[] {
  const dated = filings.flatMap((r) => {
    const fy = !("reason" in r) ? r.fy : r.undated ? null : (r.accountsFy ?? r.returnFy);
    return fy ? [fyStart(fy)] : [];
  });
  // With no dated rows the range is empty, so no undated year counts.
  const from = Math.min(...dated) - 1;
  const to = Math.max(...dated) + 1;
  return filings.map((r) => {
    if (!("reason" in r) || !r.undated) return r;
    const fy = r.accountsFy ?? r.returnFy;
    if (!fy) return r; // neither accounts nor a return, so it names no year
    const start = fyStart(fy);
    return start >= from && start <= to ? r : { ...r, accountsFy: null, returnFy: null };
  });
}

export interface Document {
  name: string;
  disclaimer: string;
  /** One entry per raw row, in file order: the checked row, or why it was refused. */
  filings: ReturnType<typeof parseRow>[];
}

/** Throws InputError when the file as a whole cannot be used. A bad row never throws. */
export function readDocument(rawText: string, latest: string): Document {
  if (!rawText.trim()) throw new InputError("The input file is empty.");
  const doc = parseJson(rawText);
  if (!isObject(doc) || !Array.isArray(doc.filings)) throw new InputError('Expected an object with a "filings" list.');
  if (doc.filings.length > LIMITS.records) throw new InputError(`More than ${LIMITS.records} records.`);
  try {
    return {
      name: text(doc.company, "company", LIMITS.name),
      disclaimer: !isBlank(doc.note) ? text(doc.note, "note", LIMITS.note, true) : "",
      filings: dropStrayYears(doc.filings.map((raw, index) => parseRow(raw, index, latest))),
    };
  } catch (e) {
    if (e instanceof RowError) throw new InputError(e.message);
    throw e;
  }
}
