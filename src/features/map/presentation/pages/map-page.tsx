"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { MapView } from "../components/map-view";

// ============================================================================
// TYPES
// ============================================================================

interface MapPageContentProps {
  farmId: string | null;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * MapPageContent Component
 *
 * Client component for map rendering.
 * Displays interactive map with paddocks and water points.
 *
 * Features:
 * - ESRI satellite base layer
 * - Paddock polygons with hover/click
 * - Water point markers
 * - Side panel with paddock/water point details
 *
 * Note: Sidebar and Header are rendered by (authenticated)/layout.tsx
 * Note: farmId is passed from server component
 */
export function MapPageContent({ farmId }: MapPageContentProps) {
  if (!farmId) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-foreground-secondary text-lg">
            Por favor, seleccione un campo para ver el mapa
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full relative overflow-hidden">
      <MapView farmId={farmId} />
    </div>
  );
}
