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
