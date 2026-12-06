// ============================================================================
// REPORTS API CLIENT
// ============================================================================
// Server-side calls to the API insights endpoints. The shared apiFetch
// injects the session token.

import { apiClient } from "@/shared/infrastructure/http/api-client";
import type { DateRange } from "@/shared/utils/date-helpers";
import type {
  PaddockWithPrv,
  ReportData,
  RestDaysResponse,
  TimelineResponse,
} from "../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const ENDPOINTS = {
  timeline: (farmId: string) => `/farms/${farmId}/insights/timeline`,
  restDays: (farmId: string) => `/farms/${farmId}/insights/rest-days`,
  paddocks: (farmId: string) => `/farms/${farmId}/paddocks`,
} as const;

// ============================================================================
// API CLIENT FUNCTIONS
// ============================================================================

/**
 * GET /farms/:farmId/insights/timeline?from=&to=
 */
export function getTimeline(farmId: string, range: DateRange): Promise<TimelineResponse> {
  const params = new URLSearchParams({ from: range.from, to: range.to });
  return apiClient.get<TimelineResponse>(`${ENDPOINTS.timeline(farmId)}?${params}`);
}

/**
 * GET /farms/:farmId/insights/rest-days
 */
export function getRestDays(farmId: string): Promise<RestDaysResponse> {
  return apiClient.get<RestDaysResponse>(ENDPOINTS.restDays(farmId));
}

/**
 * GET /farms/:farmId/paddocks (only the PRV state is used here)
 */
export function getPaddockStates(farmId: string): Promise<PaddockWithPrv[]> {
  return apiClient.get<PaddockWithPrv[]>(ENDPOINTS.paddocks(farmId));
}

/**
 * Loads all the data of the reports page in parallel
 */
export async function getReportData(farmId: string, range: DateRange): Promise<ReportData> {
  const [timeline, restDays, paddocks] = await Promise.all([
    getTimeline(farmId, range),
    getRestDays(farmId),
    getPaddockStates(farmId),
  ]);
  return { timeline, restDays, paddocks };
}
