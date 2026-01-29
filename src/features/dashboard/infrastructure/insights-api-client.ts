// ============================================================================
// INSIGHTS API CLIENT
// ============================================================================

import { apiClient } from "@/shared/infrastructure/http/api-client";
import type {
  ActiveAlertsResponse,
  GrazingEventsResponse,
  OccupancyResponse,
  RestDaysResponse,
} from "../domain/insights-types";

// ============================================================================
// API CLIENT FUNCTIONS
// ============================================================================

/**
 * Fetch paddock occupancy insights
 *
 * GET /farms/:farmId/insights/occupancy?from={from}&to={to}
 *
 * @param farmId - Farm ID
 * @param from - Start date (ISO 8601)
 * @param to - End date (ISO 8601)
 * @param token - Access token (required for client-side calls)
 * @returns Occupancy data for paddocks
 */
export async function getOccupancyInsights(
  farmId: string,
  from: string,
  to: string,
  token?: string
): Promise<OccupancyResponse> {
  const endpoint = `/farms/${farmId}/insights/occupancy`;
  const params = new URLSearchParams({ from, to });

  return apiClient.get<OccupancyResponse>(`${endpoint}?${params}`, { token });
}

/**
 * Fetch paddock rest days insights
 *
 * GET /farms/:farmId/insights/rest-days
 *
 * @param farmId - Farm ID
 * @param token - Access token (required for client-side calls)
 * @returns Rest days data for paddocks
 */
export async function getRestDaysInsights(
  farmId: string,
  token?: string
): Promise<RestDaysResponse> {
  const endpoint = `/farms/${farmId}/insights/rest-days`;

  return apiClient.get<RestDaysResponse>(endpoint, { token });
}

/**
 * Fetch active grazing events
 *
 * GET /farms/:farmId/grazing-events?from={from}&to={to}&status=active
 *
 * @param farmId - Farm ID
 * @param from - Start date (ISO 8601)
 * @param to - End date (ISO 8601)
 * @param token - Access token (required for client-side calls)
 * @returns Active grazing events
 */
export async function getActiveGrazingEvents(
  farmId: string,
  from: string,
  to: string,
  token?: string
): Promise<GrazingEventsResponse> {
  const endpoint = `/farms/${farmId}/grazing-events`;
  const params = new URLSearchParams({ from, to, status: "active" });

  return apiClient.get<GrazingEventsResponse>(`${endpoint}?${params}`, {
    token,
  });
}

/**
 * Fetch active alerts with complete data
 *
 * GET /farms/:farmId/insights/active-alerts?from={from}&to={to}
 *
 * Returns active grazing events with:
 * - Paddock and herd group names (JOINed in backend)
 * - Calculated occupancy days and hours
 * - All data needed for alert processing
 *
 * @param farmId - Farm ID
 * @param from - Start date (ISO 8601) - optional
 * @param to - End date (ISO 8601) - optional
 * @param token - Access token (required for client-side calls)
 * @returns Active alerts with complete event data
 */
export async function getActiveAlerts(
  farmId: string,
  from?: string,
  to?: string,
  token?: string
): Promise<ActiveAlertsResponse> {
  const endpoint = `/farms/${farmId}/insights/active-alerts`;
  const params = new URLSearchParams();

  if (from) params.append("from", from);
  if (to) params.append("to", to);

  const queryString = params.toString();
  const url = queryString ? `${endpoint}?${queryString}` : endpoint;

  return apiClient.get<ActiveAlertsResponse>(url, { token });
}
