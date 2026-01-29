// ============================================================================
// LAYER MANAGER
// ============================================================================

/**
 * Manages map layers (paddocks and water points)
 * Handles creation, updates, and interactions for map layers
 */

import type { Map as MaplibreMap } from "maplibre-gl";
import type { PaddockFeatureCollection, WaterPointFeatureCollection } from "../../domain/types";
import {
  LAYER_IDS,
  SOURCE_IDS,
  PADDOCK_PAINT,
  PADDOCK_PAINT_HOVER,
  PADDOCK_OUTLINE_PAINT,
  WATER_POINT_PAINT,
  WATER_POINT_PAINT_HOVER,
  MAP_CURSORS,
} from "../config/map-constants";

// ============================================================================
// PADDOCKS LAYER
// ============================================================================

/**
 * Updates or creates paddocks layer on the map with interactions
 *
 * Only updates data if source exists. Interactions are registered once during creation.
 * Callbacks use refs in parent component, so no need to re-register on data changes.
 */
export function updatePaddocksLayer(
  map: MaplibreMap,
  paddocksGeoJSON: PaddockFeatureCollection,
  onPaddockClick: (paddockId: string) => void
): void {
  const sourceExists = map.getSource(SOURCE_IDS.paddocks);

  console.log("🔧 [updatePaddocksLayer] Called", {
    sourceExists,
    featuresCount: paddocksGeoJSON.features.length,
  });

  if (sourceExists) {
    console.log("♻️ [updatePaddocksLayer] Source exists - updating data only");
    updatePaddocksData(map, paddocksGeoJSON);
    return;
  }

  console.log("🆕 [updatePaddocksLayer] Source doesn't exist - creating layer");
  createPaddocksLayer(map, paddocksGeoJSON, onPaddockClick);
}

/**
 * Updates paddocks data without recreating layers
 */
function updatePaddocksData(map: MaplibreMap, paddocksGeoJSON: PaddockFeatureCollection): void {
  console.log("✅ [updatePaddocksData] Updating data only", {
    featuresCount: paddocksGeoJSON.features.length,
  });

  const source = map.getSource(SOURCE_IDS.paddocks) as maplibregl.GeoJSONSource;
  source.setData(paddocksGeoJSON);

  console.log("🎯 [updatePaddocksData] Data updated successfully");
}

/**
 * Creates paddocks layer with all interactions
 */
function createPaddocksLayer(
  map: MaplibreMap,
  paddocksGeoJSON: PaddockFeatureCollection,
  onPaddockClick: (paddockId: string) => void
): void {
  console.log("🆕 [createPaddocksLayer] Creating layers for first time");

  cleanupOrphanedLayers(map, [LAYER_IDS.paddocksFill, LAYER_IDS.paddocksOutline]);

  addPaddocksSource(map, paddocksGeoJSON);
  addPaddocksLayers(map);
  setupPaddocksInteractions(map, onPaddockClick);
}

/**
 * Adds paddocks source to map
 */
function addPaddocksSource(map: MaplibreMap, paddocksGeoJSON: PaddockFeatureCollection): void {
  map.addSource(SOURCE_IDS.paddocks, {
    type: "geojson",
    data: paddocksGeoJSON,
    promoteId: "id", // Use the "id" property as the feature ID for feature-state
  });
}

/**
 * Adds paddocks fill and outline layers
 */
function addPaddocksLayers(map: MaplibreMap): void {
  // Fill layer
  map.addLayer({
    id: LAYER_IDS.paddocksFill,
    type: "fill",
    source: SOURCE_IDS.paddocks,
    paint: PADDOCK_PAINT,
  });

  // Outline layer
  map.addLayer({
    id: LAYER_IDS.paddocksOutline,
    type: "line",
    source: SOURCE_IDS.paddocks,
    paint: PADDOCK_OUTLINE_PAINT,
  });
}

/**
 * Sets up paddocks hover and click interactions
 */
function setupPaddocksInteractions(map: MaplibreMap, onPaddockClick: (paddockId: string) => void): void {
  setupPaddocksHover(map);
  setupPaddocksClick(map, onPaddockClick);
}

/**
 * Sets up hover effect for paddocks
 */
function setupPaddocksHover(map: MaplibreMap): void {
  let hoveredFeatureId: number | string | null = null;

  map.on("mousemove", LAYER_IDS.paddocksFill, (e) => {
    if (e.features && e.features.length > 0) {
      const feature = e.features[0];

      if (hoveredFeatureId !== null) {
        map.setFeatureState(
          { source: SOURCE_IDS.paddocks, id: hoveredFeatureId },
          { hover: false }
        );
      }

      hoveredFeatureId = feature.id as number | string;
      map.setFeatureState(
        { source: SOURCE_IDS.paddocks, id: hoveredFeatureId },
        { hover: true }
      );

      map.getCanvas().style.cursor = MAP_CURSORS.pointer;
    }
  });

  map.on("mouseleave", LAYER_IDS.paddocksFill, () => {
    if (hoveredFeatureId !== null) {
      map.setFeatureState(
        { source: SOURCE_IDS.paddocks, id: hoveredFeatureId },
        { hover: false }
      );
    }
    hoveredFeatureId = null;
    map.getCanvas().style.cursor = MAP_CURSORS.default;
  });

  // Update paint for hover state
  map.setPaintProperty(LAYER_IDS.paddocksFill, "fill-opacity", [
    "case",
    ["boolean", ["feature-state", "hover"], false],
    PADDOCK_PAINT_HOVER["fill-opacity"],
    PADDOCK_PAINT["fill-opacity"],
  ]);
}

/**
 * Sets up click handler for paddocks
 */
function setupPaddocksClick(map: MaplibreMap, onPaddockClick: (paddockId: string) => void): void {
  map.on("click", LAYER_IDS.paddocksFill, (e) => {
    const center = map.getCenter();
    console.log("🖱️ [setupPaddocksClick] Paddock clicked", {
      clickLng: e.lngLat.lng.toFixed(6),
      clickLat: e.lngLat.lat.toFixed(6),
      centerLng: center.lng.toFixed(6),
      centerLat: center.lat.toFixed(6),
      zoom: map.getZoom().toFixed(2),
    });

    if (e.features && e.features.length > 0) {
      const feature = e.features[0];
      const paddockId = feature.properties?.id as string;

      console.log("🎯 [setupPaddocksClick] Paddock ID found", { paddockId });

      if (paddockId) {
        onPaddockClick(paddockId);

        const centerAfter = map.getCenter();
        console.log("✅ [setupPaddocksClick] After callback - Map state", {
          centerLng: centerAfter.lng.toFixed(6),
          centerLat: centerAfter.lat.toFixed(6),
          zoom: map.getZoom().toFixed(2),
        });
      }
    }
  });
}

// ============================================================================
// WATER POINTS LAYER
// ============================================================================

/**
 * Updates or creates water points layer on the map
 *
 * Only updates data if source exists. Interactions are registered once during creation.
 * Callbacks use refs in parent component, so no need to re-register on data changes.
 */
export function updateWaterPointsLayer(
  map: MaplibreMap,
  waterPointsGeoJSON: WaterPointFeatureCollection,
  onWaterPointClick: (waterPointId: string) => void
): void {
  const sourceExists = map.getSource(SOURCE_IDS.waterPoints);

  console.log("🔧 [updateWaterPointsLayer] Called", {
    sourceExists,
    featuresCount: waterPointsGeoJSON.features.length,
  });

  if (sourceExists) {
    console.log("♻️ [updateWaterPointsLayer] Source exists - updating data only");
    updateWaterPointsData(map, waterPointsGeoJSON);
    return;
  }

  console.log("🆕 [updateWaterPointsLayer] Source doesn't exist - creating layer");
  createWaterPointsLayer(map, waterPointsGeoJSON, onWaterPointClick);
}

/**
 * Updates water points data without recreating layers
 */
function updateWaterPointsData(map: MaplibreMap, waterPointsGeoJSON: WaterPointFeatureCollection): void {
  console.log("✅ [updateWaterPointsData] Updating data only", {
    featuresCount: waterPointsGeoJSON.features.length,
  });

  const source = map.getSource(SOURCE_IDS.waterPoints) as maplibregl.GeoJSONSource;
  source.setData(waterPointsGeoJSON);

  console.log("🎯 [updateWaterPointsData] Data updated successfully");
}

/**
 * Creates water points layer with all interactions
 */
function createWaterPointsLayer(
  map: MaplibreMap,
  waterPointsGeoJSON: WaterPointFeatureCollection,
  onWaterPointClick: (waterPointId: string) => void
): void {
  console.log("🆕 [createWaterPointsLayer] Creating layers for first time");

  cleanupOrphanedLayers(map, [LAYER_IDS.waterPoints]);

  addWaterPointsSource(map, waterPointsGeoJSON);
  addWaterPointsLayer(map);
  setupWaterPointsInteractions(map, onWaterPointClick);
}

/**
 * Adds water points source to map
 */
function addWaterPointsSource(map: MaplibreMap, waterPointsGeoJSON: WaterPointFeatureCollection): void {
  map.addSource(SOURCE_IDS.waterPoints, {
    type: "geojson",
    data: waterPointsGeoJSON,
    promoteId: "id", // Use the "id" property as the feature ID for feature-state
  });
}

/**
 * Adds water points circle layer
 */
function addWaterPointsLayer(map: MaplibreMap): void {
  map.addLayer({
    id: LAYER_IDS.waterPoints,
    type: "circle",
    source: SOURCE_IDS.waterPoints,
    paint: WATER_POINT_PAINT,
  });
}

/**
 * Sets up water points hover and click interactions
 */
function setupWaterPointsInteractions(
  map: MaplibreMap,
  onWaterPointClick: (waterPointId: string) => void
): void {
  setupWaterPointsHover(map);
  setupWaterPointsClick(map, onWaterPointClick);
}

/**
 * Sets up hover effect for water points
 */
function setupWaterPointsHover(map: MaplibreMap): void {
  let hoveredFeatureId: number | string | null = null;

  map.on("mousemove", LAYER_IDS.waterPoints, (e) => {
    if (e.features && e.features.length > 0) {
      const feature = e.features[0];

      if (hoveredFeatureId !== null) {
        map.setFeatureState(
          { source: SOURCE_IDS.waterPoints, id: hoveredFeatureId },
          { hover: false }
        );
      }

      hoveredFeatureId = feature.id as number | string;
      map.setFeatureState(
        { source: SOURCE_IDS.waterPoints, id: hoveredFeatureId },
        { hover: true }
      );

      map.getCanvas().style.cursor = MAP_CURSORS.pointer;
    }
  });

  map.on("mouseleave", LAYER_IDS.waterPoints, () => {
    if (hoveredFeatureId !== null) {
      map.setFeatureState(
        { source: SOURCE_IDS.waterPoints, id: hoveredFeatureId },
        { hover: false }
      );
    }
    hoveredFeatureId = null;
    map.getCanvas().style.cursor = MAP_CURSORS.default;
  });

  // Update paint for hover state
  map.setPaintProperty(LAYER_IDS.waterPoints, "circle-radius", [
    "case",
    ["boolean", ["feature-state", "hover"], false],
    WATER_POINT_PAINT_HOVER["circle-radius"],
    WATER_POINT_PAINT["circle-radius"],
  ]);
}

/**
 * Sets up click handler for water points
 */
function setupWaterPointsClick(map: MaplibreMap, onWaterPointClick: (waterPointId: string) => void): void {
  map.on("click", LAYER_IDS.waterPoints, (e) => {
    const center = map.getCenter();
    console.log("🖱️ [setupWaterPointsClick] Water point clicked", {
      clickLng: e.lngLat.lng.toFixed(6),
      clickLat: e.lngLat.lat.toFixed(6),
      centerLng: center.lng.toFixed(6),
      centerLat: center.lat.toFixed(6),
      zoom: map.getZoom().toFixed(2),
    });

    if (e.features && e.features.length > 0) {
      const feature = e.features[0];
      const waterPointId = feature.properties?.id as string;

      console.log("🎯 [setupWaterPointsClick] Water point ID found", { waterPointId });

      if (waterPointId) {
        onWaterPointClick(waterPointId);

        const centerAfter = map.getCenter();
        console.log("✅ [setupWaterPointsClick] After callback - Map state", {
          centerLng: centerAfter.lng.toFixed(6),
          centerLat: centerAfter.lat.toFixed(6),
          zoom: map.getZoom().toFixed(2),
        });
      }
    }
  });
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Removes orphaned layers before creating new ones
 */
function cleanupOrphanedLayers(map: MaplibreMap, layerIds: string[]): void {
  layerIds.forEach((layerId) => {
    if (map.getLayer(layerId)) {
      console.log(`🧹 [cleanupOrphanedLayers] Removing orphaned layer: ${layerId}`);
      map.removeLayer(layerId);
    }
  });
}
