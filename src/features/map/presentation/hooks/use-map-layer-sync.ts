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
  const onMove = () => {
    const center = map.getCenter();
    console.log("🌀 [MAP MOVEMENT] move (during animation)", {
      centerLng: center.lng.toFixed(6),
      centerLat: center.lat.toFixed(6),
      zoom: map.getZoom().toFixed(2),
    });
  };

  const onMoveStart = () => {
    const center = map.getCenter();
    console.log("🚀 [MAP MOVEMENT] movestart", {
      centerLng: center.lng.toFixed(6),
      centerLat: center.lat.toFixed(6),
      zoom: map.getZoom().toFixed(2),
      stack: new Error().stack?.split("\n").slice(2, 8).join("\n"),
    });
  };

  const onMoveEnd = () => {
    const center = map.getCenter();
    const zoom = map.getZoom();

    const moved = lastCenter
      ? Math.abs(center.lng - lastCenter.lng) > 0.0001 ||
        Math.abs(center.lat - lastCenter.lat) > 0.0001
      : true;

    const zoomed = lastZoom ? Math.abs(zoom - lastZoom) > 0.01 : true;

    if (moved || zoomed) {
      console.log("🎯 [MAP MOVEMENT] moveend - Map moved!", {
        centerLng: center.lng.toFixed(6),
        centerLat: center.lat.toFixed(6),
        zoom: zoom.toFixed(2),
        prevCenterLng: lastCenter?.lng.toFixed(6) || "N/A",
        prevCenterLat: lastCenter?.lat.toFixed(6) || "N/A",
        prevZoom: lastZoom?.toFixed(2) || "N/A",
      });
    }

    lastCenter = { lng: center.lng, lat: center.lat };
    lastZoom = zoom;
  };

  map.on("move", onMove);
  map.on("movestart", onMoveStart);
  map.on("moveend", onMoveEnd);

  return () => {
    map.off("move", onMove);
    map.off("movestart", onMoveStart);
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
      console.log(
        "🔄 [useMapLayerSync] farmId changed - resetting initial load flag",
        {
          oldFarmId: currentFarmId.current,
          newFarmId: farmId,
        }
      );
      initialLoadComplete.current = false;
      currentFarmId.current = farmId;
    }
  }, [farmId]);

  // Sync paddocks layer
  useEffect(() => {
    const center = map.current?.getCenter();
    console.log("🔁 [useMapLayerSync] Paddocks effect triggered", {
      hasMap: !!map.current,
      hasPaddocksGeoJSON: !!paddocksGeoJSON,
      featuresCount: paddocksGeoJSON?.features.length || 0,
      initialLoadComplete: initialLoadComplete.current,
      currentMapCenter: center
        ? `${center.lng.toFixed(6)}, ${center.lat.toFixed(6)}`
        : "N/A",
      currentZoom: map.current?.getZoom().toFixed(2) || "N/A",
      geoJSONObjectId: paddocksGeoJSON
        ? (paddocksGeoJSON as any)._id || "no-id"
        : "null",
    });

    if (!map.current || !paddocksGeoJSON) return;

    const mapInstance = map.current;

    const syncPaddocks = () => {
      console.log("🔄 [useMapLayerSync] Syncing paddocks layer");

      // Update/create layer using callback ref
      updatePaddocksLayer(mapInstance, paddocksGeoJSON, (paddockId: string) => {
        console.log("🎯 [useMapLayerSync] Paddock click callback fired", {
          paddockId,
        });
        const paddock = paddocksRef.current.find((p) => p.id === paddockId);
        if (paddock) {
          onPaddockClickRef.current(paddock);
        } else {
          console.warn("⚠️ [useMapLayerSync] Paddock not found in ref", {
            paddockId,
          });
        }
      });

      // Fit bounds only on first load - use 'idle' event to ensure map is ready
      if (!initialLoadComplete.current && paddocksGeoJSON.features.length > 0) {
        console.log(
          "📍 [useMapLayerSync] First load - will fit bounds after map is idle"
        );
        mapInstance.once("idle", () => {
          console.log("📍 [useMapLayerSync] Map is idle, fitting bounds now");
          fitBoundsToPaddocks(mapInstance, paddocksGeoJSON);
          initialLoadComplete.current = true;
        });
      } else {
        console.log("⏭️ [useMapLayerSync] Skipping fitBounds", {
          initialLoadComplete: initialLoadComplete.current,
          featuresCount: paddocksGeoJSON.features.length,
        });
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
    console.log("🔁 [useMapLayerSync] Water points effect triggered", {
      hasMap: !!map.current,
      hasWaterPointsGeoJSON: !!waterPointsGeoJSON,
      featuresCount: waterPointsGeoJSON?.features.length || 0,
      geoJSONObjectId: waterPointsGeoJSON
        ? (waterPointsGeoJSON as any)._id || "no-id"
        : "null",
    });

    if (!map.current || !waterPointsGeoJSON) {
      console.log(
        "⏭️ [useMapLayerSync] Skipping water points sync - no map or data"
      );
      return;
    }

    const mapInstance = map.current;

    const syncWaterPoints = () => {
      console.log("🔄 [useMapLayerSync] Syncing water points layer");

      // Update/create layer using callback ref
      updateWaterPointsLayer(
        mapInstance,
        waterPointsGeoJSON,
        (waterPointId: string) => {
          console.log("🎯 [useMapLayerSync] Water point click callback fired", {
            waterPointId,
          });
          const waterPoint = waterPointsRef.current.find(
            (wp) => wp.id === waterPointId
          );
          if (waterPoint) {
            onWaterPointClickRef.current(waterPoint);
          } else {
            console.warn("⚠️ [useMapLayerSync] Water point not found in ref", {
              waterPointId,
            });
          }
        }
      );
    };

    // Use same pattern as paddocks - wait for style to be loaded or load event
    if (mapInstance.isStyleLoaded()) {
      console.log(
        "✅ [useMapLayerSync] Map style loaded, syncing water points immediately"
      );
      syncWaterPoints();
    } else {
      console.log("⏳ [useMapLayerSync] Waiting for map to be ready...");
      // Use 'idle' event which fires after map is fully loaded and rendered
      mapInstance.once("idle", () => {
        console.log(
          "✅ [useMapLayerSync] Map is idle, syncing water points now"
        );
        syncWaterPoints();
      });
    }
  }, [map, waterPointsGeoJSON]);

  // DEBUG: Monitor map movements to detect what's causing unwanted viewport changes
  useEffect(() => {
    if (!map.current) return;

    console.log("👁️ [useMapLayerSync] Setting up map movement monitor");
    const cleanup = setupMapMovementMonitor(map.current);

    return () => {
      console.log("🔇 [useMapLayerSync] Cleaning up map movement monitor");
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
  console.log("📍 [fitBoundsToPaddocks] Fitting bounds to paddocks");

  const centerBefore = map.getCenter();
  console.log("📍 [fitBoundsToPaddocks] Current map state BEFORE fitBounds:", {
    centerLng: centerBefore.lng.toFixed(6),
    centerLat: centerBefore.lat.toFixed(6),
    zoom: map.getZoom().toFixed(2),
  });

  const bounds = new maplibregl.LngLatBounds();

  paddocksGeoJSON.features.forEach((feature) => {
    feature.geometry.coordinates[0].forEach((coord) => {
      bounds.extend(coord as [number, number]);
    });
  });

  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  console.log("📍 [fitBoundsToPaddocks] Bounds calculated:", {
    swLng: sw.lng.toFixed(6),
    swLat: sw.lat.toFixed(6),
    neLng: ne.lng.toFixed(6),
    neLat: ne.lat.toFixed(6),
  });

  map.fitBounds(bounds, FIT_BOUNDS_OPTIONS);

  const centerAfter = map.getCenter();
  console.log("📍 [fitBoundsToPaddocks] Map state AFTER fitBounds:", {
    centerLng: centerAfter.lng.toFixed(6),
    centerLat: centerAfter.lat.toFixed(6),
    zoom: map.getZoom().toFixed(2),
  });
}
