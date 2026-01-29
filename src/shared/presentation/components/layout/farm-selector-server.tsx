// ============================================================================
// IMPORTS
// ============================================================================

import { FarmSelector } from "@/features/farms";
import { setActiveFarmAction, getActiveFarmId } from "@/features/dashboard/application/actions";
import { farmsApiClient } from "@/features/farms/infrastructure/farms-api-client";
import type { Farm } from "@/features/farms/domain/types";

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Loads farms and active farm ID from server
 */
async function loadFarmsData(): Promise<{
  farms: Farm[];
  activeFarmId: string | null;
}> {
  try {
    const farms = await farmsApiClient.getFarms();

    if (farms.length === 0) {
      return { farms: [], activeFarmId: null };
    }

    // Get active farm from cookie
    const persistedFarmId = await getActiveFarmId();

    // Use persisted farm if valid, otherwise use first farm
    const activeFarmId =
      persistedFarmId && farms.some((farm) => farm.id === persistedFarmId)
        ? persistedFarmId
        : farms[0].id;

    return { farms, activeFarmId };
  } catch (error) {
    console.error("[FarmSelectorServer] Error loading farms:", error);
    return { farms: [], activeFarmId: null };
  }
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * FarmSelectorServer Component
 *
 * Server wrapper for the FarmSelector client component.
 * Loads farms data on the server and passes it to the client component.
 *
 * Features:
 * - Fetches farms data from API on server
 * - Reads active farm from cookie
 * - Passes data to client component with server action for farm changes
 * - Handles errors gracefully
 */
export async function FarmSelectorServer() {
  const { farms, activeFarmId } = await loadFarmsData();

  return (
    <FarmSelector
      farms={farms}
      activeFarmId={activeFarmId}
      onFarmChange={setActiveFarmAction}
    />
  );
}
