// ============================================================================
// REPORT PERIOD
// ============================================================================
// Period options for the reports page, read from the ?dias= search param.

/**
 * Periods offered in the selector, in days
 */
export const REPORT_PERIOD_OPTIONS = [30, 90, 180, 365] as const;

export type ReportPeriodDays = (typeof REPORT_PERIOD_OPTIONS)[number];

export const DEFAULT_REPORT_PERIOD: ReportPeriodDays = 90;

/**
 * Parses the ?dias= param, falling back to the default period
 */
export function parseReportPeriod(value: string | undefined): ReportPeriodDays {
  const days = Number(value);
  const option = REPORT_PERIOD_OPTIONS.find((candidate) => candidate === days);
  return option ?? DEFAULT_REPORT_PERIOD;
}
