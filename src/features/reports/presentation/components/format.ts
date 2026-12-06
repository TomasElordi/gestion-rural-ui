// ============================================================================
// FORMAT HELPERS
// ============================================================================

const LOCALE = "es-AR";
const EMPTY_VALUE = "—";

/**
 * Formats a number with a fixed amount of decimals, or a dash when missing
 */
export function formatNumber(value: number | null, decimals = 1): string {
  if (value === null || Number.isNaN(value)) return EMPTY_VALUE;
  return value.toLocaleString(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formats an ISO date as dd/mm/yyyy, or a dash when missing
 */
export function formatDate(value: string | null): string {
  if (!value) return EMPTY_VALUE;
  return new Date(value).toLocaleDateString(LOCALE);
}
