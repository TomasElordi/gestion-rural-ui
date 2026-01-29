// ============================================================================
// IMPORTS
// ============================================================================

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { farmsApiClient } from "../../infrastructure/farms-api-client";

/**
 * @deprecated - Zustand store has been removed. This hook no longer works.
 * Use server-side data fetching instead (see JSDoc below).
 */

// ============================================================================
// HOOK
// ============================================================================

/**
 * useFarms Hook
 *
 * @deprecated This hook is deprecated. Use server-side data fetching with props instead.
 *
 * For server components, fetch farms and pass as props:
 * ```tsx
 * // In Server Component
 * import { farmsApiClient } from "@/features/farms/infrastructure/farms-api-client";
 * import { getActiveFarmId } from "@/features/dashboard/application/actions";
 *
 * const farms = await farmsApiClient.getFarms();
 * const activeFarmId = await getActiveFarmId();
 *
 * // Pass to client component
 * <MyComponent farms={farms} activeFarmId={activeFarmId} />
 * ```
 *
 * Then handle farm changes with Server Actions instead of client state:
 * ```tsx
 * import { setActiveFarmAction } from "@/features/dashboard/application/actions";
 *
 * const handleFarmChange = async (farmId: string) => {
 *   await setActiveFarmAction(farmId);
 * };
 * ```
 *
 * Fetches farms from backend and manages farm state.
 * Automatically loads farms on mount if not already loaded.
 *
 * Usage:
 * ```tsx
 * const { farms, activeFarmId, setActiveFarmId, isLoading, error } = useFarms();
 * ```
 */
export function useFarms() {
  const { data: session, status } = useSession();

  // This hook is deprecated and no longer functional since Zustand store was removed
  // Use server-side data fetching instead (see JSDoc above)
  console.error("[useFarms] This hook is deprecated. Use server-side data fetching instead.");

  return {
    farms: [],
    activeFarmId: null,
    activeFarm: null,
    setActiveFarmId: () => {
      console.error("[useFarms] setActiveFarmId is no longer available. Use server actions instead.");
    },
    isLoading: false,
    error: "This hook is deprecated. Use server-side data fetching instead.",
  };

  /* DEPRECATED CODE - Kept for reference
  const {
    farms,
    activeFarmId,
    setFarms,
    setActiveFarmId,
    isLoading,
    setIsLoading,
    error,
    setError,
    getActiveFarm,
    reset,
  } = useFarmStore();

  // DEPRECATED CODE - All code below is commented out as the Zustand store was removed
  */
}
