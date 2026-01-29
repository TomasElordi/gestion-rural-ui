// ============================================================================
// ALERT CONFIGURATION
// ============================================================================

import type { AlertConfig } from "./insights-types";

/**
 * Default alert thresholds
 *
 * These values determine when alerts are triggered:
 * - SOBREPASTOREO: occupancyDays > maxOccupancyDays
 * - ROTAR HOY: occupancyDays >= rotateWarningDays && <= maxOccupancyDays
 * - ÓPTIMO: occupancyDays < rotateWarningDays
 * - DESCANSO INSUFICIENTE: restDays < minRestDays (when available)
 */
export const DEFAULT_ALERT_CONFIG: AlertConfig = {
  maxOccupancyDays: 3,
  rotateWarningDays: 2.5,
  optimalMaxDays: 2.5,
  minRestDays: 30, // Optional minimum rest days threshold
};

/**
 * Get alert configuration from environment or use defaults
 *
 * Environment variables (optional):
 * - NEXT_PUBLIC_MAX_OCCUPANCY_DAYS: Maximum days before overgrazing
 * - NEXT_PUBLIC_ROTATE_WARNING_DAYS: Days to show rotation warning
 * - NEXT_PUBLIC_MIN_REST_DAYS: Minimum rest days threshold
 */
export function getAlertConfig(): AlertConfig {
  const maxOccupancyDays = process.env.NEXT_PUBLIC_MAX_OCCUPANCY_DAYS
    ? parseFloat(process.env.NEXT_PUBLIC_MAX_OCCUPANCY_DAYS)
    : DEFAULT_ALERT_CONFIG.maxOccupancyDays;

  const rotateWarningDays = process.env.NEXT_PUBLIC_ROTATE_WARNING_DAYS
    ? parseFloat(process.env.NEXT_PUBLIC_ROTATE_WARNING_DAYS)
    : DEFAULT_ALERT_CONFIG.rotateWarningDays;

  const minRestDays = process.env.NEXT_PUBLIC_MIN_REST_DAYS
    ? parseFloat(process.env.NEXT_PUBLIC_MIN_REST_DAYS)
    : DEFAULT_ALERT_CONFIG.minRestDays;

  return {
    maxOccupancyDays,
    rotateWarningDays,
    optimalMaxDays: rotateWarningDays,
    minRestDays,
  };
}
