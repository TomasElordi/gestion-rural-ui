// ============================================================================
// ALERT PROCESSOR
// ============================================================================

import type {
  AlertConfig,
  AlertSeverity,
  CriticalAlert,
  GrazingEvent,
  PaddockRestDays,
} from "./insights-types";

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Determine alert severity based on occupancy days and config
 */
function calculateSeverity(
  occupancyDays: number,
  config: AlertConfig
): AlertSeverity {
  if (occupancyDays > config.maxOccupancyDays) {
    return "critical";
  }

  if (occupancyDays >= config.rotateWarningDays) {
    return "warning";
  }

  return "success";
}

/**
 * Determine alert state based on occupancy days and config
 */
function calculateState(
  occupancyDays: number,
  config: AlertConfig,
  hasInsufficientRest: boolean
): CriticalAlert["state"] {
  if (hasInsufficientRest) {
    return "DESCANSO INSUFICIENTE";
  }

  if (occupancyDays > config.maxOccupancyDays) {
    return "SOBREPASTOREO";
  }

  if (
    occupancyDays >= config.rotateWarningDays &&
    occupancyDays <= config.maxOccupancyDays
  ) {
    return "ROTAR HOY";
  }

  return "ÓPTIMO";
}

/**
 * Generate alert message based on state
 */
function generateMessage(
  state: CriticalAlert["state"],
  occupancyDays: number,
  restDays?: number
): string {
  switch (state) {
    case "SOBREPASTOREO":
      return `Sobrepastoreo detectado (${occupancyDays.toFixed(1)} días). Rotar inmediatamente.`;
    case "ROTAR HOY":
      return `Rotación recomendada hoy (${occupancyDays.toFixed(1)} días).`;
    case "DESCANSO INSUFICIENTE":
      return `Descanso insuficiente (${restDays} días). Extender período de descanso.`;
    case "ÓPTIMO":
      return `Estado óptimo (${occupancyDays.toFixed(1)} días).`;
    default:
      return "Estado desconocido";
  }
}

/**
 * Check if paddock has insufficient rest days
 */
function hasInsufficientRest(
  paddockId: string,
  restDaysData: PaddockRestDays[],
  config: AlertConfig
): { hasInsufficient: boolean; restDays?: number } {
  if (!config.minRestDays) {
    return { hasInsufficient: false };
  }

  const restInfo = restDaysData.find((rd) => rd.paddockId === paddockId);

  if (!restInfo || restInfo.restDays === null) {
    return { hasInsufficient: false };
  }

  const hasInsufficient = restInfo.restDays < config.minRestDays;

  return {
    hasInsufficient,
    restDays: restInfo.restDays,
  };
}

// ============================================================================
// MAIN PROCESSOR FUNCTION
// ============================================================================

/**
 * Process grazing events and rest days to generate critical alerts
 *
 * This function:
 * 1. Filters active grazing events
 * 2. Calculates occupancy days for each event
 * 3. Checks rest days if available
 * 4. Determines severity and state based on thresholds
 * 5. Generates appropriate messages
 * 6. Sorts by severity (critical first)
 *
 * @param grazingEvents - Active grazing events from API
 * @param restDaysData - Rest days data from API (optional)
 * @param config - Alert configuration with thresholds
 * @returns Array of critical alerts sorted by severity
 */
export function processAlertsFromEvents(
  grazingEvents: GrazingEvent[],
  restDaysData: PaddockRestDays[] = [],
  config: AlertConfig
): CriticalAlert[] {
  const alerts: CriticalAlert[] = [];

  // Process each active grazing event
  for (const event of grazingEvents) {
    // occupancyDays is now always present from the backend
    const occupancyDays = event.occupancyDays;

    // Check for insufficient rest
    const restCheck = hasInsufficientRest(
      event.paddockId,
      restDaysData,
      config
    );

    // Calculate severity and state
    const severity = calculateSeverity(occupancyDays, config);
    const state = calculateState(
      occupancyDays,
      config,
      restCheck.hasInsufficient
    );

    // Generate message
    const message = generateMessage(state, occupancyDays, restCheck.restDays);

    // Create alert
    const alert: CriticalAlert = {
      id: event.id,
      paddockId: event.paddockId,
      paddockName: event.paddockName,
      herdGroupName: event.herdGroupName,
      occupancyDays,
      restDays: restCheck.restDays,
      severity,
      state,
      message,
    };

    alerts.push(alert);
  }

  // Sort by severity (critical first, then warning, then success)
  const severityOrder: Record<AlertSeverity, number> = {
    critical: 0,
    warning: 1,
    info: 2,
    success: 3,
  };

  alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return alerts;
}

/**
 * Filter alerts to show only critical and warning alerts
 *
 * @param alerts - All processed alerts
 * @returns Only critical and warning alerts
 */
export function filterCriticalAlerts(alerts: CriticalAlert[]): CriticalAlert[] {
  return alerts.filter(
    (alert) => alert.severity === "critical" || alert.severity === "warning"
  );
}
