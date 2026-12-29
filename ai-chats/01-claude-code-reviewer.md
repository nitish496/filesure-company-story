# claude-code chat, started 2026-12-29 13:23 UTC

## User

You are an independent reviewer of a backend/data layer you did not build. Project: /Users/[user]/filesure-company-story (local git, no commits). READ-ONLY: do not edit, create or delete anything inside that folder; put any experiments in a copy under /private/tmp/claude-501/s/194022577353/scratchpad/review/. Do not publish, push, or contact outside services.

What was asked (FileSure AI Builder internship take-home, "A company's story"; backend only, frontend is a separate later phase): Input is ~/Downloads/filings.json, fictional data for an Indian company. The final dashboard tells the company's year-by-year story, charts revenue and profit, explains data-quality problems, works on mobile and desktop. Backend must: independently audit anomalies; be the simplest deterministic architecture with a typed data contract for a separate frontend; normalize units and dates; handle duplicate and revised filings; flag missing or suspicious records without inventing corrections; generate events in chronological order; calculate metrics accurately; handle empty, malformed and very long inputs; include original data, schema/types, normalization, validation, edge-case tests, documented interface with output example, reproducible setup, README, .gitignore; preserve raw evidence. No paid APIs or unnecessary services. Judged 35% AI steering, 20% architecture, 20% functionality, 15% presentation, 10% design.

Do this: (1) Audit the raw JSON yourself BEFORE reading the project's audit tests or README, then compare. (2) Review src/, schema/, test/, docs/INTERFACE.md, README.md and data/out/company-story.json for wrong numbers, wrong or misleading flags or wording, logic bugs (try adversarial inputs against a copy), contract gaps a frontend would hit, schema/types drift, doc claims that are not true, and over-engineering. (3) Run `npm run check` in your copy (copy node_modules too; no new installs).

Report only findings you have reproduced or can point to by file:line, ranked most severe first, each with the concrete input, what happens, what should happen, and a suggested fix. Separate real defects from matters of taste. Say what you checked and found fine, and what you could not check. Keep it under 700 words.

### Tool call: Bash

```json
{
  "command": "cat ~/Downloads/filings.json; echo; wc -c ~/Downloads/filings.json; cd /Users/[user]/filesure-company-story; git status --short -uall | grep -v node_modules"
}
```

### Tool result

```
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

    3164 /Users/[user]/Downloads/filings.json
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
?? src/node.d.ts
?? src/parse.ts
?? src/story.ts
?? src/types.ts
?? test/audit.test.ts
?? test/helpers.ts
?? test/input.test.ts
?? test/output.test.ts
?? tsconfig.json
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cmp data/raw/filings.json ~/Downloads/filings.json && echo same; cat src/parse.ts; "
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat src/story.ts"
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat src/types.ts src/build.ts src/node.d.ts package.json tsconfig.json .gitignore .gitattributes"
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat data/out/company-story.json"
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat schema/company-story.schema.json; cat docs/INTERFACE.md README.md ai-chats/README.md"
}
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; cat test/*.ts; R=/private/tmp/claude-501/s/194022577353/scratchpad/review; mkdir -p $R; cp -R . $R/copy; cd $R/copy; npm run check 2>&1 | tail -40; git -C /Users/[user]/filesure-company-story status --short | head -20"
}
```

### Tool result

```
{
  "schemaVersion": "1.0",
  "source": {
    "sha256": "ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c",
    "recordCount": 19,
    "disclaimer": "This company and every figure are made up."
  },
  "company": {
    "name": "Tarangini Packaging Private Limited"
  },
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
      "fy": "2016-17",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1014",
        "filedOn": "2017-10-28",
        "revenueInr": 1840000,
        "profitInr": -310000,
        "reported": {
          "revenue": "1840000",
          "profit": "-310000",
          "unit": "rupees"
        },
        "revised": false,
        "status": "ok"
      },
      "versions": [
        {
          "sourceId": "S1014",
          "filedOn": "2017-10-28",
          "revenueInr": 1840000,
          "profitInr": -310000,
          "reported": {
            "revenue": "1840000",
            "profit": "-310000",
            "unit": "rupees"
          },
          "revised": false,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": -16.85
        },
        "revenueGrowthPct": {
          "value": null,
          "reason": "no_previous_year"
        }
      },
      "shareholders": 2,
      "eventIds": [
        "S1001",
        "S1014",
        "S1015"
      ],
      "issueIds": [
        "PARTIAL_FIRST_YEAR:2016-17"
      ]
    },
    {
      "fy": "2017-18",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1042",
        "filedOn": "2018-10-30",
        "revenueInr": 9640000,
        "profitInr": 410000,
        "reported": {
          "revenue": "96.4",
          "profit": "4.1",
          "unit": "lakhs"
        },
        "revised": false,
        "status": "ok"
      },
      "versions": [
        {
          "sourceId": "S1042",
          "filedOn": "2018-10-30",
          "revenueInr": 9640000,
          "profitInr": 410000,
          "reported": {
            "revenue": "96.4",
            "profit": "4.1",
            "unit": "lakhs"
          },
          "revised": false,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": 4.25
        },
        "revenueGrowthPct": {
          "value": 423.91,
          "caveat": "previous_year_partial"
        }
      },
      "shareholders": 2,
      "eventIds": [
        "S1042",
        "S1043"
      ],
      "issueIds": []
    },
    {
      "fy": "2018-19",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1081",
        "filedOn": "2019-10-29",
        "revenueInr": 21470000,
        "profitInr": 1820000,
        "reported": {
          "revenue": "214.7",
          "profit": "18.2",
          "unit": "lakhs"
        },
        "revised": false,
        "status": "ok"
      },
      "versions": [
        {
          "sourceId": "S1081",
          "filedOn": "2019-10-29",
          "revenueInr": 21470000,
          "profitInr": 1820000,
          "reported": {
            "revenue": "214.7",
            "profit": "18.2",
            "unit": "lakhs"
          },
          "revised": false,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": 8.48
        },
        "revenueGrowthPct": {
          "value": 122.72
        }
      },
      "shareholders": null,
      "eventIds": [
        "S1077",
        "S1081"
      ],
      "issueIds": [
        "DUPLICATE_RECORD:S1081",
        "MISSING_ANNUAL_RETURN:2018-19",
        "NORMALISED_DATE:S1081"
      ]
    },
    {
      "fy": "2019-20",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1129",
        "filedOn": "2021-01-12",
        "revenueInr": 19830000,
        "profitInr": -2260000,
        "reported": {
          "revenue": "198.3",
          "profit": "-22.6",
          "unit": "lakhs"
        },
        "revised": false,
        "status": "ok"
      },
      "versions": [
        {
          "sourceId": "S1129",
          "filedOn": "2021-01-12",
          "revenueInr": 19830000,
          "profitInr": -2260000,
          "reported": {
            "revenue": "198.3",
            "profit": "-22.6",
            "unit": "lakhs"
          },
          "revised": false,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": -11.4
        },
        "revenueGrowthPct": {
          "value": -7.64
        }
      },
      "shareholders": null,
      "eventIds": [
        "S1190",
        "S1102",
        "S1129"
      ],
      "issueIds": [
        "LATE_FILING:2019-20",
        "MISSING_ANNUAL_RETURN:2019-20",
        "REPAID_BEFORE_REGISTERED:S1190"
      ]
    },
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
      "fy": "2021-22",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1171",
        "filedOn": "2022-12-15",
        "revenueInr": 41290000,
        "profitInr": 2980000,
        "reported": {
          "revenue": "412.9",
          "profit": "29.8",
          "unit": "lakhs"
        },
        "revised": true,
        "status": "ok"
      },
      "versions": [
        {
          "sourceId": "S1166",
          "filedOn": "2022-10-27",
          "revenueInr": 40290000,
          "profitInr": 3150000,
          "reported": {
            "revenue": "402.9",
            "profit": "31.5",
            "unit": "lakhs"
          },
          "revised": false,
          "current": false
        },
        {
          "sourceId": "S1171",
          "filedOn": "2022-12-15",
          "revenueInr": 41290000,
          "profitInr": 2980000,
          "reported": {
            "revenue": "412.9",
            "profit": "29.8",
            "unit": "lakhs"
          },
          "revised": true,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": 7.22
        },
        "revenueGrowthPct": {
          "value": null,
          "reason": "previous_year_unavailable"
        }
      },
      "shareholders": null,
      "eventIds": [
        "S1166",
        "S1171"
      ],
      "issueIds": [
        "MISSING_ANNUAL_RETURN:2021-22",
        "REVISED_ACCOUNTS:2021-22"
      ]
    },
    {
      "fy": "2022-23",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1204",
        "filedOn": "2023-10-29",
        "revenueInr": 63800000,
        "profitInr": 5400000,
        "reported": {
          "revenue": "6.38",
          "profit": "0.54",
          "unit": "crores"
        },
        "revised": false,
        "status": "ok"
      },
      "versions": [
        {
          "sourceId": "S1204",
          "filedOn": "2023-10-29",
          "revenueInr": 63800000,
          "profitInr": 5400000,
          "reported": {
            "revenue": "6.38",
            "profit": "0.54",
            "unit": "crores"
          },
          "revised": false,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": 8.46
        },
        "revenueGrowthPct": {
          "value": 54.52
        }
      },
      "shareholders": 5,
      "eventIds": [
        "S1204",
        "S1205"
      ],
      "issueIds": []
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
    },
    {
      "fy": "2024-25",
      "accountsState": "reported",
      "accounts": {
        "sourceId": "S1266",
        "filedOn": "2025-10-30",
        "revenueInr": 112460000,
        "profitInr": 10230000,
        "reported": {
          "revenue": "1124.6",
          "profit": "102.3",
          "unit": "lakhs"
        },
        "revised": false,
        "status": "ok"
      },
      "versions": [
        {
          "sourceId": "S1266",
          "filedOn": "2025-10-30",
          "revenueInr": 112460000,
          "profitInr": 10230000,
          "reported": {
            "revenue": "1124.6",
            "profit": "102.3",
            "unit": "lakhs"
          },
          "revised": false,
          "current": true
        }
      ],
      "metrics": {
        "marginPct": {
          "value": 9.1
        },
        "revenueGrowthPct": {
          "value": null,
          "reason": "previous_year_suspect"
        }
      },
      "shareholders": null,
      "eventIds": [
        "S1266"
      ],
      "issueIds": [
        "MISSING_ANNUAL_RETURN:2024-25"
      ]
    }
  ],
  "events": [
    {
      "id": "S1001",
      "type": "incorporation",
      "filedOn": "2016-07-11",
      "fy": "2016-17",
      "title": "Company incorporated",
      "details": {
        "directors": [
          "Meera Joshi",
          "Arvind Rao"
        ],
        "capitalInr": 100000
      },
      "sourceRows": [
        0
      ],
      "issueIds": []
    },
    {
      "id": "S1014",
      "type": "accounts",
      "filedOn": "2017-10-28",
      "fy": "2016-17",
      "title": "Accounts for FY2016-17",
      "details": {
        "unit": "rupees",
        "revenueInr": 1840000,
        "profitInr": -310000,
        "revised": false
      },
      "sourceRows": [
        1
      ],
      "issueIds": []
    },
    {
      "id": "S1015",
      "type": "annual_return",
      "filedOn": "2017-11-26",
      "fy": "2016-17",
      "title": "Annual return for FY2016-17",
      "details": {
        "shareholders": 2
      },
      "sourceRows": [
        2
      ],
      "issueIds": []
    },
    {
      "id": "S1042",
      "type": "accounts",
      "filedOn": "2018-10-30",
      "fy": "2017-18",
      "title": "Accounts for FY2017-18",
      "details": {
        "unit": "lakhs",
        "revenueInr": 9640000,
        "profitInr": 410000,
        "revised": false
      },
      "sourceRows": [
        3
      ],
      "issueIds": []
    },
    {
      "id": "S1043",
      "type": "annual_return",
      "filedOn": "2018-11-29",
      "fy": "2017-18",
      "title": "Annual return for FY2017-18",
      "details": {
        "shareholders": 2
      },
      "sourceRows": [
        4
      ],
      "issueIds": []
    },
    {
      "id": "S1077",
      "type": "share_allotment",
      "filedOn": "2019-02-15",
      "fy": "2018-19",
      "title": "Shares allotted",
      "details": {
        "shares": 15000,
        "raisedInr": 4500000
      },
      "sourceRows": [
        5
      ],
      "issueIds": []
    },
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
    },
    {
      "id": "S1081",
      "type": "accounts",
      "filedOn": "2019-10-29",
      "fy": "2018-19",
      "title": "Accounts for FY2018-19",
      "details": {
        "unit": "lakhs",
        "revenueInr": 21470000,
        "profitInr": 1820000,
        "revised": false
      },
      "sourceRows": [
        6,
        7
      ],
      "issueIds": [
        "DUPLICATE_RECORD:S1081",
        "NORMALISED_DATE:S1081"
      ]
    },
    {
      "id": "S1102",
      "type": "loan_registered",
      "filedOn": "2020-01-20",
      "fy": "2019-20",
      "title": "Loan registered: Sample Bank",
      "details": {
        "lender": "Sample Bank",
        "amountInr": 12000000
      },
      "sourceRows": [
        8
      ],
      "issueIds": [
        "REPAID_BEFORE_REGISTERED:S1190"
      ]
    },
    {
      "id": "S1130",
      "type": "director_left",
      "filedOn": "2020-12-02",
      "fy": "2020-21",
      "title": "Director left: Arvind Rao",
      "details": {
        "name": "Arvind Rao"
      },
      "sourceRows": [
        10
      ],
      "issueIds": [
        "ID_DATE_ORDER:S1130"
      ]
    },
    {
      "id": "S1131",
      "type": "director_joined",
      "filedOn": "2020-12-02",
      "fy": "2020-21",
      "title": "Director joined: Farah Khan",
      "details": {
        "name": "Farah Khan"
      },
      "sourceRows": [
        11
      ],
      "issueIds": []
    },
    {
      "id": "S1129",
      "type": "accounts",
      "filedOn": "2021-01-12",
      "fy": "2019-20",
      "title": "Accounts for FY2019-20",
      "details": {
        "unit": "lakhs",
        "revenueInr": 19830000,
        "profitInr": -2260000,
        "revised": false
      },
      "sourceRows": [
        9
      ],
      "issueIds": [
        "LATE_FILING:2019-20"
      ]
    },
    {
      "id": "S1166",
      "type": "accounts",
      "filedOn": "2022-10-27",
      "fy": "2021-22",
      "title": "Accounts for FY2021-22",
      "details": {
        "unit": "lakhs",
        "revenueInr": 40290000,
        "profitInr": 3150000,
        "revised": false
      },
      "sourceRows": [
        12
      ],
      "issueIds": [
        "REVISED_ACCOUNTS:2021-22"
      ]
    },
    {
      "id": "S1171",
      "type": "accounts",
      "filedOn": "2022-12-15",
      "fy": "2021-22",
      "title": "Revised accounts for FY2021-22",
      "details": {
        "unit": "lakhs",
        "revenueInr": 41290000,
        "profitInr": 2980000,
        "revised": true
      },
      "sourceRows": [
        13
      ],
      "issueIds": [
        "REVISED_ACCOUNTS:2021-22"
      ]
    },
    {
      "id": "S1204",
      "type": "accounts",
      "filedOn": "2023-10-29",
      "fy": "2022-23",
      "title": "Accounts for FY2022-23",
      "details": {
        "unit": "crores",
        "revenueInr": 63800000,
        "profitInr": 5400000,
        "revised": false
      },
      "sourceRows": [
        15
      ],
      "issueIds": []
    },
    {
      "id": "S1205",
      "type": "annual_return",
      "filedOn": "2023-11-28",
      "fy": "2022-23",
      "title": "Annual return for FY2022-23",
      "details": {
        "shareholders": 5
      },
      "sourceRows": [
        16
      ],
      "issueIds": []
    },
    {
      "id": "S1239",
      "type": "accounts",
      "filedOn": "2024-10-30",
      "fy": "2023-24",
      "title": "Accounts for FY2023-24",
      "details": {
        "unit": "lakhs",
        "revenueInr": 891000,
        "profitInr": 77000,
        "revised": false
      },
      "sourceRows": [
        17
      ],
      "issueIds": [
        "SUSPECT_SCALE:2023-24"
      ]
    },
    {
      "id": "S1266",
      "type": "accounts",
      "filedOn": "2025-10-30",
      "fy": "2024-25",
      "title": "Accounts for FY2024-25",
      "details": {
        "unit": "lakhs",
        "revenueInr": 112460000,
        "profitInr": 10230000,
        "revised": false
      },
      "sourceRows": [
        18
      ],
      "issueIds": []
    }
  ],
  "issues": [
    {
      "id": "DUPLICATE_RECORD:S1081",
      "code": "DUPLICATE_RECORD",
      "severity": "info",
      "message": "S1081 appears 2 times with the same content. Counted once.",
      "sourceRows": [
        6,
        7
      ]
    },
    {
      "id": "ID_DATE_ORDER:S1130",
      "code": "ID_DATE_ORDER",
      "severity": "info",
      "message": "S1130 is dated 2020-12-02, earlier than S1129 (2021-01-12).",
      "sourceRows": [
        10
      ]
    },
    {
      "id": "ID_DATE_ORDER:S1190",
      "code": "ID_DATE_ORDER",
      "severity": "info",
      "message": "S1190 is dated 2019-06-30, earlier than S1171 (2022-12-15).",
      "sourceRows": [
        14
      ]
    },
    {
      "id": "LATE_FILING:2019-20",
      "code": "LATE_FILING",
      "severity": "info",
      "message": "FY2019-20 accounts were filed on 2021-01-12, more than nine months after year end.",
      "sourceRows": [
        9
      ]
    },
    {
      "id": "MISSING_ACCOUNTS:2020-21",
      "code": "MISSING_ACCOUNTS",
      "severity": "warning",
      "message": "No accounts for FY2020-21 in this file.",
      "sourceRows": []
    },
    {
      "id": "MISSING_ANNUAL_RETURN:2018-19",
      "code": "MISSING_ANNUAL_RETURN",
      "severity": "info",
      "message": "No annual return for FY2018-19 in this file.",
      "sourceRows": []
    },
    {
      "id": "MISSING_ANNUAL_RETURN:2019-20",
      "code": "MISSING_ANNUAL_RETURN",
      "severity": "info",
      "message": "No annual return for FY2019-20 in this file.",
      "sourceRows": []
    },
    {
      "id": "MISSING_ANNUAL_RETURN:2020-21",
      "code": "MISSING_ANNUAL_RETURN",
      "severity": "info",
      "message": "No annual return for FY2020-21 in this file.",
      "sourceRows": []
    },
    {
      "id": "MISSING_ANNUAL_RETURN:2021-22",
      "code": "MISSING_ANNUAL_RETURN",
      "severity": "info",
      "message": "No annual return for FY2021-22 in this file.",
      "sourceRows": []
    },
    {
      "id": "MISSING_ANNUAL_RETURN:2023-24",
      "code": "MISSING_ANNUAL_RETURN",
      "severity": "info",
      "message": "No annual return for FY2023-24 in this file.",
      "sourceRows": []
    },
    {
      "id": "MISSING_ANNUAL_RETURN:2024-25",
      "code": "MISSING_ANNUAL_RETURN",
      "severity": "info",
      "message": "No annual return for FY2024-25 in this file.",
      "sourceRows": []
    },
    {
      "id": "NORMALISED_DATE:S1081",
      "code": "NORMALISED_DATE",
      "severity": "info",
      "message": "S1081 used a DD/MM/YYYY date, read as 2019-10-29.",
      "sourceRows": [
        6,
        7
      ]
    },
    {
      "id": "PARTIAL_FIRST_YEAR:2016-17",
      "code": "PARTIAL_FIRST_YEAR",
      "severity": "info",
      "message": "The company was incorporated on 2016-07-11, so FY2016-17 is not a full year.",
      "sourceRows": [
        0
      ]
    },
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
      "id": "REVISED_ACCOUNTS:2021-22",
      "code": "REVISED_ACCOUNTS",
      "severity": "info",
      "message": "FY2021-22 accounts were revised in S1171. The revised figures are used; earlier ones are kept.",
      "sourceRows": [
        12,
        13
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
  ],
  "rejected": []
}
```

### Tool result

```
/** The contract the frontend consumes: data/out/company-story.json. Money is whole rupees. */
export type Unit = "rupees" | "lakhs" | "crores";

export type Metric =
  | { value: number; caveat?: string }
  | { value: null; reason: string };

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
  accountsState: "reported" | "missing" | "conflict" | "unreadable";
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
  code: string;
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
/** Command line: node src/build.ts <input.json> <output.json> */
import { createHash } from "node:crypto";
import { readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildStory, InputError, LIMITS } from "./story.ts";

const [input, output] = process.argv.slice(2);
try {
  if (!input || !output) throw new InputError("Usage: node src/build.ts <input.json> <output.json>");
  if (resolve(input) === resolve(output)) throw new InputError("Input and output must be different files.");
  const info = statSync(input);
  if (!info.isFile()) throw new InputError("The input is not a regular file.");
  if (info.size > LIMITS.bytes) throw new InputError(`The input is larger than ${LIMITS.bytes} bytes.`);
  const bytes = readFileSync(input);
  let content: string;
  try {
    content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new InputError("The input is not valid UTF-8.");
  }
  const story = buildStory(content, createHash("sha256").update(bytes).digest("hex"));
  // Write then rename, so a failure never leaves half a file.
  writeFileSync(`${output}.tmp`, JSON.stringify(story, null, 2) + "\n");
  renameSync(`${output}.tmp`, output);
  console.log(`${story.events.length} events, ${story.years.length} years, ${story.issues.length} issues, ${story.rejected.length} rejected -> ${output}`);
} catch (e) {
  console.error(`Build stopped: ${(e as Error).message}`);
  process.exitCode = 1;
}
/** Only the Node APIs build.ts uses, so no extra type package is needed. */
declare module "node:crypto" {
  export function createHash(a: "sha256"): { update(d: Uint8Array): { digest(e: "hex"): string } };
}
declare module "node:fs" {
  export function readFileSync(p: string): Uint8Array;
  export function statSync(p: string): { size: number; isFile(): boolean };
  export function writeFileSync(p: string, data: string): void;
  export function renameSync(from: string, to: string): void;
}
declare module "node:path" {
  export function resolve(p: string): string;
}
declare const process: { argv: string[]; exitCode: number };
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
```

### Tool result

```
/** Pure and deterministic: raw file text in, CompanyStory out. No clock, network or files. */
import { InputError, LIMITS, parseJson, parseRow, isObject, text, fyName, fyStart, type Row } from "./parse.ts";
import type { CompanyStory, EventType, FiscalYear, Issue, Metric, Rejected, StoryEvent, Version } from "./types.ts";

export { InputError, LIMITS };

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const byFiling = (a: Row, b: Row) => cmp(a.filedOn, b.filedOn) || cmp(a.id, b.id) || a.index - b.index;

/** num/den as a percentage, 2 places, halves rounded away from zero, without float error. */
function percent(num: number, den: number): number {
  const n = BigInt(num) * 10000n;
  const d = BigInt(den);
  const q = ((n < 0n ? -n : n) * 2n + d) / (d * 2n);
  return (Number(n < 0n ? -q : q) / 100) + 0;
}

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
  if (!rawText.trim()) throw new InputError("The input file is empty.");
  const doc = parseJson(rawText);
  if (!isObject(doc) || !Array.isArray(doc.filings)) throw new InputError('Expected an object with a "filings" list.');
  if (doc.filings.length > LIMITS.records) throw new InputError(`More than ${LIMITS.records} records.`);
  let name: string;
  let disclaimer = "";
  try {
    name = text(doc.company, "company", LIMITS.name);
    if (doc.note != null) disclaimer = text(doc.note, "note", LIMITS.note, true);
  } catch (e) {
    throw new InputError((e as Error).message);
  }

  const issues: Issue[] = [];
  const issueIds = new Set<string>();
  const eventRefs = new Map<string, Set<string>>();
  const yearRefs = new Map<string, Set<string>>();
  const push = (map: Map<string, Set<string>>, key: string, value: string) =>
    map.set(key, (map.get(key) ?? new Set<string>()).add(value));
  function flag(code: string, severity: Issue["severity"], key: string, message: string,
    sourceRows: number[], on: { events?: string[]; years?: string[] } = {}) {
    let id = `${code}:${key}`;
    for (let n = 2; issueIds.has(id); n++) id = `${code}:${key}:${n}`;
    issueIds.add(id);
    issues.push({ id, code, severity, message, sourceRows });
    for (const e of on.events ?? []) push(eventRefs, e, id);
    for (const y of on.years ?? []) push(yearRefs, y, id);
  }

  // 1. Parse rows.
  const rejected: Rejected[] = [];
  const unreadableYears = new Set<string>();
  const byId = new Map<string, Row[]>();
  doc.filings.forEach((raw: unknown, index: number) => {
    const r = parseRow(raw, index);
    if ("reason" in r) {
      rejected.push({ index, id: r.id, reason: r.reason });
      if (r.accountsFy) unreadableYears.add(r.accountsFy);
    } else {
      const group = byId.get(r.id);
      if (group) group.push(r); else byId.set(r.id, [r]);
    }
  });

  // 2. Same id: identical rows collapse; differing rows are trusted by neither.
  const rows: (Row & { rows: number[] })[] = [];
  const conflictedYears = new Set<string>();
  for (const [id, group] of byId) {
    const content = (r: Row) => JSON.stringify([r.type, r.filedOn, r.fy, r.details]);
    const first = group[0]!;
    if (group.every((r) => content(r) === content(first))) {
      const indexes = group.map((r) => r.index);
      rows.push({ ...first, rows: indexes, dateNormalised: group.some((r) => r.dateNormalised) });
      if (group.length > 1) flag("DUPLICATE_RECORD", "info", id, `${id} appears ${group.length} times with the same content. Counted once.`, indexes, { events: [id], years: [first.fy] });
    } else {
      for (const r of group) {
        rejected.push({ index: r.index, id, reason: "same id has different content" });
        if (r.type === "accounts") conflictedYears.add(r.fy);
      }
      flag("CONFLICTING_ID", "error", id, `${id} appears with different content. None of its rows are used.`, group.map((r) => r.index), { years: group.map((r) => r.fy) });
    }
  }
  rows.sort(byFiling);
  rejected.sort((a, b) => a.index - b.index);
  for (const r of rejected) flag("REJECTED_RECORD", "error", `row${r.index}`, `Row ${r.index} was not used: ${r.reason}.`, [r.index]);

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
  for (const r of rows) {
    const on = { events: [r.id], years: [r.fy] };
    if (incorporated && r.filedOn < incorporated.filedOn) flag("BEFORE_INCORPORATION", "warning", r.id, `${r.id} is dated before the company was incorporated.`, r.rows, on);
    if (r.type === "loan_registered") {
      const queue = open.get(loanKey(r));
      if (queue) queue.push(r); else open.set(loanKey(r), [r]);
    }
    // Rows are in date order, so only loans registered earlier (or the same day, lower id) can match.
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
  const starts = [...rows.map((r) => r.fy), ...unreadableYears, ...conflictedYears].map(fyStart);
  const years: FiscalYear[] = [];
  const first = starts.reduce((a, b) => Math.min(a, b), Infinity);
  const last = starts.reduce((a, b) => Math.max(a, b), -Infinity);
  const inYear = new Map<string, typeof rows>();
  for (const r of rows) {
    const list = inYear.get(r.fy);
    if (list) list.push(r); else inYear.set(r.fy, [r]);
  }
  const partialFy = incorporated && incorporated.filedOn.slice(5) !== "04-01" ? incorporated.fy : null;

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
    if (latest && !conflictedYears.has(fy)) {
      const supersedes = latest.details.revised && filings.slice(0, -1).every((r) => r.filedOn < latest.filedOn);
      if (filings.length === 1) current = 0;
      else if (filings.every(same)) {
        current = 0;
        flag("POSSIBLE_DUPLICATE", "warning", fy, `FY${fy} has ${filings.length} filings with the same figures under different ids.`, filings.flatMap((r) => r.rows), { events: filings.map((r) => r.id), years: [fy] });
      } else if (supersedes) {
        current = filings.length - 1;
        flag("REVISED_ACCOUNTS", "info", fy, `FY${fy} accounts were revised in ${latest.id}. The revised figures are used; earlier ones are kept.`, filings.flatMap((r) => r.rows), { events: filings.map((r) => r.id), years: [fy] });
      }
    }
    if (current !== null) versions[current]!.current = true;

    const conflict = conflictedYears.has(fy) || (filings.length > 0 && current === null);
    const accountsState: FiscalYear["accountsState"] =
      conflict ? "conflict" : current !== null ? "reported" : unreadableYears.has(fy) ? "unreadable" : "missing";
    if (accountsState === "conflict") flag("ACCOUNTS_CONFLICT", "error", fy, `FY${fy} has accounts that disagree with no clear revision. No figure is used.`, filings.flatMap((r) => r.rows), { events: filings.map((r) => r.id), years: [fy] });
    if (accountsState === "unreadable") flag("UNREADABLE_ACCOUNTS", "error", fy, `FY${fy} accounts are in the file but could not be read.`, [], on);
    if (accountsState === "missing") flag("MISSING_ACCOUNTS", "warning", fy, `No accounts for FY${fy} in this file.`, [], on);
    if (accountsState !== "missing" && unreadableYears.has(fy) && current !== null)
      flag("UNREADABLE_VERSION", "warning", fy, `Another FY${fy} accounts row could not be read, so the figures shown may not be the latest.`, [], on);

    const returns = here.filter((r) => r.type === "annual_return");
    const holders = new Set(returns.map((r) => r.details.shareholders!));
    if (!returns.length) flag("MISSING_ANNUAL_RETURN", "info", fy, `No annual return for FY${fy} in this file.`, [], on);
    if (holders.size > 1) flag("RETURNS_CONFLICT", "warning", fy, `FY${fy} annual returns give different shareholder counts.`, returns.flatMap((r) => r.rows), { events: returns.map((r) => r.id), years: [fy] });
    if (fy === partialFy) flag("PARTIAL_FIRST_YEAR", "info", fy, `The company was incorporated on ${incorporated!.filedOn}, so FY${fy} is not a full year.`, incorporated!.rows, on);
    const original = filings[0];
    if (original && original.filedOn > `${start + 1}-12-31`)
      flag("LATE_FILING", "info", fy, `FY${fy} accounts were filed on ${original.filedOn}, more than nine months after year end.`, original.rows, { events: [original.id], years: [fy] });

    let accounts: FiscalYear["accounts"] = null;
    if (current !== null) {
      const { current: _, ...v } = versions[current]!;
      accounts = { ...v, status: "ok" };
      if (v.revenueInr < 0) flag("NEGATIVE_REVENUE", "warning", fy, `FY${fy} revenue is negative as filed.`, filings[current]!.rows, { events: [v.sourceId], years: [fy] });
    }
    years.push({
      fy, accountsState, accounts, versions,
      metrics: { marginPct: { value: null, reason: "no_accounts" }, revenueGrowthPct: { value: null, reason: "no_accounts" } },
      shareholders: holders.size === 1 ? [...holders][0]! : null,
      eventIds: here.map((r) => r.id), issueIds: [],
    });
  }

  // 6. Suspect values: 10x or more away from both neighbouring years, in the same direction.
  const rev = (i: number) => years[i]?.accounts?.revenueInr ?? 0;
  const tenTimes = (a: number, b: number) => BigInt(a) >= BigInt(b) * 10n;
  const sourceRowsOf = (y: FiscalYear) => rows.find((r) => r.id === y.accounts!.sourceId)!.rows;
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
  years.forEach((y, i) => {
    const [a, b] = [rev(i - 1), rev(i)];
    if (a > 0 && b > 0 && !suspects.has(i) && !suspects.has(i - 1) && (tenTimes(a, b) || tenTimes(b, a)))
      flag("LARGE_CHANGE", "warning", y.fy, `FY${y.fy} revenue changed at least 10 times from the year before.`, sourceRowsOf(y), { years: [y.fy] });
  });

  // 7. Metrics.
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

  // Long-run growth: first full good year to the latest good year. Says nothing about the years between.
  const usable = years.filter((y) => y.fy !== partialFy && y.accounts?.status === "ok" && y.accounts.revenueInr > 0);
  const from = usable[0];
  const to = usable.at(-1);
  const span = from && to ? fyStart(to.fy) - fyStart(from.fy) : 0;
  const summary: CompanyStory["summary"] = span >= 2
    ? {
        revenueCagrPct: { value: Math.round(((to!.accounts!.revenueInr / from!.accounts!.revenueInr) ** (1 / span) - 1) * 10000) / 100, caveat: "endpoints_only" },
        cagrFrom: from!.fy, cagrTo: to!.fy,
      }
    : { revenueCagrPct: { value: null, reason: "not_enough_years" }, cagrFrom: null, cagrTo: null };

  const events: StoryEvent[] = rows.map((r) => ({
    id: r.id, type: r.type, filedOn: r.filedOn, fy: r.fy, title: TITLES[r.type](r),
    details: r.details, sourceRows: r.rows, issueIds: [...(eventRefs.get(r.id) ?? [])].sort(),
  }));
  for (const y of years) y.issueIds = [...(yearRefs.get(y.fy) ?? [])].sort();
  issues.sort((a, b) => cmp(a.id, b.id));

  return {
    schemaVersion: "1.0",
    source: { sha256, recordCount: doc.filings.length, disclaimer },
    company: { name },
    summary, years, events, issues, rejected,
  };
}
```

### Tool result

```
same
/** Trust boundary: turns one untrusted raw row into a typed record, or says why not. */
import type { EventDetails, EventType, Unit } from "./types.ts";

export class InputError extends Error {}
class RowError extends Error {}

export const LIMITS = { bytes: 5 * 1024 * 1024, records: 10_000, name: 200, note: 2000, id: 64, directors: 100 };

/** A JSON number kept as its original text, so money never passes through floating point. */
class NumberText {
  readonly source: string;
  constructor(source: string) { this.source = source; }
}

export function parseJson(text: string): unknown {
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

export type Obj = Record<string, unknown>;
export const isObject = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v) && !(v instanceof NumberText);
const get = (o: Obj, k: string): unknown => (Object.hasOwn(o, k) ? o[k] : undefined);

// Control and text-direction characters can disguise what a reader sees.
const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

export function text(value: unknown, field: string, max: number, multiline = false): string {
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

export function isoDate(value: unknown): { date: string; normalised: boolean } {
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
export const fyOfDate = (date: string) => fyName(Number(date.slice(0, 4)) - (date.slice(5, 7) < "04" ? 1 : 0));

function reportingYear(value: unknown): string {
  if (typeof value !== "string" || !/^(19|20)\d{2}-\d{2}$/.test(value) || fyName(fyStart(value)) !== value)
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

export interface Row {
  id: string;
  type: EventType;
  filedOn: string;
  fy: string;
  details: EventDetails;
  reported?: { revenue: string; profit: string; unit: Unit };
  index: number;
  dateNormalised: boolean;
  unknownFields: string[];
  ignoredYear: boolean;
}

export function parseRow(raw: unknown, index: number): Row | { index: number; id: string | null; reason: string; accountsFy: string | null } {
  let id: string | null = null;
  let accountsFy: string | null = null;
  try {
    if (!isObject(raw)) throw new RowError("record is not an object");
    id = text(get(raw, "id"), "id", LIMITS.id);
    const form = text(get(raw, "form"), "form", LIMITS.name);
    const known = FORMS.get(form);
    const type = known?.type ?? "unrecognised";
    const periodic = type === "accounts" || type === "annual_return";
    const year = get(raw, "financial_year");
    if (periodic) {
      const fy = reportingYear(year);
      if (type === "accounts") accountsFy = fy;
    }
    const { date: filedOn, normalised } = isoDate(get(raw, "filed"));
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
      details.revised = note != null && /^\s*revised\b/i.test(text(note, "note", LIMITS.note, true));
      reported = { revenue: (get(raw, "revenue") as NumberText).source, profit: (get(raw, "profit") as NumberText).source, unit };
    } else if (type === "annual_return") {
      details.shareholders = count(get(raw, "shareholders"), "shareholders");
    } else if (type === "share_allotment") {
      details.shares = count(get(raw, "shares"), "shares");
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
      id, type, filedOn, details, reported, index, dateNormalised: normalised,
      fy: periodic ? (year as string) : fyOfDate(filedOn),
      unknownFields: Object.keys(raw).filter((k) => !allowed.includes(k)).slice(0, 10).map((k) => k.slice(0, 40).replace(HIDDEN, "?")),
      ignoredYear: !periodic && year != null,
    };
  } catch (e) {
    if (!(e instanceof RowError)) throw e;
    return { index, id, reason: e.message, accountsFy };
  }
}
```

### Tool result

````
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "CompanyStory",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schemaVersion",
    "source",
    "company",
    "summary",
    "years",
    "events",
    "issues",
    "rejected"
  ],
  "properties": {
    "schemaVersion": {
      "const": "1.0"
    },
    "source": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "sha256",
        "recordCount",
        "disclaimer"
      ],
      "properties": {
        "sha256": {
          "type": "string",
          "pattern": "^[0-9a-f]{64}$"
        },
        "recordCount": {
          "type": "integer"
        },
        "disclaimer": {
          "type": "string"
        }
      }
    },
    "company": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "name"
      ],
      "properties": {
        "name": {
          "type": "string"
        }
      }
    },
    "summary": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "revenueCagrPct",
        "cagrFrom",
        "cagrTo"
      ],
      "properties": {
        "revenueCagrPct": {
          "$ref": "#/$defs/metric"
        },
        "cagrFrom": {
          "type": [
            "string",
            "null"
          ]
        },
        "cagrTo": {
          "type": [
            "string",
            "null"
          ]
        }
      }
    },
    "years": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/year"
      }
    },
    "events": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/event"
      }
    },
    "issues": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/issue"
      }
    },
    "rejected": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "index",
          "id",
          "reason"
        ],
        "properties": {
          "index": {
            "type": "integer"
          },
          "id": {
            "type": [
              "string",
              "null"
            ]
          },
          "reason": {
            "type": "string"
          }
        }
      }
    }
  },
  "$defs": {
    "fy": {
      "type": "string",
      "pattern": "^\\d{4}-\\d{2}$"
    },
    "date": {
      "type": "string",
      "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
    },
    "metric": {
      "oneOf": [
        {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "value"
          ],
          "properties": {
            "value": {
              "type": "number"
            },
            "caveat": {
              "type": "string"
            }
          }
        },
        {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "value",
            "reason"
          ],
          "properties": {
            "value": {
              "type": "null"
            },
            "reason": {
              "type": "string"
            }
          }
        }
      ]
    },
    "version": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "sourceId",
        "filedOn",
        "revenueInr",
        "profitInr",
        "reported",
        "revised",
        "current"
      ],
      "properties": {
        "sourceId": {
          "type": "string"
        },
        "filedOn": {
          "$ref": "#/$defs/date"
        },
        "revenueInr": {
          "type": "integer"
        },
        "profitInr": {
          "type": "integer"
        },
        "reported": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "revenue",
            "profit",
            "unit"
          ],
          "properties": {
            "revenue": {
              "type": "string"
            },
            "profit": {
              "type": "string"
            },
            "unit": {
              "enum": [
                "rupees",
                "lakhs",
                "crores"
              ]
            }
          }
        },
        "revised": {
          "type": "boolean"
        },
        "current": {
          "type": "boolean"
        }
      }
    },
    "accounts": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "sourceId",
        "filedOn",
        "revenueInr",
        "profitInr",
        "reported",
        "revised",
        "status"
      ],
      "properties": {
        "sourceId": {
          "type": "string"
        },
        "filedOn": {
          "$ref": "#/$defs/date"
        },
        "revenueInr": {
          "type": "integer"
        },
        "profitInr": {
          "type": "integer"
        },
        "reported": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "revenue",
            "profit",
            "unit"
          ],
          "properties": {
            "revenue": {
              "type": "string"
            },
            "profit": {
              "type": "string"
            },
            "unit": {
              "enum": [
                "rupees",
                "lakhs",
                "crores"
              ]
            }
          }
        },
        "revised": {
          "type": "boolean"
        },
        "status": {
          "enum": [
            "ok",
            "suspect"
          ]
        }
      }
    },
    "event": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "id",
        "type",
        "filedOn",
        "fy",
        "title",
        "details",
        "sourceRows",
        "issueIds"
      ],
      "properties": {
        "id": {
          "type": "string"
        },
        "type": {
          "enum": [
            "incorporation",
            "accounts",
            "annual_return",
            "share_allotment",
            "loan_registered",
            "loan_repaid",
            "director_left",
            "director_joined",
            "unrecognised"
          ]
        },
        "filedOn": {
          "$ref": "#/$defs/date"
        },
        "fy": {
          "$ref": "#/$defs/fy"
        },
        "title": {
          "type": "string"
        },
        "details": {
          "type": "object",
          "additionalProperties": false,
          "required": [],
          "properties": {
            "form": {
              "type": "string"
            },
            "directors": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "capitalInr": {
              "type": "integer"
            },
            "revenueInr": {
              "type": "integer"
            },
            "profitInr": {
              "type": "integer"
            },
            "unit": {
              "enum": [
                "rupees",
                "lakhs",
                "crores"
              ]
            },
            "revised": {
              "type": "boolean"
            },
            "shareholders": {
              "type": "integer"
            },
            "shares": {
              "type": "integer"
            },
            "raisedInr": {
              "type": "integer"
            },
            "lender": {
              "type": "string"
            },
            "amountInr": {
              "type": "integer"
            },
            "name": {
              "type": "string"
            }
          }
        },
        "sourceRows": {
          "type": "array",
          "items": {
            "type": "integer"
          }
        },
        "issueIds": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    },
    "year": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "fy",
        "accountsState",
        "accounts",
        "versions",
        "metrics",
        "shareholders",
        "eventIds",
        "issueIds"
      ],
      "properties": {
        "fy": {
          "$ref": "#/$defs/fy"
        },
        "accountsState": {
          "enum": [
            "reported",
            "missing",
            "conflict",
            "unreadable"
          ]
        },
        "accounts": {
          "oneOf": [
            {
              "type": "null"
            },
            {
              "$ref": "#/$defs/accounts"
            }
          ]
        },
        "versions": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/version"
          }
        },
        "metrics": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "marginPct",
            "revenueGrowthPct"
          ],
          "properties": {
            "marginPct": {
              "$ref": "#/$defs/metric"
            },
            "revenueGrowthPct": {
              "$ref": "#/$defs/metric"
            }
          }
        },
        "shareholders": {
          "type": [
            "integer",
            "null"
          ]
        },
        "eventIds": {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "issueIds": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    },
    "issue": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "id",
        "code",
        "severity",
        "message",
        "sourceRows"
      ],
      "properties": {
        "id": {
          "type": "string"
        },
        "code": {
          "type": "string"
        },
        "severity": {
          "enum": [
            "error",
            "warning",
            "info"
          ]
        },
        "message": {
          "type": "string"
        },
        "sourceRows": {
          "type": "array",
          "items": {
            "type": "integer"
          }
        }
      }
    }
  }
}
# Interface for the frontend

Import `data/out/company-story.json`; type it with `src/types.ts`. Money is whole rupees; format it in the UI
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
  It is far smaller than its neighbours, so joining it draws a false crash.

## Metrics
`{ value }`, optionally with `caveat`, or `{ value: null, reason }`. Show the reason, never a 0.

| `reason` | Meaning |
|---|---|
| `no_accounts` | No usable figures this year |
| `no_previous_year` | First year |
| `previous_year_unavailable` | Previous year has no figures |
| `current_year_suspect`, `previous_year_suspect` | One side of the comparison is suspect |
| `revenue_not_positive`, `base_not_positive` | Division would mislead |
| `not_enough_years` | Long-run growth needs two good years at least two years apart |

| `caveat` | Meaning |
|---|---|
| `previous_year_partial` | Compared with a part year |
| `suspect_figures` | Margin of a suspect year |
| `endpoints_only` | Long-run growth ignores the years between |

## States to design for
Empty (`years: []`), a year with no accounts, a `conflict` or `unreadable` year, long names (up to 200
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
| `src/parse.ts` | Checks each untrusted row; exact money and date conversion. |
| `src/story.ts` | Duplicates, revisions, flags, events, metrics. No clock, files or network. |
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
- "Suspect" means revenue at least 10 times away from both neighbouring years. A suspect value in the first
  or last year cannot be caught this way; it gets `LARGE_CHANGE` if it is 10 times off its one neighbour.
- "Late filing" means after 31 December following year end. It is not a legal deadline.
- "Missing" means absent from this file, not "never filed".
- A later accounts note counts as a revision only if it starts with "Revised".

## What went wrong while building
- The first type check failed: two regular-expression groups could be `undefined`.
- The first 28 tests passed at once, so I read the code for gaps and added five tests. Three failed:
  a two-line note rejected the whole record; hidden text-direction characters in a field name reached
  an issue message; the build could overwrite its own input.
- To check the tests can fail, I broke the code six ways on purpose. Each break was caught.

## Limits
- If one JSON object repeats a key, the last value silently wins. `JSON.parse` cannot report it.
- Profit is taken as filed; the data does not say before or after tax.
- The input does not say what date it was extracted, so FY2025-26 is not reported as missing.
- The overwrite guard compares paths, so a symbolic link could get round it.
- Node's own types are declared by hand in `src/node.d.ts` to avoid a third package. Tests run but are not type-checked.
- Input is capped at 5 MB and 10,000 rows.
Put the full, unedited AI chat exports (Markdown) here. Read each one first: exports can contain
your email address and local file paths.
````

### Tool result

```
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
    { value: -7.64 },
    { value: null, reason: "no_accounts" },
    { value: null, reason: "previous_year_unavailable" },
    { value: 54.52 },
    { value: null, reason: "current_year_suspect" },
    { value: null, reason: "previous_year_suspect" },
  ]);
});

test("the suspect value is reported as filed, never corrected", () => {
  const a = year(s, "2023-24").accounts!;
  assert.equal(a.status, "suspect");
  assert.deepEqual(a.reported, { revenue: "8.91", profit: "0.77", unit: "lakhs" });
});

test("revision supersedes and the original stays visible", () => {
  const y = year(s, "2021-22");
  assert.deepEqual(y.versions.map((v) => [v.sourceId, v.revenueInr, v.profitInr, v.current]),
    [["S1166", 40290000, 3150000, false], ["S1171", 41290000, 2980000, true]]);
});

test("long-run growth uses endpoints only", () => {
  assert.deepEqual(s.summary, { revenueCagrPct: { value: 42.04, caveat: "endpoints_only" }, cagrFrom: "2017-18", cagrTo: "2024-25" });
});

test("audit findings are all flagged", () => {
  for (const c of ["DUPLICATE_RECORD", "NORMALISED_DATE", "SUSPECT_SCALE", "REVISED_ACCOUNTS", "REPAID_BEFORE_REGISTERED",
    "MISSING_ACCOUNTS", "MISSING_ANNUAL_RETURN", "PARTIAL_FIRST_YEAR", "LATE_FILING", "ID_DATE_ORDER"])
    assert.ok(codes(s).includes(c), c);
  assert.equal(codes(s).filter((c) => c === "MISSING_ANNUAL_RETURN").length, 6);
  assert.equal(codes(s).filter((c) => c === "ID_DATE_ORDER").length, 2);
  assert.ok(!codes(s).includes("LARGE_CHANGE"));
});

test("every issue reference resolves and every event sits in exactly one year", () => {
  const known = new Set(s.issues.map((i) => i.id));
  for (const x of [...s.events, ...s.years]) for (const id of x.issueIds) assert.ok(known.has(id), id);
  assert.deepEqual(s.years.flatMap((y) => y.eventIds).sort(), s.events.map((e) => e.id).sort());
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
  const rows = [accounts("A2", "2021-22", "2022-10-01", 10), accounts("A1", "2020-21", "2021-10-01", 10)];
  assert.deepEqual(run(rows).events.map((e) => e.id), run([...rows].reverse()).events.map((e) => e.id));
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
✔ 19 rows, duplicate S1081 collapsed into 18 events, nothing rejected (0.28825ms)
✔ events are in filing order, ties by id (0.151208ms)
✔ normalised money and margins (0.082333ms)
✔ growth is blank across the gap and around the suspect year (0.070042ms)
✔ the suspect value is reported as filed, never corrected (0.046875ms)
✔ revision supersedes and the original stays visible (0.04025ms)
✔ long-run growth uses endpoints only (0.030791ms)
✔ audit findings are all flagged (0.094333ms)
✔ every issue reference resolves and every event sits in exactly one year (0.117833ms)
✔ fatal input stops the build (6.5545ms)
✔ an empty filings list is a valid empty story (0.574542ms)
✔ bad records are rejected with a reason and the rest continue (2.2855ms)
✔ unreadable accounts are not reported as missing (0.211959ms)
✔ unit conversion is exact (0.099792ms)
✔ same id with different content is trusted by neither (0.134292ms)
✔ two differing accounts with no revision mark leave the year unresolved (0.208583ms)
✔ two revisions on the same day are a conflict (0.139958ms)
✔ zero and negative revenue do not produce nonsense metrics (0.118833ms)
✔ a large jump with one neighbour is a note, not a suspect (0.120125ms)
✔ unknown forms and fields are kept and flagged (0.086542ms)
✔ markup in text stays plain text (0.249416ms)
✔ loan repayment matches an earlier registration only (0.19825ms)
✔ same input, same output, whatever the row order within a date (0.262709ms)
✔ 10,000 rows build in reasonable time (35.90975ms)
✔ worst-case rows do not go quadratic (57.336875ms)
✔ a multi-line note is allowed (0.246958ms)
✔ hidden characters in a field name do not reach messages (0.109125ms)
✔ an unreadable revision is called out beside the older figures (0.144459ms)
✔ output matches the published schema (5.567042ms)
✔ committed output is exactly what a fresh build produces (96.0155ms)
✔ a failed build leaves the previous output untouched (278.422ms)
✔ the build refuses to overwrite its own input (97.002792ms)
ℹ tests 33
ℹ suites 0
ℹ pass 33
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 637.602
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

### Tool call: Bash

```json
{
  "command": "cd /private/tmp/claude-501/s/194022577353/scratchpad/review/copy; node -v\ncat > probe.ts <<'EOF'\nimport { run, accounts } from \"./test/helpers.ts\";\nconst show=(n:string,s:any)=>console.log(\"##\",n,\"\\n\",JSON.stringify({issues:s.issues.filter((i:any)=>!/ANNUAL/.test(i.code)).map((i:any)=>i.code+\" | \"+i.message),rej:s.rejected.length,years:s.years.map((y:any)=>[y.fy,y.accountsState,y.accounts?.revenueInr,y.accounts?.status]),cagr:s.summary.revenueCagrPct,ev:s.events.length}));\nshow(\"unknown form diff content\", run([{id:\"C1\",form:\"Charge\",filed:\"2021-01-01\",amount:100},{id:\"C1\",form:\"Charge\",filed:\"2021-01-01\",amount:999}]));\nshow(\"note differs\", run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10,{note:\"Audit clean\"}),accounts(\"A1\",\"2020-21\",\"2021-10-01\",10,{note:\"Audit qualified: going concern doubt\"})]));\nconst n=run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10,{note:\"Audit qualified\"})]); console.log(\"note in output?\", JSON.stringify(n).includes(\"qualified\"), n.issues.map(i=>i.code));\nshow(\"future year\", run([accounts(\"A1\",\"2024-25\",\"2025-10-01\",10),{id:\"D\",form:\"Director joined\",filed:\"2026-05-01\",name:\"x\"}]));\nshow(\"suspect next to gap\", run([accounts(\"A1\",\"2018-19\",\"2019-10-01\",500),accounts(\"A3\",\"2020-21\",\"2021-10-01\",5),accounts(\"A4\",\"2021-22\",\"2022-10-01\",600),accounts(\"A5\",\"2022-23\",\"2023-10-01\",700)]));\nshow(\"suspect high\", run([accounts(\"A1\",\"2018-19\",\"2019-10-01\",5),accounts(\"A2\",\"2019-20\",\"2020-10-01\",500),accounts(\"A3\",\"2020-21\",\"2021-10-01\",6)]));\nshow(\"same revenue other unit dup\", run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10),accounts(\"A1\",\"2020-21\",\"2021-10-01\",1000000,{unit:\"rupees\",profit:100000})]));\nshow(\"orig + revised same figures\", run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10),accounts(\"A2\",\"2020-21\",\"2021-12-01\",10,{note:\"Revised\"})]));\nshow(\"id conflict only\", run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10),accounts(\"A1\",\"2020-21\",\"2021-10-01\",11)]));\nshow(\"profit unit slip\", run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10,{profit:5000})]));\nEOF\nnode probe.ts\ncat > src/imp.ts <<'EOF'\nimport data from \"../data/out/company-story.json\" with { type: \"json\" };\nimport type { CompanyStory } from \"./types.ts\";\nexport const s: CompanyStory = data;\nEOF\nnpx tsc --noEmit --resolveJsonModule 2>&1 | head -12; rm src/imp.ts\nln -s $PWD/data/raw/filings.json /tmp/claude-501/s/194022577353/scratchpad/review/lnk.json; cp data/raw/filings.json ../v.json; ln -sf $PWD/../v.json ../in-link.json; node src/build.ts ../in-link.json ../v.json; head -3 ../v.json"
}
```

### Tool result

```
<tool_use_error>This call has not run, because a message for you came first. Read it below, and make the call again if it still fits.</tool_use_error>
```

### Tool call: Bash

```json
{
  "command": "cat [private-skill-path]"
}
```

### Tool call: Bash

```json
{
  "command": "cd /private/tmp/claude-501/s/194022577353/scratchpad/review/copy; node -v\ncat > probe.ts <<'EOF'\nimport { run, accounts } from \"./test/helpers.ts\";\nconst show=(n:string,s:any)=>console.log(\"##\",n,\"\\n\",JSON.stringify({issues:s.issues.filter((i:any)=>!/ANNUAL/.test(i.code)).map((i:any)=>i.code+\" | \"+i.message),rej:s.rejected.length,years:s.years.map((y:any)=>[y.fy,y.accountsState,y.accounts?.revenueInr,y.accounts?.status]),cagr:s.summary.revenueCagrPct,ev:s.events.length}));\nshow(\"unknown form diff content\", run([{id:\"C1\",form:\"Charge\",filed:\"2021-01-01\",amount:100},{id:\"C1\",form:\"Charge\",filed:\"2021-01-01\",amount:999}]));\nconst n=run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10,{note:\"Audit clean\"}),accounts(\"A1\",\"2020-21\",\"2021-10-01\",10,{note:\"Audit qualified: going concern doubt\"})]); show(\"note differs\",n); console.log(\"note in output?\", JSON.stringify(n).includes(\"qualified\"));\nshow(\"future year\", run([accounts(\"A1\",\"2024-25\",\"2025-10-01\",10),{id:\"D\",form:\"Director joined\",filed:\"2026-05-01\",name:\"x\"}]));\nshow(\"suspect next to gap\", run([accounts(\"A1\",\"2018-19\",\"2019-10-01\",500),accounts(\"A3\",\"2020-21\",\"2021-10-01\",5),accounts(\"A4\",\"2021-22\",\"2022-10-01\",600),accounts(\"A5\",\"2022-23\",\"2023-10-01\",700)]));\nshow(\"suspect high\", run([accounts(\"A1\",\"2018-19\",\"2019-10-01\",5),accounts(\"A2\",\"2019-20\",\"2020-10-01\",500),accounts(\"A3\",\"2020-21\",\"2021-10-01\",6)]));\nshow(\"orig + revised same figures\", run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10),accounts(\"A2\",\"2020-21\",\"2021-12-01\",10,{note:\"Revised\"})]));\nconst c=run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10),accounts(\"A1\",\"2020-21\",\"2021-10-01\",11)]); show(\"id conflict only\",c); console.log(JSON.stringify(c.years));console.log(JSON.stringify(c.issues));\nshow(\"profit unit slip\", run([accounts(\"A1\",\"2020-21\",\"2021-10-01\",10,{profit:5000})]));\nshow(\"first year suspect feeds cagr\", run([accounts(\"A1\",\"2018-19\",\"2019-10-01\",1),accounts(\"A2\",\"2019-20\",\"2020-10-01\",500),accounts(\"A3\",\"2020-21\",\"2021-10-01\",600)]));\nEOF\nnode probe.ts\ncat > src/imp.ts <<'EOF'\nimport data from \"../data/out/company-story.json\" with { type: \"json\" };\nimport type { CompanyStory } from \"./types.ts\";\nexport const s: CompanyStory = data;\nEOF\nnpx tsc --noEmit --resolveJsonModule 2>&1 | head -12; rm src/imp.ts\ncp data/raw/filings.json ../v.json; ln -sf \"$PWD/../v.json\" ../in-link.json; node src/build.ts ../in-link.json ../v.json; head -c 80 ../v.json"
}
```

### Tool result

```
[masked: private skill instructions]
```

### Tool result

```
v26.12.0
## unknown form diff content 
 {"issues":["DUPLICATE_RECORD | C1 appears 2 times with the same content. Counted once.","MISSING_ACCOUNTS | No accounts for FY2020-21 in this file.","UNKNOWN_FIELD | C1 has fields that were not used: amount.","UNKNOWN_FORM | C1 has a form type this pipeline does not know."],"rej":0,"years":[["2020-21","missing",null,null]],"cagr":{"value":null,"reason":"not_enough_years"},"ev":1}
## note differs 
 {"issues":["DUPLICATE_RECORD | A1 appears 2 times with the same content. Counted once."],"rej":0,"years":[["2020-21","reported",1000000,"ok"]],"cagr":{"value":null,"reason":"not_enough_years"},"ev":1}
note in output? false
## future year 
 {"issues":["MISSING_ACCOUNTS | No accounts for FY2025-26 in this file.","MISSING_ACCOUNTS | No accounts for FY2026-27 in this file."],"rej":0,"years":[["2024-25","reported",1000000,"ok"],["2025-26","missing",null,null],["2026-27","missing",null,null]],"cagr":{"value":null,"reason":"not_enough_years"},"ev":2}
## suspect next to gap 
 {"issues":["LARGE_CHANGE | FY2021-22 revenue changed at least 10 times from the year before.","MISSING_ACCOUNTS | No accounts for FY2019-20 in this file."],"rej":0,"years":[["2018-19","reported",50000000,"ok"],["2019-20","missing",null,null],["2020-21","reported",500000,"ok"],["2021-22","reported",60000000,"ok"],["2022-23","reported",70000000,"ok"]],"cagr":{"value":8.78,"caveat":"endpoints_only"},"ev":4}
## suspect high 
 {"issues":["SUSPECT_SCALE | FY2019-20 revenue (filed as 500 lakhs) is at least 10 times away from both neighbouring years. The unit may be wrong. Shown as filed, not corrected."],"rej":0,"years":[["2018-19","reported",500000,"ok"],["2019-20","reported",50000000,"suspect"],["2020-21","reported",600000,"ok"]],"cagr":{"value":9.54,"caveat":"endpoints_only"},"ev":3}
## orig + revised same figures 
 {"issues":["POSSIBLE_DUPLICATE | FY2020-21 has 2 filings with the same figures under different ids."],"rej":0,"years":[["2020-21","reported",1000000,"ok"]],"cagr":{"value":null,"reason":"not_enough_years"},"ev":2}
## id conflict only 
 {"issues":["ACCOUNTS_CONFLICT | FY2020-21 has accounts that disagree with no clear revision. No figure is used.","CONFLICTING_ID | A1 appears with different content. None of its rows are used.","REJECTED_RECORD | Row 0 was not used: same id has different content.","REJECTED_RECORD | Row 1 was not used: same id has different content."],"rej":2,"years":[["2020-21","conflict",null,null]],"cagr":{"value":null,"reason":"not_enough_years"},"ev":0}
[{"fy":"2020-21","accountsState":"conflict","accounts":null,"versions":[],"metrics":{"marginPct":{"value":null,"reason":"no_accounts"},"revenueGrowthPct":{"value":null,"reason":"no_accounts"}},"shareholders":null,"eventIds":[],"issueIds":["ACCOUNTS_CONFLICT:2020-21","CONFLICTING_ID:A1","MISSING_ANNUAL_RETURN:2020-21"]}]
[{"id":"ACCOUNTS_CONFLICT:2020-21","code":"ACCOUNTS_CONFLICT","severity":"error","message":"FY2020-21 has accounts that disagree with no clear revision. No figure is used.","sourceRows":[]},{"id":"CONFLICTING_ID:A1","code":"CONFLICTING_ID","severity":"error","message":"A1 appears with different content. None of its rows are used.","sourceRows":[0,1]},{"id":"MISSING_ANNUAL_RETURN:2020-21","code":"MISSING_ANNUAL_RETURN","severity":"info","message":"No annual return for FY2020-21 in this file.","sourceRows":[]},{"id":"REJECTED_RECORD:row0","code":"REJECTED_RECORD","severity":"error","message":"Row 0 was not used: same id has different content.","sourceRows":[0]},{"id":"REJECTED_RECORD:row1","code":"REJECTED_RECORD","severity":"error","message":"Row 1 was not used: same id has different content.","sourceRows":[1]}]
## profit unit slip 
 {"issues":[],"rej":0,"years":[["2020-21","reported",1000000,"ok"]],"cagr":{"value":null,"reason":"not_enough_years"},"ev":1}
## first year suspect feeds cagr 
 {"issues":["LARGE_CHANGE | FY2019-20 revenue changed at least 10 times from the year before."],"rej":0,"years":[["2018-19","reported",100000,"ok"],["2019-20","reported",50000000,"ok"],["2020-21","reported",60000000,"ok"]],"cagr":{"value":2349.49,"caveat":"endpoints_only"},"ev":3}
src/imp.ts(3,14): error TS2322: Type '{ schemaVersion: string; source: { sha256: string; recordCount: number; disclaimer: string; }; company: { name: string; }; summary: { revenueCagrPct: { value: number; caveat: string; }; cagrFrom: string; cagrTo: string; }; years: ...; events: ...; issues: ...; rejected: ...; }' is not assignable to type 'CompanyStory'.
  Types of property 'schemaVersion' are incompatible.
    Type 'string' is not assignable to type '"1.0"'.
18 events, 9 years, 16 issues, 0 rejected -> ../v.json
{
  "schemaVersion": "1.0",
  "source": {
    "sha256": "ba2e47f2f4185975d3f3448
```

### Tool call: Bash

```json
{
  "command": "cd /Users/[user]/filesure-company-story; grep -n \"const content\\|group.every\\|for (let start = first\\|MISSING_ACCOUNTS\\\"\\|'MISSING_ACCOUNTS'\\|flag(\\\"MISSING_ACCOUNTS\\|const tenTimes\\|LARGE_CHANGE\\|const usable\\|const first\\b\\|ID_DATE_ORDER\\|unreadable.has\\|for (const r of group)\\|conflictedYears.add\" src/story.ts; grep -n \"note\" src/parse.ts; grep -n \"far smaller\\|type it with\" docs/INTERFACE.md; grep -n \"cannot be caught\" -A1 README.md; grep -n \"whatever the row order\" -A3 test/input.test.ts; git status --short | wc -l; ls data/out"
}
```

### Tool result

```
79:    const content = (r: Row) => JSON.stringify([r.type, r.filedOn, r.fy, r.details]);
80:    const first = group[0]!;
81:    if (group.every((r) => content(r) === content(first))) {
86:      for (const r of group) {
88:        if (r.type === "accounts") conflictedYears.add(r.fy);
112:      flag("ID_DATE_ORDER", "info", r.id, `${r.id} is dated ${r.filedOn}, earlier than ${before.id} (${before.filedOn}).`, r.rows, { events: [r.id] });
154:  const first = starts.reduce((a, b) => Math.min(a, b), Infinity);
163:  for (let start = first; start <= last; start++) {
193:    if (accountsState === "missing") flag("MISSING_ACCOUNTS", "warning", fy, `No accounts for FY${fy} in this file.`, [], on);
222:  const tenTimes = (a: number, b: number) => BigInt(a) >= BigInt(b) * 10n;
240:      flag("LARGE_CHANGE", "warning", y.fy, `FY${y.fy} revenue changed at least 10 times from the year before.`, sourceRowsOf(y), { years: [y.fy] });
260:  const usable = years.filter((y) => y.fy !== partialFy && y.accounts?.status === "ok" && y.accounts.revenueInr > 0);
7:export const LIMITS = { bytes: 5 * 1024 * 1024, records: 10_000, name: 200, note: 2000, id: 64, directors: 100 };
89:  ["Accounts", { type: "accounts", fields: ["unit", "revenue", "profit", "note"] }],
141:      const note = get(raw, "note");
142:      details.revised = note != null && /^\s*revised\b/i.test(text(note, "note", LIMITS.note, true));
3:Import `data/out/company-story.json`; type it with `src/types.ts`. Money is whole rupees; format it in the UI
22:  It is far smaller than its neighbours, so joining it draws a false crash.
52:  or last year cannot be caught this way; it gets `LARGE_CHANGE` if it is 10 times off its one neighbour.
53-- "Late filing" means after 31 December following year end. It is not a legal deadline.
107:test("same input, same output, whatever the row order within a date", () => {
108-  const rows = [accounts("A2", "2021-22", "2022-10-01", 10), accounts("A1", "2020-21", "2021-10-01", 10)];
109-  assert.deepEqual(run(rows).events.map((e) => e.id), run([...rows].reverse()).events.map((e) => e.id));
110-});
      12
company-story.json
```

### Tool call: SubagentHandback

```json
{
  "message": "I applied the [private-lint-skill] rules (core loop only): everything below was reproduced in the scratchpad copy or cited by line.\n\n**Verified fine**\n- My own audit of the raw JSON, done before reading the project's tests or README, matches theirs: duplicate S1081, the DD/MM date, the revision, the repayment before the loan, missing FY20-21 accounts, the FY23-24 unit suspect, ID order and late FY19-20.\n- Official-data margins, growth and the 42.04% CAGR are correct. Raw input is byte-identical.\n- `npm run check`: 33/33 pass on Node 26.12.\n\n**Defects, most severe first**\n\n1. **Differing rows silently collapse as duplicates** (`src/story.ts:79-81`). Comparison uses only parsed `details`.\n   - Two `Charge` rows with id C1, `amount` 100 and 999, give \"C1 appears 2 times with the same content\", which is false.\n   - Accounts notes \"Audit clean\" and \"Audit qualified: going concern doubt\" also collapse.\n   - Fix: compare the whole raw row, allowing only the date-format difference. Otherwise raise `CONFLICTING_ID`.\n\n2. **Non-\"Revised\" accounts notes vanish** (`parse.ts:141-142`). \"Audit qualified\" appears nowhere in the output and raises no flag. Fix: carry `note` through `details` and the schema.\n\n3. **False \"missing accounts\" for unfinished years** (`story.ts:163,193`). FY24-25 accounts plus a director joining 2026-05-01 flags FY2025-26 and FY2026-27 as missing. Fix: end the expected-accounts range at the last accounts or annual-return year, or give later years a non-warning state.\n\n4. **Unit slips go unflagged and feed the CAGR** (`story.ts:222-260`).\n   - Revenue 500, gap, 5, 600, 700: the 5 stays `ok`.\n   - First-year 1, then 500, 600: CAGR is 2349.49%.\n   - Revenue 10 lakhs with profit 5000 lakhs: no issue at all.\n   - README:52 mentions only first/last years, not years next to a gap.\n   - Smallest fix: exclude `LARGE_CHANGE` endpoints from CAGR or caveat it, flag |profit| > revenue, and document the gap case.\n\n5. **The documented TypeScript usage fails** (`INTERFACE.md:3`). `const s: CompanyStory = data` from the JSON import gives TS2322 (`schemaVersion: string` is not `\"1.0\"`). Fix: document a validated cast, or generate a typed `.ts`.\n\n6. **Wrong chart guidance** (`INTERFACE.md:22`). It says a suspect value \"is far smaller than its neighbours\". Input 5, 500, 6 marks the larger one suspect. Fix: say \"far from\".\n\n7. **Conflicting-id years give the frontend no evidence.** `ACCOUNTS_CONFLICT` has `sourceRows: []`, `versions: []` and `eventIds: []`; its message speaks of revision although the cause is a reused id. The rows survive only under `CONFLICTING_ID`. Fix: pass those row indexes through, or skip the second issue and word the year flag accordingly.\n\n8. **Contract under-specified.** `INTERFACE.md` lists no issue codes, and `code`, `reason` and `caveat` are plain strings in types and schema. Fix: use unions or enums, plus a code table.\n\n9. **A test does not test its name** (`test/input.test.ts:107-110`). \"whatever the row order within a date\" uses two different dates. Fix: use the same date.\n\n**Judgment or taste, not clear defects**\n- `ID_DATE_ORDER` on S1130 (a director leaving) really stems from S1129 being filed late. A reader may suspect the wrong record.\n- The code name `LATE_FILING` suggests a legal breach. FY19-20 had pandemic extensions, from my background knowledge and not checked. The message text itself is factual.\n- Same figures, with the second filing marked \"Revised\", gives `POSSIBLE_DUPLICATE` and keeps the original as current.\n- A symlinked input can still be overwritten. I reproduced it; the README already admits the limit.\n\n**Over-engineering:** none worth cutting. It is small, has two dev dependencies and no server.\n\n**Not checked:** Node 24 (the README says only 26.12 was tried), a clean `npm ci`, frontend rendering, and the README's history claims (28 tests, six deliberate breaks).\n\nI changed nothing in the project; experiments are in `/private/tmp/claude-501/s/194022577353/scratchpad/review/copy`."
}
```

### Tool result

```
{"success":true,"message":"Report delivered to your caller."}
```
