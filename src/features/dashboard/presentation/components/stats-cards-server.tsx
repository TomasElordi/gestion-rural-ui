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
  try {
    // Get active farm from cookie
    const activeFarmId = await getActiveFarmId();

    if (!activeFarmId) {
      return (
        <div className="text-center text-foreground-tertiary py-8">
          Selecciona una finca para ver las estadísticas
        </div>
      );
    }

    // Fetch stats from API
    const stats = await getDashboardStats(activeFarmId, from, to);

    return <StatsCards stats={stats} />;
  } catch (error) {
    console.error("[StatsCardsServer] Error loading stats:", error);
    const errorMessage = error instanceof Error ? error.message : "Error desconocido";
    return <StatsCardsError error={errorMessage} />;
  }
}
