// ============================================================================
// IMPORTS
// ============================================================================

import { MapPageContent } from "@/features/map";
import { getActiveFarmId } from "@/features/dashboard/application/actions";

// ============================================================================
// PAGE COMPONENT
// ============================================================================

/**
 * Map Page (Server Component)
 *
 * Displays an interactive map with:
 * - ESRI satellite base layer
 * - Paddocks (polygons)
 * - Water points (markers)
 * - Interactive hover/click on paddocks
 *
 * Note: Sidebar and Header are rendered by (authenticated)/layout.tsx
 * Note: Loads active farm ID from cookie server-side
 */
export default async function MapPage() {
  // Get active farm ID from cookie
  const farmId = await getActiveFarmId();

  return <MapPageContent farmId={farmId} />;
}
