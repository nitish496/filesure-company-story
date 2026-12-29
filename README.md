# A company's story

Turns one made-up company's filings into a page a business owner can read in a minute. The data layer
checks `data/raw/filings.json` (the official mock input) and builds a typed record; the page in `web/`
tells it as a story.

## The page
- **Opening:** the company file opens and every filing flies out as a sheet (three.js). Scrolling sorts the sheets into years, then stacks them into revenue columns. Without WebGL the same story runs with flat sheets.
- **Year by year:** plain sentences and the year's figures beside a chart that follows the year you are reading, with a table view. Gaps stay gaps; a doubtful figure is drawn hollow.
- **What does not add up:** each serious problem in turn, then its evidence, what the page does about it, and the row as filed.
- **Ending:** the file closes and is stamped with the number of things to check. A one-minute summary follows: revenue by year, any two years compared, the timeline, and questions to ask. It can be printed.
- **Your own file:** open or drop a filings JSON. It is read by the same code as the build, on your device, and is not uploaded.

Motion is reduced when the device asks for it. The pinned, scroll-driven opening started from SELENE, a free
Scrolltide build; the palette, type and scenes are this project's own. Type is Bricolage Grotesque, Public Sans
and IBM Plex Mono, served with the page.

## How it was checked
Type check and data tests (`npm run check`), then by script in Chromium, WebKit and Firefox at phone and
desktop sizes: bad and very long input, keyboard, reduced motion, narrow screens and frame rate. Not tried on a
physical phone or with a screen reader.

```bash
npm run dev          # the page, at the address it prints
npm run build:site   # rebuild the data and the site into dist/
```

## Run it
Needs Node 24 or newer. Tried by hand on 26.12; CI (`.github/workflows/check.yml`) runs the check on 24 and 26
once the repository is on GitHub. No accounts, keys or services.

```bash
npm ci
```
```bash
npm run build
```
```bash
npm run check
```

`check` type-checks `src/` and `web/`, runs the tests and builds the site. If you change the pipeline or the input, run `build`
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
| `web/` | The page: opening scene, chart, chapters, checks and ending. Plain TypeScript, built with Vite. |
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
  If such a jump lies between the two end years, no long-run figure is given. Revenue moving between zero
  (or below) and above zero counts as such a jump.
- A smaller unit slip (less than 10 times) is not detected.
- Accounts are not expected after the last accounts or annual return in the file.
- "Late filing" means after 31 December following year end. It is not a legal deadline.
- "Missing" means absent from this file, not "never filed".
- Lender and director names match regardless of spacing, letter case and joiners; they are shown as filed.
  Spaces around an id are ignored.
- The file has no incorporation date. The first year is inferred from the incorporation filing, or is the year
  before it when there are accounts or a return for that year.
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
- A file in which one JSON object repeats a key is refused as a whole.
- A filing dated after the build day is refused. A mistyped date in the past is not caught by this.
- Profit is taken as filed; the data does not say before or after tax.
- The input does not say what date it was extracted, so FY2025-26 is not reported as missing.
- If the build is interrupted between writing and renaming, a `*.tmp` file is left beside the output.
- A row with an unknown or missing `form` cannot be tied to a year's accounts or return.
- Node's own types are declared by hand in `src/node.d.ts` to avoid another package. Tests run but are not type-checked.
- Input is capped at 5 MB, 10,000 rows and 100 levels of nesting.
- An accounts or return row is refused if its year starts after the filing date, or more than 30 years before it.
  A filing date mistyped into the past can still stretch the list of years.
  If a refused row's date cannot be read, its year counts only if it is at most one year outside the dated rows,
  so a file with no dated rows has no years.
