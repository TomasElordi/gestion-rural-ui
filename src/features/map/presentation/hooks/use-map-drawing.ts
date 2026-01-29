// ============================================================================
// USE MAP DRAWING HOOK
// ============================================================================

/**
 * Manages map drawing operations and geometry calculation
 * Handles polygon and point drawing, area calculation
 */

import { useCallback } from "react";
import type { DrawCreateEvent, DrawUpdateEvent } from "@mapbox/mapbox-gl-draw";
import area from "@turf/area";
import type { GeoJSONPolygon, GeoJSONPoint } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface DrawingCallbacks {
  onGeometryDrawn: (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => void;
  onGeometryUpdated: (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => void;
}

interface UseMapDrawingReturn {
  handleDrawCreate: (e: DrawCreateEvent) => void;
  handleDrawUpdate: (e: DrawUpdateEvent) => void;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Provides handlers for drawing events and geometry calculation
 */
export function useMapDrawing(callbacks: DrawingCallbacks): UseMapDrawingReturn {
  const handleDrawCreate = useCallback(
    (e: DrawCreateEvent) => {
      if (e.features.length === 0) return;

      const feature = e.features[0];

      if (feature.geometry.type === "Polygon") {
        handlePolygonCreate(feature, callbacks.onGeometryDrawn);
      } else if (feature.geometry.type === "Point") {
        handlePointCreate(feature, callbacks.onGeometryDrawn);
      }
    },
    [callbacks]
  );

  const handleDrawUpdate = useCallback(
    (e: DrawUpdateEvent) => {
      if (e.features.length === 0) return;

      const feature = e.features[0];

      if (feature.geometry.type === "Polygon") {
        handlePolygonUpdate(feature, callbacks.onGeometryUpdated);
      } else if (feature.geometry.type === "Point") {
        handlePointUpdate(feature, callbacks.onGeometryUpdated);
      }
    },
    [callbacks]
  );

  return {
    handleDrawCreate,
    handleDrawUpdate,
  };
}

// ============================================================================
// POLYGON HANDLERS
// ============================================================================

/**
 * Handles polygon creation event
 */
function handlePolygonCreate(
  feature: GeoJSON.Feature,
  onGeometryDrawn: (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => void
): void {
  if (feature.geometry.type !== "Polygon") return;

  const geometry: GeoJSONPolygon = {
    type: "Polygon",
    coordinates: feature.geometry.coordinates,
  };

  const areaHa = calculateAreaInHectares(feature);

  onGeometryDrawn(geometry, areaHa);
}

/**
 * Handles polygon update event
 */
function handlePolygonUpdate(
  feature: GeoJSON.Feature,
  onGeometryUpdated: (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => void
): void {
  if (feature.geometry.type !== "Polygon") return;

  const geometry: GeoJSONPolygon = {
    type: "Polygon",
    coordinates: feature.geometry.coordinates,
  };

  const areaHa = calculateAreaInHectares(feature);

  onGeometryUpdated(geometry, areaHa);
}

// ============================================================================
// POINT HANDLERS
// ============================================================================

/**
 * Handles point creation event
 */
function handlePointCreate(
  feature: GeoJSON.Feature,
  onGeometryDrawn: (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => void
): void {
  if (feature.geometry.type !== "Point") return;

  const geometry: GeoJSONPoint = {
    type: "Point",
    coordinates: feature.geometry.coordinates as [number, number],
  };

  onGeometryDrawn(geometry);
}

/**
 * Handles point update event
 */
function handlePointUpdate(
  feature: GeoJSON.Feature,
  onGeometryUpdated: (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => void
): void {
  if (feature.geometry.type !== "Point") return;

  const geometry: GeoJSONPoint = {
    type: "Point",
    coordinates: feature.geometry.coordinates as [number, number],
  };

  onGeometryUpdated(geometry);
}

// ============================================================================
// AREA CALCULATION
// ============================================================================

/**
 * Calculates area of a feature in hectares
 */
function calculateAreaInHectares(feature: GeoJSON.Feature): number {
  const areaM2 = area(feature);
  const areaHa = areaM2 / 10000;

  return areaHa;
}
