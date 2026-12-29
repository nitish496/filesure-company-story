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
| `LARGE_CHANGE` | Revenue 10x apart, or above zero in only one, between two years with good figures |
| `LATE_FILING` | Filed after 31 December following year end (not a legal test) |
| `MISSING_ACCOUNTS` | No accounts in this file |
| `MISSING_ANNUAL_RETURN` | No annual return in this file |
| `MULTIPLE_INCORPORATION` | More than one incorporation |
| `NEGATIVE_REVENUE` | Revenue below zero |
| `NORMALISED_DATE` | DD/MM/YYYY date converted |
| `PARTIAL_FIRST_YEAR` | The year taken to be the first may not be a full one |
| `POSSIBLE_DUPLICATE` | Same figures under different ids |
| `PROFIT_EXCEEDS_REVENUE` | Profit larger than revenue |
| `REJECTED_RECORD` | A row could not be used |
| `REPAID_BEFORE_REGISTERED` | Repayment dated before the loan |
| `REPAYMENT_WITHOUT_LOAN` | Repayment that matches no open loan in the file; `message` says why |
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
| `large_change_between` | A `LARGE_CHANGE` lies between the two end years of long-run growth |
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
