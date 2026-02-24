// ============================================================================
// USE MAP LAYER SYNC HOOK
// ============================================================================

/**
 * Synchronizes map layers with data changes
 * Handles paddocks and water points layer updates
 */

import { useEffect, useRef } from "react";
import type { Map as MaplibreMap } from "maplibre-gl";
import maplibregl from "maplibre-gl";
import type {
  WaterPoint,
  PaddockFeatureCollection,
  WaterPointFeatureCollection,
} from "../../domain/types";
import type { Paddock } from "@/features/paddocks/domain/types";
import {
  updatePaddocksLayer,
  updateWaterPointsLayer,
} from "../utils/layer-manager";
import { FIT_BOUNDS_OPTIONS } from "../config/map-constants";

// ============================================================================
// DEBUG: Map Movement Monitor
// ============================================================================

let lastCenter: { lng: number; lat: number } | null = null;
let lastZoom: number | null = null;

function setupMapMovementMonitor(map: MaplibreMap): () => void {
  const onMoveEnd = () => {
    const center = map.getCenter();
    const zoom = map.getZoom();

    lastCenter = { lng: center.lng, lat: center.lat };
    lastZoom = zoom;
  };

  map.on("moveend", onMoveEnd);

  return () => {
    map.off("moveend", onMoveEnd);
  };
}

// ============================================================================
// TYPES
// ============================================================================

interface UseMapLayerSyncParams {
  map: React.MutableRefObject<MaplibreMap | null>;
  paddocksGeoJSON: PaddockFeatureCollection | null;
  waterPointsGeoJSON: WaterPointFeatureCollection | null;
  paddocks: Paddock[];
  waterPoints: WaterPoint[];
  onPaddockClick: (paddock: Paddock) => void;
  onWaterPointClick: (waterPoint: WaterPoint) => void;
  farmId: string;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Keeps map layers in sync with data
 */
export function useMapLayerSync({
  map,
  paddocksGeoJSON,
  waterPointsGeoJSON,
  paddocks,
  waterPoints,
  onPaddockClick,
  onWaterPointClick,
  farmId,
}: UseMapLayerSyncParams): void {
  // Store paddocks/water points in refs for event handlers
  const paddocksRef = useRef<Paddock[]>([]);
  const waterPointsRef = useRef<WaterPoint[]>([]);
  const initialLoadComplete = useRef(false);
  const currentFarmId = useRef<string | null>(null);

  // Store callbacks in refs to prevent unnecessary re-registrations
  const onPaddockClickRef = useRef(onPaddockClick);
  const onWaterPointClickRef = useRef(onWaterPointClick);

  // Update refs when data changes
  useEffect(() => {
    paddocksRef.current = paddocks;
  }, [paddocks]);

  useEffect(() => {
    waterPointsRef.current = waterPoints;
  }, [waterPoints]);

  // Update callback refs
  useEffect(() => {
    onPaddockClickRef.current = onPaddockClick;
  }, [onPaddockClick]);

  useEffect(() => {
    onWaterPointClickRef.current = onWaterPointClick;
  }, [onWaterPointClick]);

  // Reset initial load flag when farmId changes
  useEffect(() => {
    if (currentFarmId.current !== farmId) {
      initialLoadComplete.current = false;
      currentFarmId.current = farmId;
    }
  }, [farmId]);

  // Sync paddocks layer
  useEffect(() => {
    if (!map.current || !paddocksGeoJSON) return;

    const mapInstance = map.current;

    const syncPaddocks = () => {
      // Update/create layer using callback ref
      updatePaddocksLayer(mapInstance, paddocksGeoJSON, (paddockId: string) => {
        const paddock = paddocksRef.current.find((p) => p.id === paddockId);
        if (paddock) {
          onPaddockClickRef.current(paddock);
        }
      });

      // Fit bounds only on first load - use 'idle' event to ensure map is ready
      if (!initialLoadComplete.current && paddocksGeoJSON.features.length > 0) {
        mapInstance.once("idle", () => {
          fitBoundsToPaddocks(mapInstance, paddocksGeoJSON);
          initialLoadComplete.current = true;
        });
      } else {
      }
    };

    if (mapInstance.isStyleLoaded()) {
      syncPaddocks();
    } else {
      mapInstance.once("load", syncPaddocks);
    }
  }, [map, paddocksGeoJSON]);

  // Sync water points layer
  useEffect(() => {
    if (!map.current || !waterPointsGeoJSON) {
      return;
    }

    const mapInstance = map.current;

    const syncWaterPoints = () => {
      // Update/create layer using callback ref
      updateWaterPointsLayer(
        mapInstance,
        waterPointsGeoJSON,
        (waterPointId: string) => {
          const waterPoint = waterPointsRef.current.find(
            (wp) => wp.id === waterPointId
          );
          if (waterPoint) {
            onWaterPointClickRef.current(waterPoint);
          } else {
          }
        }
      );
    };

    // Use same pattern as paddocks - wait for style to be loaded or load event
    if (mapInstance.isStyleLoaded()) {
      syncWaterPoints();
    } else {
      // Use 'idle' event which fires after map is fully loaded and rendered
      mapInstance.once("idle", () => {
        syncWaterPoints();
      });
    }
  }, [map, waterPointsGeoJSON]);

  // DEBUG: Monitor map movements to detect what's causing unwanted viewport changes
  useEffect(() => {
    if (!map.current) return;

    const cleanup = setupMapMovementMonitor(map.current);

    return () => {
      cleanup();
    };
  }, [map]);
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Fits map bounds to show all paddocks
 */
function fitBoundsToPaddocks(
  map: MaplibreMap,
  paddocksGeoJSON: PaddockFeatureCollection
): void {
  const bounds = new maplibregl.LngLatBounds();

  paddocksGeoJSON.features.forEach((feature) => {
    feature.geometry.coordinates[0].forEach((coord) => {
      bounds.extend(coord as [number, number]);
    });
  });

  map.fitBounds(bounds, FIT_BOUNDS_OPTIONS);
}
