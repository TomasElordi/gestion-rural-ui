// ============================================================================
// DOMAIN - PADDOCK STATE SUMMARY
// ============================================================================
// Pure functions that turn the paddock list (with PRV state calculated by the
// API) into the data the "Estado de Potreros" chart needs.

import type { PrvState } from "@/features/paddocks/domain/types";

// ============================================================================
// TYPES
// ============================================================================

/**
 * Minimal paddock data needed by the chart
 */
export interface PaddockStateItem {
  id: string;
  name: string;
  state: PrvState;
  restDays: number | null;
}

/**
 * Count and percentage of paddocks for each PRV state
 */
export interface PaddockStateSummary {
  total: number;
  counts: Record<PrvState, number>;
  percentages: Record<PrvState, number>;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/** Display order: most urgent first */
export const PRV_STATE_ORDER: readonly PrvState[] = [
  "OCCUPIED",
  "RESTING",
  "READY",
  "NO_HISTORY",
] as const;

const EMPTY_COUNTS: Record<PrvState, number> = {
  OCCUPIED: 0,
  RESTING: 0,
  READY: 0,
  NO_HISTORY: 0,
};

// ============================================================================
// FUNCTIONS
// ============================================================================

/**
 * Builds counts and rounded percentages for each PRV state
 */
export function summarizePaddockStates(
  paddocks: PaddockStateItem[]
): PaddockStateSummary {
  const counts = { ...EMPTY_COUNTS };
  for (const paddock of paddocks) counts[paddock.state] += 1;

  const total = paddocks.length;
  const toPercentage = (count: number) =>
    total === 0 ? 0 : Math.round((count / total) * 100);

  const percentages = { ...EMPTY_COUNTS };
  for (const state of PRV_STATE_ORDER) percentages[state] = toPercentage(counts[state]);

  return { total, counts, percentages };
}

const TRAILING_NUMBER = /(\d+)\s*$/;
const SHORT_LABEL_LENGTH = 2;

/**
 * Short label for a paddock square: its trailing number ("Potrero 12" → "12"),
 * or the first letters of the name when it has none
 */
export function getPaddockShortLabel(name: string): string {
  const match = name.match(TRAILING_NUMBER);
  if (match) return match[1];
  return name.trim().slice(0, SHORT_LABEL_LENGTH).toUpperCase();
}

/**
 * Sorts paddocks by name using natural order ("Potrero 2" before "Potrero 10")
 */
export function sortPaddocksByName(
  paddocks: PaddockStateItem[]
): PaddockStateItem[] {
  return [...paddocks].sort((a, b) =>
    a.name.localeCompare(b.name, "es", { numeric: true })
  );
}
