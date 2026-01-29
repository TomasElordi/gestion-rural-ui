"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { getActiveAlerts, getRestDaysInsights } from "../../infrastructure/insights-api-client";
import { processAlertsFromEvents, filterCriticalAlerts } from "../../domain/alert-processor";
import { getAlertConfig } from "../../domain/alert-config";
import type { CriticalAlert } from "../../domain/insights-types";

// ============================================================================
// TYPES
// ============================================================================

interface UseCriticalAlertsResult {
  alerts: CriticalAlert[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

interface UseCriticalAlertsOptions {
  autoFetch?: boolean;
  includeAllAlerts?: boolean;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * useCriticalAlerts Hook
 *
 * @deprecated This hook is deprecated. Use server-side data fetching instead.
 *
 * For server components, use getCriticalAlerts from infrastructure/dashboard-api-client:
 * ```tsx
 * // In Server Component
 * import { getCriticalAlerts } from "@/features/dashboard/infrastructure/dashboard-api-client";
 *
 * const alerts = await getCriticalAlerts(farmId, from, to);
 * ```
 *
 * Then pass alerts as props to client components instead of fetching client-side.
 *
 * Fetches and processes critical alerts for active grazing events.
 *
 * Features:
 * - Fetches active grazing events and rest days data
 * - Processes alerts based on configurable thresholds
 * - Filters to show only critical/warning alerts (optional)
 * - Automatic refetch when parameters change
 * - Loading and error states
 * - Manual refetch capability
 *
 * @param farmId - Farm ID to fetch alerts for
 * @param from - Start date (ISO 8601 format)
 * @param to - End date (ISO 8601 format)
 * @param options - Configuration options
 * @returns Alerts data, loading state, error, and refetch function
 *
 * @example
 * ```tsx
 * const { alerts, isLoading, error, refetch } = useCriticalAlerts(
 *   farmId,
 *   '2024-01-01T00:00:00Z',
 *   '2024-01-31T23:59:59Z'
 * );
 * ```
 */
export function useCriticalAlerts(
  farmId: string | null,
  from: string,
  to: string,
  options: UseCriticalAlertsOptions = {}
): UseCriticalAlertsResult {
  const { autoFetch = true, includeAllAlerts = false } = options;

  const { data: session } = useSession();

  const [alerts, setAlerts] = useState<CriticalAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch and process alerts
  const fetchAlerts = useCallback(async () => {
    // Validate inputs
    if (!farmId) {
      setError("Farm ID is required");
      setIsLoading(false);
      return;
    }

    if (!session?.accessToken) {
      setError("Authentication token is required");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Get alert configuration
      const config = getAlertConfig();

      // Fetch data in parallel
      const [activeAlertsResponse, restDaysResponse] = await Promise.all([
        getActiveAlerts(farmId, from, to, session.accessToken),
        getRestDaysInsights(farmId, session.accessToken).catch(() => ({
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

      // Filter to critical/warning only unless includeAllAlerts is true
      const finalAlerts = includeAllAlerts
        ? processedAlerts
        : filterCriticalAlerts(processedAlerts);

      setAlerts(finalAlerts);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch alerts";
      setError(message);
      console.error("[useCriticalAlerts] Error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [farmId, from, to, session?.accessToken, includeAllAlerts]);

  // Auto-fetch on mount and when dependencies change
  useEffect(() => {
    if (autoFetch && farmId && session?.accessToken) {
      fetchAlerts();
    }
  }, [autoFetch, farmId, session?.accessToken, fetchAlerts]);

  return {
    alerts,
    isLoading,
    error,
    refetch: fetchAlerts,
  };
}
