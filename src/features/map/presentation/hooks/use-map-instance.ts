// ============================================================================
// USE MAP INSTANCE HOOK
// ============================================================================

/**
 * Manages MapLibre GL instance initialization and lifecycle
 * Handles map creation, cleanup, and MapboxDraw integration
 */

import { useRef, useCallback, useEffect, type RefObject } from "react";
import maplibregl from "maplibre-gl";
import type { Map as MaplibreMap } from "maplibre-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import type { DrawCreateEvent, DrawUpdateEvent } from "@mapbox/mapbox-gl-draw";
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  MIN_ZOOM,
  MAX_ZOOM,
  getMapTilerStyleUrl,
} from "../config/map-constants";

// ============================================================================
// TYPES
// ============================================================================

interface UseMapInstanceReturn {
  map: React.MutableRefObject<MaplibreMap | null>;
  draw: React.MutableRefObject<MapboxDraw | null>;
  initializeMap: (container: HTMLDivElement | null, center?: [number, number]) => void;
}

interface MapInstanceCallbacks {
  onDrawCreate: (e: DrawCreateEvent) => void;
  onDrawUpdate: (e: DrawUpdateEvent) => void;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Creates and manages map instance with drawing tools
 */
export function useMapInstance(callbacks: MapInstanceCallbacks): UseMapInstanceReturn {
  const map = useRef<MaplibreMap | null>(null);
  const draw = useRef<MapboxDraw | null>(null);

  // Store callbacks in refs to prevent initializeMap from changing
  const callbacksRef = useRef(callbacks);

  // Update callbacks ref when they change
  useEffect(() => {
    callbacksRef.current = callbacks;
  }, [callbacks]);

  const initializeMap = useCallback(
    (container: HTMLDivElement | null, center?: [number, number]) => {
      console.log("🗺️ [useMapInstance] initializeMap called", {
        hasContainer: !!container,
        hasExistingMap: !!map.current,
        center,
      });

      if (!container) {
        console.log("🧹 [useMapInstance] No container - cleaning up map");
        cleanupMap(map, draw);
        return;
      }

      if (map.current) {
        console.log("⏭️ [useMapInstance] Map already exists - skipping initialization");
        return;
      }

      try {
        console.log("🆕 [useMapInstance] Creating new map instance");
        map.current = createMapInstance(container, center);
        draw.current = createDrawInstance(map.current, callbacksRef);

        setupMapLoadHandler(map.current);
        console.log("✅ [useMapInstance] Map initialized successfully");
      } catch (error) {
        console.error("❌ [useMapInstance] Error initializing map:", error);
      }
    },
    [] // No dependencies - this function never changes
  );

  return {
    map,
    draw,
    initializeMap,
  };
}

// ============================================================================
// MAP CREATION
// ============================================================================

/**
 * Creates MapLibre GL map instance with MapTiler Hybrid style
 * The Hybrid style includes satellite imagery with city labels and road names
 *
 * @param container - HTML div element to render the map
 * @param center - Optional center coordinates [lng, lat]. If not provided, uses DEFAULT_CENTER
 */
function createMapInstance(container: HTMLDivElement, center?: [number, number]): MaplibreMap {
  const mapCenter = center || DEFAULT_CENTER;

  console.log("🎯 [createMapInstance] Map center", {
    provided: center,
    using: mapCenter,
  });

  const mapInstance = new maplibregl.Map({
    container: container,
    style: getMapTilerStyleUrl(), // MapTiler Hybrid style (satellite + labels)
    center: mapCenter,
    zoom: DEFAULT_ZOOM,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
  });

  // Add navigation controls
  mapInstance.addControl(new maplibregl.NavigationControl(), "top-right");

  return mapInstance;
}

// ============================================================================
// DRAW INSTANCE
// ============================================================================

/**
 * Creates and configures MapboxDraw instance
 */
function createDrawInstance(
  mapInstance: MaplibreMap,
  callbacksRef: RefObject<MapInstanceCallbacks>
): MapboxDraw {
  const drawInstance = new MapboxDraw({
    displayControlsDefault: false,
    controls: {},
    defaultMode: "simple_select",
  });

  // Add draw control to map
  mapInstance.addControl(drawInstance as any, "top-left");

  // Set up event handlers that use callback refs
  mapInstance.on("draw.create", (e: DrawCreateEvent) => {
    callbacksRef.current?.onDrawCreate(e);
  });
  mapInstance.on("draw.update", (e: DrawUpdateEvent) => {
    callbacksRef.current?.onDrawUpdate(e);
  });

  return drawInstance;
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================

/**
 * Sets up map load event handler
 */
function setupMapLoadHandler(mapInstance: MaplibreMap): void {
  mapInstance.on("load", () => {
    mapInstance.resize();
  });
}

// ============================================================================
// CLEANUP
// ============================================================================

/**
 * Cleans up map and draw instances
 */
function cleanupMap(
  map: React.MutableRefObject<MaplibreMap | null>,
  draw: React.MutableRefObject<MapboxDraw | null>
): void {
  console.log("🧹 [cleanupMap] Cleaning up map", { hasMap: !!map.current });

  if (map.current) {
    console.log("🗑️ [cleanupMap] Removing map instance");
    map.current.remove();
    map.current = null;
  }

  draw.current = null;
  console.log("✅ [cleanupMap] Cleanup complete");
}
