// ============================================================================
// DOMAIN TYPES - INSIGHTS
// ============================================================================

/**
 * Grazing event status
 */
export type GrazingEventStatus = "active" | "completed" | "planned";

/**
 * Alert severity level
 */
export type AlertSeverity = "critical" | "warning" | "info" | "success";

/**
 * Paddock occupancy data from insights API
 */
export interface PaddockOccupancy {
  paddockId: string;
  paddockName: string;
  occupancyDays: number;
  herdGroupId?: string;
  herdGroupName?: string;
  entryDate: string;
  expectedExitDate?: string;
}

/**
 * Rest days data from insights API
 */
export interface PaddockRestDays {
  paddockId: string;
  paddockName: string;
  areaHa: number;
  restDays: number | null;
  neverGrazed: boolean;
  lastGrazingEndDate: string | null;
}

/**
 * Grazing event from API
 */
export interface GrazingEvent {
  id: string;
  paddockId: string;
  paddockName: string;
  herdGroupId: string;
  herdGroupName: string;
  entryDate: string;
  exitDate?: string | null;
  status: GrazingEventStatus;
  occupancyDays: number;
  occupancyHours: number;
  ugmSnapshot: number;
  notes?: string | null;
}

/**
 * Processed alert data for display
 */
export interface CriticalAlert {
  id: string;
  paddockId: string;
  paddockName: string;
  herdGroupName: string;
  occupancyDays: number;
  restDays?: number;
  severity: AlertSeverity;
  state: "SOBREPASTOREO" | "ROTAR HOY" | "ÓPTIMO" | "DESCANSO INSUFICIENTE";
  message: string;
}

/**
 * Configuration for alert thresholds
 */
export interface AlertConfig {
  maxOccupancyDays: number;
  rotateWarningDays: number;
  optimalMaxDays: number;
  minRestDays?: number;
}

/**
 * API Response types
 */
export interface OccupancyResponse {
  data: PaddockOccupancy[];
}

export interface RestDaysResponse {
  paddocks: PaddockRestDays[];
  calculatedAt: string;
}

export interface GrazingEventsResponse {
  data: GrazingEvent[];
}

/**
 * Active alerts response from /insights/active-alerts
 */
export interface ActiveAlertsResponse {
  events: GrazingEvent[];
  calculatedAt: string;
}
