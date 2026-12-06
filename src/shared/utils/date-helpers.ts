// ============================================================================
// DATE RANGE HELPERS
// ============================================================================

/**
 * Date range in ISO format (YYYY-MM-DD)
 */
export interface DateRange {
  from: string;
  to: string;
}

/**
 * Get date range for the last N days
 *
 * @param days - Number of days to go back (default: 30)
 * @returns Date range with from and to in YYYY-MM-DD format
 *
 * @example
 * // Get last 30 days
 * const range = getLastDaysRange()
 * // { from: "2025-12-27", to: "2026-01-26" }
 *
 * @example
 * // Get last 7 days
 * const range = getLastDaysRange(7)
 * // { from: "2026-01-19", to: "2026-01-26" }
 *
 * @example
 * // Get last 5 years
 * const range = getLastDaysRange(365 * 5)
 * // { from: "2021-01-27", to: "2026-01-27" }
 */
export function getLastDaysRange(days: number = 30): DateRange {
  const today = new Date();
  const fromDate = new Date(today);
  fromDate.setDate(today.getDate() - days);

  return {
    from: formatDateToISO(fromDate),
    to: formatDateToISO(today),
  };
}

/**
 * @deprecated Use getLastDaysRange instead
 */
export function getLast30DaysRange(days: number = 30): DateRange {
  return getLastDaysRange(days);
}

/**
 * Get date range for the current month
 *
 * @returns Date range from the 1st day of current month to today
 *
 * @example
 * const range = getCurrentMonthRange()
 * // { from: "2026-01-01", to: "2026-01-26" }
 */
export function getCurrentMonthRange(): DateRange {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  return {
    from: formatDateToISO(firstDayOfMonth),
    to: formatDateToISO(today),
  };
}

/**
 * Format Date object to ISO string (YYYY-MM-DD)
 *
 * @param date - Date to format
 * @returns Date string in YYYY-MM-DD format
 */
function formatDateToISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ============================================================================
// CALENDAR DAYS (YYYY-MM-DD)
// ============================================================================

/** "2026-12-05" → "05/12/2026" */
export function formatDay(date: string): string {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

/** Hoy en Argentina, YYYY-MM-DD (valor por defecto de los formularios). */
export function todayInArgentina(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
