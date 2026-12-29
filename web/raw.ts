/** The rows as filed: each number keeps its own text, so what is shown is what was written. */
export function filedRows(text: string): unknown[] {
  const keep = (_key: string, value: unknown, context?: { source: string }) =>
    typeof value === "number" && context && JSON.rawJSON ? JSON.rawJSON(context.source) : value;
  return (JSON.parse(text, keep as (key: string, value: unknown) => unknown) as { filings: unknown[] }).filings;
}
