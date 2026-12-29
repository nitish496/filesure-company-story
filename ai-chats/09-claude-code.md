# claude-code chat, started 2026-12-29 14:10 UTC

## User

<command-message>code-review</command-message>
<command-name>/code-review</command-name>

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; git diff origin/HEAD...HEAD | wc -l; git diff HEAD | wc -l; git status --porcelain -uall | grep -v node_modules | head -80",
  "description": "Check diff size and list untracked files"
}
```

### Tool call: mcp__ccd_turn__update_plan

```json
{
  "intro": "I'll check what changed, then review the source for bugs.",
  "scope": "first_task",
  "items": [
    {
      "content": "Gather the diff",
      "status": "in_progress"
    },
    {
      "content": "Review source and tests",
      "status": "pending"
    },
    {
      "content": "Report findings",
      "status": "pending"
    }
  ]
}
```

### Tool result

```
fatal: ambiguous argument 'origin/HEAD...HEAD': unknown revision or path not in the working tree.
Use '--' to separate paths from revisions, like this:
'git <command> [<revision>...] -- [<file>...]'
       0
fatal: ambiguous argument 'HEAD': unknown revision or path not in the working tree.
Use '--' to separate paths from revisions, like this:
'git <command> [<revision>...] -- [<file>...]'
       0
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
```

### Tool result

```
Plan shown (3 steps). If a plan the user agreed has steps left, wrap_up's steps carries them.
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; wc -l src/* test/* schema/* docs/* README.md *.json .git* data/*/*; cat package.json tsconfig.json .gitignore .gitattributes README.md",
  "description": "Show file sizes and project config"
}
```

### Tool result

````
wc: .git: read: Is a directory
      37 src/build.ts
      29 src/issues.ts
      19 src/node.d.ts
     268 src/parse.ts
      80 src/reconcile.ts
     181 src/story.ts
      78 src/trends.ts
     141 src/types.ts
      86 test/audit.test.ts
      74 test/fixes.test.ts
      12 test/helpers.ts
     140 test/input.test.ts
      79 test/output.test.ts
      83 test/review.test.ts
      70 test/review2.test.ts
      45 test/review3.test.ts
     561 schema/company-story.schema.json
     233 docs/INTERFACE.md
      88 README.md
     470 package-lock.json
      19 package.json
       8 tsconfig.json
       2 .gitattributes
       6 .gitignore
     896 data/out/company-story.json
     167 data/raw/filings.json
    3872 total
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
  year with figures. Neither side of such a jump is used for long-run growth.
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
  If a refused row's date cannot be read, its year counts only if it is at most one year outside the dated rows.
````

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat src/parse.ts",
  "description": "Read parser source"
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat src/story.ts src/reconcile.ts",
  "description": "Read story and reconcile source"
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat src/trends.ts src/issues.ts src/build.ts src/types.ts src/node.d.ts",
  "description": "Read remaining source files"
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat data/raw/filings.json docs/INTERFACE.md",
  "description": "Read input data and interface doc"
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
Plan updated: step 2 of 3 is in progress.
```

### Tool result

````
{
 "note": "This company and every figure are made up.",
 "company": "Tarangini Packaging Private Limited",
 "filings": [
  {
   "id": "S1001",
   "form": "Incorporation",
   "filed": "2016-07-11",
   "financial_year": null,
   "directors": [
    "Meera Joshi",
    "Arvind Rao"
   ],
   "capital_inr": 100000
  },
  {
   "id": "S1014",
   "form": "Accounts",
   "filed": "2017-10-28",
   "financial_year": "2016-17",
   "unit": "rupees",
   "revenue": 1840000,
   "profit": -310000
  },
  {
   "id": "S1015",
   "form": "Annual return",
   "filed": "2017-11-26",
   "financial_year": "2016-17",
   "shareholders": 2
  },
  {
   "id": "S1042",
   "form": "Accounts",
   "filed": "2018-10-30",
   "financial_year": "2017-18",
   "unit": "lakhs",
   "revenue": 96.4,
   "profit": 4.1
  },
  {
   "id": "S1043",
   "form": "Annual return",
   "filed": "2018-11-29",
   "financial_year": "2017-18",
   "shareholders": 2
  },
  {
   "id": "S1077",
   "form": "Share allotment",
   "filed": "2019-02-15",
   "financial_year": null,
   "shares": 15000,
   "raised_inr": 4500000
  },
  {
   "id": "S1081",
   "form": "Accounts",
   "filed": "29/10/2019",
   "financial_year": "2018-19",
   "unit": "lakhs",
   "revenue": 214.7,
   "profit": 18.2
  },
  {
   "id": "S1081",
   "form": "Accounts",
   "filed": "2019-10-29",
   "financial_year": "2018-19",
   "unit": "lakhs",
   "revenue": 214.7,
   "profit": 18.2
  },
  {
   "id": "S1102",
   "form": "Loan registered",
   "filed": "2020-01-20",
   "financial_year": null,
   "lender": "Sample Bank",
   "amount_inr": 12000000
  },
  {
   "id": "S1129",
   "form": "Accounts",
   "filed": "2021-01-12",
   "financial_year": "2019-20",
   "unit": "lakhs",
   "revenue": 198.3,
   "profit": -22.6
  },
  {
   "id": "S1130",
   "form": "Director left",
   "filed": "2020-12-02",
   "financial_year": null,
   "name": "Arvind Rao"
  },
  {
   "id": "S1131",
   "form": "Director joined",
   "filed": "2020-12-02",
   "financial_year": null,
   "name": "Farah Khan"
  },
  {
   "id": "S1166",
   "form": "Accounts",
   "filed": "2022-10-27",
   "financial_year": "2021-22",
   "unit": "lakhs",
   "revenue": 402.9,
   "profit": 31.5
  },
  {
   "id": "S1171",
   "form": "Accounts",
   "filed": "2022-12-15",
   "financial_year": "2021-22",
   "unit": "lakhs",
   "revenue": 412.9,
   "profit": 29.8,
   "note": "Revised"
  },
  {
   "id": "S1190",
   "form": "Loan repaid",
   "filed": "2019-06-30",
   "financial_year": null,
   "lender": "Sample Bank",
   "amount_inr": 12000000
  },
  {
   "id": "S1204",
   "form": "Accounts",
   "filed": "2023-10-29",
   "financial_year": "2022-23",
   "unit": "crores",
   "revenue": 6.38,
   "profit": 0.54
  },
  {
   "id": "S1205",
   "form": "Annual return",
   "filed": "2023-11-28",
   "financial_year": "2022-23",
   "shareholders": 5
  },
  {
   "id": "S1239",
   "form": "Accounts",
   "filed": "2024-10-30",
   "financial_year": "2023-24",
   "unit": "lakhs",
   "revenue": 8.91,
   "profit": 0.77
  },
  {
   "id": "S1266",
   "form": "Accounts",
   "filed": "2025-10-30",
   "financial_year": "2024-25",
   "unit": "lakhs",
   "revenue": 1124.6,
   "profit": 102.3
  }
 ]
}
# Interface for the frontend

Import `data/out/company-story.json` and type it with `src/types.ts`. A JSON import types `schemaVersion`
as any string, so check it, then cast (adjust the paths to your layout):

```ts
import data from "./company-story.json" with { type: "json" };
import type { CompanyStory } from "./types.ts";

if (data.schemaVersion !== "1.0") throw new Error("Unexpected story version");
export const story = data as CompanyStory;
```

The cast does not validate the data. The project tests check the file against `schema/company-story.schema.json`.

Money is whole rupees; format it in the UI
(for example, `revenueInr / 1e7` for crores). All strings are plain text: never insert them as HTML.

| Field | Use |
|---|---|
| `years[]` | One chapter per financial year (April to March), oldest first, gaps included. |
| `years[].accounts` | `null` when there is no usable figure; `accountsState` says why. |
| `years[].eventIds` | Events in that chapter. Every event is in exactly one. |
| `events[]` | Oldest filing first. `filedOn` is when it was filed, not when it happened. |
| `issues[]` | Data-quality messages. Events and years point to them with `issueIds`. |
| `sourceRows` | Positions (from 0) in the raw `filings` list, for showing the evidence. |
| `rejected[]` | Rows that could not be used, and why. Empty for the official input. |

A filing about a year is filed after it: FY2016-17 accounts were filed in FY2017-18 but sit in the FY2016-17 chapter.

## Charting
- Plot `accounts.revenueInr` and `profitInr`. Profit can be negative.
- `accounts === null`: leave a gap. Do not join the line across it or draw zero.
- `status === "suspect"`: mark it as a separate point, not part of the line, and show its issue message.
  It is far from both neighbours, higher or lower, so joining it draws a false spike or crash.

## Issue codes
Show `message` to readers; use `code` for logic. `severity` is `error`, `warning` or `info`.

| `code` | Meaning |
|---|---|
| `ACCOUNTS_CONFLICT` | A year's accounts disagree; no figure is used |
| `BEFORE_INCORPORATION` | Filing dated before incorporation |
| `CONFLICTING_ID` | One id, different content; none used |
| `DIRECTOR_ALREADY_LISTED` | Joined, but already a director |
| `DIRECTOR_NOT_LISTED` | Left, but not listed |
| `DUPLICATE_RECORD` | Identical rows counted once |
| `FILED_BEFORE_YEAR_END` | Filed before the year ended |
| `ID_DATE_ORDER` | Higher filing id with an earlier date |
| `IGNORED_YEAR` | `financial_year` on an event dated by filing |
| `LARGE_CHANGE` | Revenue 10x apart between two years with good figures |
| `LATE_FILING` | Filed after 31 December following year end (not a legal test) |
| `MISSING_ACCOUNTS` | No accounts in this file |
| `MISSING_ANNUAL_RETURN` | No annual return in this file |
| `MULTIPLE_INCORPORATION` | More than one incorporation |
| `NEGATIVE_REVENUE` | Revenue below zero |
| `NORMALISED_DATE` | DD/MM/YYYY date converted |
| `PARTIAL_FIRST_YEAR` | First year is not a full year |
| `POSSIBLE_DUPLICATE` | Same figures under different ids |
| `PROFIT_EXCEEDS_REVENUE` | Profit larger than revenue |
| `REJECTED_RECORD` | A row could not be used |
| `REPAID_BEFORE_REGISTERED` | Repayment dated before the loan |
| `REPAYMENT_WITHOUT_LOAN` | Repayment with no loan in the file |
| `RETURNS_CONFLICT` | Annual returns disagree |
| `REVISED_ACCOUNTS` | A revision replaced earlier figures |
| `SUSPECT_SCALE` | Revenue 10x away from both neighbouring years |
| `UNKNOWN_FIELD` | Fields that were not used |
| `UNKNOWN_FORM` | Unknown form type |
| `UNREADABLE_ACCOUNTS` | Accounts present but unreadable |
| `UNREADABLE_VERSION` | Another accounts row for the year was unreadable |

## Metrics
`{ value }`, optionally with `caveat`, or `{ value: null, reason }`. Show the reason, never a 0.

| `reason` | Meaning |
|---|---|
| `no_accounts` | No usable figures this year |
| `no_previous_year` | First year |
| `previous_year_unavailable` | Previous year has no figures |
| `current_year_suspect`, `previous_year_suspect` | One side of the comparison is suspect |
| `revenue_not_positive`, `base_not_positive` | Division would mislead |
| `large_change_between` | Revenue jumped 10x between the two end years of long-run growth |
| `not_enough_years` | Long-run growth needs two good years at least two years apart |

| `caveat` | Meaning |
|---|---|
| `previous_year_partial` | Compared with a part year |
| `suspect_figures` | Margin of a suspect year |
| `endpoints_only` | Long-run growth ignores the years between |

## Accounts states
`reported`, `missing`, `conflict`, `unreadable`, or `not_yet_expected` (later than every accounts filing and
annual return in the file, so do not present it as a gap).

An accounts note, if any, is in that event's `details.note`.

## States to design for
Empty (`years: []`), a year with no accounts, a `conflict`, `unreadable` or `not_yet_expected` year, long names (up to 200
characters), and many events in one year.

## Example
Cut from the real output:

```json
{
  "summary": {
    "revenueCagrPct": {
      "value": 42.04,
      "caveat": "endpoints_only"
    },
    "cagrFrom": "2017-18",
    "cagrTo": "2024-25"
  },
  "years": [
    {
      "fy": "2020-21",
      "accountsState": "missing",
      "accounts": null,
      "versions": [],
      "metrics": {
        "marginPct": {
          "value": null,
          "reason": "no_accounts"
        },
        "revenueGrowthPct": {
          "value": null,
          "reason": "no_accounts"
        }
      },
      "shareholders": null,
      "eventIds": [
        "S1130",
        "S1131"
      ],
      "issueIds": [
        "MISSING_ACCOUNTS:2020-21",
        "MISSING_ANNUAL_RETURN:2020-21"
      ]
    },
    {
      "fy": "2023-24",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1239",
        "filedOn": "2024-10-30",
        "revenueInr": 891000,
        "profitInr": 77000,
        "reported": {
          "revenue": "8.91",
          "profit": "0.77",
          "unit": "lakhs"
        },
        "revised": false,
        "status": "suspect"
      },
      "versions": [
        {
          "sourceId": "S1239",
          "filedOn": "2024-10-30",
          "revenueInr": 891000,
          "profitInr": 77000,
          "reported": {
            "revenue": "8.91",
            "profit": "0.77",
            "unit": "lakhs"
          },
          "revised": false,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": 8.64,
          "caveat": "suspect_figures"
        },
        "revenueGrowthPct": {
          "value": null,
          "reason": "current_year_suspect"
        }
      },
      "shareholders": null,
      "eventIds": [
        "S1239"
      ],
      "issueIds": [
        "MISSING_ANNUAL_RETURN:2023-24",
        "SUSPECT_SCALE:2023-24"
      ]
    }
  ],
  "events": [
    {
      "id": "S1190",
      "type": "loan_repaid",
      "filedOn": "2019-06-30",
      "fy": "2019-20",
      "title": "Loan repaid: Sample Bank",
      "details": {
        "lender": "Sample Bank",
        "amountInr": 12000000
      },
      "sourceRows": [
        14
      ],
      "issueIds": [
        "ID_DATE_ORDER:S1190",
        "REPAID_BEFORE_REGISTERED:S1190"
      ]
    }
  ],
  "issues": [
    {
      "id": "REPAID_BEFORE_REGISTERED:S1190",
      "code": "REPAID_BEFORE_REGISTERED",
      "severity": "error",
      "message": "Loan repayment S1190 is dated 2019-06-30, before the matching loan S1102 was registered on 2020-01-20. Whether the loan is still open cannot be told.",
      "sourceRows": [
        14,
        8
      ]
    },
    {
      "id": "SUSPECT_SCALE:2023-24",
      "code": "SUSPECT_SCALE",
      "severity": "error",
      "message": "FY2023-24 revenue (filed as 8.91 lakhs) is at least 10 times away from both neighbouring years. The unit may be wrong. Shown as filed, not corrected.",
      "sourceRows": [
        17
      ]
    }
  ]
}
```
````

### Tool result

```
/** Compares years: suspect values, 10x jumps, margins and growth. */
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
  // 10x jumps, compared with the last year that has good figures, so a gap or a suspect year does not hide one.
  const jumped = new Set<string>();
  let before: FiscalYear | undefined;
  for (const y of years) {
    if (!y.accounts || y.accounts.status !== "ok" || y.accounts.revenueInr <= 0) continue;
    const [a, b] = [before?.accounts!.revenueInr, y.accounts.revenueInr];
    if (before && a !== undefined && (tenTimes(a, b) || tenTimes(b, a))) {
      jumped.add(before.fy).add(y.fy);
      flag("LARGE_CHANGE", "warning", y.fy, `Revenue changed at least 10 times between FY${before.fy} and FY${y.fy}.`,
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
/** Command line: node src/build.ts <input.json> <output.json> */
import { createHash } from "node:crypto";
import { readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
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
  writeFileSync(temp, JSON.stringify(story, null, 2) + "\n", { flag: "wx" });
  try {
    renameSync(temp, output);
  } catch (e) {
    unlinkSync(temp);
    throw e;
  }
  console.log(`${story.events.length} events, ${story.years.length} years, ${story.issues.length} issues, ${story.rejected.length} rejected -> ${output}`);
} catch (e) {
  console.error(`Build stopped: ${(e as Error).message}`);
  process.exitCode = 1;
}
/** The contract the frontend consumes: data/out/company-story.json. Money is whole rupees. */
export type Unit = "rupees" | "lakhs" | "crores";

export type IssueCode =
  | "ACCOUNTS_CONFLICT"
  | "BEFORE_INCORPORATION"
  | "CONFLICTING_ID"
  | "DIRECTOR_ALREADY_LISTED"
  | "DIRECTOR_NOT_LISTED"
  | "DUPLICATE_RECORD"
  | "FILED_BEFORE_YEAR_END"
  | "ID_DATE_ORDER"
  | "IGNORED_YEAR"
  | "LARGE_CHANGE"
  | "LATE_FILING"
  | "MISSING_ACCOUNTS"
  | "MISSING_ANNUAL_RETURN"
  | "MULTIPLE_INCORPORATION"
  | "NEGATIVE_REVENUE"
  | "NORMALISED_DATE"
  | "PARTIAL_FIRST_YEAR"
  | "POSSIBLE_DUPLICATE"
  | "PROFIT_EXCEEDS_REVENUE"
  | "REJECTED_RECORD"
  | "REPAID_BEFORE_REGISTERED"
  | "REPAYMENT_WITHOUT_LOAN"
  | "RETURNS_CONFLICT"
  | "REVISED_ACCOUNTS"
  | "SUSPECT_SCALE"
  | "UNKNOWN_FIELD"
  | "UNKNOWN_FORM"
  | "UNREADABLE_ACCOUNTS"
  | "UNREADABLE_VERSION";

export type MetricReason =
  | "no_accounts"
  | "no_previous_year"
  | "previous_year_unavailable"
  | "current_year_suspect"
  | "previous_year_suspect"
  | "revenue_not_positive"
  | "base_not_positive"
  | "not_enough_years"
  | "large_change_between";

export type Caveat =
  | "previous_year_partial"
  | "suspect_figures"
  | "endpoints_only";

export type Metric =
  | { value: number; caveat?: Caveat }
  | { value: null; reason: MetricReason };

export type EventType =
  | "incorporation" | "accounts" | "annual_return" | "share_allotment"
  | "loan_registered" | "loan_repaid" | "director_left" | "director_joined" | "unrecognised";

export interface EventDetails {
  form?: string;
  directors?: string[];
  capitalInr?: number;
  revenueInr?: number;
  profitInr?: number;
  unit?: Unit;
  revised?: boolean;
  /** The accounts note exactly as filed. */
  note?: string;
  shareholders?: number;
  shares?: number;
  raisedInr?: number;
  lender?: string;
  amountInr?: number;
  name?: string;
}

export interface StoryEvent {
  id: string;
  type: EventType;
  /** Date the form was filed. The date the thing happened is not in the data. */
  filedOn: string;
  /** Chapter: the reporting year for accounts and returns, otherwise the year of filing. */
  fy: string;
  title: string;
  details: EventDetails;
  sourceRows: number[];
  issueIds: string[];
}

export interface Version {
  sourceId: string;
  filedOn: string;
  revenueInr: number;
  profitInr: number;
  reported: { revenue: string; profit: string; unit: Unit };
  revised: boolean;
  current: boolean;
}

export interface Accounts extends Omit<Version, "current"> {
  status: "ok" | "suspect";
}

export interface FiscalYear {
  /** "2023-24" means 1 April 2023 to 31 March 2024. */
  fy: string;
  /** "not_yet_expected": later than every accounts filing and annual return in the file. */
  accountsState: "reported" | "missing" | "conflict" | "unreadable" | "not_yet_expected";
  accounts: Accounts | null;
  /** Every accounts filing for this year, oldest first. */
  versions: Version[];
  metrics: { marginPct: Metric; revenueGrowthPct: Metric };
  shareholders: number | null;
  eventIds: string[];
  issueIds: string[];
}

export interface Issue {
  id: string;
  code: IssueCode;
  severity: "error" | "warning" | "info";
  message: string;
  sourceRows: number[];
}

export interface Rejected {
  index: number;
  id: string | null;
  reason: string;
}

export interface CompanyStory {
  schemaVersion: "1.0";
  source: { sha256: string; recordCount: number; disclaimer: string };
  company: { name: string };
  summary: { revenueCagrPct: Metric; cagrFrom: string | null; cagrTo: string | null };
  years: FiscalYear[];
  events: StoryEvent[];
  issues: Issue[];
  rejected: Rejected[];
}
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
  export function unlinkSync(p: string): void;
}
declare const process: { argv: string[]; exitCode: number; pid: number };
declare const console: { log(s: string): void; error(s: string): void };
declare class TextDecoder {
  constructor(label: "utf-8", options: { fatal: boolean });
  decode(input: Uint8Array): string;
}
```

### Tool result

```
/** Pure and deterministic: raw file text in, CompanyStory out. No clock, network or files. */
import { createIssueLog } from "./issues.ts";
import { cmp, reconcile } from "./reconcile.ts";
import { addTrends } from "./trends.ts";
import { InputError, LIMITS, readDocument, fyName, fyStart, type Row } from "./parse.ts";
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

export function buildStory(rawText: string, sha256: string): CompanyStory {
  const { name, disclaimer, filings } = readDocument(rawText);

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
  const directors = new Set(incorporated?.details.directors);
  const loanKey = (r: Row) => JSON.stringify([r.details.lender, r.details.amountInr]);
  const open = new Map<string, typeof rows>();
  const orphans: typeof rows = [];
  // Dates have no time of day, so a repayment is matched after every registration of the same date.
  const repayment = (r: Row) => Number(r.type === "loan_repaid");
  for (const r of [...rows].sort((a, b) => cmp(a.filedOn, b.filedOn) || repayment(a) - repayment(b))) {
    const on = { events: [r.id], years: [r.fy] };
    if (incorporated && r.filedOn < incorporated.filedOn) flag("BEFORE_INCORPORATION", "warning", r.id, `${r.id} is dated before the company was incorporated.`, r.rows, on);
    if (r.type === "loan_registered") {
      const queue = open.get(loanKey(r));
      if (queue) queue.push(r); else open.set(loanKey(r), [r]);
    }
    // In this order, only loans registered earlier or on the same day can match.
    if (r.type === "loan_repaid" && !open.get(loanKey(r))?.pop()) orphans.push(r);
    if (incorporated && (r.type === "director_left" || r.type === "director_joined")) {
      const person = r.details.name!;
      if (r.type === "director_left" && !directors.delete(person)) flag("DIRECTOR_NOT_LISTED", "warning", r.id, `${person} left but was not a listed director.`, r.rows, on);
      if (r.type === "director_joined") {
        if (directors.has(person)) flag("DIRECTOR_ALREADY_LISTED", "warning", r.id, `${person} joined but was already a director.`, r.rows, on);
        directors.add(person);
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
    else flag("REPAYMENT_WITHOUT_LOAN", "warning", r.id, `${r.id} repays a loan that is not registered in this file.`, r.rows, { events: [r.id], years: [r.fy] });
  }

  // 5. Years.
  // Years known only from rows that could not be used still count.
  const unusedYears = [...unused.unreadableAccounts, ...unused.conflictedAccounts.keys(), ...unused.returnYears];
  const starts = [...rows.map((r) => r.fy), ...unusedYears].map(fyStart);
  const years: FiscalYear[] = [];
  const first = starts.reduce((a, b) => Math.min(a, b), Infinity);
  const last = starts.reduce((a, b) => Math.max(a, b), -Infinity);
  const inYear = new Map<string, typeof rows>();
  for (const r of rows) {
    const list = inYear.get(r.fy);
    if (list) list.push(r); else inYear.set(r.fy, [r]);
  }
  const partialFy = incorporated && incorporated.filedOn.slice(5) !== "04-01" ? incorporated.fy : null;

  // Nothing is "missing" after the last accounts or annual return. With none at all, every year is expected.
  const periodic = [...rows.filter((r) => r.type === "accounts" || r.type === "annual_return").map((r) => r.fy), ...unusedYears];
  const lastExpected = periodic.length ? periodic.map(fyStart).reduce((a, b) => Math.max(a, b)) : last;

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
    if (accountsState === "unreadable") flag("UNREADABLE_ACCOUNTS", "error", fy, `FY${fy} accounts are in the file but could not be read.`, [], on);
    if (accountsState === "missing") flag("MISSING_ACCOUNTS", "warning", fy, `No accounts for FY${fy} in this file.`, [], on);
    if (unused.unreadableAccounts.has(fy) && (current !== null || accountsState === "conflict"))
      flag("UNREADABLE_VERSION", "warning", fy, current !== null
        ? `Another FY${fy} accounts row could not be read, so the figures shown may not be the latest.`
        : `Another FY${fy} accounts row could not be read.`, [], on);

    const returns = here.filter((r) => r.type === "annual_return");
    const holders = new Set(returns.map((r) => r.details.shareholders!));
    if (!returns.length && !unused.returnYears.has(fy) && start <= lastExpected) flag("MISSING_ANNUAL_RETURN", "info", fy, `No annual return for FY${fy} in this file.`, [], on);
    if (holders.size > 1) flag("RETURNS_CONFLICT", "warning", fy, `FY${fy} annual returns give different shareholder counts.`, returns.flatMap((r) => r.rows), { events: returns.map((r) => r.id), years: [fy] });
    if (fy === partialFy) flag("PARTIAL_FIRST_YEAR", "info", fy, `The company was incorporated on ${incorporated!.filedOn}, so FY${fy} is not a full year.`, incorporated!.rows, on);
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
    unreadableAccounts: Set<string>;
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
  const unreadableYears = new Set<string>();
  const unusedReturns = new Map<number, string>(); // rejected annual return rows: row -> year
  const conflictedReturns = new Set<string>();
  const byId = new Map<string, Row[]>();
  filings.forEach((r, index) => {
    if ("reason" in r) {
      rejected.push({ index, id: r.id, reason: r.reason });
      if (r.accountsFy) unreadableYears.add(r.accountsFy);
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
      unreadableAccounts: unreadableYears,
      conflictedAccounts: conflictedRows,
      returnYears: new Set([...unusedReturns.values(), ...conflictedReturns]),
    },
  };
}
```

### Tool result

```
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

/** Counts brackets outside strings, so the limit does not depend on how big this machine's stack is. */
function tooDeep(text: string): boolean {
  let depth = 0;
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === "[" || c === "{") { if (++depth > LIMITS.depth) return true; }
    else if (c === "]" || c === "}") depth--;
  }
  return false;
}

function parseJson(text: string): unknown {
  if (tooDeep(text)) throw new InputError(`The file is nested more than ${LIMITS.depth} levels deep.`);
  const reviver = (_key: string, value: unknown, context?: { source: string }) => {
    if (typeof value !== "number") return value;
    if (!context) throw new InputError("This Node version cannot read exact numbers. Use Node 24 or newer.");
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

// Control and text-direction characters can disguise what a reader sees.
const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u061c\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

function text(value: unknown, field: string, max: number, multiline = false): string {
  if (typeof value !== "string" || !value.trim()) throw new RowError(`${field} must be non-empty text`);
  if (value.length > max) throw new RowError(`${field} is longer than ${max} characters`);
  const checked = multiline ? value.replace(/[\t\r\n]/g, " ") : value;
  if (checked.search(HIDDEN) >= 0)
    throw new RowError(`${field} contains control characters`);
  return value;
}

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

function isoDate(value: unknown): { date: string; normalised: boolean } {
  const s = typeof value === "string" ? value : "";
  const indian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  const date = indian ? `${indian[3]}-${indian[2]}-${indian[1]}` : s;
  const ms = /^(19|20)\d{2}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== date)
    throw new RowError("filed must be a real date as YYYY-MM-DD or DD/MM/YYYY");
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
function fingerprintOf(raw: Obj, filedOn: string): string {
  return JSON.stringify({ ...raw, filed: filedOn }, (_key, v: unknown) => {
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

/** A reporting year that starts after the filing, or decades before it, is a typing mistake. */
function fitsFiling(fy: string, filed: unknown): boolean | null {
  let year: number;
  try {
    year = Number(isoDate(filed).date.slice(0, 4));
  } catch {
    return null; // nothing to check the year against; the date is refused on its own
  }
  const lag = year - fyStart(fy);
  return lag >= 0 && lag <= LIMITS.reportingLag;
}

function parseRow(raw: unknown, index: number): Row | { index: number; id: string | null; reason: string; accountsFy: string | null; returnFy: string | null; undated: boolean } {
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
    const fits = isReportingYear(year) ? fitsFiling(year, get(raw, "filed")) : false;
    if (isReportingYear(year) && fits !== false) {
      undated = fits === null;
      if (kind === "accounts") accountsFy = year;
      if (kind === "annual_return") returnFy = year;
    }
    id = text(get(raw, "id"), "id", LIMITS.id);
    const form = text(get(raw, "form"), "form", LIMITS.name);
    const known = FORMS.get(form);
    const type = known?.type ?? "unrecognised";
    const periodic = type === "accounts" || type === "annual_return";
    if (periodic) reportingYear(year);
    const { date: filedOn, normalised } = isoDate(get(raw, "filed"));
    if (periodic && !fitsFiling(year as string, filedOn)) throw new RowError("financial_year does not fit the filing date");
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
      id, type, filedOn, details, reported, index, dateNormalised: normalised, fingerprint: fingerprintOf(raw, filedOn),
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
  if (!dated.length) return filings;
  const from = Math.min(...dated) - 1;
  const to = Math.max(...dated) + 1;
  return filings.map((r) => {
    if (!("reason" in r) || !r.undated) return r;
    const start = fyStart((r.accountsFy ?? r.returnFy)!);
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
export function readDocument(rawText: string): Document {
  if (!rawText.trim()) throw new InputError("The input file is empty.");
  const doc = parseJson(rawText);
  if (!isObject(doc) || !Array.isArray(doc.filings)) throw new InputError('Expected an object with a "filings" list.');
  if (doc.filings.length > LIMITS.records) throw new InputError(`More than ${LIMITS.records} records.`);
  try {
    return {
      name: text(doc.company, "company", LIMITS.name),
      disclaimer: !isBlank(doc.note) ? text(doc.note, "note", LIMITS.note, true) : "",
      filings: dropStrayYears(doc.filings.map(parseRow)),
    };
  } catch (e) {
    if (e instanceof RowError) throw new InputError(e.message);
    throw e;
  }
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; npm run check 2>&1 | tail -12\ncat > /private/tmp/claude-501/s/657857206177/scratchpad/probe.ts <<'EOF'\nimport { buildStory } from \"/Users/[user]/filesure-company-story/src/story.ts\";\nconst run = (filings: unknown[]) => buildStory(JSON.stringify({ company: \"X\", filings }), \"0\".repeat(64));\nconst acc = (id: string, fy: string, filed: string, revenue: number, extra: object = {}) => ({ id, form: \"Accounts\", financial_year: fy, filed, unit: \"rupees\", revenue, profit: 1, ...extra });\nconst show = (name: string, s: ReturnType<typeof run>) => console.log(name, JSON.stringify({ sum: s.summary, years: s.years.map(y => [y.fy, y.accountsState]), issues: s.issues.map(i => i.id), rej: s.rejected }));\nshow(\"future-year\", run([acc(\"S1\", \"2020-21\", \"2020-01-15\", 100)]));\nshow(\"partial-jump\", run([{ id: \"S0\", form: \"Incorporation\", filed: \"2018-03-01\", directors: [\"A\"], capital_inr: 1 },\n  acc(\"S1\", \"2017-18\", \"2018-10-01\", 100), acc(\"S2\", \"2018-19\", \"2019-10-01\", 5000), acc(\"S3\", \"2019-20\", \"2020-10-01\", 6000), acc(\"S4\", \"2020-21\", \"2021-10-01\", 7000)]));\nshow(\"dup-revision\", run([acc(\"S1\", \"2020-21\", \"2021-10-01\", 100), acc(\"S2\", \"2020-21\", \"2021-12-01\", 120, { note: \"Revised\" }), acc(\"S3\", \"2020-21\", \"2021-12-01\", 120, { note: \"Revised\" })]));\nshow(\"space\", run([{ id: \"S1\", form: \"Loan registered\", filed: \"2020-01-01\", lender: \"Sample Bank\", amount_inr: 5 }, { id: \"S2\", form: \"Loan repaid\", filed: \"2021-01-01\", lender: \"Sample Bank \", amount_inr: 5 }]));\nEOF\nnode /private/tmp/claude-501/s/657857206177/scratchpad/probe.ts",
  "description": "Run checks and probe suspected edge cases"
}
```

### Tool result

```
✔ a suspect year does not hide a 10x jump between its neighbours (0.360959ms)
✔ a failed rename leaves no temp file (185.087584ms)
✔ a refused row that is not accounts or a return does not stop the build (0.574375ms)
✔ with no dated rows, an undated year makes no years (0.217042ms)
ℹ tests 64
ℹ suites 0
ℹ pass 64
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1232.051625
future-year {"sum":{"revenueCagrPct":{"value":null,"reason":"not_enough_years"},"cagrFrom":null,"cagrTo":null},"years":[["2020-21","reported"]],"issues":["FILED_BEFORE_YEAR_END:S1","MISSING_ANNUAL_RETURN:2020-21"],"rej":[]}
partial-jump {"sum":{"revenueCagrPct":{"value":null,"reason":"not_enough_years"},"cagrFrom":null,"cagrTo":null},"years":[["2017-18","reported"],["2018-19","reported"],["2019-20","reported"],["2020-21","reported"]],"issues":["LARGE_CHANGE:2018-19","MISSING_ANNUAL_RETURN:2017-18","MISSING_ANNUAL_RETURN:2018-19","MISSING_ANNUAL_RETURN:2019-20","MISSING_ANNUAL_RETURN:2020-21","PARTIAL_FIRST_YEAR:2017-18"],"rej":[]}
dup-revision {"sum":{"revenueCagrPct":{"value":null,"reason":"not_enough_years"},"cagrFrom":null,"cagrTo":null},"years":[["2020-21","conflict"]],"issues":["ACCOUNTS_CONFLICT:2020-21","MISSING_ANNUAL_RETURN:2020-21"],"rej":[]}
space {"sum":{"revenueCagrPct":{"value":null,"reason":"not_enough_years"},"cagrFrom":null,"cagrTo":null},"years":[["2019-20","missing"],["2020-21","missing"]],"issues":["MISSING_ACCOUNTS:2019-20","MISSING_ACCOUNTS:2020-21","MISSING_ANNUAL_RETURN:2019-20","MISSING_ANNUAL_RETURN:2020-21","REPAYMENT_WITHOUT_LOAN:S2"],"rej":[]}
```

## User

[Request interrupted by user]
