// ============================================================================
// IMPORTS
// ============================================================================

import { StatsCards } from "./stats-cards";
import { StatsCardsError } from "./stats-cards-error";
import { getDashboardStats } from "../../infrastructure/dashboard-api-client";
import { getActiveFarmId } from "../../application/actions";

// ============================================================================
// TYPES
// ============================================================================

interface StatsCardsServerProps {
  from: string;
  to: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * StatsCardsServer Component
 *
 * Server component wrapper for StatsCards.
 * Fetches dashboard stats from the API and renders the cards.
 *
 * Features:
 * - Fetches stats on the server
 * - Gets active farm from cookie
 * - Handles errors with error boundary
 * - Used with Suspense for loading states
 *
 * @param from - Start date for stats (ISO format)
 * @param to - End date for stats (ISO format)
 */
export async function StatsCardsServer({ from, to }: StatsCardsServerProps) {
  const result = await loadStats(from, to);

  if (result.kind === "no-farm") {
    return (
      <div className="text-center text-foreground-tertiary py-8">
        Selecciona una finca para ver las estadísticas
      </div>
    );
  }

  if (result.kind === "error") {
    return <StatsCardsError error={result.message} />;
  }

  return <StatsCards stats={result.stats} />;
}

type LoadStatsResult =
  | { kind: "ok"; stats: Awaited<ReturnType<typeof getDashboardStats>> }
  | { kind: "no-farm" }
  | { kind: "error"; message: string };

async function loadStats(from: string, to: string): Promise<LoadStatsResult> {
  try {
    // Get active farm from cookie
    const activeFarmId = await getActiveFarmId();
    if (!activeFarmId) return { kind: "no-farm" };

    // Fetch stats from API
    const stats = await getDashboardStats(activeFarmId, from, to);
    return { kind: "ok", stats };
  } catch (error) {
    console.error("[StatsCardsServer] Error loading stats:", error);
    const message = error instanceof Error ? error.message : "Error desconocido";
    return { kind: "error", message };
  }
}
