// ============================================================================
// IMPORTS
// ============================================================================

import { PaddocksApiClient } from "@/features/paddocks/infrastructure/paddocks-api-client";
import { PaddockStateChart } from "./paddock-state-chart";
import { getActiveFarmId } from "../../application/actions";
import type { PaddockStateItem } from "../../domain/paddock-state-summary";

// ============================================================================
// CONSTANTS
// ============================================================================

const CARD_CLASSES = "bg-background rounded-xl border border-border p-6";

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Fetches the farm's active paddocks with their PRV state, or null on API errors
 */
async function loadPaddockStates(farmId: string): Promise<PaddockStateItem[] | null> {
  try {
    const paddocks = await PaddocksApiClient.findAll(farmId);
    return paddocks
      .filter((paddock) => paddock.isActive)
      .map((paddock) => ({
        id: paddock.id,
        name: paddock.name,
        state: paddock.prv.state,
        restDays: paddock.prv.restDays,
      }));
  } catch (error) {
    console.error("[PaddockStateChartServer] Error loading paddocks:", error);
    return null;
  }
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Plain message card used for the no-farm and error cases
 */
function ChartMessage({ message }: { message: string }) {
  return (
    <div className={CARD_CLASSES}>
      <h2 className="text-lg font-bold text-foreground mb-4">Estado de Potreros</h2>
      <p className="text-center text-sm text-foreground-tertiary py-8">{message}</p>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * PaddockStateChartServer Component
 *
 * Loads the active farm's paddocks (each with its PRV state) from
 * GET /farms/:farmId/paddocks and renders the state chart.
 */
export async function PaddockStateChartServer() {
  const activeFarmId = await getActiveFarmId();
  if (!activeFarmId) {
    return <ChartMessage message="Seleccioná una finca para ver el estado de los potreros" />;
  }

  const paddocks = await loadPaddockStates(activeFarmId);
  if (!paddocks) {
    return <ChartMessage message="No se pudo cargar el estado de los potreros" />;
  }

  return <PaddockStateChart paddocks={paddocks} />;
}
