# claude-code chat, started 2026-12-29 14:12 UTC

## User

<command-message>code-review</command-message>
<command-name>/code-review</command-name>
<command-args>check it properly and treat this as the finale check before put this into production so flag everything properly so i don't have to do it again and agian</command-args>

### Tool call: mcp__ccd_turn__update_plan

```json
{
  "intro": "I'll read the whole codebase and review it as a production release check.",
  "scope": "first_task",
  "items": [
    {
      "content": "Gather the diff and file list",
      "status": "in_progress"
    },
    {
      "content": "Read source, schema and tests",
      "status": "pending"
    },
    {
      "content": "Run typecheck and tests",
      "status": "pending"
    },
    {
      "content": "Trace cross-file issues and report findings",
      "status": "pending"
    }
  ]
}
```

### Tool result

```
Plan shown (4 steps).
```

### Tool call: Bash

```json
{
  "command": "git status --porcelain -uall | head -200; echo ---; git log --oneline | head",
  "description": "List untracked files and commit history"
}
```

### Tool call: Bash

```json
{
  "command": "find . -type f -not -path './node_modules/*' -not -path './.git/*' | xargs wc -l | sort -n | tail -80",
  "description": "Count lines per project file"
}
```

### Tool result

```
?? .gitattributes
?? .gitignore
?? README.md
?? ai-chats/README.md
?? data/out/company-story.json
?? data/raw/filings.json
?? docs/INTERFACE.md
?? package-lock.json
?? package.json
?? schema/company-story.schema.json
?? src/build.ts
?? src/issues.ts
?? src/node.d.ts
?? src/parse.ts
?? src/reconcile.ts
?? src/story.ts
?? src/trends.ts
?? src/types.ts
?? test/audit.test.ts
?? test/fixes.test.ts
?? test/helpers.ts
?? test/input.test.ts
?? test/output.test.ts
?? test/review.test.ts
?? test/review2.test.ts
?? test/review3.test.ts
?? tsconfig.json
---
fatal: your current branch 'main' does not have any commits yet
```

### Tool result

```
       2 ./.gitattributes
       2 ./ai-chats/README.md
       6 ./.gitignore
       8 ./tsconfig.json
      12 ./test/helpers.ts
      19 ./package.json
      19 ./src/node.d.ts
      29 ./src/issues.ts
      39 ./src/build.ts
      60 ./test/review3.test.ts
      70 ./test/review2.test.ts
      74 ./test/fixes.test.ts
      78 ./src/trends.ts
      79 ./test/output.test.ts
      80 ./src/reconcile.ts
      83 ./test/review.test.ts
      86 ./test/audit.test.ts
      89 ./README.md
     140 ./test/input.test.ts
     141 ./src/types.ts
     167 ./data/raw/filings.json
     181 ./src/story.ts
     233 ./docs/INTERFACE.md
     270 ./src/parse.ts
     470 ./package-lock.json
     561 ./schema/company-story.schema.json
     896 ./data/out/company-story.json
    3894 total
```

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/src/parse.ts"
}
```

### Tool result

```
1	/** Trust boundary: turns the untrusted file into checked records. Nothing past here sees raw input. */
2	import type { EventDetails, EventType, Unit } from "./types.ts";
3	
4	export class InputError extends Error {}
5	class RowError extends Error {}
6	
7	export const LIMITS = { bytes: 5 * 1024 * 1024, records: 10_000, name: 200, note: 2000, id: 64, directors: 100, depth: 100, reportingLag: 30 };
8	
9	/** A JSON number kept as its original text, so money never passes through floating point. */
10	class NumberText {
11	  readonly source: string;
12	  constructor(source: string) { this.source = source; }
13	}
14	
15	/** Counts brackets outside strings, so the limit does not depend on how big this machine's stack is. */
16	function tooDeep(text: string): boolean {
17	  let depth = 0;
18	  let inString = false;
19	  for (let i = 0; i < text.length; i++) {
20	    const c = text[i];
21	    if (inString) {
22	      if (c === "\\") i++;
23	      else if (c === '"') inString = false;
24	    } else if (c === '"') inString = true;
25	    else if (c === "[" || c === "{") { if (++depth > LIMITS.depth) return true; }
26	    else if (c === "]" || c === "}") depth--;
27	  }
28	  return false;
29	}
30	
31	function parseJson(text: string): unknown {
32	  if (tooDeep(text)) throw new InputError(`The file is nested more than ${LIMITS.depth} levels deep.`);
33	  const reviver = (_key: string, value: unknown, context?: { source: string }) => {
34	    if (typeof value !== "number") return value;
35	    if (!context) throw new InputError("This Node version cannot read exact numbers. Use Node 24 or newer.");
36	    return new NumberText(context.source);
37	  };
38	  try {
39	    return JSON.parse(text, reviver as (key: string, value: unknown) => unknown);
40	  } catch (e) {
41	    if (e instanceof InputError) throw e;
42	    throw new InputError(`Not readable JSON: ${(e as Error).message.slice(0, 200)}`);
43	  }
44	}
45	
46	type Obj = Record<string, unknown>;
47	const isObject = (v: unknown): v is Obj =>
48	  typeof v === "object" && v !== null && !Array.isArray(v) && !(v instanceof NumberText);
49	const get = (o: Obj, k: string): unknown => (Object.hasOwn(o, k) ? o[k] : undefined);
50	
51	// Control and text-direction characters can disguise what a reader sees.
52	const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u061c\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
53	
54	function text(value: unknown, field: string, max: number, multiline = false): string {
55	  if (typeof value !== "string" || !value.trim()) throw new RowError(`${field} must be non-empty text`);
56	  if (value.length > max) throw new RowError(`${field} is longer than ${max} characters`);
57	  const checked = multiline ? value.replace(/[\t\r\n]/g, " ") : value;
58	  if (checked.search(HIDDEN) >= 0)
59	    throw new RowError(`${field} contains control characters`);
60	  return value;
61	}
62	
63	const SCALE: Record<Unit, number> = { rupees: 0, lakhs: 5, crores: 7 };
64	
65	/** Exact decimal text times 10^power, which must come out as a whole, safe number of rupees. */
66	function rupees(value: unknown, field: string, unit: Unit = "rupees"): number {
67	  const m = value instanceof NumberText ? /^(-?)(\d{1,20})(?:\.(\d{1,20}))?$/.exec(value.source) : null;
68	  if (!m) throw new RowError(`${field} must be a plain number`);
69	  const [, sign = "", whole = "", fraction = ""] = m;
70	  const used = fraction.replace(/0+$/, "");
71	  if (used.length > SCALE[unit]) throw new RowError(`${field} is finer than one rupee`);
72	  const out = Number(sign + whole + used.padEnd(SCALE[unit], "0"));
73	  if (!Number.isSafeInteger(out)) throw new RowError(`${field} is too large`);
74	  return out + 0; // turns -0 into 0
75	}
76	
77	const positive = (n: number, field: string): number => {
78	  if (n <= 0) throw new RowError(`${field} must be greater than zero`);
79	  return n;
80	};
81	const count = (value: unknown, field: string) => positive(rupees(value, field), field);
82	
83	function headCount(value: unknown, field: string): number {
84	  if (value instanceof NumberText && /\.\d*[1-9]/.test(value.source)) throw new RowError(`${field} must be a whole number`);
85	  return count(value, field);
86	}
87	
88	function isoDate(value: unknown): { date: string; normalised: boolean } {
89	  const s = typeof value === "string" ? value : "";
90	  const indian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
91	  const date = indian ? `${indian[3]}-${indian[2]}-${indian[1]}` : s;
92	  const ms = /^(19|20)\d{2}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
93	  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== date)
94	    throw new RowError("filed must be a real date as YYYY-MM-DD or DD/MM/YYYY");
95	  return { date, normalised: indian !== null };
96	}
97	
98	export const fyName = (start: number) => `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
99	export const fyStart = (fy: string) => Number(fy.slice(0, 4));
100	/** Indian financial year, April to March. */
101	const fyOfDate = (date: string) => fyName(Number(date.slice(0, 4)) - (date.slice(5, 7) < "04" ? 1 : 0));
102	
103	const isReportingYear = (value: unknown): value is string =>
104	  typeof value === "string" && /^(19|20)\d{2}-\d{2}$/.test(value) && fyName(fyStart(value)) === value;
105	
106	function reportingYear(value: unknown): string {
107	  if (!isReportingYear(value))
108	    throw new RowError("financial_year must look like 2019-20");
109	  return value;
110	}
111	
112	const FORMS = new Map<string, { type: EventType; fields: string[] }>([
113	  ["Incorporation", { type: "incorporation", fields: ["directors", "capital_inr"] }],
114	  ["Accounts", { type: "accounts", fields: ["unit", "revenue", "profit", "note"] }],
115	  ["Annual return", { type: "annual_return", fields: ["shareholders"] }],
116	  ["Share allotment", { type: "share_allotment", fields: ["shares", "raised_inr"] }],
117	  ["Loan registered", { type: "loan_registered", fields: ["lender", "amount_inr"] }],
118	  ["Loan repaid", { type: "loan_repaid", fields: ["lender", "amount_inr"] }],
119	  ["Director left", { type: "director_left", fields: ["name"] }],
120	  ["Director joined", { type: "director_joined", fields: ["name"] }],
121	]);
122	const COMMON = ["id", "form", "filed", "financial_year"];
123	
124	const isBlank = (v: unknown) => v == null || (typeof v === "string" && !v.trim());
125	
126	/** Key order, trailing zeros and date format do not make two rows different. Anything else does. */
127	function fingerprintOf(raw: Obj, filedOn: string): string {
128	  return JSON.stringify({ ...raw, filed: filedOn }, (_key, v: unknown) => {
129	    if (v instanceof NumberText) return { number: v.source.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "") };
130	    return isObject(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v;
131	  });
132	}
133	
134	export interface Row {
135	  id: string;
136	  type: EventType;
137	  filedOn: string;
138	  fy: string;
139	  details: EventDetails;
140	  reported?: { revenue: string; profit: string; unit: Unit };
141	  index: number;
142	  /** The whole raw row, so only identical rows are ever merged. */
143	  fingerprint: string;
144	  dateNormalised: boolean;
145	  unknownFields: string[];
146	  ignoredYear: boolean;
147	}
148	
149	/** A reporting year that starts after the filing, or decades before it, is a typing mistake. */
150	function fitsFiling(fy: string, filed: unknown): boolean | null {
151	  let year: number;
152	  try {
153	    year = Number(isoDate(filed).date.slice(0, 4));
154	  } catch {
155	    return null; // nothing to check the year against; the date is refused on its own
156	  }
157	  const lag = year - fyStart(fy);
158	  return lag >= 0 && lag <= LIMITS.reportingLag;
159	}
160	
161	function parseRow(raw: unknown, index: number): Row | { index: number; id: string | null; reason: string; accountsFy: string | null; returnFy: string | null; undated: boolean } {
162	  let id: string | null = null;
163	  let accountsFy: string | null = null;
164	  let returnFy: string | null = null;
165	  let undated = false;
166	  try {
167	    if (!isObject(raw)) throw new RowError("record is not an object");
168	    // Read the year first, so a row refused for something else still counts as present in it.
169	    const rawForm = get(raw, "form");
170	    const kind = typeof rawForm === "string" ? FORMS.get(rawForm)?.type : undefined;
171	    const year = get(raw, "financial_year");
172	    const fits = isReportingYear(year) ? fitsFiling(year, get(raw, "filed")) : false;
173	    if (isReportingYear(year) && fits !== false) {
174	      undated = fits === null;
175	      if (kind === "accounts") accountsFy = year;
176	      if (kind === "annual_return") returnFy = year;
177	    }
178	    id = text(get(raw, "id"), "id", LIMITS.id);
179	    const form = text(get(raw, "form"), "form", LIMITS.name);
180	    const known = FORMS.get(form);
181	    const type = known?.type ?? "unrecognised";
182	    const periodic = type === "accounts" || type === "annual_return";
183	    if (periodic) reportingYear(year);
184	    const { date: filedOn, normalised } = isoDate(get(raw, "filed"));
185	    if (periodic && !fitsFiling(year as string, filedOn)) throw new RowError("financial_year does not fit the filing date");
186	    const details: EventDetails = {};
187	    let reported: Row["reported"];
188	    if (type === "incorporation") {
189	      const list = get(raw, "directors");
190	      if (!Array.isArray(list) || list.length > LIMITS.directors) throw new RowError("directors must be a list of names");
191	      details.directors = list.map((n) => text(n, "director name", LIMITS.name));
192	      details.capitalInr = count(get(raw, "capital_inr"), "capital_inr");
193	    } else if (type === "accounts") {
194	      const unit = get(raw, "unit");
195	      if (unit !== "rupees" && unit !== "lakhs" && unit !== "crores") throw new RowError("unit must be rupees, lakhs or crores");
196	      details.unit = unit;
197	      details.revenueInr = rupees(get(raw, "revenue"), "revenue", unit);
198	      details.profitInr = rupees(get(raw, "profit"), "profit", unit);
199	      const note = get(raw, "note");
200	      if (!isBlank(note)) details.note = text(note, "note", LIMITS.note, true);
201	      details.revised = /^\s*revised\b/i.test(details.note ?? "");
202	      reported = { revenue: (get(raw, "revenue") as NumberText).source, profit: (get(raw, "profit") as NumberText).source, unit };
203	    } else if (type === "annual_return") {
204	      details.shareholders = headCount(get(raw, "shareholders"), "shareholders");
205	    } else if (type === "share_allotment") {
206	      details.shares = headCount(get(raw, "shares"), "shares");
207	      details.raisedInr = count(get(raw, "raised_inr"), "raised_inr");
208	    } else if (type === "loan_registered" || type === "loan_repaid") {
209	      details.lender = text(get(raw, "lender"), "lender", LIMITS.name);
210	      details.amountInr = count(get(raw, "amount_inr"), "amount_inr");
211	    } else if (type === "director_left" || type === "director_joined") {
212	      details.name = text(get(raw, "name"), "name", LIMITS.name);
213	    } else {
214	      details.form = form;
215	    }
216	    const allowed = [...COMMON, ...(known?.fields ?? [])];
217	    return {
218	      id, type, filedOn, details, reported, index, dateNormalised: normalised, fingerprint: fingerprintOf(raw, filedOn),
219	      fy: periodic ? (year as string) : fyOfDate(filedOn),
220	      unknownFields: Object.keys(raw).filter((k) => !allowed.includes(k)).slice(0, 10).map((k) => k.slice(0, 40).replace(HIDDEN, "?")),
221	      ignoredYear: !periodic && year != null,
222	    };
223	  } catch (e) {
224	    if (!(e instanceof RowError)) throw e;
225	    return { index, id, reason: e.message, accountsFy, returnFy, undated };
226	  }
227	}
228	
229	/** A year that no date backs up may add a neighbouring year, but must not stretch the story further. */
230	function dropStrayYears(filings: ReturnType<typeof parseRow>[]): ReturnType<typeof parseRow>[] {
231	  const dated = filings.flatMap((r) => {
232	    const fy = !("reason" in r) ? r.fy : r.undated ? null : (r.accountsFy ?? r.returnFy);
233	    return fy ? [fyStart(fy)] : [];
234	  });
235	  // With no dated rows the range is empty, so no undated year counts.
236	  const from = Math.min(...dated) - 1;
237	  const to = Math.max(...dated) + 1;
238	  return filings.map((r) => {
239	    if (!("reason" in r) || !r.undated) return r;
240	    const fy = r.accountsFy ?? r.returnFy;
241	    if (!fy) return r; // neither accounts nor a return, so it names no year
242	    const start = fyStart(fy);
243	    return start >= from && start <= to ? r : { ...r, accountsFy: null, returnFy: null };
244	  });
245	}
246	
247	export interface Document {
248	  name: string;
249	  disclaimer: string;
250	  /** One entry per raw row, in file order: the checked row, or why it was refused. */
251	  filings: ReturnType<typeof parseRow>[];
252	}
253	
254	/** Throws InputError when the file as a whole cannot be used. A bad row never throws. */
255	export function readDocument(rawText: string): Document {
256	  if (!rawText.trim()) throw new InputError("The input file is empty.");
257	  const doc = parseJson(rawText);
258	  if (!isObject(doc) || !Array.isArray(doc.filings)) throw new InputError('Expected an object with a "filings" list.');
259	  if (doc.filings.length > LIMITS.records) throw new InputError(`More than ${LIMITS.records} records.`);
260	  try {
261	    return {
262	      name: text(doc.company, "company", LIMITS.name),
263	      disclaimer: !isBlank(doc.note) ? text(doc.note, "note", LIMITS.note, true) : "",
264	      filings: dropStrayYears(doc.filings.map(parseRow)),
265	    };
266	  } catch (e) {
267	    if (e instanceof RowError) throw new InputError(e.message);
268	    throw e;
269	  }
270	}
271	
```

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/src/story.ts"
}
```

### Tool result

```
1	/** Pure and deterministic: raw file text in, CompanyStory out. No clock, network or files. */
2	import { createIssueLog } from "./issues.ts";
3	import { cmp, reconcile } from "./reconcile.ts";
4	import { addTrends } from "./trends.ts";
5	import { InputError, LIMITS, readDocument, fyName, fyStart, type Row } from "./parse.ts";
6	import type { CompanyStory, EventType, FiscalYear, StoryEvent, Version } from "./types.ts";
7	
8	export { InputError, LIMITS };
9	
10	const TITLES: Record<EventType, (r: Row) => string> = {
11	  incorporation: () => "Company incorporated",
12	  accounts: (r) => `${r.details.revised ? "Revised accounts" : "Accounts"} for FY${r.fy}`,
13	  annual_return: (r) => `Annual return for FY${r.fy}`,
14	  share_allotment: () => "Shares allotted",
15	  loan_registered: (r) => `Loan registered: ${r.details.lender}`,
16	  loan_repaid: (r) => `Loan repaid: ${r.details.lender}`,
17	  director_left: (r) => `Director left: ${r.details.name}`,
18	  director_joined: (r) => `Director joined: ${r.details.name}`,
19	  unrecognised: (r) => `Filing: ${r.details.form}`,
20	};
21	
22	export function buildStory(rawText: string, sha256: string): CompanyStory {
23	  const { name, disclaimer, filings } = readDocument(rawText);
24	
25	  const log = createIssueLog();
26	  const { flag } = log;
27	
28	  const { rows, rejected, unused } = reconcile(filings, flag);
29	
30	  // 3. Per-row notes.
31	  for (const r of rows) {
32	    const on = { events: [r.id], years: [r.fy] };
33	    if (r.dateNormalised) flag("NORMALISED_DATE", "info", r.id, `${r.id} used a DD/MM/YYYY date, read as ${r.filedOn}.`, r.rows, on);
34	    if (r.type === "unrecognised") flag("UNKNOWN_FORM", "warning", r.id, `${r.id} has a form type this pipeline does not know.`, r.rows, on);
35	    if (r.unknownFields.length) flag("UNKNOWN_FIELD", "warning", r.id, `${r.id} has fields that were not used: ${r.unknownFields.join(", ")}.`, r.rows, on);
36	    if (r.ignoredYear) flag("IGNORED_YEAR", "info", r.id, `${r.id} is dated by filing; its financial_year was not used.`, r.rows, on);
37	    if ((r.type === "accounts" || r.type === "annual_return") && r.filedOn <= `${fyStart(r.fy) + 1}-03-31`)
38	      flag("FILED_BEFORE_YEAR_END", "warning", r.id, `${r.id} was filed before FY${r.fy} ended.`, r.rows, on);
39	  }
40	  // Filing ids usually rise with time; a step back is worth a look, not proof of an error.
41	  const numbered = rows.filter((r) => /^S\d{1,15}$/.test(r.id)).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
42	  numbered.forEach((r, i) => {
43	    const before = numbered[i - 1];
44	    if (before && r.filedOn < before.filedOn)
45	      flag("ID_DATE_ORDER", "info", r.id, `${r.id} is dated ${r.filedOn}, earlier than ${before.id} (${before.filedOn}).`, r.rows, { events: [r.id] });
46	  });
47	
48	  // 4. Events that depend on each other.
49	  const incorporations = rows.filter((r) => r.type === "incorporation");
50	  const incorporated = incorporations[0];
51	  if (incorporations.length > 1) flag("MULTIPLE_INCORPORATION", "error", "company", "There is more than one incorporation filing.", incorporations.flatMap((r) => r.rows), { events: incorporations.map((r) => r.id) });
52	  const directors = new Set(incorporated?.details.directors);
53	  const loanKey = (r: Row) => JSON.stringify([r.details.lender, r.details.amountInr]);
54	  const open = new Map<string, typeof rows>();
55	  const orphans: typeof rows = [];
56	  // Dates have no time of day, so a repayment is matched after every registration of the same date.
57	  const repayment = (r: Row) => Number(r.type === "loan_repaid");
58	  for (const r of [...rows].sort((a, b) => cmp(a.filedOn, b.filedOn) || repayment(a) - repayment(b))) {
59	    const on = { events: [r.id], years: [r.fy] };
60	    if (incorporated && r.filedOn < incorporated.filedOn) flag("BEFORE_INCORPORATION", "warning", r.id, `${r.id} is dated before the company was incorporated.`, r.rows, on);
61	    if (r.type === "loan_registered") {
62	      const queue = open.get(loanKey(r));
63	      if (queue) queue.push(r); else open.set(loanKey(r), [r]);
64	    }
65	    // In this order, only loans registered earlier or on the same day can match.
66	    if (r.type === "loan_repaid" && !open.get(loanKey(r))?.pop()) orphans.push(r);
67	    if (incorporated && (r.type === "director_left" || r.type === "director_joined")) {
68	      const person = r.details.name!;
69	      if (r.type === "director_left" && !directors.delete(person)) flag("DIRECTOR_NOT_LISTED", "warning", r.id, `${person} left but was not a listed director.`, r.rows, on);
70	      if (r.type === "director_joined") {
71	        if (directors.has(person)) flag("DIRECTOR_ALREADY_LISTED", "warning", r.id, `${person} joined but was already a director.`, r.rows, on);
72	        directors.add(person);
73	      }
74	    }
75	  }
76	  // A repayment with no earlier registration may match one registered later, which contradicts the dates.
77	  for (const queue of open.values()) queue.reverse(); // pop() now takes the earliest
78	  for (const r of orphans) {
79	    const later = open.get(loanKey(r))?.pop();
80	    if (later) flag("REPAID_BEFORE_REGISTERED", "error", r.id,
81	      `Loan repayment ${r.id} is dated ${r.filedOn}, before the matching loan ${later.id} was registered on ${later.filedOn}. Whether the loan is still open cannot be told.`,
82	      [...r.rows, ...later.rows], { events: [r.id, later.id], years: [r.fy, later.fy] });
83	    else flag("REPAYMENT_WITHOUT_LOAN", "warning", r.id, `${r.id} repays a loan that is not registered in this file.`, r.rows, { events: [r.id], years: [r.fy] });
84	  }
85	
86	  // 5. Years.
87	  // Years known only from rows that could not be used still count.
88	  const unusedYears = [...unused.unreadableAccounts, ...unused.conflictedAccounts.keys(), ...unused.returnYears];
89	  const starts = [...rows.map((r) => r.fy), ...unusedYears].map(fyStart);
90	  const years: FiscalYear[] = [];
91	  const first = starts.reduce((a, b) => Math.min(a, b), Infinity);
92	  const last = starts.reduce((a, b) => Math.max(a, b), -Infinity);
93	  const inYear = new Map<string, typeof rows>();
94	  for (const r of rows) {
95	    const list = inYear.get(r.fy);
96	    if (list) list.push(r); else inYear.set(r.fy, [r]);
97	  }
98	  const partialFy = incorporated && incorporated.filedOn.slice(5) !== "04-01" ? incorporated.fy : null;
99	
100	  // Nothing is "missing" after the last accounts or annual return. With none at all, every year is expected.
101	  const periodic = [...rows.filter((r) => r.type === "accounts" || r.type === "annual_return").map((r) => r.fy), ...unusedYears];
102	  const lastExpected = periodic.length ? periodic.map(fyStart).reduce((a, b) => Math.max(a, b)) : last;
103	
104	  for (let start = first; start <= last; start++) {
105	    const fy = fyName(start);
106	    const here = inYear.get(fy) ?? [];
107	    const on = { years: [fy] };
108	    const filings = here.filter((r) => r.type === "accounts");
109	    const versions: Version[] = filings.map((r) => ({
110	      sourceId: r.id, filedOn: r.filedOn, revenueInr: r.details.revenueInr!, profitInr: r.details.profitInr!,
111	      reported: r.reported!, revised: r.details.revised!, current: false,
112	    }));
113	    const latest = filings.at(-1);
114	    const same = (r: Row) => r.details.revenueInr === latest!.details.revenueInr && r.details.profitInr === latest!.details.profitInr;
115	    let current: number | null = null;
116	    if (latest && !unused.conflictedAccounts.has(fy)) {
117	      const supersedes = latest.details.revised && filings.slice(0, -1).every((r) => r.filedOn < latest.filedOn);
118	      if (filings.length === 1) current = 0;
119	      else if (supersedes) {
120	        current = filings.length - 1;
121	        flag("REVISED_ACCOUNTS", "info", fy, `FY${fy} accounts were revised in ${latest.id}. The revised figures are used; earlier ones are kept.`, filings.flatMap((r) => r.rows), { events: filings.map((r) => r.id), years: [fy] });
122	      } else if (filings.every(same)) {
123	        current = 0;
124	        flag("POSSIBLE_DUPLICATE", "warning", fy, `FY${fy} has ${filings.length} filings with the same figures under different ids.`, filings.flatMap((r) => r.rows), { events: filings.map((r) => r.id), years: [fy] });
125	      }
126	    }
127	    if (current !== null) versions[current]!.current = true;
128	
129	    const conflict = unused.conflictedAccounts.has(fy) || (filings.length > 0 && current === null);
130	    const accountsState: FiscalYear["accountsState"] =
131	      conflict ? "conflict" : current !== null ? "reported" : unused.unreadableAccounts.has(fy) ? "unreadable" : start > lastExpected ? "not_yet_expected" : "missing";
132	    if (accountsState === "conflict") flag("ACCOUNTS_CONFLICT", "error", fy, unused.conflictedAccounts.has(fy)
133	      ? `FY${fy} has accounts rows that use the same id with different content. No figure is used.`
134	      : `FY${fy} has accounts that disagree with no clear revision. No figure is used.`,
135	      [...filings.flatMap((r) => r.rows), ...(unused.conflictedAccounts.get(fy) ?? [])].sort((a, b) => a - b), { events: filings.map((r) => r.id), years: [fy] });
136	    if (accountsState === "unreadable") flag("UNREADABLE_ACCOUNTS", "error", fy, `FY${fy} accounts are in the file but could not be read.`, [], on);
137	    if (accountsState === "missing") flag("MISSING_ACCOUNTS", "warning", fy, `No accounts for FY${fy} in this file.`, [], on);
138	    if (unused.unreadableAccounts.has(fy) && (current !== null || accountsState === "conflict"))
139	      flag("UNREADABLE_VERSION", "warning", fy, current !== null
140	        ? `Another FY${fy} accounts row could not be read, so the figures shown may not be the latest.`
141	        : `Another FY${fy} accounts row could not be read.`, [], on);
142	
143	    const returns = here.filter((r) => r.type === "annual_return");
144	    const holders = new Set(returns.map((r) => r.details.shareholders!));
145	    if (!returns.length && !unused.returnYears.has(fy) && start <= lastExpected) flag("MISSING_ANNUAL_RETURN", "info", fy, `No annual return for FY${fy} in this file.`, [], on);
146	    if (holders.size > 1) flag("RETURNS_CONFLICT", "warning", fy, `FY${fy} annual returns give different shareholder counts.`, returns.flatMap((r) => r.rows), { events: returns.map((r) => r.id), years: [fy] });
147	    if (fy === partialFy) flag("PARTIAL_FIRST_YEAR", "info", fy, `The company was incorporated on ${incorporated!.filedOn}, so FY${fy} is not a full year.`, incorporated!.rows, on);
148	    const original = filings[0];
149	    if (original && original.filedOn > `${start + 1}-12-31`)
150	      flag("LATE_FILING", "info", fy, `FY${fy} accounts were filed on ${original.filedOn}, more than nine months after year end.`, original.rows, { events: [original.id], years: [fy] });
151	
152	    let accounts: FiscalYear["accounts"] = null;
153	    if (current !== null) {
154	      const { current: _, ...v } = versions[current]!;
155	      accounts = { ...v, status: "ok" };
156	      if (v.revenueInr > 0 && v.profitInr > v.revenueInr) flag("PROFIT_EXCEEDS_REVENUE", "warning", fy, `FY${fy} profit is larger than revenue as filed.`, filings[current]!.rows, { events: [v.sourceId], years: [fy] });
157	      if (v.revenueInr < 0) flag("NEGATIVE_REVENUE", "warning", fy, `FY${fy} revenue is negative as filed.`, filings[current]!.rows, { events: [v.sourceId], years: [fy] });
158	    }
159	    years.push({
160	      fy, accountsState, accounts, versions,
161	      metrics: { marginPct: { value: null, reason: "no_accounts" }, revenueGrowthPct: { value: null, reason: "no_accounts" } },
162	      shareholders: holders.size === 1 ? [...holders][0]! : null,
163	      eventIds: here.map((r) => r.id), issueIds: [],
164	    });
165	  }
166	
167	  // 6. Compare years with each other.
168	  const summary = addTrends(years, partialFy, (sourceId) => rows.find((r) => r.id === sourceId)!.rows, flag);
169	
170	  const events: StoryEvent[] = rows.map((r) => ({
171	    id: r.id, type: r.type, filedOn: r.filedOn, fy: r.fy, title: TITLES[r.type](r),
172	    details: r.details, sourceRows: r.rows, issueIds: log.forEvent(r.id),
173	  }));
174	  for (const y of years) y.issueIds = log.forYear(y.fy);
175	  return {
176	    schemaVersion: "1.0",
177	    source: { sha256, recordCount: filings.length, disclaimer },
178	    company: { name },
179	    summary, years, events, issues: log.all(), rejected,
180	  };
181	}
182	
```

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/src/reconcile.ts"
}
```

### Tool result

```
1	/** Which rows can be trusted: repeated ids are merged or refused, and refused rows are still remembered by year. */
2	import type { IssueLog } from "./issues.ts";
3	import type { Document, Row } from "./parse.ts";
4	import type { Rejected } from "./types.ts";
5	
6	export type UsableRow = Row & { rows: number[] };
7	
8	export interface Reconciled {
9	  /** In filing order. `rows` holds every raw row that was merged into this one. */
10	  rows: UsableRow[];
11	  rejected: Rejected[];
12	  /** What was in the file but could not be used, so that it is not reported as absent. */
13	  unused: {
14	    unreadableAccounts: Set<string>;
15	    /** Accounts rows refused over a shared id, by year. */
16	    conflictedAccounts: Map<string, number[]>;
17	    returnYears: Set<string>;
18	  };
19	}
20	
21	export const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
22	// Numbers inside ids compare as numbers, so S999 comes before S1000.
23	const byNumber = new Intl.Collator("en", { numeric: true });
24	const byFiling = (a: Row, b: Row) => cmp(a.filedOn, b.filedOn) || byNumber.compare(a.id, b.id) || cmp(a.id, b.id) || a.index - b.index;
25	
26	export function reconcile(filings: Document["filings"], flag: IssueLog["flag"]): Reconciled {
27	  // Set aside what could not be read.
28	  const rejected: Rejected[] = [];
29	  const unreadableYears = new Set<string>();
30	  const unusedReturns = new Map<number, string>(); // rejected annual return rows: row -> year
31	  const conflictedReturns = new Set<string>();
32	  const byId = new Map<string, Row[]>();
33	  filings.forEach((r, index) => {
34	    if ("reason" in r) {
35	      rejected.push({ index, id: r.id, reason: r.reason });
36	      if (r.accountsFy) unreadableYears.add(r.accountsFy);
37	      if (r.returnFy) unusedReturns.set(index, r.returnFy);
38	    } else {
39	      const group = byId.get(r.id);
40	      if (group) group.push(r); else byId.set(r.id, [r]);
41	    }
42	  });
43	
44	  // Same id: identical rows collapse; differing rows are trusted by neither.
45	  const rows: (Row & { rows: number[] })[] = [];
46	  const conflictedRows = new Map<string, number[]>(); // accounts rows, by year
47	  const unreadableTwins = new Map<string, number[]>(); // rows that could not be read, by id
48	  for (const r of rejected) if (r.id !== null) unreadableTwins.set(r.id, [...(unreadableTwins.get(r.id) ?? []), r.index]);
49	  for (const [id, group] of byId) {
50	    const first = group[0]!;
51	    const twins = unreadableTwins.get(id) ?? [];
52	    if (!twins.length && group.every((r) => r.fingerprint === first.fingerprint)) {
53	      const indexes = group.map((r) => r.index);
54	      rows.push({ ...first, rows: indexes, dateNormalised: group.some((r) => r.dateNormalised) });
55	      if (group.length > 1) flag("DUPLICATE_RECORD", "info", id, `${id} appears ${group.length} times with the same content. Counted once.`, indexes, { events: [id], years: [first.fy] });
56	    } else {
57	      for (const r of group) {
58	        rejected.push({ index: r.index, id, reason: "same id has different content" });
59	        if (r.type === "annual_return") conflictedReturns.add(r.fy);
60	        if (r.type === "accounts") conflictedRows.set(r.fy, [...(conflictedRows.get(r.fy) ?? []), r.index]);
61	      }
62	      flag("CONFLICTING_ID", "error", id, `${id} appears with different content. None of its rows are used.`, [...group.map((r) => r.index), ...twins].sort((a, b) => a - b), { years: group.map((r) => r.fy) });
63	    }
64	  }
65	  rows.sort(byFiling);
66	  rejected.sort((a, b) => a.index - b.index);
67	  for (const r of rejected) {
68	    const fy = unusedReturns.get(r.index);
69	    flag("REJECTED_RECORD", "error", `row${r.index}`, `Row ${r.index}${fy ? ` (annual return for FY${fy})` : ""} was not used: ${r.reason}.`, [r.index], { years: fy ? [fy] : [] });
70	  }
71	
72	  return {
73	    rows, rejected,
74	    unused: {
75	      unreadableAccounts: unreadableYears,
76	      conflictedAccounts: conflictedRows,
77	      returnYears: new Set([...unusedReturns.values(), ...conflictedReturns]),
78	    },
79	  };
80	}
81	
```

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/src/trends.ts"
}
```

### Tool result

```
1	/** Compares years: suspect values, 10x jumps, margins and growth. */
2	import type { IssueLog } from "./issues.ts";
3	import { fyStart } from "./parse.ts";
4	import type { CompanyStory, FiscalYear, Metric } from "./types.ts";
5	
6	/** num/den as a percentage, 2 places, halves rounded away from zero, without float error. */
7	function percent(num: number, den: number): number {
8	  const n = BigInt(num) * 10000n;
9	  const d = BigInt(den);
10	  const q = ((n < 0n ? -n : n) * 2n + d) / (d * 2n);
11	  return (Number(n < 0n ? -q : q) / 100) + 0;
12	}
13	
14	/** Sets each year's status and metrics in place, and returns the long-run summary. Years must be consecutive. */
15	export function addTrends(years: FiscalYear[], partialFy: string | null,
16	  rowsOf: (sourceId: string) => number[], flag: IssueLog["flag"]): CompanyStory["summary"] {
17	  // Suspect values: 10x or more away from both neighbouring years, in the same direction.
18	  const rev = (i: number) => years[i]?.accounts?.revenueInr ?? 0;
19	  const tenTimes = (a: number, b: number) => BigInt(a) >= BigInt(b) * 10n;
20	  const sourceRowsOf = (y: FiscalYear) => rowsOf(y.accounts!.sourceId);
21	  const suspects = new Set<number>();
22	  years.forEach((_, i) => {
23	    const [a, b, c] = [rev(i - 1), rev(i), rev(i + 1)];
24	    if (a > 0 && b > 0 && c > 0 && ((tenTimes(a, b) && tenTimes(c, b)) || (tenTimes(b, a) && tenTimes(b, c)))) suspects.add(i);
25	  });
26	  for (const i of suspects) {
27	    const y = years[i]!;
28	    y.accounts!.status = "suspect";
29	    const r = y.accounts!.reported;
30	    flag("SUSPECT_SCALE", "error", y.fy,
31	      `FY${y.fy} revenue (filed as ${r.revenue} ${r.unit}) is at least 10 times away from both neighbouring years. The unit may be wrong. Shown as filed, not corrected.`,
32	      sourceRowsOf(y), { events: [y.accounts!.sourceId], years: [y.fy] });
33	  }
34	  // 10x jumps, compared with the last year that has good figures, so a gap or a suspect year does not hide one.
35	  const jumped = new Set<string>();
36	  let before: FiscalYear | undefined;
37	  for (const y of years) {
38	    if (!y.accounts || y.accounts.status !== "ok" || y.accounts.revenueInr <= 0) continue;
39	    const [a, b] = [before?.accounts!.revenueInr, y.accounts.revenueInr];
40	    if (before && a !== undefined && (tenTimes(a, b) || tenTimes(b, a))) {
41	      jumped.add(before.fy).add(y.fy);
42	      flag("LARGE_CHANGE", "warning", y.fy, `Revenue changed at least 10 times between FY${before.fy} and FY${y.fy}.`,
43	        [...sourceRowsOf(before), ...sourceRowsOf(y)], { years: [before.fy, y.fy] });
44	    }
45	    before = y;
46	  }
47	
48	  // Metrics.
49	  years.forEach((y, i) => {
50	    const a = y.accounts;
51	    const prev = years[i - 1];
52	    if (!a) return;
53	    const margin: Metric = a.revenueInr <= 0 ? { value: null, reason: "revenue_not_positive" }
54	      : { value: percent(a.profitInr, a.revenueInr), ...(a.status === "suspect" && { caveat: "suspect_figures" }) };
55	    const growth: Metric = !prev ? { value: null, reason: "no_previous_year" }
56	      : !prev.accounts ? { value: null, reason: "previous_year_unavailable" }
57	      : a.status === "suspect" ? { value: null, reason: "current_year_suspect" }
58	      : prev.accounts.status === "suspect" ? { value: null, reason: "previous_year_suspect" }
59	      : prev.accounts.revenueInr <= 0 ? { value: null, reason: "base_not_positive" }
60	      : { value: percent(a.revenueInr - prev.accounts.revenueInr, prev.accounts.revenueInr), ...(prev.fy === partialFy && { caveat: "previous_year_partial" }) };
61	    y.metrics = { marginPct: margin, revenueGrowthPct: growth };
62	  });
63	
64	  // Long-run growth: first full good year to the latest good year, never one beside a 10x jump.
65	  // A jump between those two makes a yearly rate meaningless, so none is given. It says nothing else about the years between.
66	  const usable = years.filter((y) => y.fy !== partialFy && !jumped.has(y.fy) && y.accounts?.status === "ok" && y.accounts.revenueInr > 0);
67	  const from = usable[0];
68	  const to = usable.at(-1);
69	  const span = from && to ? fyStart(to.fy) - fyStart(from.fy) : 0;
70	  if (span >= 2 && [...jumped].some((fy) => fy > from!.fy && fy < to!.fy))
71	    return { revenueCagrPct: { value: null, reason: "large_change_between" }, cagrFrom: null, cagrTo: null };
72	  return span >= 2
73	    ? {
74	        revenueCagrPct: { value: Math.round(((to!.accounts!.revenueInr / from!.accounts!.revenueInr) ** (1 / span) - 1) * 10000) / 100, caveat: "endpoints_only" },
75	        cagrFrom: from!.fy, cagrTo: to!.fy,
76	      }
77	    : { revenueCagrPct: { value: null, reason: "not_enough_years" }, cagrFrom: null, cagrTo: null };
78	}
79	
```

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/src/types.ts"
}
```

### Tool result

```
1	/** The contract the frontend consumes: data/out/company-story.json. Money is whole rupees. */
2	export type Unit = "rupees" | "lakhs" | "crores";
3	
4	export type IssueCode =
5	  | "ACCOUNTS_CONFLICT"
6	  | "BEFORE_INCORPORATION"
7	  | "CONFLICTING_ID"
8	  | "DIRECTOR_ALREADY_LISTED"
9	  | "DIRECTOR_NOT_LISTED"
10	  | "DUPLICATE_RECORD"
11	  | "FILED_BEFORE_YEAR_END"
12	  | "ID_DATE_ORDER"
13	  | "IGNORED_YEAR"
14	  | "LARGE_CHANGE"
15	  | "LATE_FILING"
16	  | "MISSING_ACCOUNTS"
17	  | "MISSING_ANNUAL_RETURN"
18	  | "MULTIPLE_INCORPORATION"
19	  | "NEGATIVE_REVENUE"
20	  | "NORMALISED_DATE"
21	  | "PARTIAL_FIRST_YEAR"
22	  | "POSSIBLE_DUPLICATE"
23	  | "PROFIT_EXCEEDS_REVENUE"
24	  | "REJECTED_RECORD"
25	  | "REPAID_BEFORE_REGISTERED"
26	  | "REPAYMENT_WITHOUT_LOAN"
27	  | "RETURNS_CONFLICT"
28	  | "REVISED_ACCOUNTS"
29	  | "SUSPECT_SCALE"
30	  | "UNKNOWN_FIELD"
31	  | "UNKNOWN_FORM"
32	  | "UNREADABLE_ACCOUNTS"
33	  | "UNREADABLE_VERSION";
34	
35	export type MetricReason =
36	  | "no_accounts"
37	  | "no_previous_year"
38	  | "previous_year_unavailable"
39	  | "current_year_suspect"
40	  | "previous_year_suspect"
41	  | "revenue_not_positive"
42	  | "base_not_positive"
43	  | "not_enough_years"
44	  | "large_change_between";
45	
46	export type Caveat =
47	  | "previous_year_partial"
48	  | "suspect_figures"
49	  | "endpoints_only";
50	
51	export type Metric =
52	  | { value: number; caveat?: Caveat }
53	  | { value: null; reason: MetricReason };
54	
55	export type EventType =
56	  | "incorporation" | "accounts" | "annual_return" | "share_allotment"
57	  | "loan_registered" | "loan_repaid" | "director_left" | "director_joined" | "unrecognised";
58	
59	export interface EventDetails {
60	  form?: string;
61	  directors?: string[];
62	  capitalInr?: number;
63	  revenueInr?: number;
64	  profitInr?: number;
65	  unit?: Unit;
66	  revised?: boolean;
67	  /** The accounts note exactly as filed. */
68	  note?: string;
69	  shareholders?: number;
70	  shares?: number;
71	  raisedInr?: number;
72	  lender?: string;
73	  amountInr?: number;
74	  name?: string;
75	}
76	
77	export interface StoryEvent {
78	  id: string;
79	  type: EventType;
80	  /** Date the form was filed. The date the thing happened is not in the data. */
81	  filedOn: string;
82	  /** Chapter: the reporting year for accounts and returns, otherwise the year of filing. */
83	  fy: string;
84	  title: string;
85	  details: EventDetails;
86	  sourceRows: number[];
87	  issueIds: string[];
88	}
89	
90	export interface Version {
91	  sourceId: string;
92	  filedOn: string;
93	  revenueInr: number;
94	  profitInr: number;
95	  reported: { revenue: string; profit: string; unit: Unit };
96	  revised: boolean;
97	  current: boolean;
98	}
99	
100	export interface Accounts extends Omit<Version, "current"> {
101	  status: "ok" | "suspect";
102	}
103	
104	export interface FiscalYear {
105	  /** "2023-24" means 1 April 2023 to 31 March 2024. */
106	  fy: string;
107	  /** "not_yet_expected": later than every accounts filing and annual return in the file. */
108	  accountsState: "reported" | "missing" | "conflict" | "unreadable" | "not_yet_expected";
109	  accounts: Accounts | null;
110	  /** Every accounts filing for this year, oldest first. */
111	  versions: Version[];
112	  metrics: { marginPct: Metric; revenueGrowthPct: Metric };
113	  shareholders: number | null;
114	  eventIds: string[];
115	  issueIds: string[];
116	}
117	
118	export interface Issue {
119	  id: string;
120	  code: IssueCode;
121	  severity: "error" | "warning" | "info";
122	  message: string;
123	  sourceRows: number[];
124	}
125	
126	export interface Rejected {
127	  index: number;
128	  id: string | null;
129	  reason: string;
130	}
131	
132	export interface CompanyStory {
133	  schemaVersion: "1.0";
134	  source: { sha256: string; recordCount: number; disclaimer: string };
135	  company: { name: string };
136	  summary: { revenueCagrPct: Metric; cagrFrom: string | null; cagrTo: string | null };
137	  years: FiscalYear[];
138	  events: StoryEvent[];
139	  issues: Issue[];
140	  rejected: Rejected[];
141	}
142	
```

### Tool call: Bash

```json
{
  "command": "cat src/build.ts src/issues.ts src/node.d.ts package.json tsconfig.json .gitignore .gitattributes README.md ai-chats/README.md",
  "description": "Print entry point, config and README"
}
```

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/data/raw/filings.json"
}
```

### Tool result

```
1	{
2	 "note": "This company and every figure are made up.",
3	 "company": "Tarangini Packaging Private Limited",
4	 "filings": [
5	  {
6	   "id": "S1001",
7	   "form": "Incorporation",
8	   "filed": "2016-07-11",
9	   "financial_year": null,
10	   "directors": [
11	    "Meera Joshi",
12	    "Arvind Rao"
13	   ],
14	   "capital_inr": 100000
15	  },
16	  {
17	   "id": "S1014",
18	   "form": "Accounts",
19	   "filed": "2017-10-28",
20	   "financial_year": "2016-17",
21	   "unit": "rupees",
22	   "revenue": 1840000,
23	   "profit": -310000
24	  },
25	  {
26	   "id": "S1015",
27	   "form": "Annual return",
28	   "filed": "2017-11-26",
29	   "financial_year": "2016-17",
30	   "shareholders": 2
31	  },
32	  {
33	   "id": "S1042",
34	   "form": "Accounts",
35	   "filed": "2018-10-30",
36	   "financial_year": "2017-18",
37	   "unit": "lakhs",
38	   "revenue": 96.4,
39	   "profit": 4.1
40	  },
41	  {
42	   "id": "S1043",
43	   "form": "Annual return",
44	   "filed": "2018-11-29",
45	   "financial_year": "2017-18",
46	   "shareholders": 2
47	  },
48	  {
49	   "id": "S1077",
50	   "form": "Share allotment",
51	   "filed": "2019-02-15",
52	   "financial_year": null,
53	   "shares": 15000,
54	   "raised_inr": 4500000
55	  },
56	  {
57	   "id": "S1081",
58	   "form": "Accounts",
59	   "filed": "29/10/2019",
60	   "financial_year": "2018-19",
61	   "unit": "lakhs",
62	   "revenue": 214.7,
63	   "profit": 18.2
64	  },
65	  {
66	   "id": "S1081",
67	   "form": "Accounts",
68	   "filed": "2019-10-29",
69	   "financial_year": "2018-19",
70	   "unit": "lakhs",
71	   "revenue": 214.7,
72	   "profit": 18.2
73	  },
74	  {
75	   "id": "S1102",
76	   "form": "Loan registered",
77	   "filed": "2020-01-20",
78	   "financial_year": null,
79	   "lender": "Sample Bank",
80	   "amount_inr": 12000000
81	  },
82	  {
83	   "id": "S1129",
84	   "form": "Accounts",
85	   "filed": "2021-01-12",
86	   "financial_year": "2019-20",
87	   "unit": "lakhs",
88	   "revenue": 198.3,
89	   "profit": -22.6
90	  },
91	  {
92	   "id": "S1130",
93	   "form": "Director left",
94	   "filed": "2020-12-02",
95	   "financial_year": null,
96	   "name": "Arvind Rao"
97	  },
98	  {
99	   "id": "S1131",
100	   "form": "Director joined",
101	   "filed": "2020-12-02",
102	   "financial_year": null,
103	   "name": "Farah Khan"
104	  },
105	  {
106	   "id": "S1166",
107	   "form": "Accounts",
108	   "filed": "2022-10-27",
109	   "financial_year": "2021-22",
110	   "unit": "lakhs",
111	   "revenue": 402.9,
112	   "profit": 31.5
113	  },
114	  {
115	   "id": "S1171",
116	   "form": "Accounts",
117	   "filed": "2022-12-15",
118	   "financial_year": "2021-22",
119	   "unit": "lakhs",
120	   "revenue": 412.9,
121	   "profit": 29.8,
122	   "note": "Revised"
123	  },
124	  {
125	   "id": "S1190",
126	   "form": "Loan repaid",
127	   "filed": "2019-06-30",
128	   "financial_year": null,
129	   "lender": "Sample Bank",
130	   "amount_inr": 12000000
131	  },
132	  {
133	   "id": "S1204",
134	   "form": "Accounts",
135	   "filed": "2023-10-29",
136	   "financial_year": "2022-23",
137	   "unit": "crores",
138	   "revenue": 6.38,
139	   "profit": 0.54
140	  },
141	  {
142	   "id": "S1205",
143	   "form": "Annual return",
144	   "filed": "2023-11-28",
145	   "financial_year": "2022-23",
146	   "shareholders": 5
147	  },
148	  {
149	   "id": "S1239",
150	   "form": "Accounts",
151	   "filed": "2024-10-30",
152	   "financial_year": "2023-24",
153	   "unit": "lakhs",
154	   "revenue": 8.91,
155	   "profit": 0.77
156	  },
157	  {
158	   "id": "S1266",
159	   "form": "Accounts",
160	   "filed": "2025-10-30",
161	   "financial_year": "2024-25",
162	   "unit": "lakhs",
163	   "revenue": 1124.6,
164	   "profit": 102.3
165	  }
166	 ]
167	}
168	
```

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/docs/INTERFACE.md"
}
```

### Tool result

````
1	# Interface for the frontend
2	
3	Import `data/out/company-story.json` and type it with `src/types.ts`. A JSON import types `schemaVersion`
4	as any string, so check it, then cast (adjust the paths to your layout):
5	
6	```ts
7	import data from "./company-story.json" with { type: "json" };
8	import type { CompanyStory } from "./types.ts";
9	
10	if (data.schemaVersion !== "1.0") throw new Error("Unexpected story version");
11	export const story = data as CompanyStory;
12	```
13	
14	The cast does not validate the data. The project tests check the file against `schema/company-story.schema.json`.
15	
16	Money is whole rupees; format it in the UI
17	(for example, `revenueInr / 1e7` for crores). All strings are plain text: never insert them as HTML.
18	
19	| Field | Use |
20	|---|---|
21	| `years[]` | One chapter per financial year (April to March), oldest first, gaps included. |
22	| `years[].accounts` | `null` when there is no usable figure; `accountsState` says why. |
23	| `years[].eventIds` | Events in that chapter. Every event is in exactly one. |
24	| `events[]` | Oldest filing first. `filedOn` is when it was filed, not when it happened. |
25	| `issues[]` | Data-quality messages. Events and years point to them with `issueIds`. |
26	| `sourceRows` | Positions (from 0) in the raw `filings` list, for showing the evidence. |
27	| `rejected[]` | Rows that could not be used, and why. Empty for the official input. |
28	
29	A filing about a year is filed after it: FY2016-17 accounts were filed in FY2017-18 but sit in the FY2016-17 chapter.
30	
31	## Charting
32	- Plot `accounts.revenueInr` and `profitInr`. Profit can be negative.
33	- `accounts === null`: leave a gap. Do not join the line across it or draw zero.
34	- `status === "suspect"`: mark it as a separate point, not part of the line, and show its issue message.
35	  It is far from both neighbours, higher or lower, so joining it draws a false spike or crash.
36	
37	## Issue codes
38	Show `message` to readers; use `code` for logic. `severity` is `error`, `warning` or `info`.
39	
40	| `code` | Meaning |
41	|---|---|
42	| `ACCOUNTS_CONFLICT` | A year's accounts disagree; no figure is used |
43	| `BEFORE_INCORPORATION` | Filing dated before incorporation |
44	| `CONFLICTING_ID` | One id, different content; none used |
45	| `DIRECTOR_ALREADY_LISTED` | Joined, but already a director |
46	| `DIRECTOR_NOT_LISTED` | Left, but not listed |
47	| `DUPLICATE_RECORD` | Identical rows counted once |
48	| `FILED_BEFORE_YEAR_END` | Filed before the year ended |
49	| `ID_DATE_ORDER` | Higher filing id with an earlier date |
50	| `IGNORED_YEAR` | `financial_year` on an event dated by filing |
51	| `LARGE_CHANGE` | Revenue 10x apart between two years with good figures |
52	| `LATE_FILING` | Filed after 31 December following year end (not a legal test) |
53	| `MISSING_ACCOUNTS` | No accounts in this file |
54	| `MISSING_ANNUAL_RETURN` | No annual return in this file |
55	| `MULTIPLE_INCORPORATION` | More than one incorporation |
56	| `NEGATIVE_REVENUE` | Revenue below zero |
57	| `NORMALISED_DATE` | DD/MM/YYYY date converted |
58	| `PARTIAL_FIRST_YEAR` | First year is not a full year |
59	| `POSSIBLE_DUPLICATE` | Same figures under different ids |
60	| `PROFIT_EXCEEDS_REVENUE` | Profit larger than revenue |
61	| `REJECTED_RECORD` | A row could not be used |
62	| `REPAID_BEFORE_REGISTERED` | Repayment dated before the loan |
63	| `REPAYMENT_WITHOUT_LOAN` | Repayment with no loan in the file |
64	| `RETURNS_CONFLICT` | Annual returns disagree |
65	| `REVISED_ACCOUNTS` | A revision replaced earlier figures |
66	| `SUSPECT_SCALE` | Revenue 10x away from both neighbouring years |
67	| `UNKNOWN_FIELD` | Fields that were not used |
68	| `UNKNOWN_FORM` | Unknown form type |
69	| `UNREADABLE_ACCOUNTS` | Accounts present but unreadable |
70	| `UNREADABLE_VERSION` | Another accounts row for the year was unreadable |
71	
72	## Metrics
73	`{ value }`, optionally with `caveat`, or `{ value: null, reason }`. Show the reason, never a 0.
74	
75	| `reason` | Meaning |
76	|---|---|
77	| `no_accounts` | No usable figures this year |
78	| `no_previous_year` | First year |
79	| `previous_year_unavailable` | Previous year has no figures |
80	| `current_year_suspect`, `previous_year_suspect` | One side of the comparison is suspect |
81	| `revenue_not_positive`, `base_not_positive` | Division would mislead |
82	| `large_change_between` | Revenue jumped 10x between the two end years of long-run growth |
83	| `not_enough_years` | Long-run growth needs two good years at least two years apart |
84	
85	| `caveat` | Meaning |
86	|---|---|
87	| `previous_year_partial` | Compared with a part year |
88	| `suspect_figures` | Margin of a suspect year |
89	| `endpoints_only` | Long-run growth ignores the years between |
90	
91	## Accounts states
92	`reported`, `missing`, `conflict`, `unreadable`, or `not_yet_expected` (later than every accounts filing and
93	annual return in the file, so do not present it as a gap).
94	
95	An accounts note, if any, is in that event's `details.note`.
96	
97	## States to design for
98	Empty (`years: []`), a year with no accounts, a `conflict`, `unreadable` or `not_yet_expected` year, long names (up to 200
99	characters), and many events in one year.
100	
101	## Example
102	Cut from the real output:
103	
104	```json
105	{
106	  "summary": {
107	    "revenueCagrPct": {
108	      "value": 42.04,
109	      "caveat": "endpoints_only"
110	    },
111	    "cagrFrom": "2017-18",
112	    "cagrTo": "2024-25"
113	  },
114	  "years": [
115	    {
116	      "fy": "2020-21",
117	      "accountsState": "missing",
118	      "accounts": null,
119	      "versions": [],
120	      "metrics": {
121	        "marginPct": {
122	          "value": null,
123	          "reason": "no_accounts"
124	        },
125	        "revenueGrowthPct": {
126	          "value": null,
127	          "reason": "no_accounts"
128	        }
129	      },
130	      "shareholders": null,
131	      "eventIds": [
132	        "S1130",
133	        "S1131"
134	      ],
135	      "issueIds": [
136	        "MISSING_ACCOUNTS:2020-21",
137	        "MISSING_ANNUAL_RETURN:2020-21"
138	      ]
139	    },
140	    {
141	      "fy": "2023-24",
142	      "accountsState": "reported",
143	      "accounts": {
144	        "sourceId": "S1239",
145	        "filedOn": "2024-10-30",
146	        "revenueInr": 891000,
147	        "profitInr": 77000,
148	        "reported": {
149	          "revenue": "8.91",
150	          "profit": "0.77",
151	          "unit": "lakhs"
152	        },
153	        "revised": false,
154	        "status": "suspect"
155	      },
156	      "versions": [
157	        {
158	          "sourceId": "S1239",
159	          "filedOn": "2024-10-30",
160	          "revenueInr": 891000,
161	          "profitInr": 77000,
162	          "reported": {
163	            "revenue": "8.91",
164	            "profit": "0.77",
165	            "unit": "lakhs"
166	          },
167	          "revised": false,
168	          "current": true
169	        }
170	      ],
171	      "metrics": {
172	        "marginPct": {
173	          "value": 8.64,
174	          "caveat": "suspect_figures"
175	        },
176	        "revenueGrowthPct": {
177	          "value": null,
178	          "reason": "current_year_suspect"
179	        }
180	      },
181	      "shareholders": null,
182	      "eventIds": [
183	        "S1239"
184	      ],
185	      "issueIds": [
186	        "MISSING_ANNUAL_RETURN:2023-24",
187	        "SUSPECT_SCALE:2023-24"
188	      ]
189	    }
190	  ],
191	  "events": [
192	    {
193	      "id": "S1190",
194	      "type": "loan_repaid",
195	      "filedOn": "2019-06-30",
196	      "fy": "2019-20",
197	      "title": "Loan repaid: Sample Bank",
198	      "details": {
199	        "lender": "Sample Bank",
200	        "amountInr": 12000000
201	      },
202	      "sourceRows": [
203	        14
204	      ],
205	      "issueIds": [
206	        "ID_DATE_ORDER:S1190",
207	        "REPAID_BEFORE_REGISTERED:S1190"
208	      ]
209	    }
210	  ],
211	  "issues": [
212	    {
213	      "id": "REPAID_BEFORE_REGISTERED:S1190",
214	      "code": "REPAID_BEFORE_REGISTERED",
215	      "severity": "error",
216	      "message": "Loan repayment S1190 is dated 2019-06-30, before the matching loan S1102 was registered on 2020-01-20. Whether the loan is still open cannot be told.",
217	      "sourceRows": [
218	        14,
219	        8
220	      ]
221	    },
222	    {
223	      "id": "SUSPECT_SCALE:2023-24",
224	      "code": "SUSPECT_SCALE",
225	      "severity": "error",
226	      "message": "FY2023-24 revenue (filed as 8.91 lakhs) is at least 10 times away from both neighbouring years. The unit may be wrong. Shown as filed, not corrected.",
227	      "sourceRows": [
228	        17
229	      ]
230	    }
231	  ]
232	}
233	```
234	
````

### Tool call: Read

```json
{
  "file_path": "/Users/[user]/filesure-company-story/schema/company-story.schema.json"
}
```

### Tool result

```
1	{
2	  "$schema": "https://json-schema.org/draft/2020-12/schema",
3	  "title": "CompanyStory",
4	  "type": "object",
5	  "additionalProperties": false,
6	  "required": [
7	    "schemaVersion",
8	    "source",
9	    "company",
10	    "summary",
11	    "years",
12	    "events",
13	    "issues",
14	    "rejected"
15	  ],
16	  "properties": {
17	    "schemaVersion": {
18	      "const": "1.0"
19	    },
20	    "source": {
21	      "type": "object",
22	      "additionalProperties": false,
23	      "required": [
24	        "sha256",
25	        "recordCount",
26	        "disclaimer"
27	      ],
28	      "properties": {
29	        "sha256": {
30	          "type": "string",
31	          "pattern": "^[0-9a-f]{64}$"
32	        },
33	        "recordCount": {
34	          "type": "integer"
35	        },
36	        "disclaimer": {
37	          "type": "string"
38	        }
39	      }
40	    },
41	    "company": {
42	      "type": "object",
43	      "additionalProperties": false,
44	      "required": [
45	        "name"
46	      ],
47	      "properties": {
48	        "name": {
49	          "type": "string"
50	        }
51	      }
52	    },
53	    "summary": {
54	      "type": "object",
55	      "additionalProperties": false,
56	      "required": [
57	        "revenueCagrPct",
58	        "cagrFrom",
59	        "cagrTo"
60	      ],
61	      "properties": {
62	        "revenueCagrPct": {
63	          "$ref": "#/$defs/metric"
64	        },
65	        "cagrFrom": {
66	          "type": [
67	            "string",
68	            "null"
69	          ]
70	        },
71	        "cagrTo": {
72	          "type": [
73	            "string",
74	            "null"
75	          ]
76	        }
77	      }
78	    },
79	    "years": {
80	      "type": "array",
81	      "items": {
82	        "$ref": "#/$defs/year"
83	      }
84	    },
85	    "events": {
86	      "type": "array",
87	      "items": {
88	        "$ref": "#/$defs/event"
89	      }
90	    },
91	    "issues": {
92	      "type": "array",
93	      "items": {
94	        "$ref": "#/$defs/issue"
95	      }
96	    },
97	    "rejected": {
98	      "type": "array",
99	      "items": {
100	        "type": "object",
101	        "additionalProperties": false,
102	        "required": [
103	          "index",
104	          "id",
105	          "reason"
106	        ],
107	        "properties": {
108	          "index": {
109	            "type": "integer"
110	          },
111	          "id": {
112	            "type": [
113	              "string",
114	              "null"
115	            ]
116	          },
117	          "reason": {
118	            "type": "string"
119	          }
120	        }
121	      }
122	    }
123	  },
124	  "$defs": {
125	    "fy": {
126	      "type": "string",
127	      "pattern": "^\\d{4}-\\d{2}$"
128	    },
129	    "date": {
130	      "type": "string",
131	      "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
132	    },
133	    "metric": {
134	      "oneOf": [
135	        {
136	          "type": "object",
137	          "additionalProperties": false,
138	          "required": [
139	            "value"
140	          ],
141	          "properties": {
142	            "value": {
143	              "type": "number"
144	            },
145	            "caveat": {
146	              "$ref": "#/$defs/caveat"
147	            }
148	          }
149	        },
150	        {
151	          "type": "object",
152	          "additionalProperties": false,
153	          "required": [
154	            "value",
155	            "reason"
156	          ],
157	          "properties": {
158	            "value": {
159	              "type": "null"
160	            },
161	            "reason": {
162	              "$ref": "#/$defs/reason"
163	            }
164	          }
165	        }
166	      ]
167	    },
168	    "version": {
169	      "type": "object",
170	      "additionalProperties": false,
171	      "required": [
172	        "sourceId",
173	        "filedOn",
174	        "revenueInr",
175	        "profitInr",
176	        "reported",
177	        "revised",
178	        "current"
179	      ],
180	      "properties": {
181	        "sourceId": {
182	          "type": "string"
183	        },
184	        "filedOn": {
185	          "$ref": "#/$defs/date"
186	        },
187	        "revenueInr": {
188	          "type": "integer"
189	        },
190	        "profitInr": {
191	          "type": "integer"
192	        },
193	        "reported": {
194	          "type": "object",
195	          "additionalProperties": false,
196	          "required": [
197	            "revenue",
198	            "profit",
199	            "unit"
200	          ],
201	          "properties": {
202	            "revenue": {
203	              "type": "string"
204	            },
205	            "profit": {
206	              "type": "string"
207	            },
208	            "unit": {
209	              "enum": [
210	                "rupees",
211	                "lakhs",
212	                "crores"
213	              ]
214	            }
215	          }
216	        },
217	        "revised": {
218	          "type": "boolean"
219	        },
220	        "current": {
221	          "type": "boolean"
222	        }
223	      }
224	    },
225	    "accounts": {
226	      "type": "object",
227	      "additionalProperties": false,
228	      "required": [
229	        "sourceId",
230	        "filedOn",
231	        "revenueInr",
232	        "profitInr",
233	        "reported",
234	        "revised",
235	        "status"
236	      ],
237	      "properties": {
238	        "sourceId": {
239	          "type": "string"
240	        },
241	        "filedOn": {
242	          "$ref": "#/$defs/date"
243	        },
244	        "revenueInr": {
245	          "type": "integer"
246	        },
247	        "profitInr": {
248	          "type": "integer"
249	        },
250	        "reported": {
251	          "type": "object",
252	          "additionalProperties": false,
253	          "required": [
254	            "revenue",
255	            "profit",
256	            "unit"
257	          ],
258	          "properties": {
259	            "revenue": {
260	              "type": "string"
261	            },
262	            "profit": {
263	              "type": "string"
264	            },
265	            "unit": {
266	              "enum": [
267	                "rupees",
268	                "lakhs",
269	                "crores"
270	              ]
271	            }
272	          }
273	        },
274	        "revised": {
275	          "type": "boolean"
276	        },
277	        "status": {
278	          "enum": [
279	            "ok",
280	            "suspect"
281	          ]
282	        }
283	      }
284	    },
285	    "event": {
286	      "type": "object",
287	      "additionalProperties": false,
288	      "required": [
289	        "id",
290	        "type",
291	        "filedOn",
292	        "fy",
293	        "title",
294	        "details",
295	        "sourceRows",
296	        "issueIds"
297	      ],
298	      "properties": {
299	        "id": {
300	          "type": "string"
301	        },
302	        "type": {
303	          "enum": [
304	            "incorporation",
305	            "accounts",
306	            "annual_return",
307	            "share_allotment",
308	            "loan_registered",
309	            "loan_repaid",
310	            "director_left",
311	            "director_joined",
312	            "unrecognised"
313	          ]
314	        },
315	        "filedOn": {
316	          "$ref": "#/$defs/date"
317	        },
318	        "fy": {
319	          "$ref": "#/$defs/fy"
320	        },
321	        "title": {
322	          "type": "string"
323	        },
324	        "details": {
325	          "type": "object",
326	          "additionalProperties": false,
327	          "required": [],
328	          "properties": {
329	            "form": {
330	              "type": "string"
331	            },
332	            "directors": {
333	              "type": "array",
334	              "items": {
335	                "type": "string"
336	              }
337	            },
338	            "capitalInr": {
339	              "type": "integer"
340	            },
341	            "revenueInr": {
342	              "type": "integer"
343	            },
344	            "profitInr": {
345	              "type": "integer"
346	            },
347	            "unit": {
348	              "enum": [
349	                "rupees",
350	                "lakhs",
351	                "crores"
352	              ]
353	            },
354	            "revised": {
355	              "type": "boolean"
356	            },
357	            "shareholders": {
358	              "type": "integer"
359	            },
360	            "shares": {
361	              "type": "integer"
362	            },
363	            "raisedInr": {
364	              "type": "integer"
365	            },
366	            "lender": {
367	              "type": "string"
368	            },
369	            "amountInr": {
370	              "type": "integer"
371	            },
372	            "name": {
373	              "type": "string"
374	            },
375	            "note": {
376	              "type": "string"
377	            }
378	          }
379	        },
380	        "sourceRows": {
381	          "type": "array",
382	          "items": {
383	            "type": "integer"
384	          }
385	        },
386	        "issueIds": {
387	          "type": "array",
388	          "items": {
389	            "type": "string"
390	          }
391	        }
392	      }
393	    },
394	    "year": {
395	      "type": "object",
396	      "additionalProperties": false,
397	      "required": [
398	        "fy",
399	        "accountsState",
400	        "accounts",
401	        "versions",
402	        "metrics",
403	        "shareholders",
404	        "eventIds",
405	        "issueIds"
406	      ],
407	      "properties": {
408	        "fy": {
409	          "$ref": "#/$defs/fy"
410	        },
411	        "accountsState": {
412	          "enum": [
413	            "reported",
414	            "missing",
415	            "conflict",
416	            "unreadable",
417	            "not_yet_expected"
418	          ]
419	        },
420	        "accounts": {
421	          "oneOf": [
422	            {
423	              "type": "null"
424	            },
425	            {
426	              "$ref": "#/$defs/accounts"
427	            }
428	          ]
429	        },
430	        "versions": {
431	          "type": "array",
432	          "items": {
433	            "$ref": "#/$defs/version"
434	          }
435	        },
436	        "metrics": {
437	          "type": "object",
438	          "additionalProperties": false,
439	          "required": [
440	            "marginPct",
441	            "revenueGrowthPct"
442	          ],
443	          "properties": {
444	            "marginPct": {
445	              "$ref": "#/$defs/metric"
446	            },
447	            "revenueGrowthPct": {
448	              "$ref": "#/$defs/metric"
449	            }
450	          }
451	        },
452	        "shareholders": {
453	          "type": [
454	            "integer",
455	            "null"
456	          ]
457	        },
458	        "eventIds": {
459	          "type": "array",
460	          "items": {
461	            "type": "string"
462	          }
463	        },
464	        "issueIds": {
465	          "type": "array",
466	          "items": {
467	            "type": "string"
468	          }
469	        }
470	      }
471	    },
472	    "issue": {
473	      "type": "object",
474	      "additionalProperties": false,
475	      "required": [
476	        "id",
477	        "code",
478	        "severity",
479	        "message",
480	        "sourceRows"
481	      ],
482	      "properties": {
483	        "id": {
484	          "type": "string"
485	        },
486	        "code": {
487	          "$ref": "#/$defs/issueCode"
488	        },
489	        "severity": {
490	          "enum": [
491	            "error",
492	            "warning",
493	            "info"
494	          ]
495	        },
496	        "message": {
497	          "type": "string"
498	        },
499	        "sourceRows": {
500	          "type": "array",
501	          "items": {
502	            "type": "integer"
503	          }
504	        }
505	      }
506	    },
507	    "issueCode": {
508	      "enum": [
509	        "ACCOUNTS_CONFLICT",
510	        "BEFORE_INCORPORATION",
511	        "CONFLICTING_ID",
512	        "DIRECTOR_ALREADY_LISTED",
513	        "DIRECTOR_NOT_LISTED",
514	        "DUPLICATE_RECORD",
515	        "FILED_BEFORE_YEAR_END",
516	        "ID_DATE_ORDER",
517	        "IGNORED_YEAR",
518	        "LARGE_CHANGE",
519	        "LATE_FILING",
520	        "MISSING_ACCOUNTS",
521	        "MISSING_ANNUAL_RETURN",
522	        "MULTIPLE_INCORPORATION",
523	        "NEGATIVE_REVENUE",
524	        "NORMALISED_DATE",
525	        "PARTIAL_FIRST_YEAR",
526	        "POSSIBLE_DUPLICATE",
527	        "PROFIT_EXCEEDS_REVENUE",
528	        "REJECTED_RECORD",
529	        "REPAID_BEFORE_REGISTERED",
530	        "REPAYMENT_WITHOUT_LOAN",
531	        "RETURNS_CONFLICT",
532	        "REVISED_ACCOUNTS",
533	        "SUSPECT_SCALE",
534	        "UNKNOWN_FIELD",
535	        "UNKNOWN_FORM",
536	        "UNREADABLE_ACCOUNTS",
537	        "UNREADABLE_VERSION"
538	      ]
539	    },
540	    "reason": {
541	      "enum": [
542	        "no_accounts",
543	        "no_previous_year",
544	        "previous_year_unavailable",
545	        "current_year_suspect",
546	        "previous_year_suspect",
547	        "revenue_not_positive",
548	        "base_not_positive",
549	        "not_enough_years",
550	        "large_change_between"
551	      ]
552	    },
553	    "caveat": {
554	      "enum": [
555	        "previous_year_partial",
556	        "suspect_figures",
557	        "endpoints_only"
558	      ]
559	    }
560	  }
561	}
562	
```

### Tool call: Bash

```json
{
  "command": "cat test/*.ts",
  "description": "Print all tests"
}
```

### Tool result

````
/** Command line: node src/build.ts <input.json> <output.json> */
import { createHash } from "node:crypto";
import { readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { buildStory, InputError, LIMITS } from "./story.ts";

const [input, output] = process.argv.slice(2);
try {
  if (!input || !output) throw new InputError("Usage: node src/build.ts <input.json> <output.json>");
  const info = statSync(input);
  if (!info.isFile()) throw new InputError("The input is not a regular file.");
  if (info.size > LIMITS.bytes) throw new InputError(`The input is larger than ${LIMITS.bytes} bytes.`);
  // Compare the files, not the path text: a link or a change of letter case can name the input again.
  const target = statSync(output, { throwIfNoEntry: false });
  if (target && target.dev === info.dev && target.ino === info.ino) throw new InputError("Input and output must be different files.");
  const bytes = readFileSync(input);
  let content: string;
  try {
    content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new InputError("The input is not valid UTF-8.");
  }
  const story = buildStory(content, createHash("sha256").update(bytes).digest("hex"));
  // Write then rename, so a failure never leaves half a file.
  // "wx" refuses to write over any existing file.
  const temp = `${output}.${process.pid}.tmp`;
  try {
    writeFileSync(temp, JSON.stringify(story, null, 2) + "\n", { flag: "wx" });
    renameSync(temp, output);
  } catch (e) {
    // A file that "wx" refused to write over is not ours to remove.
    const { code, syscall } = e as { code?: string; syscall?: string };
    if (!(code === "EEXIST" && syscall === "open")) rmSync(temp, { force: true });
    throw e;
  }
  console.log(`${story.events.length} events, ${story.years.length} years, ${story.issues.length} issues, ${story.rejected.length} rejected -> ${output}`);
} catch (e) {
  console.error(`Build stopped: ${(e as Error).message}`);
  process.exitCode = 1;
}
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
/** Only the Node APIs build.ts uses, so no extra type package is needed. */
declare module "node:crypto" {
  export function createHash(a: "sha256"): { update(d: Uint8Array): { digest(e: "hex"): string } };
}
declare module "node:fs" {
  export function readFileSync(p: string): Uint8Array;
  type Stats = { size: number; dev: number; ino: number; isFile(): boolean };
  export function statSync(p: string): Stats;
  export function statSync(p: string, options: { throwIfNoEntry: false }): Stats | undefined;
  export function writeFileSync(p: string, data: string, options: { flag: "wx" }): void;
  export function renameSync(from: string, to: string): void;
  export function rmSync(p: string, options: { force: true }): void;
}
declare const process: { argv: string[]; exitCode: number; pid: number };
declare const console: { log(s: string): void; error(s: string): void };
declare class TextDecoder {
  constructor(label: "utf-8", options: { fatal: boolean });
  decode(input: Uint8Array): string;
}
{
  "name": "filesure-company-story",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "build": "node src/build.ts data/raw/filings.json data/out/company-story.json",
    "typecheck": "tsc --noEmit",
    "test": "node --test test/*.test.ts",
    "check": "npm run typecheck && npm test"
  },
  "devDependencies": {
    "ajv": "^8.21.0",
    "typescript": "^7.1.2"
  }
}
{
  "compilerOptions": {
    "target": "es2024", "module": "nodenext", "lib": ["es2024"], "types": [],
    "strict": true, "noUncheckedIndexedAccess": true, "noEmit": true,
    "allowImportingTsExtensions": true, "erasableSyntaxOnly": true, "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
node_modules/
*.tmp
.DS_Store
.env
.env.*
*.log
* text eol=lf
data/raw/filings.json -text
# A company's story: data layer

Turns `data/raw/filings.json` (the official mock input; the company and every figure are made up)
into `data/out/company-story.json`, a typed, checked record for a separate frontend.
There is no frontend in this folder yet.

## Run it
Needs Node 24 or newer (tried on 26.12 only). No accounts, keys or services.

```bash
npm ci
```
```bash
npm run build
```
```bash
npm run check
```

`check` type-checks `src/` and runs the tests. If you change the pipeline or the input, run `build`
first: one test fails when the committed output differs from a fresh build.

## Layout
| Path | What it is |
|---|---|
| `data/raw/filings.json` | Original input, byte for byte. A test checks its SHA-256. |
| `data/out/company-story.json` | Generated output. Do not edit by hand. |
| `src/parse.ts` | The only code that sees raw input: checks the file and each row; exact money and dates. |
| `src/issues.ts` | Collects issues and links them to events and years. |
| `src/story.ts` | `buildStory`: revisions, cross-filing checks, years and events. No clock, files or network. |
| `src/reconcile.ts` | Merges or refuses repeated ids; remembers what could not be used. |
| `src/trends.ts` | Compares years: suspect values, margins, growth. |
| `src/build.ts` | Reads and writes files. |
| `src/types.ts`, `schema/` | The contract, as TypeScript and as JSON Schema. |
| `docs/INTERFACE.md` | How a frontend reads the output. |

## Why a static file and no server
One small, fixed input and no user data or writes. A build step gives the same answer every time,
can be hosted free with the page, and has nothing to keep running. A server would be worth it only if
filings arrived while the page was live.

## Decisions
- **Nothing is corrected.** FY2023-24 revenue (8.91 lakhs) looks like a unit mistake. It is shown as filed,
  marked `suspect`, and left out of growth. No "probably crores" figure is produced. Its margin stays,
  with a caveat, because a shared unit cancels out of profit / revenue.
- **The revision wins, the original stays.** S1171 replaces S1166 for FY2021-22 because it is later and marked
  "Revised". Without that mark, two different filings leave the year with no figure.
- **The loan contradiction stays visible.** Repaid 2019-06-30, registered 2020-01-20. Both dates are kept.
- **Gaps stay gaps.** No FY2020-21 accounts, and no growth across the hole.
- **Money is converted from the number's text.** `1124.6 * 100000` in JavaScript is `112459999.99999999`.
- **Long-run growth (42.04% a year, FY2017-18 to FY2024-25)** uses only those two years and says so.

## Judgment calls you may want to change
- "Suspect" means revenue at least 10 times away from both neighbouring years. A value in the first or last
  year, or beside a gap, cannot be caught this way; it gets `LARGE_CHANGE` if it is 10 times off the nearest
  year with good figures. Neither side of such a jump is used for long-run growth.
  If such a jump lies between the two end years, no long-run figure is given.
- A smaller unit slip (less than 10 times) is not detected.
- Accounts are not expected after the last accounts or annual return in the file.
- "Late filing" means after 31 December following year end. It is not a legal deadline.
- "Missing" means absent from this file, not "never filed".
- Rows with the same id merge only if the whole row matches, apart from date format, key order and trailing zeros.
  If one of them cannot be read, none is used.
- A later accounts note counts as a revision only if it starts with "Revised".

## What went wrong while building
- The first type check failed: two regular-expression groups could be `undefined`.
- The first 28 tests passed at once, so I read the code for gaps and added five tests. Three failed:
  a two-line note rejected the whole record; hidden text-direction characters in a field name reached
  an issue message; the build could overwrite its own input.
- To check the tests can fail, I broke the code six ways on purpose. Each break was caught.

An independent AI reviewer then found nine problems that the passing tests had missed, among them: two
different rows merged as duplicates, accounts notes dropped, unfinished years reported missing, and a
usage example that did not type-check. Each was reproduced, then fixed; `test/review.test.ts` and two
output tests cover the code changes.

## Limits
- If one JSON object repeats a key, the last value silently wins. `JSON.parse` cannot report it.
- Profit is taken as filed; the data does not say before or after tax.
- The input does not say what date it was extracted, so FY2025-26 is not reported as missing.
- If the build is interrupted between writing and renaming, a `*.tmp` file is left beside the output.
- A row with an unknown or missing `form` cannot be tied to a year's accounts or return.
- Node's own types are declared by hand in `src/node.d.ts` to avoid a third package. Tests run but are not type-checked.
- Input is capped at 5 MB, 10,000 rows and 100 levels of nesting.
- An accounts or return row is refused if its year starts after the filing, or more than 30 years before it.
  A mistyped filing date can still stretch the list of years.
  If a refused row's date cannot be read, its year counts only if it is at most one year outside the dated rows,
  so a file with no dated rows has no years.
Put the full, unedited AI chat exports (Markdown) here. Read each one first: exports can contain
your email address and local file paths.
````

### Tool result

```
<persisted-output>
Output too large (30.2KB). Full output saved to: /Users/[user]/.claude/projects/-Users-[user]-filesure-company-story/1dc5027e-c08b-4462-b0b7-586fda87432b/tool-results/b81s4cuxh.txt

Preview (first 2KB):
// Expected values come from the separate Python audit done before any code was written.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { real, year, codes } from "./helpers.ts";

const s = real();

test("raw evidence is byte-identical to the official input", () => {
  const sha = createHash("sha256").update(readFileSync(new URL("../data/raw/filings.json", import.meta.url))).digest("hex");
  assert.equal(sha, "ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c");
});

test("19 rows, duplicate S1081 collapsed into 18 events, nothing rejected", () => {
  assert.equal(s.source.recordCount, 19);
  assert.equal(s.events.length, 18);
  assert.deepEqual(s.events.find((e) => e.id === "S1081")!.sourceRows, [6, 7]);
  assert.deepEqual(s.rejected, []);
});

test("events are in filing order, ties by id", () => {
  const keys = s.events.map((e) => `${e.filedOn} ${e.id}`);
  assert.deepEqual(keys, [...keys].sort());
  assert.equal(s.events.find((e) => e.id === "S1081")!.filedOn, "2019-10-29");
});

test("normalised money and margins", () => {
  const got = s.years.map((y) => [y.fy, y.accounts?.revenueInr ?? null, y.accounts?.profitInr ?? null, y.metrics.marginPct.value]);
  assert.deepEqual(got, [
    ["2016-17", 1840000, -310000, -16.85],
    ["2017-18", 9640000, 410000, 4.25],
    ["2018-19", 21470000, 1820000, 8.48],
    ["2019-20", 19830000, -2260000, -11.4],
    ["2020-21", null, null, null],
    ["2021-22", 41290000, 2980000, 7.22],
    ["2022-23", 63800000, 5400000, 8.46],
    ["2023-24", 891000, 77000, 8.64],
    ["2024-25", 112460000, 10230000, 9.1],
  ]);
});

test("growth is blank across the gap and around the suspect year", () => {
  assert.deepEqual(s.years.map((y) => y.metrics.revenueGrowthPct), [
    { value: null, reason: "no_previous_year" },
    { value: 423.91, caveat: "previous_year_partial" },
    { value: 122.72 },
...
</persisted-output>
```

### Tool call: Bash

```json
{
  "command": "cat test/input.test.ts test/output.test.ts test/helpers.ts",
  "description": "Print input and output tests"
}
```

### Tool call: Bash

```json
{
  "command": "cat test/fixes.test.ts test/review.test.ts test/review2.test.ts test/review3.test.ts",
  "description": "Print the remaining tests"
}
```

### Tool call: Bash

```json
{
  "command": "node --version; ls node_modules/.bin 2>/dev/null | head; npm run check 2>&1 | tail -30; npm audit 2>&1 | tail -8; git status --porcelain",
  "description": "Run typecheck, tests and dependency audit",
  "timeout": 300000
}
```

### Tool call: mcp__ccd_turn__update_plan

```json
{
  "advance": true
}
```

### Tool result

```
// Each test reproduces a finding from the second review.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { linkSync, mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildStory } from "../src/story.ts";
import { run, accounts, year, codes } from "./helpers.ts";

test("same-day ids are ordered by number, not as text", () => {
  const day = { filed: "2020-05-05", name: "N" };
  const s = run([{ id: "S1", form: "Incorporation", filed: "2019-04-01", directors: ["A"], capital_inr: 1 },
    { id: "S1000", form: "Director left", ...day }, { id: "S999", form: "Director joined", ...day }]);
  assert.deepEqual(s.events.map((e) => e.id), ["S1", "S999", "S1000"]);
  assert.ok(!codes(s).includes("DIRECTOR_NOT_LISTED"));
});

test("a loan repaid the day it was registered is matched, whatever the ids", () => {
  const loan = { filed: "2020-05-05", lender: "B", amount_inr: 5 };
  for (const [registered, repaid] of [["S999", "S1000"], ["S2", "S1"]]) {
    const s = run([{ id: repaid, form: "Loan repaid", ...loan }, { id: registered, form: "Loan registered", ...loan }]);
    assert.ok(!codes(s).some((c) => c.startsWith("REPA")), `${registered}/${repaid}`);
  }
});

test("the build refuses any output or temp path that is the input file", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  const body = JSON.stringify({ company: "C", filings: [] });
  const build = (from: string, to: string) =>
    spawnSync(process.execPath, [fileURLToPath(new URL("../src/build.ts", import.meta.url)), join(dir, from), join(dir, to)], { encoding: "utf8" });
  try {
    writeFileSync(join(dir, "in.json"), body);
    linkSync(join(dir, "in.json"), join(dir, "hard.json"));
    symlinkSync(join(dir, "in.json"), join(dir, "soft.json"));
    for (const [from, to] of [["in.json", "hard.json"], ["in.json", "soft.json"], ["soft.json", "in.json"]] as const) {
      assert.equal(build(from, to).status, 1, `${from} -> ${to}`);
      assert.equal(readFileSync(join(dir, "in.json"), "utf8"), body);
    }
    writeFileSync(join(dir, "out.json.tmp"), body);
    assert.equal(build("out.json.tmp", "out.json").status, 0);
    assert.equal(readFileSync(join(dir, "out.json.tmp"), "utf8"), body);
  } finally { rmSync(dir, { recursive: true }); }
});

test("a row with a bad id still counts as present in its year", () => {
  const ret = { id: 7, form: "Annual return", filed: "2021-11-01", financial_year: "2020-21", shareholders: 2 };
  const s = run([accounts("a", "2019-20", "2020-10-01", 10), { ...accounts("x", "2020-21", "2021-10-01", 10), id: 1042 }, ret,
    accounts("c", "2021-22", "2022-10-01", 10)]);
  assert.equal(year(s, "2020-21").accountsState, "unreadable");
  assert.ok(!codes(s).includes("MISSING_ACCOUNTS"));
  assert.ok(!s.issues.some((i) => i.id === "MISSING_ANNUAL_RETURN:2020-21"));
});

test("a blank note is no note", () => {
  for (const note of ["", "  \n "]) {
    const s = run([accounts("a", "2019-20", "2020-10-01", 10, { note })]);
    assert.deepEqual(s.rejected, []);
    assert.ok(!("note" in s.events[0]!.details));
    assert.equal(buildStory(JSON.stringify({ note, company: "C", filings: [] }), "0".repeat(64)).source.disclaimer, "");
  }
  assert.equal(run([accounts("a", "2019-20", "2020-10-01", 10, { note: 5 })]).rejected.length, 1);
});

test("an unusable annual return still extends the years that are expected", () => {
  const ret = { id: "r", form: "Annual return", filed: "2023-10-01", financial_year: "2022-23", shareholders: 2 };
  const base = accounts("a", "2019-20", "2020-10-01", 10);
  for (const rows of [[base, { ...ret, shareholders: 0 }], [base, ret, { ...ret, shareholders: 3 }]]) {
    const s = run(rows);
    assert.deepEqual(s.years.map((y) => y.accountsState), ["reported", "missing", "missing", "missing"]);
    assert.ok(year(s, "2022-23").issueIds.some((id) => !id.startsWith("MISSING")));
  }
});
// Each test reproduces a finding from the independent review.
import { test } from "node:test";
import assert from "node:assert/strict";
import { run, accounts, year, codes, real } from "./helpers.ts";

const issue = (s: ReturnType<typeof run>, code: string) => s.issues.find((i) => i.code === code)!;

test("1: rows that differ anywhere are a conflict, not a duplicate", () => {
  const charge = { id: "C1", form: "Charge", filed: "2021-01-01" };
  for (const rows of [
    [{ ...charge, amount: 100 }, { ...charge, amount: 999 }],
    [accounts("A1", "2020-21", "2021-10-01", 10, { note: "Audit clean" }), accounts("A1", "2020-21", "2021-10-01", 10, { note: "Audit qualified" })],
  ]) {
    const s = run(rows);
    assert.ok(codes(s).includes("CONFLICTING_ID"));
    assert.ok(!codes(s).includes("DUPLICATE_RECORD"));
  }
});

test("1: date format, key order and trailing zeros are still the same row", () => {
  const a = accounts("A1", "2020-21", "2021-10-01", 10);
  const { id, ...rest } = a;
  const s = run([a, { ...rest, filed: "01/10/2021", id }]);
  assert.equal(s.events.length, 1);
  assert.ok(codes(s).includes("DUPLICATE_RECORD"));
});

test("1: a revision with identical figures is still the current filing", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10), accounts("A2", "2020-21", "2021-11-01", 10, { note: "Revised" })]);
  assert.equal(year(s, "2020-21").accounts!.sourceId, "A2");
});

test("2: an accounts note survives into the output", () => {
  const s = run([accounts("A1", "2020-21", "2021-10-01", 10, { note: "Audit qualified" })]);
  assert.equal(s.events[0]!.details.note, "Audit qualified");
});

test("3: years after the last accounts or return are not called missing", () => {
  const s = run([accounts("A1", "2022-23", "2023-10-01", 10), accounts("A2", "2024-25", "2025-10-01", 12),
    { id: "D1", form: "Director joined", filed: "2026-05-01", name: "X" }]);
  assert.deepEqual(s.years.map((y) => y.accountsState), ["reported", "missing", "reported", "not_yet_expected", "not_yet_expected"]);
  assert.equal(s.issues.filter((i) => i.code.startsWith("MISSING")).length, 4); // 1 accounts, 3 returns
});

test("4: profit above revenue is flagged", () => {
  assert.ok(codes(run([accounts("A1", "2020-21", "2021-10-01", 10, { profit: 5000 })])).includes("PROFIT_EXCEEDS_REVENUE"));
});

test("4: neither side of a 10x jump anchors long-run growth", () => {
  const first = run([accounts("a", "2016-17", "2017-10-01", 1), accounts("b", "2017-18", "2018-10-01", 500), accounts("c", "2018-19", "2019-10-01", 600)]);
  assert.deepEqual(first.summary.revenueCagrPct, { value: null, reason: "not_enough_years" });
  const gap = run([accounts("a", "2016-17", "2017-10-01", 500), accounts("b", "2018-19", "2019-10-01", 5),
    accounts("c", "2019-20", "2020-10-01", 600), accounts("d", "2020-21", "2021-10-01", 700), accounts("e", "2022-23", "2023-10-01", 900)]);
  assert.deepEqual([gap.summary.cagrFrom, gap.summary.cagrTo], ["2020-21", "2022-23"]);
  assert.deepEqual(issue(gap, "LARGE_CHANGE").sourceRows, [0, 1]);
  assert.equal(real().summary.revenueCagrPct.value, 42.04);
});

test("7: a reused id leaves evidence on the year's conflict", () => {
  const s = run([accounts("a", "2016-17", "2017-10-01", 10), accounts("a", "2016-17", "2017-10-01", 11)]);
  assert.deepEqual(issue(s, "ACCOUNTS_CONFLICT").sourceRows, [0, 1]);
  assert.match(issue(s, "ACCOUNTS_CONFLICT").message, /same id/);
});

test("an annual return that could not be used is not called absent", () => {
  const ret = { id: "R1", form: "Annual return", filed: "2021-11-01", financial_year: "2020-21", shareholders: 2 };
  const base = accounts("A1", "2020-21", "2021-10-01", 10);
  for (const [rows, code] of [
    [[base, { ...ret, shareholders: "two" }], "REJECTED_RECORD"],
    [[base, ret, { ...ret, shareholders: 3 }], "CONFLICTING_ID"],
  ] as const) {
    const s = run([...rows]);
    assert.ok(!codes(s).includes("MISSING_ANNUAL_RETURN"), code);
    assert.ok(year(s, "2020-21").issueIds.some((id) => id.startsWith(code)), code);
  }
});

test("a 10x jump between the end years blanks long-run growth", () => {
  const rows = [100, 100, 1, 1].map((revenue, i) => accounts(`a${i}`, `${2016 + i}-${17 + i}`, `${2017 + i}-10-01`, revenue));
  const s = run(rows);
  assert.equal(s.rejected.length, 0);
  assert.deepEqual(s.summary, { revenueCagrPct: { value: null, reason: "large_change_between" }, cagrFrom: null, cagrTo: null });
});
// Second review session, problems 2 (letter case) and 6 to 11. Problems 1 to 5 are in fixes.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, linkSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildStory, InputError } from "../src/story.ts";
import { run, accounts, year, codes } from "./helpers.ts";

const sha = "0".repeat(64);
const loan = (id: string, form: string) => ({ id, form, filed: "2020-05-05", lender: "B", amount_inr: 5 });
const ret = (id: string, fy: string, filed: string, shareholders: unknown = 2) => ({ id, form: "Annual return", filed, financial_year: fy, shareholders });
const states = (s: ReturnType<typeof run>) => s.years.map((y) => `${y.fy}:${y.accountsState}`);

test("2: no way of naming the files lets the build destroy its input", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  const build = fileURLToPath(new URL("../src/build.ts", import.meta.url));
  const body = JSON.stringify({ company: "C", filings: [] });
  const at = (n: string) => join(dir, n);
  const go = (input: string, output: string) => {
    spawnSync(process.execPath, [build, at(input), at(output)]);
    assert.equal(existsSync(at(input)) && readFileSync(at(input), "utf8"), body, `${input} -> ${output}`);
  };
  try {
    writeFileSync(at("data.json"), body);
    go("data.json", "DATA.json");
    writeFileSync(at("in.json.tmp"), body);
    go("in.json.tmp", "in.json");
    writeFileSync(at("real.json"), body);
    symlinkSync(at("real.json"), at("sym.json"));
    go("sym.json", "real.json");
    linkSync(at("real.json"), at("hard.json"));
    go("real.json", "hard.json");
  } finally { rmSync(dir, { recursive: true }); }
});

test("6: nesting has a stated limit, not a stack overflow", () => {
  const deep = (n: number) => `{"company":"T","filings":[{"id":"x","form":"Odd","filed":"2020-01-01","z":${"[".repeat(n)}${"]".repeat(n)}}]}`;
  assert.throws(() => buildStory(deep(3000), sha), (e: Error) => e instanceof InputError && /nested more than/.test(e.message));
  assert.equal(buildStory(deep(50), sha).events.length, 1);
  assert.equal(run([{ id: "n", form: "Director joined", filed: "2021-01-01", name: "[".repeat(150) + '\\"{' }]).events.length, 1);
});

test("7: an unreadable row with the same id is a conflict", () => {
  const s = run([loan("x", "Loan registered"), { ...loan("x", "Loan registered"), amount_inr: "9" }]);
  assert.equal(s.events.length, 0);
  assert.deepEqual(s.issues.find((i) => i.code === "CONFLICTING_ID")!.sourceRows, [0, 1]);
});

test("8: a conflict year still mentions its unreadable row", () => {
  const s = run([accounts("a", "2019-20", "2020-10-01", 10), accounts("b", "2019-20", "2020-10-02", 11), { ...accounts("c", "2019-20", "2020-10-03", 1), revenue: "x" }]);
  assert.ok(year(s, "2019-20").issueIds.includes("UNREADABLE_VERSION:2019-20"));
});

test("9: more invisible characters are refused", () => {
  for (const ch of ["\u061c", "\u2028", "\u2029"])
    assert.equal(run([{ ...loan("x", "Loan registered"), lender: `a${ch}b` }]).rejected.length, 1);
});

test("10: a mistyped financial year does not create decades of empty years", () => {
  const s = run([accounts("a", "2019-20", "2020-10-01", 10), accounts("b", "2090-91", "2020-10-01", 10), accounts("c", "1900-01", "2020-10-01", 10)]);
  assert.deepEqual(states(s), ["2019-20:reported"]);
  assert.equal(s.rejected.length, 2);
});

test("11: a fractional head count is described as such", () => {
  assert.equal(run([ret("r", "2019-20", "2020-10-01", 2.5)]).rejected[0]!.reason, "shareholders must be a whole number");
});
// Third review: undated years, jumps across suspect years, leftover temp files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { run, accounts, codes } from "./helpers.ts";

const fys = (s: ReturnType<typeof run>) => s.years.map((y) => y.fy);
const dated = [accounts("a", "2019-20", "2020-10-01", 100), accounts("b", "2020-21", "2021-10-01", 110)];

test("a row with no readable date cannot stretch the years", () => {
  for (const fy of ["2091-92", "1902-03"]) {
    const bad = accounts("c", fy, "31/02/2022", 1);
    const ret = { id: "r", form: "Annual return", filed: "x", financial_year: fy, shareholders: 2 };
    for (const row of [bad, ret]) assert.deepEqual(fys(run([...dated, row])), ["2019-20", "2020-21"]);
  }
});

test("a row with no readable date still counts in a neighbouring year", () => {
  for (const fy of ["2018-19", "2021-22"]) {
    const s = run([...dated, accounts("c", fy, "x", 1)]);
    assert.equal(s.years.find((y) => y.fy === fy)!.accountsState, "unreadable");
  }
});

test("a suspect year does not hide a 10x jump between its neighbours", () => {
  const s = run([accounts("a", "2019-20", "2020-10-01", 100), accounts("b", "2020-21", "2021-10-01", 10000), accounts("c", "2021-22", "2022-10-01", 5)]);
  assert.ok(codes(s).includes("LARGE_CHANGE"));
  assert.equal(s.summary.revenueCagrPct.value, null);
});

test("a failed rename leaves no temp file", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const input = join(dir, "in.json");
    writeFileSync(input, JSON.stringify({ company: "C", filings: [] }));
    mkdirSync(join(dir, "out.json"));
    const r = spawnSync(process.execPath, [fileURLToPath(new URL("../src/build.ts", import.meta.url)), input, join(dir, "out.json")]);
    assert.equal(r.status, 1);
    assert.deepEqual(readdirSync(dir).sort(), ["in.json", "out.json"]);
  } finally { rmSync(dir, { recursive: true }); }
});

test("a refused row that is not accounts or a return does not stop the build", () => {
  const loan = { id: "L", form: "Loan registered", filed: "x", financial_year: "2019-20", lender: "B", amount_inr: 5 };
  for (const row of [loan, { financial_year: "2019-20" }]) {
    const s = run([...dated, row]);
    assert.equal(s.rejected.length, 1);
    assert.deepEqual(fys(s), ["2019-20", "2020-21"]);
  }
});

test("with no dated rows, an undated year makes no years", () => {
  const s = run([accounts("p", "1902-03", "x", 1), accounts("q", "2091-92", "x", 1)]);
  assert.deepEqual(fys(s), []);
  assert.equal(s.rejected.length, 2);
});
```

### Tool result

````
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
    assert.throws(() => buildStory(bad, sha), InputError, bad.slice(0, 40));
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
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv2020 } from "ajv/dist/2020.js";
import { real, run } from "./helpers.ts";

const at = (p: string) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const validate = new Ajv2020({ allErrors: true, strict: false }).compile(JSON.parse(readFileSync(at("schema/company-story.schema.json"), "utf8")));

test("output matches the published schema", () => {
  for (const story of [real(), run([])]) assert.ok(validate(story), JSON.stringify(validate.errors));
  assert.ok(!validate({ ...real(), extra: 1 }), "schema must reject unknown keys");
});

test("committed output is exactly what a fresh build produces", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const out = join(dir, "out.json");
    execFileSync(process.execPath, [at("src/build.ts"), at("data/raw/filings.json"), out]);
    assert.equal(readFileSync(out, "utf8"), readFileSync(at("data/out/company-story.json"), "utf8"));
  } finally { rmSync(dir, { recursive: true }); }
});

test("a failed build leaves the previous output untouched", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const out = join(dir, "out.json");
    writeFileSync(out, "previous");
    for (const [name, body] of [["bad.json", "{"], ["utf8.json", Buffer.from([0x7b, 0xff, 0x7d])], ["big.json", " ".repeat(5 * 1024 * 1024 + 1)]] as const) {
      writeFileSync(join(dir, name), body);
      const r = spawnSync(process.execPath, [at("src/build.ts"), join(dir, name), out], { encoding: "utf8" });
      assert.equal(r.status, 1, name);
      assert.match(r.stderr, /Build stopped/);
      assert.equal(readFileSync(out, "utf8"), "previous");
    }
  } finally { rmSync(dir, { recursive: true }); }
});

test("the build refuses to overwrite its own input", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const file = join(dir, "in.json");
    const body = JSON.stringify({ company: "C", filings: [] });
    writeFileSync(file, body);
    const r = spawnSync(process.execPath, [at("src/build.ts"), file, `${dir}/./in.json`], { encoding: "utf8" });
    assert.equal(r.status, 1);
    assert.equal(readFileSync(file, "utf8"), body);
  } finally { rmSync(dir, { recursive: true }); }
});

test("5: the import shown in the interface doc type-checks", () => {
  const snippet = /```ts\n([\s\S]*?)```/.exec(readFileSync(at("docs/INTERFACE.md"), "utf8"))?.[1];
  assert.ok(snippet, "INTERFACE.md needs a ts code block");
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    writeFileSync(join(dir, "package.json"), '{"type":"module"}');
    for (const [from, to] of [["src/types.ts", "types.ts"], ["data/out/company-story.json", "company-story.json"]] as const)
      writeFileSync(join(dir, to), readFileSync(at(from)));
    writeFileSync(join(dir, "use.ts"), snippet);
    const r = spawnSync(process.execPath, [at("node_modules/typescript/bin/tsc"), "--ignoreConfig", "--noEmit", "--strict", "--module", "nodenext",
      "--target", "es2024", "--resolveJsonModule", "--allowImportingTsExtensions", join(dir, "use.ts")], { encoding: "utf8" });
    assert.equal(r.status, 0, r.stdout);
  } finally { rmSync(dir, { recursive: true }); }
});

test("8: codes, reasons and caveats are closed lists, and all are documented", () => {
  const defs = JSON.parse(readFileSync(at("schema/company-story.schema.json"), "utf8")).$defs;
  const doc = readFileSync(at("docs/INTERFACE.md"), "utf8");
  for (const name of ["issueCode", "reason", "caveat"]) {
    assert.ok(defs[name]?.enum?.length, `${name} is not an enum`);
    for (const v of defs[name].enum) assert.ok(doc.includes(`\`${v}\``), `${v} is not documented`);
  }
  const story = real();
  assert.ok(!validate({ ...story, issues: [{ ...story.issues[0]!, code: "NOPE" }] }));
});
import { readFileSync } from "node:fs";
import { buildStory } from "../src/story.ts";
import type { CompanyStory } from "../src/types.ts";

export const rawText = readFileSync(new URL("../data/raw/filings.json", import.meta.url), "utf8");
export const real = (): CompanyStory => buildStory(rawText, "0".repeat(64));
export const run = (filings: unknown[]): CompanyStory =>
  buildStory(JSON.stringify({ note: "test", company: "Test Co", filings }), "0".repeat(64));
export const accounts = (id: string, fy: string, filed: string, revenue: number, extra: object = {}) =>
  ({ id, form: "Accounts", filed, financial_year: fy, unit: "lakhs", revenue, profit: 1, ...extra });
export const year = (s: CompanyStory, fy: string) => s.years.find((y) => y.fy === fy)!;
export const codes = (s: CompanyStory) => s.issues.map((i) => i.code);
````

### Tool result

```
v26.12.0
tsc
✔ 1: date format, key order and trailing zeros are still the same row (1.368459ms)
✔ 1: a revision with identical figures is still the current filing (1.169625ms)
✔ 2: an accounts note survives into the output (0.332833ms)
✔ 3: years after the last accounts or return are not called missing (1.344125ms)
✔ 4: profit above revenue is flagged (0.498208ms)
✔ 4: neither side of a 10x jump anchors long-run growth (1.651334ms)
✔ 7: a reused id leaves evidence on the year's conflict (0.355291ms)
✔ an annual return that could not be used is not called absent (0.795833ms)
✔ a 10x jump between the end years blanks long-run growth (0.758333ms)
✔ 2: no way of naming the files lets the build destroy its input (823.999209ms)
✔ 6: nesting has a stated limit, not a stack overflow (7.596083ms)
✔ 7: an unreadable row with the same id is a conflict (2.210583ms)
✔ 8: a conflict year still mentions its unreadable row (3.0915ms)
✔ 9: more invisible characters are refused (0.93525ms)
✔ 10: a mistyped financial year does not create decades of empty years (0.582ms)
✔ 11: a fractional head count is described as such (0.657708ms)
✔ a row with no readable date cannot stretch the years (6.634875ms)
✔ a row with no readable date still counts in a neighbouring year (1.123958ms)
✔ a suspect year does not hide a 10x jump between its neighbours (0.393542ms)
✔ a failed rename leaves no temp file (222.697541ms)
✔ a refused row that is not accounts or a return does not stop the build (0.771958ms)
✔ with no dated rows, an undated year makes no years (0.191417ms)
ℹ tests 64
ℹ suites 0
ℹ pass 64
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1603.09225
found 0 vulnerabilities
?? .gitattributes
?? .gitignore
?? README.md
?? ai-chats/
?? data/
?? docs/
?? package-lock.json
?? package.json
?? schema/
?? src/
?? test/
?? tsconfig.json
```

### Tool result

```
Plan updated: step 2 of 4 is in progress.
```

### Tool call: Bash

```json
{
  "command": "mkdir -p /private/tmp/claude-501/s/749385052621/scratchpad && cat > /private/tmp/claude-501/s/749385052621/scratchpad/p.ts <<'EOF'\nconst { run, accounts, codes } = await import(\"/Users/[user]/filesure-company-story/test/helpers.ts\");\nlet s = run([accounts(\"a\",\"2019-20\",\"2019-01-15\",10)]);\nconsole.log(\"year not started:\", s.rejected, s.years.map(y=>y.fy+\":\"+y.accountsState), codes(s));\nconst loan=(id:string,form:string,extra:object={})=>({id,form,filed:\"2020-01-01\",lender:\"B\",amount_inr:100,...extra});\ns = run([loan(\"1\",\"Loan registered\",{lender:\"B\\u200b\"}), loan(\"2\",\"Loan repaid\",{filed:\"2021-01-01\"})]);\nconsole.log(\"zero width:\", s.rejected.length, codes(s));\ns = run([loan(\"1\",\"Loan registered\"), loan(\"2\",\"Loan repaid\",{filed:\"2021-01-01\",lender:\"B \"})]);\nconsole.log(\"trailing space:\", codes(s));\ns = run([loan(\"1\",\"Loan registered\"), loan(\"2\",\"Loan repaid\",{filed:\"2021-01-01\",amount_inr:50})]);\nconsole.log(\"partial:\", s.issues.map(i=>i.message));\ns = run([accounts(\"a\",\"2019-20\",\"2020-10-01\",100), {...accounts(\"b\",\"2020-21\",\"2021-10-01\",1),unit:\"?\"}]);\nconsole.log(\"unreadable:\", s.issues.map(i=>[i.code,i.sourceRows]));\nfor (const [label,rows] of [[\"conflicting same id\", Array.from({length:10000},(_,i)=>accounts(\"x\",\"2020-21\",\"2021-10-01\",i+1))],\n  [\"rejected same id\", Array.from({length:10000},()=>({id:\"x\"}))]] as const) {\n  const t=Date.now(); const r=run(rows as any); console.log(label, Date.now()-t, \"ms, output bytes\", JSON.stringify(r).length);\n}\ns = run([accounts(\"a\",\"2019-20\",\"2020-10-01\",100),accounts(\"b\",\"2020-21\",\"2021-10-01\",0),accounts(\"c\",\"2021-22\",\"2022-10-01\",100)]);\nconsole.log(\"zero revenue:\", codes(s).filter(c=>c.startsWith(\"L\")||c.startsWith(\"S\")), s.summary);\nEOF\nnode /private/tmp/claude-501/s/749385052621/scratchpad/p.ts; cd /Users/[user]/filesure-company-story; grep -rnE \"/Users/|@gmail|api[_-]?key|secret|token\" --exclude-dir=node_modules --exclude=package-lock.json . | head",
  "description": "Probe suspected edge cases and scan for secrets"
}
```

### Tool result

```
year not started: [] [ '2019-20:reported' ] [ 'FILED_BEFORE_YEAR_END', 'MISSING_ANNUAL_RETURN' ]
zero width: 0 [
  'MISSING_ACCOUNTS',
  'MISSING_ACCOUNTS',
  'MISSING_ANNUAL_RETURN',
  'MISSING_ANNUAL_RETURN',
  'REPAYMENT_WITHOUT_LOAN'
]
trailing space: [
  'MISSING_ACCOUNTS',
  'MISSING_ACCOUNTS',
  'MISSING_ANNUAL_RETURN',
  'MISSING_ANNUAL_RETURN',
  'REPAYMENT_WITHOUT_LOAN'
]
partial: [
  'No accounts for FY2019-20 in this file.',
  'No accounts for FY2020-21 in this file.',
  'No annual return for FY2019-20 in this file.',
  'No annual return for FY2020-21 in this file.',
  '2 repays a loan that is not registered in this file.'
]
unreadable: [
  [ 'MISSING_ANNUAL_RETURN', [] ],
  [ 'MISSING_ANNUAL_RETURN', [] ],
  [ 'REJECTED_RECORD', [ 1 ] ],
  [ 'UNREADABLE_ACCOUNTS', [] ]
]
conflicting same id 97 ms, output bytes 2374504
rejected same id 65 ms, output bytes 2235888
zero revenue: [] {
  revenueCagrPct: { value: 0, caveat: 'endpoints_only' },
  cagrFrom: '2019-20',
  cagrTo: '2021-22'
}
```

### Tool call: mcp__ccd_turn__update_plan

```json
{
  "advance": true
}
```

### Tool result

```
Plan updated: step 3 of 4 is in progress.
```

### Tool call: ReportFindings

```json
{
  "level": "medium",
  "findings": [
    {
      "file": "src/parse.ts",
      "line": 158,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Accounts for a year that has not started are accepted",
      "summary": "Accounts can be shown as reported figures for a year that had not begun when they were filed. `fitsFiling` compares only calendar years, so accounts filed 2019-01-15 for FY2019-20 pass, although README.md says such a row is refused. Fix: refuse when the filing date is before `${fyStart(fy)}-04-01`, and add a test.",
      "failure_scenario": "Confirmed by running it: a row with financial_year 2019-20 and filed 2019-01-15 is not rejected, the year shows `reported`, and only a FILED_BEFORE_YEAR_END warning appears."
    },
    {
      "file": "src/story.ts",
      "line": 147,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Filing date is presented as the incorporation date",
      "summary": "Readers are told the company was incorporated on the date the form was filed, which types.ts says is not the event date. The same assumption drives BEFORE_INCORPORATION (line 60) and the partial first year (line 98). Fix: word both messages as \"the incorporation filing is dated …\", or take a real incorporation date if the source has one.",
      "failure_scenario": "A company incorporated on 28 March and filed on 5 April is told it was incorporated on 5 April, the wrong financial year is marked partial, and the growth caveat lands on the wrong year."
    },
    {
      "file": "src/parse.ts",
      "line": 52,
      "severity": "important",
      "category": "security",
      "short_summary": "Zero-width characters pass the hidden-character filter",
      "summary": "Two names that look identical on screen can be treated as different. The HIDDEN pattern misses invisible characters such as U+200B, U+2060, U+FEFF, U+00AD and the U+E0000 tag range. Fix: add these to HIDDEN, but keep U+200C and U+200D, which Indian scripts use legitimately.",
      "failure_scenario": "Confirmed by running it: lender \"B\\u200b\" is accepted, and the repayment to \"B\" is then reported as repaying a loan that is not registered."
    },
    {
      "file": "src/story.ts",
      "line": 53,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Stray spaces in names break loan and director matching",
      "summary": "A trailing space or a difference in letter case produces false data-quality warnings. Lender and director names are compared exactly (lines 53 and 69), and ids are not trimmed either, so \"S1 \" and \"S1\" count as two filings. Fix: compare a trimmed, space-collapsed, case-folded key while still displaying the text as filed.",
      "failure_scenario": "Confirmed by running it: a loan from \"B\" repaid to \"B \" raises REPAYMENT_WITHOUT_LOAN. A director leaving as \"Arvind Rao \" raises DIRECTOR_NOT_LISTED."
    },
    {
      "file": "src/story.ts",
      "line": 83,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Part repayment is reported as an unregistered loan",
      "summary": "A part or changed-amount repayment tells readers the loan is not in the file when it is. Matching requires the exact same lender and amount. Fix: when the lender has a registered loan but no amount matches, say \"no registered loan of this amount from this lender\".",
      "failure_scenario": "Confirmed by running it: register 100, repay 50 to the same lender, and the message says the repayment is for a loan that is not registered in this file."
    },
    {
      "file": "src/story.ts",
      "line": 136,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Unreadable-accounts issues carry no source rows",
      "summary": "A frontend cannot show the evidence for an unreadable accounts row, although the interface doc offers sourceRows for that. UNREADABLE_ACCOUNTS and UNREADABLE_VERSION (lines 136-141) pass an empty list. Fix: store row indexes by year in `unused.unreadableAccounts`, as `conflictedAccounts` already does, and pass them.",
      "failure_scenario": "Confirmed by running it: row 1 has a bad unit, and UNREADABLE_ACCOUNTS has sourceRows []."
    },
    {
      "file": "src/trends.ts",
      "line": 38,
      "severity": "nit",
      "category": "correctness",
      "short_summary": "Revenue falling to zero raises no change warning",
      "summary": "A collapse to zero revenue passes without any warning, while a 10x fall to a small number is flagged. The jump check skips every year with revenue of zero or less. Fix: decide whether a zero year between positive years should raise LARGE_CHANGE or its own issue.",
      "failure_scenario": "Confirmed by running it: revenue 100, 0, 100 gives no LARGE_CHANGE or SUSPECT_SCALE, and long-run growth reads 0% a year."
    },
    {
      "file": "src/parse.ts",
      "line": 39,
      "severity": "nit",
      "category": "correctness",
      "short_summary": "Repeated JSON keys silently keep the last value",
      "summary": "A row that states revenue twice publishes the second figure with no warning. `JSON.parse` drops the earlier value, which README.md lists as a limit. Fix: for real filings, detect repeated keys during the existing character scan in `tooDeep` and refuse the file.",
      "failure_scenario": "`\"revenue\": 96.4, \"revenue\": 9.64` produces 9.64 lakhs, with no issue and no rejected row."
    },
    {
      "file": "src/parse.ts",
      "line": 92,
      "severity": "nit",
      "category": "correctness",
      "short_summary": "Far-future filing dates are accepted without a flag",
      "summary": "One mistyped year in a filing date stretches the story by decades of empty or \"missing\" years. Any date from 1900 to 2099 is accepted, and README.md only partly notes this. Fix: pass in an extraction date or a latest allowed year, which keeps `buildStory` free of a clock, and reject or flag later dates.",
      "failure_scenario": "A director filing dated 2095-01-01 instead of 2025-01-01 adds about 70 years to `years[]`."
    },
    {
      "file": "package.json",
      "line": 7,
      "severity": "nit",
      "category": "test-coverage",
      "short_summary": "Claimed Node 24 support is untested and there is no CI",
      "summary": "A deploy host on Node 24 runs a setup that nobody has tried. package.json allows >=24, README.md says only 26.12 was tried, and nothing runs `npm run check` automatically. Fix: run the check once on Node 24, pin the version in `.nvmrc`, and add a CI job.",
      "failure_scenario": "The build host picks Node 24, and any difference in behaviour is first seen at release time."
    }
  ]
}
```

### Tool result

```
10 findings reported.
```

## AI

I've reported the 10 findings and I'm closing out the review now.

### Tool call: mcp__ccd_turn__wrap_up

```json
{
  "recap": "The review found 10 issues, 6 of them worth fixing before release. Typecheck and all 64 tests pass and npm audit is clean. No project code was changed; Node 24 and any frontend or deployment were not checked.",
  "ask": "Should I fix the findings now?",
  "actions": [
    {
      "label": "Fix all ten"
    },
    {
      "label": "Fix the important six"
    }
  ]
}
```

### Tool result

```
Shown in the next-step box. Your closing message is your answer to the user: write it now, in full, as the last thing you say this turn. The box asks your question, so do not ask it again.
```

## AI

**Not ready to release yet.** Fix the six findings marked important first; the other four are minor. The findings list above has each one with its fix.

The most serious are:
- Accounts for a year that hadn't started yet are accepted, although the README says they're refused.
- The incorporation filing date is presented as the date the company was incorporated.
- Invisible or stray characters in names cause false loan and director warnings.

Outside the code, also sort these before release:
- **Nothing is committed.** The repository has no commits, so there is no version to release or roll back to.
- **`ai-chats/` holds only its instructions.** If this is a submission that needs the chat exports, add them, and remove your email and local file paths first.
- **There is nothing to deploy yet.** The folder contains the data build step and no frontend.

**What this check covered:** I read the source, schema, docs and tests, ran the typecheck, tests and dependency audit on Node 26.12, and ran small probes for several of the findings. I did not test Node 24, check the figures against any source beyond the input file, or get a second independent reviewer.

No single review can promise there's nothing left. To avoid repeating this, each fix should come with its own test, so `npm run check` catches it if it returns.

## User

Fix all ten

## User

to the root cause of them

### Tool call: mcp__ccd_turn__update_plan

```json
{
  "intro": "I'll write a failing test for each finding first, then fix the causes.",
  "scope": "continuation",
  "items": [
    {
      "content": "Write tests that reproduce the ten findings",
      "status": "in_progress"
    },
    {
      "content": "Fix parsing: dates, names, duplicate keys",
      "status": "pending"
    },
    {
      "content": "Fix story logic: matching, messages, trends",
      "status": "pending"
    },
    {
      "content": "Add Node pin and CI, update docs",
      "status": "pending"
    },
    {
      "content": "Rebuild output, run checks, verify",
      "status": "pending"
    }
  ]
}
```

### Tool result

```
Plan shown (5 steps).
```

### Tool call: Bash

```json
{
  "command": "mkdir -p /private/tmp/claude-501/s/749385052621/scratchpad/before && cp -R src test docs data schema README.md package.json /private/tmp/claude-501/s/749385052621/scratchpad/before/\ncat > test/review4.test.ts <<'EOF'\n// Release review: each test reproduces one finding.\nimport { test } from \"node:test\";\nimport assert from \"node:assert/strict\";\nimport { existsSync, readFileSync } from \"node:fs\";\nimport { buildStory, InputError } from \"../src/story.ts\";\nimport { run, accounts, year, codes } from \"./helpers.ts\";\n\nconst sha = \"0\".repeat(64);\nconst loan = (id: string, form: string, extra: object = {}) =>\n  ({ id, form, filed: form === \"Loan repaid\" ? \"2021-01-01\" : \"2020-01-01\", lender: \"B\", amount_inr: 100, ...extra });\nconst inc = (filed: string) => ({ id: \"I\", form: \"Incorporation\", filed, directors: [\"Arvind Rao\"], capital_inr: 1 });\nconst messages = (s: ReturnType<typeof run>) => s.issues.map((i) => i.message).join(\"\\n\");\n\ntest(\"1: accounts filed before their year started are refused\", () => {\n  assert.equal(run([accounts(\"a\", \"2019-20\", \"2019-03-31\", 10)]).rejected.length, 1);\n  assert.equal(run([accounts(\"a\", \"2019-20\", \"2019-04-01\", 10)]).rejected.length, 0);\n});\n\ntest(\"2: a filing date is not stated as the incorporation date\", () => {\n  const s = run([inc(\"2019-07-01\"), { ...inc(\"2019-07-01\"), id: \"D\", form: \"Director joined\", filed: \"2019-01-01\", name: \"X\", directors: undefined, capital_inr: undefined }]);\n  assert.doesNotMatch(messages(s), /was incorporated/);\n});\n\ntest(\"2: accounts for the year before the filing make that the first, partial year\", () => {\n  const s = run([inc(\"2019-04-05\"), accounts(\"a\", \"2018-19\", \"2019-10-01\", 1), accounts(\"b\", \"2019-20\", \"2020-10-01\", 5)]);\n  assert.ok(year(s, \"2018-19\").issueIds.includes(\"PARTIAL_FIRST_YEAR:2018-19\"));\n  assert.ok(!year(s, \"2019-20\").issueIds.some((i) => i.startsWith(\"PARTIAL\")));\n  assert.deepEqual(year(s, \"2019-20\").metrics.revenueGrowthPct, { value: 400, caveat: \"previous_year_partial\" });\n});\n\ntest(\"3: invisible characters are refused, Indic joiners and emoji selectors are not\", () => {\n  for (const ch of [\"\\u200b\", \"\\u2060\", \"\\ufeff\", \"\\u00ad\", \"\\u{e0041}\", \"\\u3164\"])\n    assert.equal(run([loan(\"1\", \"Loan registered\", { lender: `B${ch}` })]).rejected.length, 1, ch.codePointAt(0)!.toString(16));\n  for (const ch of [\"\\u200c\", \"\\u200d\", \"\\ufe0f\"])\n    assert.equal(run([loan(\"1\", \"Loan registered\", { lender: `B${ch}C` })]).rejected.length, 0);\n});\n\ntest(\"4: spacing, case and joiners do not split a lender, director or id\", () => {\n  for (const lender of [\"B \", \" b\", \"B\\u200d\"])\n    assert.ok(!codes(run([loan(\"1\", \"Loan registered\"), loan(\"2\", \"Loan repaid\", { lender })])).includes(\"REPAYMENT_WITHOUT_LOAN\"), lender);\n  const s = run([inc(\"2019-04-01\"), { id: \"D\", form: \"Director left\", filed: \"2020-01-01\", name: \"arvind  rao \" }]);\n  assert.ok(!codes(s).includes(\"DIRECTOR_NOT_LISTED\"));\n  const twice = run([loan(\"S1\", \"Loan registered\"), loan(\"S1 \", \"Loan registered\")]);\n  assert.equal(twice.events.length, 1);\n});\n\ntest(\"5: a part repayment is not called an unregistered loan\", () => {\n  const s = run([loan(\"1\", \"Loan registered\"), loan(\"2\", \"Loan repaid\", { amount_inr: 50 })]);\n  assert.doesNotMatch(messages(s), /a loan that is not registered/);\n  assert.match(messages(s), /of this amount/);\n});\n\ntest(\"6: unreadable-accounts issues point at their rows\", () => {\n  const bad = { ...accounts(\"b\", \"2020-21\", \"2021-10-01\", 1), unit: \"?\" };\n  const only = run([accounts(\"a\", \"2019-20\", \"2020-10-01\", 10), bad]);\n  assert.deepEqual(only.issues.find((i) => i.code === \"UNREADABLE_ACCOUNTS\")!.sourceRows, [1]);\n  const beside = run([accounts(\"a\", \"2020-21\", \"2021-10-01\", 10), bad]);\n  assert.deepEqual(beside.issues.find((i) => i.code === \"UNREADABLE_VERSION\")!.sourceRows, [1]);\n});\n\ntest(\"7: revenue falling to zero is a large change\", () => {\n  const s = run([100, 0, 100].map((r, i) => accounts(`a${i}`, `${2019 + i}-${20 + i}`, `${2020 + i}-10-01`, r)));\n  assert.equal(s.issues.filter((i) => i.code === \"LARGE_CHANGE\").length, 2);\n  assert.equal(s.summary.revenueCagrPct.value, null);\n  const flat = run([0, 0].map((r, i) => accounts(`a${i}`, `${2019 + i}-${20 + i}`, `${2020 + i}-10-01`, r)));\n  assert.ok(!codes(flat).includes(\"LARGE_CHANGE\"));\n});\n\ntest(\"8: a repeated key stops the build\", () => {\n  for (const body of ['{\"company\":\"C\",\"company\":\"D\",\"filings\":[]}', '{\"company\":\"C\",\"filings\":[{\"revenue\":1,\"reven\\\\u0075e\" : 2}]}'])\n    assert.throws(() => buildStory(body, sha, \"2030-01-01\"), (e: Error) => e instanceof InputError && /appears twice/.test(e.message));\n  const same = '{\"company\":\"a\\\\\":b\",\"filings\":[{\"id\":\"x\"},{\"id\":\"x\"}]}';\n  assert.equal(buildStory(same, sha, \"2030-01-01\").rejected.length, 2);\n});\n\ntest(\"9: a date after the build day is refused and does not stretch the years\", () => {\n  const body = JSON.stringify({ company: \"C\", filings: [accounts(\"a\", \"2019-20\", \"2020-10-01\", 10),\n    { id: \"D\", form: \"Director joined\", filed: \"2095-01-01\", name: \"X\" }, accounts(\"z\", \"2094-95\", \"2095-10-01\", 1)] });\n  const s = buildStory(body, sha, \"2027-01-01\");\n  assert.equal(s.rejected.length, 2);\n  assert.deepEqual(s.years.map((y) => y.fy), [\"2019-20\"]);\n});\n\ntest(\"10: the Node version is pinned and CI runs the check\", () => {\n  const at = (p: string) => new URL(`../${p}`, import.meta.url);\n  assert.equal(readFileSync(at(\".nvmrc\"), \"utf8\").trim(), \"24\");\n  assert.ok(existsSync(at(\".github/workflows/check.yml\")));\n  assert.match(readFileSync(at(\".github/workflows/check.yml\"), \"utf8\"), /npm run check/);\n});\nEOF\nnode --test test/review4.test.ts 2>&1 | grep -E '^(✔|✖|ℹ (pass|fail))'\nwhich -a node; ls ~/.nvm/versions/node ~/.fnm ~/.volta /opt/homebrew/opt 2>/dev/null | grep -i -E 'node|^v'",
  "description": "Back up, add reproducing tests, run them, look for Node 24"
}
```

### Tool result

```
✖ 1: accounts filed before their year started are refused (2.157917ms)
✖ 2: a filing date is not stated as the incorporation date (0.317916ms)
✖ 2: accounts for the year before the filing make that the first, partial year (1.615375ms)
✖ 3: invisible characters are refused, Indic joiners and emoji selectors are not (0.232542ms)
✖ 4: spacing, case and joiners do not split a lender, director or id (0.166541ms)
✖ 5: a part repayment is not called an unregistered loan (0.14625ms)
✖ 6: unreadable-accounts issues point at their rows (0.389458ms)
✖ 7: revenue falling to zero is a large change (0.148417ms)
✖ 8: a repeated key stops the build (0.130666ms)
✖ 9: a date after the build day is refused and does not stretch the years (0.334208ms)
✖ 10: the Node version is pinned and CI runs the check (0.079292ms)
ℹ pass 0
ℹ fail 11
✖ failing tests:
✖ 1: accounts filed before their year started are refused (2.157917ms)
✖ 2: a filing date is not stated as the incorporation date (0.317916ms)
✖ 2: accounts for the year before the filing make that the first, partial year (1.615375ms)
✖ 3: invisible characters are refused, Indic joiners and emoji selectors are not (0.232542ms)
✖ 4: spacing, case and joiners do not split a lender, director or id (0.166541ms)
✖ 5: a part repayment is not called an unregistered loan (0.14625ms)
✖ 6: unreadable-accounts issues point at their rows (0.389458ms)
✖ 7: revenue falling to zero is a large change (0.148417ms)
✖ 8: a repeated key stops the build (0.130666ms)
✖ 9: a date after the build day is refused and does not stretch the years (0.334208ms)
✖ 10: the Node version is pinned and CI runs the check (0.079292ms)
/opt/homebrew/bin/node
node
node.js
node@26
nodejs
```

## AI

All eleven tests fail as expected. Now the parsing fixes.

### Tool call: Bash

```json
{
  "command": "cat > /private/tmp/claude-501/s/749385052621/scratchpad/fix.py <<'PY'\nimport re\ndef sub(path, old, new, count=1):\n    s = open(path, encoding=\"utf-8\").read()\n    assert s.count(old) == count, (path, old, s.count(old))\n    open(path, \"w\", encoding=\"utf-8\").write(s.replace(old, new))\nP = \"src/parse.ts\"\n\n# 8: one scan refuses both deep nesting and repeated keys\ns = open(P).read()\na = s.index(\"/** Counts brackets\"); b = s.index(\"function parseJson\")\ns = s[:a] + r'''/**\n * Refuses what JSON.parse would accept and should not: a repeated key (the last one silently wins)\n * and deep nesting. Counted here, so the limit does not depend on how big this machine's stack is.\n * Anything malformed is left for JSON.parse to report.\n */\nfunction scan(text: string): void {\n  const open: (Set<string> | null)[] = []; // one per bracket: the keys seen in an object, null for a list\n  const colonNext = /\\s*:/y;\n  for (let i = 0; i < text.length; i++) {\n    const c = text[i];\n    if (c === '\"') {\n      const start = i;\n      for (i++; i < text.length && text[i] !== '\"'; i++) if (text[i] === \"\\\\\") i++;\n      const keys = open.at(-1);\n      colonNext.lastIndex = i + 1;\n      if (!keys || !colonNext.test(text)) continue;\n      let key: string;\n      try {\n        key = JSON.parse(text.slice(start, i + 1)) as string;\n      } catch {\n        continue;\n      }\n      if (keys.has(key)) throw new InputError(`The key \"${key.slice(0, 40).replace(HIDDEN, \"?\")}\" appears twice in one object.`);\n      keys.add(key);\n    } else if (c === \"[\" || c === \"{\") {\n      if (open.push(c === \"{\" ? new Set() : null) > LIMITS.depth) throw new InputError(`The file is nested more than ${LIMITS.depth} levels deep.`);\n    } else if (c === \"]\" || c === \"}\") open.pop();\n  }\n}\n\n''' + s[b:]\nopen(P, \"w\").write(s)\nsub(P, '  if (tooDeep(text)) throw new InputError(`The file is nested more than ${LIMITS.depth} levels deep.`);\\n', '  scan(text);\\n')\n\n# 3: refuse by Unicode category instead of a hand-written list\nsub(P, '''// Control and text-direction characters can disguise what a reader sees.\nconst HIDDEN = /[\\\\u0000-\\\\u001f\\\\u007f-\\\\u009f\\\\u061c\\\\u2028\\\\u2029\\\\u200e\\\\u200f\\\\u202a-\\\\u202e\\\\u2066-\\\\u2069]/g;\n''', '''/**\n * Anything invisible or direction-changing can disguise what a reader sees. Taken from Unicode's own\n * categories, not a hand-written list. Joiners (Indic scripts) and variation selectors (emoji) stay.\n */\nconst HIDDEN = /[[\\\\p{Cc}\\\\p{Cf}\\\\p{Zl}\\\\p{Zp}\\\\p{Default_Ignorable_Code_Point}]--[\\\\u200c\\\\u200d\\\\p{Variation_Selector}]]/gv;\n''')\n\n# 4: one definition of \"the same name\"\nsub(P, 'const SCALE: Record', '''/** For matching only, never for display: spacing, letter case and joiners do not make a different name. */\nexport const nameKey = (name: string) =>\n  name.normalize(\"NFKC\").replace(/[\\\\u200c\\\\u200d\\\\p{Variation_Selector}]/gu, \"\").trim().replace(/\\\\s+/g, \" \").toLowerCase();\n\nconst SCALE: Record''')\nsub(P, 'return JSON.stringify({ ...raw, filed: filedOn }', 'return JSON.stringify({ ...raw, id, filed: filedOn }')\nsub(P, 'function fingerprintOf(raw: Obj, filedOn: string)', 'function fingerprintOf(raw: Obj, id: string, filedOn: string)')\nsub(P, 'fingerprintOf(raw, filedOn),', 'fingerprintOf(raw, id, filedOn),')\nsub(P, 'id = text(get(raw, \"id\"), \"id\", LIMITS.id);', 'id = text(get(raw, \"id\"), \"id\", LIMITS.id).trim();')\n\n# 1 and 9: compare whole dates; a date after the build day is not a date\nsub(P, 'function isoDate(value: unknown): { date: string; normalised: boolean } {', 'function isoDate(value: unknown, latest: string): { date: string; normalised: boolean } {')\nsub(P, '''    throw new RowError(\"filed must be a real date as YYYY-MM-DD or DD/MM/YYYY\");\n''', '''    throw new RowError(\"filed must be a real date as YYYY-MM-DD or DD/MM/YYYY\");\n  if (date > latest) throw new RowError(\"filed is in the future\");\n''')\nsub(P, '/** A reporting year that starts after the filing, or decades', '/** A reporting year that starts after the filing date, or decades')\nsub(P, 'function fitsFiling(fy: string, filed: unknown): boolean | null {\\n  let year: number;', 'function fitsFiling(fy: string, filed: unknown, latest: string): boolean | null {\\n  let date: string;')\nsub(P, 'year = Number(isoDate(filed).date.slice(0, 4));', 'date = isoDate(filed, latest).date;')\nsub(P, '''  const lag = year - fyStart(fy);\n  return lag >= 0 && lag <= LIMITS.reportingLag;''', '''  const start = fyStart(fy);\n  return date >= `${start}-04-01` && Number(date.slice(0, 4)) - start <= LIMITS.reportingLag;''')\nsub(P, 'function parseRow(raw: unknown, index: number): Row', 'function parseRow(raw: unknown, index: number, latest: string): Row')\nsub(P, 'fitsFiling(year, get(raw, \"filed\")) : false', 'fitsFiling(year, get(raw, \"filed\"), latest) : false')\nsub(P, 'isoDate(get(raw, \"filed\"));', 'isoDate(get(raw, \"filed\"), latest);')\nsub(P, '!fitsFiling(year as string, filedOn)', '!fitsFiling(year as string, filedOn, latest)')\nsub(P, 'export function readDocument(rawText: string): Document {', 'export function readDocument(rawText: string, latest: string): Document {')\nsub(P, 'doc.filings.map(parseRow)', 'doc.filings.map((raw, index) => parseRow(raw, index, latest))')\n\nS = \"src/story.ts\"\nsub(S, \"/** Pure and deterministic: raw file text in, CompanyStory out. No clock, network or files. */\", \"/** Pure and deterministic: raw file text in, CompanyStory out. No clock, network or files. */\")\nsub(S, \"export function buildStory(rawText: string, sha256: string): CompanyStory {\\n  const { name, disclaimer, filings } = readDocument(rawText);\",\n'''/** `latest` is the last date a filing can carry (YYYY-MM-DD), passed in so that this stays clock-free. */\nexport function buildStory(rawText: string, sha256: string, latest: string): CompanyStory {\n  const { name, disclaimer, filings } = readDocument(rawText, latest);''')\nsub(S, \"readDocument, fyName, fyStart,\", \"readDocument, fyName, fyStart, nameKey,\")\n# 4\nsub(S, \"const directors = new Set(incorporated?.details.directors);\", \"const directors = new Set(incorporated?.details.directors?.map(nameKey));\")\nsub(S, \"const loanKey = (r: Row) => JSON.stringify([r.details.lender, r.details.amountInr]);\", '''const loanKey = (r: Row) => JSON.stringify([nameKey(r.details.lender!), r.details.amountInr]);\n  const lenders = new Set(rows.filter((r) => r.type === \"loan_registered\").map((r) => nameKey(r.details.lender!)));''')\nsub(S, \"const person = r.details.name!;\", \"const person = r.details.name!;\\n      const key = nameKey(person);\")\nsub(S, \"!directors.delete(person)\", \"!directors.delete(key)\")\nsub(S, \"if (directors.has(person))\", \"if (directors.has(key))\")\nsub(S, \"directors.add(person);\", \"directors.add(key);\")\n# 5\nsub(S, 'else flag(\"REPAYMENT_WITHOUT_LOAN\", \"warning\", r.id, `${r.id} repays a loan that is not registered in this file.`, r.rows,', '''else flag(\"REPAYMENT_WITHOUT_LOAN\", \"warning\", r.id, lenders.has(nameKey(r.details.lender!))\n      ? `${r.id} matches no unrepaid loan of this amount from this lender. The amount may differ, or the loan may already be repaid.`\n      : `${r.id} repays a loan that is not registered in this file.`, r.rows,''')\n# 2\nsub(S, \"`${r.id} is dated before the company was incorporated.`\", \"`${r.id} is dated before the incorporation filing (${incorporated.filedOn}).`\")\nsub(S, '''  const partialFy = incorporated && incorporated.filedOn.slice(5) !== \"04-01\" ? incorporated.fy : null;\n''', '''  // The file has the date of the incorporation filing, not of incorporation. Accounts or a return for the\n  // year before that filing show the company already existed then, so that was its first year.\n  const earlier = incorporated && fyName(fyStart(incorporated.fy) - 1);\n  const existedEarlier = earlier !== undefined && periodic.includes(earlier);\n  const partialFy = !incorporated ? null : existedEarlier ? earlier! : incorporated.filedOn.slice(5) !== \"04-01\" ? incorporated.fy : null;\n''')\n# periodic must exist before partialFy is worked out\ns = open(S).read()\na = s.index('  // Nothing is \"missing\" after'); b = s.index(\"  for (let start = first;\")\nblock = s[a:b]\ns = s[:a] + s[b:]\nblock = block.replace(\"const periodic = [...rows\", \"const periodicYears = [...rows\").replace(\"periodic.length ? periodic.map\", \"periodicYears.length ? periodicYears.map\")\ns = s.replace(\"  // The file has the date of the incorporation filing\", block + \"  // The file has the date of the incorporation filing\")\ns = s.replace(\"periodic.includes(earlier)\", \"periodicYears.includes(earlier)\")\nopen(S, \"w\").write(s)\nsub(S, \"`The company was incorporated on ${incorporated!.filedOn}, so FY${fy} is not a full year.`\",\n'''`The incorporation filing is dated ${incorporated!.filedOn}, so FY${fy} is taken to be the first year and may not be a full one.`''')\n# 6\nsub(S, \"[...unused.unreadableAccounts, ...\", \"[...unused.unreadableAccounts.keys(), ...\")\nsub(S, \"`FY${fy} accounts are in the file but could not be read.`, [], on);\", \"`FY${fy} accounts are in the file but could not be read.`, unused.unreadableAccounts.get(fy)!, on);\")\nsub(S, ''': `Another FY${fy} accounts row could not be read.`, [], on);''', ''': `Another FY${fy} accounts row could not be read.`, unused.unreadableAccounts.get(fy)!, on);''')\n\nR = \"src/reconcile.ts\"\nsub(R, \"unreadableAccounts: Set<string>;\", \"/** Accounts rows that could not be read, by year. */\\n    unreadableAccounts: Map<string, number[]>;\")\nsub(R, \"const unreadableYears = new Set<string>();\", \"const unreadableRows = new Map<string, number[]>(); // accounts rows, by year\")\nsub(R, \"if (r.accountsFy) unreadableYears.add(r.accountsFy);\", \"if (r.accountsFy) unreadableRows.set(r.accountsFy, [...(unreadableRows.get(r.accountsFy) ?? []), index]);\")\nsub(R, \"unreadableAccounts: unreadableYears,\", \"unreadableAccounts: unreadableRows,\")\n\n# 7\nT = \"src/trends.ts\"\nsub(T, \"/** Compares years: suspect values, 10x jumps, margins and growth. */\", \"/** Compares years: suspect values, large changes, margins and growth. */\")\nsub(T, '''  // 10x jumps, compared''', '''  // Large changes (10x, or to or from nothing), compared''')\nsub(T, 'if (!y.accounts || y.accounts.status !== \"ok\" || y.accounts.revenueInr <= 0) continue;', 'if (!y.accounts || y.accounts.status !== \"ok\") continue;')\nsub(T, '''    if (before && a !== undefined && (tenTimes(a, b) || tenTimes(b, a))) {''', '''    const fromNothing = a !== undefined && a > 0 !== b > 0;\n    if (before && a !== undefined && (fromNothing || (a > 0 && b > 0 && (tenTimes(a, b) || tenTimes(b, a))))) {''')\nsub(T, '`Revenue changed at least 10 times between FY${before.fy} and FY${y.fy}.`,', '''fromNothing\n        ? `Revenue is above zero in only one of FY${before.fy} and FY${y.fy}.`\n        : `Revenue changed at least 10 times between FY${before.fy} and FY${y.fy}.`,''')\n\n# 9: the clock lives in build.ts only\nB = \"src/build.ts\"\nsub(B, '''  const story = buildStory(content, createHash(\"sha256\").update(bytes).digest(\"hex\"));''', '''  // A day of slack: a filing made today in India can be a day ahead of UTC.\n  const latest = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);\n  const story = buildStory(content, createHash(\"sha256\").update(bytes).digest(\"hex\"), latest);''')\n\n# tests call the new signature\nsub(\"test/helpers.ts\", '\"0\".repeat(64));\\nexport const run', '\"0\".repeat(64), LATEST);\\nexport const run')\nsub(\"test/helpers.ts\", '\"0\".repeat(64));\\nexport const accounts', '\"0\".repeat(64), LATEST);\\nexport const accounts')\nsub(\"test/helpers.ts\", \"export const real\", 'export const LATEST = \"2027-01-01\";\\nexport const real')\nimport glob\nfor f in glob.glob(\"test/*.test.ts\"):\n    s = open(f).read()\n    s = re.sub(r\"(buildStory\\((?:bad|deep\\(\\d+\\))), sha\\)\", r'\\1, sha, \"2027-01-01\")', s)\n    s = s.replace('filings: [] }), \"0\".repeat(64)).source', 'filings: [] }), \"0\".repeat(64), \"2027-01-01\").source')\n    open(f, \"w\").write(s)\n\nopen(\".nvmrc\", \"w\").write(\"24\\n\")\nPY\npython3 /private/tmp/claude-501/s/749385052621/scratchpad/fix.py && mkdir -p .github/workflows && cat > .github/workflows/check.yml <<'EOF'\nname: check\non:\n  push:\n  pull_request:\npermissions:\n  contents: read\njobs:\n  check:\n    runs-on: ubuntu-latest\n    strategy:\n      fail-fast: false\n      matrix:\n        node: [24, 26]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: ${{ matrix.node }}\n          cache: npm\n      - run: npm ci\n      - run: npm run check\nEOF\nnpm run build && npm run check 2>&1 | grep -vE '^✔' | tail -40; grep -n \"buildStory(\" test/*.ts; diff /private/tmp/claude-501/s/749385052621/scratchpad/before/data/out/company-story.json data/out/company-story.json",
  "description": "Apply fixes, add CI, rebuild output and run checks"
}
```

### Tool call: mcp__ccd_turn__update_plan

```json
{
  "done": [
    1,
    2,
    3
  ],
  "start": 4
}
```

### Tool result

```
Exit code 1

> filesure-company-story@1.0.0 build
> node src/build.ts data/raw/filings.json data/out/company-story.json

18 events, 9 years, 16 issues, 0 rejected -> data/out/company-story.json

> filesure-company-story@1.0.0 check
> npm run typecheck && npm test


> filesure-company-story@1.0.0 typecheck
> tsc --noEmit


> filesure-company-story@1.0.0 test
> node --test test/*.test.ts

ℹ tests 75
ℹ suites 0
ℹ pass 75
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1256.911042
test/fixes.test.ts:61:    assert.equal(buildStory(JSON.stringify({ note, company: "C", filings: [] }), "0".repeat(64), "2027-01-01").source.disclaimer, "");
test/helpers.ts:7:export const real = (): CompanyStory => buildStory(rawText, "0".repeat(64), LATEST);
test/helpers.ts:9:  buildStory(JSON.stringify({ note: "test", company: "Test Co", filings }), "0".repeat(64), LATEST);
test/input.test.ts:13:    assert.throws(() => buildStory(bad, sha, "2027-01-01"), InputError, bad.slice(0, 40));
test/review2.test.ts:41:  assert.throws(() => buildStory(deep(3000), sha, "2027-01-01"), (e: Error) => e instanceof InputError && /nested more than/.test(e.message));
test/review2.test.ts:42:  assert.equal(buildStory(deep(50), sha, "2027-01-01").events.length, 1);
test/review4.test.ts:71:    assert.throws(() => buildStory(body, sha, "2030-01-01"), (e: Error) => e instanceof InputError && /appears twice/.test(e.message));
test/review4.test.ts:73:  assert.equal(buildStory(same, sha, "2030-01-01").rejected.length, 2);
test/review4.test.ts:79:  const s = buildStory(body, sha, "2027-01-01");
860c860
<       "message": "The company was incorporated on 2016-07-11, so FY2016-17 is not a full year.",
---
>       "message": "The incorporation filing is dated 2016-07-11, so FY2016-17 is taken to be the first year and may not be a full one.",
```

### Tool result

```
Plan updated: step 4 of 5 is in progress.
```

## AI

All 75 tests pass, and the only change in the output is the incorporation message. Next are the docs, and a check that the lockfile can install on the Linux CI runner.

### Tool call: Bash

```json
{
  "command": "cat >> /private/tmp/claude-501/s/749385052621/scratchpad/docs.py <<'PY'\ndef sub(path, old, new):\n    s = open(path, encoding=\"utf-8\").read()\n    assert s.count(old) == 1, (path, old, s.count(old))\n    open(path, \"w\", encoding=\"utf-8\").write(s.replace(old, new))\nD = \"docs/INTERFACE.md\"\nsub(D, \"| `LARGE_CHANGE` | Revenue 10x apart between two years with good figures |\", \"| `LARGE_CHANGE` | Revenue 10x apart, or above zero in only one, between two years with good figures |\")\nsub(D, \"| `PARTIAL_FIRST_YEAR` | First year is not a full year |\", \"| `PARTIAL_FIRST_YEAR` | The year taken to be the first may not be a full one |\")\nsub(D, \"| `REPAYMENT_WITHOUT_LOAN` | Repayment with no loan in the file |\", \"| `REPAYMENT_WITHOUT_LOAN` | Repayment that matches no open loan in the file; `message` says why |\")\nsub(D, \"| `large_change_between` | Revenue jumped 10x between the two end years of long-run growth |\", \"| `large_change_between` | A `LARGE_CHANGE` lies between the two end years of long-run growth |\")\nR = \"README.md\"\nsub(R, \"Needs Node 24 or newer (tried on 26.12 only). No accounts, keys or services.\", \"Needs Node 24 or newer. Tried by hand on 26.12; CI (`.github/workflows/check.yml`) runs the check on 24 and 26\\nonce the repository is on GitHub. No accounts, keys or services.\")\nsub(R, \"If such a jump lies between the two end years, no long-run figure is given.\", \"If such a jump lies between the two end years, no long-run figure is given. Revenue moving between zero\\n  (or below) and above zero counts as such a jump.\")\nsub(R, \"- Rows with the same id merge only if the whole row matches, apart from date format, key order and trailing zeros.\", \"- Lender and director names match regardless of spacing, letter case and joiners; they are shown as filed.\\n  Spaces around an id are ignored.\\n- The file has no incorporation date. The first year is inferred from the incorporation filing, or is the year\\n  before it when there are accounts or a return for that year.\\n- Rows with the same id merge only if the whole row matches, apart from date format, key order and trailing zeros.\")\nsub(R, \"- If one JSON object repeats a key, the last value silently wins. `JSON.parse` cannot report it.\", \"- A file in which one JSON object repeats a key is refused as a whole.\\n- A filing dated after the build day is refused. A mistyped date in the past is not caught by this.\")\nsub(R, \"- An accounts or return row is refused if its year starts after the filing, or more than 30 years before it.\\n  A mistyped filing date can still stretch the list of years.\", \"- An accounts or return row is refused if its year starts after the filing date, or more than 30 years before it.\\n  A filing date mistyped into the past can still stretch the list of years.\")\nPY\npython3 /private/tmp/claude-501/s/749385052621/scratchpad/docs.py\ngrep -c '\"node_modules/@typescript/typescript-linux-x64\"' package-lock.json\nnpm run check 2>&1 | tail -9\nprintf '{\"company\":\"C\",\"company\":\"D\",\"filings\":[]}' > /private/tmp/claude-501/s/749385052621/scratchpad/dup.json\nnode src/build.ts /private/tmp/claude-501/s/749385052621/scratchpad/dup.json /private/tmp/claude-501/s/749385052621/scratchpad/dup.out.json\nnode -e 'const k=Array.from({length:9000},(_,i)=>({id:\"D\"+i,form:\"Director joined\",filed:\"2021-01-01\",name:\"N\".repeat(150)+i}));require(\"fs\").writeFileSync(process.argv[1],JSON.stringify({company:\"C\",filings:k}))' /private/tmp/claude-501/s/749385052621/scratchpad/big.json\ntime node src/build.ts /private/tmp/claude-501/s/749385052621/scratchpad/big.json /private/tmp/claude-501/s/749385052621/scratchpad/big.out.json\ngit status --porcelain",
  "description": "Update docs, rerun checks, try the build on bad and large files"
}
```

### Tool call: mcp__ccd_turn__update_plan

```json
{
  "advance": true
}
```

### Tool result

```
1
✔ 10: the Node version is pinned and CI runs the check (0.612083ms)
ℹ tests 75
ℹ suites 0
ℹ pass 75
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1014.75925
Build stopped: The key "company" appears twice in one object.
9000 events, 1 years, 2 issues, 0 rejected -> /private/tmp/claude-501/s/749385052621/scratchpad/big.out.json
node src/build.ts /private/tmp/claude-501/s/749385052621/scratchpad/big.json   0.20s user 0.03s system 131% cpu 0.175 total
?? .gitattributes
?? .github/
?? .gitignore
?? .nvmrc
?? README.md
?? ai-chats/
?? data/
?? docs/
?? package-lock.json
?? package.json
?? schema/
?? src/
?? test/
?? tsconfig.json
```

### Tool result

```
Plan updated: step 5 of 5 is in progress.
```

### Tool call: ReportFindings

```json
{
  "level": "medium",
  "findings": [
    {
      "file": "src/parse.ts",
      "line": 158,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Accounts for a year that has not started are accepted",
      "summary": "The filing date is now compared with 1 April of the reporting year, not just the calendar year.",
      "failure_scenario": "Accounts filed 2019-01-15 for FY2019-20 were shown as reported.",
      "outcome": "fixed"
    },
    {
      "file": "src/story.ts",
      "line": 147,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Filing date is presented as the incorporation date",
      "summary": "Messages now name the incorporation filing, and accounts for the year before it make that the first year.",
      "failure_scenario": "A company was told it was incorporated on the date it filed.",
      "outcome": "fixed"
    },
    {
      "file": "src/parse.ts",
      "line": 52,
      "severity": "important",
      "category": "security",
      "short_summary": "Zero-width characters pass the hidden-character filter",
      "summary": "Hidden characters are now refused by Unicode category; joiners and variation selectors are still allowed.",
      "failure_scenario": "An invisible character made two identical-looking lenders differ.",
      "outcome": "fixed"
    },
    {
      "file": "src/story.ts",
      "line": 53,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Stray spaces in names break loan and director matching",
      "summary": "One `nameKey` function now does lender and director matching, and ids are trimmed.",
      "failure_scenario": "\"B \" did not match \"B\".",
      "outcome": "fixed"
    },
    {
      "file": "src/story.ts",
      "line": 83,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Part repayment is reported as an unregistered loan",
      "summary": "The message now says no unrepaid loan of that amount matches when the lender has a registered loan.",
      "failure_scenario": "A repayment of 50 against a loan of 100 was called unregistered.",
      "outcome": "fixed"
    },
    {
      "file": "src/story.ts",
      "line": 136,
      "severity": "important",
      "category": "correctness",
      "short_summary": "Unreadable-accounts issues carry no source rows",
      "summary": "Unreadable accounts rows are now tracked by row number and attached to both issues.",
      "failure_scenario": "sourceRows was empty.",
      "outcome": "fixed"
    },
    {
      "file": "src/trends.ts",
      "line": 38,
      "severity": "nit",
      "category": "correctness",
      "short_summary": "Revenue falling to zero raises no change warning",
      "summary": "Moving between zero or below and above zero now raises LARGE_CHANGE and is left out of long-run growth.",
      "failure_scenario": "100, 0, 100 raised nothing.",
      "outcome": "fixed"
    },
    {
      "file": "src/parse.ts",
      "line": 39,
      "severity": "nit",
      "category": "correctness",
      "short_summary": "Repeated JSON keys silently keep the last value",
      "summary": "A file with a repeated key in one object is now refused.",
      "failure_scenario": "A second revenue value silently replaced the first.",
      "outcome": "fixed"
    },
    {
      "file": "src/parse.ts",
      "line": 92,
      "severity": "nit",
      "category": "correctness",
      "short_summary": "Far-future filing dates are accepted without a flag",
      "summary": "A date after the build day (plus one day for time zones) is now refused; build.ts passes the date in.",
      "failure_scenario": "A 2095 date added about 70 years.",
      "outcome": "fixed"
    },
    {
      "file": "package.json",
      "line": 7,
      "severity": "nit",
      "category": "test-coverage",
      "short_summary": "Claimed Node 24 support is untested and there is no CI",
      "summary": "Added `.nvmrc` and a CI workflow for Node 24 and 26. It has not run yet, so Node 24 is still unverified.",
      "failure_scenario": "The build host picks an untried Node version.",
      "outcome": "fixed"
    }
  ]
}
```

### Tool result

```
10 findings reported.
```

### Tool call: mcp__ccd_turn__wrap_up

```json
{
  "recap": "All ten findings are fixed, each with a test, and 75 tests plus typecheck pass on Node 26. Node 24 is still unverified because the new CI only runs once the code is on GitHub. Nothing is committed.",
  "ask": "Should I commit this as the first commit?",
  "actions": [
    {
      "action": "commit"
    }
  ]
}
```

### Tool result

```
Not shown: commit does not hold right now (app actions available: none), so the app could not draw that button and would drop your question with it. The app lists commit only when it sees new edits to commit and the user has not kept passing it over, so do not ask for it in a reply or in your closing message: call wrap_up again without that action, and without the question if it asks to commit, or with the recap alone.
```

### Tool call: mcp__ccd_turn__wrap_up

```json
{
  "recap": "All ten findings are fixed, each with a test, and 75 tests plus typecheck pass on Node 26. Node 24 is still unverified because the new CI only runs once the code is on GitHub. Nothing is committed."
}
```

### Tool result

```
Nothing is pending, so the app draws no box; the recap is the session's status. Your closing message is your answer to the user: write it now, as the last thing you say this turn.
```

## AI

All ten are fixed at the cause. Each has a test that failed before the fix and passes now; 75 tests and the typecheck pass on Node 26.12. The only change to your published output is the wording of the incorporation message.

Some fixes involved a choice you might want to change:
- **Strict refusals:** a file with a repeated key is now rejected as a whole, and a filing dated after the build day is rejected as a row.
- **Name matching:** `B`, `b` and `B ` now count as the same lender or director. They are still shown as filed.
- **Zero revenue:** going from zero to positive revenue is now flagged and left out of long-run growth, like a 10x jump. A startup's first year with revenue therefore won't anchor that figure.
- **First year:** your data has no real incorporation date, so the first year is still inferred and the message says so.

**Still open before production:**
- **Node 24 is unverified.** It isn't installed here, so it will first be tested when CI runs on GitHub.
- **Past-date typos:** 2025 typed as 1925 is still accepted and stretches the list of years.
- **Release basics:** nothing is committed, `ai-chats/` still has no exports, and there is no frontend.

## User

so the backend is production ready

## AI

Yes for the data build, as far as I can test it here, but I wouldn't call it released yet. All ten findings are fixed, and 75 tests and the typecheck pass on Node 26.12.

"Backend" here means a script that turns your filings file into a JSON file. There is no server, API or database. It suits one controlled input that is rebuilt when the data changes, not live uploads from users.

Before you ship it:

1. **Commit it and push to GitHub.** Nothing is committed yet.
2. **Check that CI passes on Node 24 and 26.** The workflow has never run, and Node 24 is untested. If you deploy on 26, this is less of a risk.
3. **Read the output once against the real filings.** The tests show the code behaves as intended, not that the figures or the judgment calls suit you. These include treating revenue 10 times off both neighbouring years as suspect and inferring the first year.

The fixes have also had no second, independent review; I wrote both them and their tests.

A year mistyped into the past, such as 1925 for 2025, is still accepted. That matters little for your current file, but would for data typed in by hand.

## User

<command-message>code-review</command-message>
<command-name>/code-review</command-name>

## User

[Request interrupted by user]
