// ============================================================================
// IMPORTS
// ============================================================================

import { CriticalAlertsTable } from "./critical-alerts-table";
import { CriticalAlertsError } from "./critical-alerts-error";
import { getCriticalAlerts } from "../../infrastructure/dashboard-api-client";
import { getActiveFarmId } from "../../application/actions";

// ============================================================================
// TYPES
// ============================================================================

interface CriticalAlertsServerProps {
  from: string;
  to: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * CriticalAlertsServer Component
 *
 * Server component wrapper for CriticalAlertsTable.
 * Fetches critical alerts from the API and renders the table.
 *
 * Features:
 * - Fetches alerts on the server
 * - Gets active farm from cookie
 * - Handles errors with error boundary
 * - Used with Suspense for loading states
 *
 * @param from - Start date for alerts (ISO format)
 * @param to - End date for alerts (ISO format)
 */
export async function CriticalAlertsServer({ from, to }: CriticalAlertsServerProps) {
  const result = await loadAlerts(from, to);

  if (result.kind === "no-farm") {
    return (
      <div className="bg-background rounded-xl border border-border p-6">
        <div className="text-center text-foreground-tertiary py-8">
          Selecciona una finca para ver las alertas
        </div>
      </div>
    );
  }

  if (result.kind === "error") {
    return <CriticalAlertsError error={result.message} />;
  }

  return <CriticalAlertsTable alerts={result.alerts} />;
}

type LoadAlertsResult =
  | { kind: "ok"; alerts: Awaited<ReturnType<typeof getCriticalAlerts>> }
  | { kind: "no-farm" }
  | { kind: "error"; message: string };

async function loadAlerts(from: string, to: string): Promise<LoadAlertsResult> {
  try {
    // Get active farm from cookie
    const activeFarmId = await getActiveFarmId();
    if (!activeFarmId) return { kind: "no-farm" };

    // Fetch alerts from API
    const alerts = await getCriticalAlerts(activeFarmId, from, to);
    return { kind: "ok", alerts };
  } catch (error) {
    console.error("[CriticalAlertsServer] Error loading alerts:", error);
    const message = error instanceof Error ? error.message : "Error desconocido";
    return { kind: "error", message };
  }
}
