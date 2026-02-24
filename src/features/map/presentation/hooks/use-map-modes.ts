// ============================================================================
// USE MAP MODES HOOK
// ============================================================================

/**
 * Manages map interaction modes (view, draw, edit)
 * Handles mode transitions and drawing tool configuration
 */

import { useCallback, useRef, useEffect } from "react";
import type { Map as MaplibreMap, MapMouseEvent } from "maplibre-gl";
import type MapboxDraw from "@mapbox/mapbox-gl-draw";
import type { WaterPoint, GeoJSONPoint } from "../../domain/types";
import type { Paddock } from "@/features/paddocks/domain/types";
import type { MapMode } from "../types/map-internal-types";
import { MAP_CURSORS } from "../config/map-constants";

// ============================================================================
// TYPES
// ============================================================================

interface MapModeCallbacks {
  onWaterPointPositionSelected: (geometry: GeoJSONPoint) => void;
  setIsEditingPaddock: (editing: boolean) => void;
}

interface UseMapModesParams {
  map: React.MutableRefObject<MaplibreMap | null>;
  draw: React.MutableRefObject<MapboxDraw | null>;
  selectedPaddock: Paddock | null;
  selectedWaterPoint: WaterPoint | null;
  callbacks: MapModeCallbacks;
}

export interface UseMapModesReturn {
  handleModeChange: (mode: MapMode) => void;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Provides map mode management functionality
 */
export function useMapModes({
  map,
  draw,
  selectedPaddock,
  selectedWaterPoint,
  callbacks,
}: UseMapModesParams): UseMapModesReturn {
  // Store cleanup function for water point click handler
  const waterPointClickCleanupRef = useRef<(() => void) | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (waterPointClickCleanupRef.current) {
        waterPointClickCleanupRef.current();
        waterPointClickCleanupRef.current = null;
      }
    };
  }, []);

  const handleModeChange = useCallback(
    (newMode: MapMode) => {
      if (!draw.current || !map.current) return;

      // Cleanup previous water point click handler
      if (waterPointClickCleanupRef.current) {
        waterPointClickCleanupRef.current();
        waterPointClickCleanupRef.current = null;
      }

      switch (newMode) {
        case "draw":
          enterDrawPaddockMode(draw.current, callbacks.setIsEditingPaddock);
          break;

        case "edit":
          enterEditPaddockMode(
            draw.current,
            selectedPaddock,
            callbacks.setIsEditingPaddock
          );
          break;

        case "draw-water-point":
          waterPointClickCleanupRef.current = enterDrawWaterPointMode(
            map.current,
            draw.current,
            callbacks.onWaterPointPositionSelected,
            callbacks.setIsEditingPaddock
          );
          break;

        case "edit-water-point":
          waterPointClickCleanupRef.current = enterEditWaterPointMode(
            map.current,
            draw.current,
            callbacks.onWaterPointPositionSelected,
            callbacks.setIsEditingPaddock
          );
          break;

        case "view":
        default:
          enterViewMode(
            map.current,
            draw.current,
            callbacks.setIsEditingPaddock
          );
          break;
      }
    },
    [selectedPaddock, selectedWaterPoint, callbacks]
  );

  return {
    handleModeChange,
  };
}

// ============================================================================
// MODE HANDLERS
// ============================================================================

/**
 * Enters draw paddock mode (polygon drawing)
 */
function enterDrawPaddockMode(
  draw: MapboxDraw,
  setIsEditingPaddock: (editing: boolean) => void
): void {
  draw.changeMode("draw_polygon");
  setIsEditingPaddock(true);
}

/**
 * Enters edit paddock mode (edit existing polygon)
 */
function enterEditPaddockMode(
  draw: MapboxDraw,
  selectedPaddock: Paddock | null,
  setIsEditingPaddock: (editing: boolean) => void
): void {
  if (!selectedPaddock?.geometry) return;

  const feature = {
    type: "Feature" as const,
    id: selectedPaddock.id,
    geometry: selectedPaddock.geometry,
    properties: {},
  };

  draw.add(feature);
  draw.changeMode("direct_select", { featureId: selectedPaddock.id });
  setIsEditingPaddock(true);
}

/**
 * Enters draw water point mode (point placement via map click)
 * Returns cleanup function
 */
function enterDrawWaterPointMode(
  map: MaplibreMap,
  draw: MapboxDraw,
  onPositionSelected: (geometry: GeoJSONPoint) => void,
  setIsEditingPaddock: (editing: boolean) => void
): () => void {
  draw.deleteAll();
  draw.changeMode("simple_select");
  setIsEditingPaddock(true);

  setCrosshairCursor(map);
  return setupWaterPointClickHandler(map, onPositionSelected);
}

/**
 * Enters edit water point mode (reposition via map click)
 * Returns cleanup function
 */
function enterEditWaterPointMode(
  map: MaplibreMap,
  draw: MapboxDraw,
  onPositionSelected: (geometry: GeoJSONPoint) => void,
  setIsEditingPaddock: (editing: boolean) => void
): () => void {
  draw.deleteAll();
  draw.changeMode("simple_select");
  setIsEditingPaddock(true);

  setCrosshairCursor(map);
  return setupWaterPointClickHandler(map, onPositionSelected);
}

/**
 * Enters view mode (clear all drawing)
 */
function enterViewMode(
  map: MaplibreMap,
  draw: MapboxDraw,
  setIsEditingPaddock: (editing: boolean) => void
): void {
  draw.deleteAll();
  draw.changeMode("simple_select");
  setIsEditingPaddock(false);
  resetCursor(map);
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Sets crosshair cursor for water point placement
 */
function setCrosshairCursor(map: MaplibreMap): void {
  map.getCanvas().style.cursor = MAP_CURSORS.crosshair;
}

/**
 * Resets cursor to default
 */
function resetCursor(map: MaplibreMap): void {
  map.getCanvas().style.cursor = MAP_CURSORS.default;
}

/**
 * Sets up one-time click handler for water point position selection
 * Returns cleanup function to remove the handler
 */
function setupWaterPointClickHandler(
  map: MaplibreMap,
  onPositionSelected: (geometry: GeoJSONPoint) => void
): () => void {
  const handleMapClick = (e: MapMouseEvent) => {
    const { lng, lat } = e.lngLat;
    const geometry: GeoJSONPoint = {
      type: "Point",
      coordinates: [lng, lat],
    };

    onPositionSelected(geometry);
    resetCursor(map);
    map.off("click", handleMapClick);
  };

  map.on("click", handleMapClick);

  // Return cleanup function
  return () => {
    map.off("click", handleMapClick);
    resetCursor(map);
  };
}
