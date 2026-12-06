// ============================================================================
// REPORT SUMMARY
// ============================================================================
// Pure functions that aggregate insights data for the reports page.

import type { PaddockRest, PaddockRestRow, PaddockWithPrv, TimelineEvent } from "./types";

// ============================================================================
// CONSTANTS
// ============================================================================

/** Same threshold the API uses to call a paddock READY (PRV) */
export const MIN_REST_DAYS = 45;

/** Max rows shown in the grazing history table */
export const HISTORY_LIMIT = 50;

// ============================================================================
// TYPES
// ============================================================================

export interface ReportKpis {
  totalEvents: number;
  activeEvents: number;
  averageOccupancyDays: number | null;
  occupancyExceeded: number;
  averageUgmPerHa: number | null;
  averageRestDays: number | null;
  paddocksBelowMinRest: number;
  paddocksOccupied: number;
  paddocksNeverGrazed: number;
}

export interface PaddockUsage {
  paddockId: string;
  paddockName: string;
  areaHa: number;
  events: number;
  totalOccupancyDays: number;
  averageUgmPerHa: number;
  occupancyExceeded: number;
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Average of a list, or null when empty
 */
function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * True for an event that is still running
 */
export function isActiveEvent(event: TimelineEvent): boolean {
  return event.endAt === null;
}

// ============================================================================
// FUNCTIONS
// ============================================================================

/**
 * Builds the headline numbers of the report
 */
export function buildReportKpis(
  events: TimelineEvent[],
  paddocks: PaddockRestRow[]
): ReportKpis {
  const finished = events.filter((event) => !isActiveEvent(event));
  const restValues = paddocks
    .map((paddock) => paddock.restDays)
    .filter((days): days is number => days !== null);

  return {
    totalEvents: events.length,
    activeEvents: events.length - finished.length,
    averageOccupancyDays: average(finished.map((event) => event.occupancyDays)),
    occupancyExceeded: events.filter((event) => event.occupancyExceedsThreshold).length,
    averageUgmPerHa: average(events.map((event) => event.ugmPerHa)),
    averageRestDays: average(restValues),
    paddocksBelowMinRest: restValues.filter((days) => days < MIN_REST_DAYS).length,
    paddocksOccupied: paddocks.filter((paddock) => paddock.state === "OCCUPIED").length,
    paddocksNeverGrazed: paddocks.filter((paddock) => paddock.state === "NO_HISTORY").length,
  };
}

/**
 * Groups grazing events by paddock, busiest paddock first
 */
export function buildPaddockUsage(events: TimelineEvent[]): PaddockUsage[] {
  const byPaddock = new Map<string, TimelineEvent[]>();
  for (const event of events) {
    const list = byPaddock.get(event.paddockId) ?? [];
    list.push(event);
    byPaddock.set(event.paddockId, list);
  }

  return [...byPaddock.values()]
    .map((list) => ({
      paddockId: list[0].paddockId,
      paddockName: list[0].paddockName,
      areaHa: list[0].paddockAreaHa,
      events: list.length,
      totalOccupancyDays: list.reduce((sum, event) => sum + event.occupancyDays, 0),
      averageUgmPerHa: average(list.map((event) => event.ugmPerHa)) ?? 0,
      occupancyExceeded: list.filter((event) => event.occupancyExceedsThreshold).length,
    }))
    .sort((a, b) => b.totalOccupancyDays - a.totalOccupancyDays);
}

/**
 * Joins rest days with the PRV state. The rest-days endpoint only looks at
 * finished events, so a paddock in its first grazing shows up as never
 * grazed there; the PRV state tells it is occupied.
 */
export function buildPaddockRestRows(
  restPaddocks: PaddockRest[],
  prvPaddocks: PaddockWithPrv[]
): PaddockRestRow[] {
  const stateById = new Map(prvPaddocks.map((paddock) => [paddock.id, paddock.prv.state]));
  return restPaddocks.map((paddock) => {
    const state = stateById.get(paddock.paddockId) ?? (paddock.neverGrazed ? "NO_HISTORY" : "RESTING");
    const isOccupied = state === "OCCUPIED";
    return { ...paddock, state, restDays: isOccupied ? null : paddock.restDays };
  });
}

/**
 * Sorts paddocks by rest days, longest rest first; occupied and never grazed last
 */
export function sortByRestDays(paddocks: PaddockRestRow[]): PaddockRestRow[] {
  const restOf = (paddock: PaddockRestRow) => paddock.restDays ?? -1;
  return [...paddocks].sort((a, b) => restOf(b) - restOf(a));
}

/**
 * Most recent grazing events first, capped to HISTORY_LIMIT
 */
export function latestEvents(events: TimelineEvent[]): TimelineEvent[] {
  return [...events]
    .sort((a, b) => b.startAt.localeCompare(a.startAt))
    .slice(0, HISTORY_LIMIT);
}
