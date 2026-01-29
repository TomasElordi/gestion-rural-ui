import { apiFetch } from "@/shared/infrastructure/http/api-client";
import type { DashboardStats } from "../domain/types";
import type { CriticalAlert } from "../domain/insights-types";
import { getActiveAlerts, getRestDaysInsights } from "./insights-api-client";
import {
  processAlertsFromEvents,
  filterCriticalAlerts,
} from "../domain/alert-processor";
import { getAlertConfig } from "../domain/alert-config";

// ============================================================================
// BACKEND RESPONSE TYPES
// ============================================================================

/**
 * Base grazing event from backend
 */
interface GrazingEvent {
  id: string;
  farmId: string;
  herdGroupId: string;
  paddockId: string;
  status: string;
  startAt: string;
  endAt: string | null;
  ugmSnapshot: number;
  notes: string | null;
  durationHours: number | null;
  durationDays: number | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Grazing event for stocking rate from backend (extended version)
 */
interface StockingRateEvent {
  eventId: string;
  paddockId: string;
  paddockName: string;
  paddockAreaHa: number;
  herdGroupId: string;
  herdGroupName: string;
  eventUgm: number;
  ugmPerHa: number;
  exceedsThreshold: boolean;
  startAt: string;
  endAt: string | null;
  status: "active" | "done";
}

/**
 * Response from GET /farms/:id/insights/stocking-rate
 */
interface StockingRateResponse {
  events: StockingRateEvent[];
  thresholdUgmPerHa: string;
  fromDate: string;
  toDate: string;
}

/**
 * Paddock from backend with rest days information
 */
interface Paddock {
  paddockId: string;
  paddockName: string;
  areaHa: number;
  restDays: number | null;
  neverGrazed: boolean;
  lastGrazingEndDate: string | null;
}

/**
 * Response from GET /farms/:id/insights/rest-days
 */
interface RestDaysResponse {
  paddocks: Paddock[];
  calculatedAt: string;
}

/**
 * Response from GET /farms/:id/grazing-events?status=active
 */
type GrazingEventsResponse = GrazingEvent[];

/**
 * Occupancy event from backend
 */
interface OccupancyEvent {
  eventId: string;
  paddockId: string;
  paddockName: string;
  herdGroupId: string;
  herdGroupName: string;
  startAt: string;
  endAt: string | null;
  status: "active" | "done";
  occupancyHours: number;
  occupancyDays: number;
  exceedsThreshold: boolean;
}

/**
 * Response from GET /farms/:id/insights/occupancy
 */
interface OccupancyResponse {
  events: OccupancyEvent[];
  thresholdDays: string;
  fromDate: string;
  toDate: string;
}

// ============================================================================
// API CLIENT FUNCTIONS
// ============================================================================

/**
 * Get stocking rate (Carga Global)
 *
 * @param farmId - The farm ID
 * @param from - Start date (YYYY-MM-DD)
 * @param to - End date (YYYY-MM-DD)
 * @param token - Optional access token for client-side calls
 * @returns Stocking rate data
 */
export async function getStockingRate(
  farmId: string,
  from: string,
  to: string,
  token?: string
): Promise<StockingRateResponse> {
  return apiFetch<StockingRateResponse>(
    `/farms/${farmId}/insights/stocking-rate?from=${from}&to=${to}`,
    { token }
  );
}

/**
 * Get ready paddocks (Potreros Listos)
 *
 * @param farmId - The farm ID
 * @param token - Optional access token for client-side calls
 * @returns Ready paddocks data
 */
export async function getRestDays(
  farmId: string,
  token?: string
): Promise<RestDaysResponse> {
  return apiFetch<RestDaysResponse>(`/farms/${farmId}/insights/rest-days`, {
    token,
  });
}

/**
 * Get active grazing events (Animales en Pastoreo)
 *
 * @param farmId - The farm ID
 * @param from - Start date (YYYY-MM-DD)
 * @param to - End date (YYYY-MM-DD)
 * @param token - Optional access token for client-side calls
 * @returns Active grazing events data
 */
export async function getGrazingEvents(
  farmId: string,
  from?: string,
  to?: string,
  token?: string
): Promise<GrazingEventsResponse> {
  return apiFetch<GrazingEventsResponse>(
    `/farms/${farmId}/grazing-events?${from ? `from=${from}&` : ""}${
      to ? `to=${to}&` : ""
    }status=active`,
    { token }
  );
}

/**
 * Get average occupancy (Ocupación Promedio)
 *
 * @param farmId - The farm ID
 * @param from - Start date (YYYY-MM-DD)
 * @param to - End date (YYYY-MM-DD)
 * @param token - Optional access token for client-side calls
 * @returns Occupancy data
 */
export async function getOccupancy(
  farmId: string,
  from: string,
  to: string,
  token?: string
): Promise<OccupancyResponse> {
  return apiFetch<OccupancyResponse>(
    `/farms/${farmId}/insights/occupancy?from=${from}&to=${to}`,
    { token }
  );
}

/**
 * Get all dashboard statistics
 *
 * Fetches all KPI data in parallel and returns a unified DashboardStats object.
 *
 * @param farmId - The farm ID
 * @param from - Start date (YYYY-MM-DD)
 * @param to - End date (YYYY-MM-DD)
 * @param token - Optional access token for client-side calls
 * @returns Complete dashboard statistics
 * @throws {ApiError} If any API call fails
 */
export async function getDashboardStats(
  farmId: string,
  from: string,
  to: string,
  token?: string
): Promise<DashboardStats> {
  // Fetch all stats in parallel for better performance
  const [stockingRate, restDays, grazingEvents, occupancy] = await Promise.all([
    getStockingRate(farmId, from, to, token),
    getRestDays(farmId, token),
    getGrazingEvents(farmId, undefined, undefined, token),
    getOccupancy(farmId, from, to, token),
  ]);
  // Calculate global stocking rate (Carga Global) from active events
  // Only consider active events for current stocking rate
  const activeEvents = stockingRate.events.filter(
    (event) => event.status === "active"
  );

  let globalStockingRate = 0;
  console.log("[globalStockingRate] activeEvents:");
  if (activeEvents.length > 0) {
    // Calculate: Total UGM / Total Area in use
    const totalUgm = activeEvents.reduce(
      (sum, event) => sum + event.eventUgm,
      0
    );
    console.log("[globalStockingRate] totalUgm", totalUgm);
    // Get unique paddocks (in case multiple herds on same paddock)
    const paddockAreas = new Map<string, number>();
    activeEvents.forEach((event) => {
      paddockAreas.set(event.paddockId, event.paddockAreaHa);
    });

    console.log("[globalStockingRate] paddockAreas:", paddockAreas);

    const totalArea = Array.from(paddockAreas.values()).reduce(
      (sum, area) => sum + area,
      0
    );
    console.log("[globalStockingRate] totalArea", totalArea);

    globalStockingRate = totalArea > 0 ? totalUgm / totalArea : 0;
  }

  // Calculate ready paddocks (those with sufficient rest days or never grazed)
  // A paddock is "ready" if:
  // - It has never been grazed (neverGrazed: true), OR
  // - It has rested for at least 21 days (restDays >= 21)
  const readyPaddocksCount = restDays.paddocks.filter(
    (p) => p.neverGrazed || (p.restDays !== null && p.restDays >= 21)
  ).length;
  const totalPaddocksCount = restDays.paddocks.length;

  // Calculate grazing animals from active events (UGM)
  const grazingAnimalsCount = Math.round(
    grazingEvents.reduce((sum, event) => sum + event.ugmSnapshot, 0)
  );
  const uniqueLots = new Set(grazingEvents.map((e) => e.herdGroupId)).size;

  // Calculate average occupancy from finished events
  const thresholdDays = parseFloat(occupancy.thresholdDays) || 3;

  // Only consider finished events (status "done") for average calculation
  const finishedEvents = occupancy.events.filter(
    (event) => event.status === "done"
  );

  let totalOccupancyDays = 0;
  finishedEvents.forEach((event) => {
    // Use pre-calculated occupancyDays from backend
    totalOccupancyDays += event.occupancyDays;
  });

  const averageDays =
    finishedEvents.length > 0 ? totalOccupancyDays / finishedEvents.length : 0;

  // Transform backend responses to frontend format
  return {
    globalLoad: {
      value: parseFloat(globalStockingRate.toFixed(2)),
      unit: "UGM/ha",
      percentageChange: 0, // TODO: Requires historical data from backend to calculate month-over-month change
    },
    readyPaddocks: {
      total: readyPaddocksCount,
      parcels: totalPaddocksCount,
    },
    grazingAnimals: {
      count: grazingAnimalsCount,
      mainLotsDistribution:
        uniqueLots > 0
          ? `Repartidos en ${uniqueLots} lote${
              uniqueLots > 1 ? "s" : ""
            } principal${uniqueLots > 1 ? "es" : ""}`
          : "Sin lotes activos",
    },
    averageOccupation: {
      days: parseFloat(averageDays.toFixed(1)),
      targetDays: thresholdDays,
    },
  };
}

/**
 * Get critical alerts for a farm
 *
 * Fetches active alerts and processes them to identify critical issues.
 * Server-side version of the useCriticalAlerts hook.
 *
 * @param farmId - The farm ID
 * @param from - Start date (ISO 8601 format)
 * @param to - End date (ISO 8601 format)
 * @param token - Optional access token for client-side calls
 * @returns Array of critical alerts
 * @throws {ApiError} If any API call fails
 */
export async function getCriticalAlerts(
  farmId: string,
  from: string,
  to: string,
  token?: string
): Promise<CriticalAlert[]> {
  // Get alert configuration
  const config = getAlertConfig();

  // Fetch data in parallel
  const [activeAlertsResponse, restDaysResponse] = await Promise.all([
    getActiveAlerts(farmId, from, to, token),
    getRestDaysInsights(farmId, token).catch(() => ({
      paddocks: [],
      calculatedAt: new Date().toISOString(),
    })), // Rest days is optional
  ]);

  // Extract events from active alerts response
  const grazingEvents = activeAlertsResponse.events || [];

  // Extract rest days data
  const restDays = restDaysResponse.paddocks || [];

  // Process alerts
  const processedAlerts = processAlertsFromEvents(
    grazingEvents,
    restDays,
    config
  );

  // Filter to critical/warning only
  return filterCriticalAlerts(processedAlerts);
}
