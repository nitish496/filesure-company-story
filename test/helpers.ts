import { readFileSync } from "node:fs";
import { buildStory } from "../src/story.ts";
import type { CompanyStory } from "../src/types.ts";

export const rawText = readFileSync(new URL("../data/raw/filings.json", import.meta.url), "utf8");
export const LATEST = "2027-01-01";
export const real = (): CompanyStory => buildStory(rawText, "0".repeat(64), LATEST);
export const run = (filings: unknown[]): CompanyStory =>
  buildStory(JSON.stringify({ note: "test", company: "Test Co", filings }), "0".repeat(64), LATEST);
export const accounts = (id: string, fy: string, filed: string, revenue: number, extra: object = {}) =>
  ({ id, form: "Accounts", filed, financial_year: fy, unit: "lakhs", revenue, profit: 1, ...extra });
export const year = (s: CompanyStory, fy: string) => s.years.find((y) => y.fy === fy)!;
export const codes = (s: CompanyStory) => s.issues.map((i) => i.code);
