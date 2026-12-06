// ============================================================================
// REPORTS DOMAIN TYPES
// ============================================================================
// Response shapes of the API insights endpoints used by the reports page.

/**
 * One grazing event from GET /farms/:farmId/insights/timeline
 */
export interface TimelineEvent {
  eventId: string;
  paddockId: string;
  paddockName: string;
  paddockAreaHa: number;
  herdGroupId: string;
  herdGroupName: string;
  eventUgm: number;
  startAt: string;
  endAt: string | null;
  status: string;
  occupancyHours: number;
  occupancyDays: number;
  ugmPerHa: number;
  occupancyExceedsThreshold: boolean;
  stockingRateExceedsThreshold: boolean | null;
}

/**
 * Response from GET /farms/:farmId/insights/timeline
 */
export interface TimelineResponse {
  events: TimelineEvent[];
  occupancyThresholdDays: number;
  stockingRateThresholdUgmPerHa: number | null;
  fromDate: string;
  toDate: string;
}

/**
 * One paddock from GET /farms/:farmId/insights/rest-days
 */
export interface PaddockRest {
  paddockId: string;
  paddockName: string;
  areaHa: number;
  restDays: number | null;
  neverGrazed: boolean;
  lastGrazingEndDate: string | null;
}

/**
 * Response from GET /farms/:farmId/insights/rest-days
 */
export interface RestDaysResponse {
  paddocks: PaddockRest[];
  calculatedAt: string;
}

/**
 * PRV state the API calculates per paddock (GET /farms/:farmId/paddocks)
 */
export type PaddockPrvState = "OCCUPIED" | "RESTING" | "READY" | "NO_HISTORY";

/**
 * Minimal paddock data from GET /farms/:farmId/paddocks
 */
export interface PaddockWithPrv {
  id: string;
  prv: { state: PaddockPrvState };
}

/**
 * Rest data of one paddock plus its current PRV state
 */
export interface PaddockRestRow extends PaddockRest {
  state: PaddockPrvState;
}

/**
 * Everything the reports page renders
 */
export interface ReportData {
  timeline: TimelineResponse;
  restDays: RestDaysResponse;
  paddocks: PaddockWithPrv[];
}
