"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl from "maplibre-gl";
import type { Map as MaplibreMap } from "maplibre-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import type { DrawCreateEvent, DrawUpdateEvent } from "@mapbox/mapbox-gl-draw";
import area from "@turf/area";
import { useMapLayers } from "../hooks/use-map-layers";
import { PaddockDetailsPanel } from "./paddock-details-panel";
import { WaterPointDetailsPanel } from "./water-point-details-panel";
import { MapToolbar, type MapMode } from "./map-toolbar";
import { PaddockFormModal, type PaddockFormData } from "./paddock-form-modal";
import { WaterPointFormModal, type WaterPointFormData } from "./water-point-form-modal";
import { DeleteConfirmationModal } from "./delete-confirmation-modal";
import {
  createPaddockDirectAction,
  updatePaddockAction,
  deletePaddockAction,
  createWaterPointDirectAction,
  updateWaterPointAction,
  deleteWaterPointAction
} from "../../application/actions";
import type {
  Paddock,
  WaterPoint,
  PaddockFeatureCollection,
  WaterPointFeatureCollection,
  GeoJSONPolygon,
  GeoJSONPoint
} from "../../domain/types";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";

// ============================================================================
// CONSTANTS
// ============================================================================

const ESRI_SATELLITE_URL =
  "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

const DEFAULT_CENTER: [number, number] = [-58.5, -34.5]; // Buenos Aires area
const DEFAULT_ZOOM = 10;

const PADDOCK_PAINT = {
  "fill-color": "#10B981",
  "fill-opacity": 0.3,
};

const PADDOCK_PAINT_HOVER = {
  "fill-opacity": 0.6,
};

const PADDOCK_OUTLINE_PAINT = {
  "line-color": "#10B981",
  "line-width": 2,
};

const WATER_POINT_PAINT = {
  "circle-radius": 8,
  "circle-color": "#3B82F6",
  "circle-stroke-width": 2,
  "circle-stroke-color": "#FFFFFF",
};

const WATER_POINT_PAINT_HOVER = {
  "circle-radius": 10,
};

// ============================================================================
// TYPES
// ============================================================================

interface MapViewProps {
  farmId: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Interactive map view with MapLibre GL
 *
 * Features:
 * - ESRI satellite base layer
 * - Paddock polygons with hover/click interactions
 * - Side panel with paddock details
 * - Auto-fit to paddocks bounds
 * - Drawing tools for creating/editing paddocks
 *
 * @param farmId - The farm ID to display map layers for
 */
export function MapView({ farmId }: MapViewProps) {
  const map = useRef<MaplibreMap | null>(null);
  const draw = useRef<MapboxDraw | null>(null);

  const [selectedPaddock, setSelectedPaddock] = useState<Paddock | null>(null);
  const [selectedWaterPoint, setSelectedWaterPoint] = useState<WaterPoint | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isWaterPointPanelOpen, setIsWaterPointPanelOpen] = useState(false);
  const [mapMode, setMapMode] = useState<MapMode>("view");
  const [drawnGeometry, setDrawnGeometry] = useState<GeoJSONPolygon | GeoJSONPoint | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isWaterPointFormModalOpen, setIsWaterPointFormModalOpen] = useState(false);
  const [calculatedArea, setCalculatedArea] = useState<number | undefined>(undefined);
  const [isEditingPaddock, setIsEditingPaddock] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const paddocksRef = useRef<Paddock[]>([]);
  const waterPointsRef = useRef<WaterPoint[]>([]);
  const initialLoadComplete = useRef(false);

  const { paddocksGeoJSON, waterPointsGeoJSON, paddocks, waterPoints, herdGroups, grazingEvents, isLoading, error, refetch } =
    useMapLayers(farmId);

  // Keep paddocks and water points in ref for event handler access
  useEffect(() => {
    paddocksRef.current = paddocks;
  }, [paddocks]);

  useEffect(() => {
    waterPointsRef.current = waterPoints;
  }, [waterPoints]);

  // ============================================================================
  // MAP INITIALIZATION
  // ============================================================================

  const initializeMap = useCallback((container: HTMLDivElement | null) => {
    if (!container) {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
      return;
    }

    if (map.current) return;

    try {
      map.current = new maplibregl.Map({
        container: container,
        style: {
          version: 8,
          sources: {
            "esri-satellite": {
              type: "raster",
              tiles: [ESRI_SATELLITE_URL],
              tileSize: 256,
              attribution:
                "Powered by Esri | Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP",
            },
          },
          layers: [
            {
              id: "esri-satellite-layer",
              type: "raster",
              source: "esri-satellite",
              minzoom: 0,
              maxzoom: 22,
            },
          ],
        },
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
      });

      map.current.addControl(new maplibregl.NavigationControl(), "top-right");

      // Initialize MapboxDraw
      draw.current = new MapboxDraw({
        displayControlsDefault: false,
        controls: {},
        defaultMode: "simple_select",
      });

      map.current.addControl(draw.current as any, "top-left");

      // Drawing event handlers
      map.current.on("draw.create", handleDrawCreate);
      map.current.on("draw.update", handleDrawUpdate);

      map.current.on("load", () => {
        map.current?.resize();
      });
    } catch (error) {
      console.error("Error initializing map:", error);
    }
  }, []);

  // ============================================================================
  // PADDOCKS LAYER - Update data without affecting map position
  // ============================================================================

  useEffect(() => {
    console.log("🗺️ [MapView] Paddocks effect triggered", {
      hasPaddocksGeoJSON: !!paddocksGeoJSON,
      paddocksCount: paddocksGeoJSON?.features.length,
      initialLoadComplete: initialLoadComplete.current,
      currentCenter: map.current?.getCenter(),
      currentZoom: map.current?.getZoom(),
    });

    if (!map.current || !paddocksGeoJSON) return;

    const mapInstance = map.current;

    const addOrUpdateLayers = () => {
      console.log("🔄 [MapView] Updating paddocks layer");

      // Update paddocks layer (this will update existing source if already present)
      updatePaddocksLayer(mapInstance, paddocksGeoJSON, (paddockId: string) => {
        const paddock = paddocksRef.current.find((p) => p.id === paddockId);
        if (paddock) {
          setSelectedPaddock(paddock);
          setIsPanelOpen(true);
        }
      });

      // Fit bounds ONLY on very first load (when layers are created for first time)
      // AND we haven't done it yet
      if (!initialLoadComplete.current && paddocksGeoJSON.features.length > 0) {
        console.log("📍 [MapView] Fitting bounds (FIRST TIME ONLY)");
        const bounds = new maplibregl.LngLatBounds();
        paddocksGeoJSON.features.forEach((feature) => {
          feature.geometry.coordinates[0].forEach((coord) => {
            bounds.extend(coord as [number, number]);
          });
        });
        mapInstance.fitBounds(bounds, { padding: 50, maxZoom: 15 });
        initialLoadComplete.current = true;
      } else {
        console.log("⏭️ [MapView] Skipping fitBounds (already initialized)", {
          initialLoadComplete: initialLoadComplete.current,
        });
      }
    };

    if (!mapInstance.isStyleLoaded()) {
      console.log("⏳ [MapView] Map not loaded yet, waiting...");
      mapInstance.once("load", addOrUpdateLayers);
      return;
    }

    addOrUpdateLayers();
  }, [paddocksGeoJSON]);

  // ============================================================================
  // WATER POINTS LAYER - Update data without affecting map position
  // ============================================================================

  useEffect(() => {
    console.log("💧 [MapView] Water points effect triggered", {
      hasWaterPointsGeoJSON: !!waterPointsGeoJSON,
      waterPointsCount: waterPointsGeoJSON?.features.length,
    });

    if (!map.current || !waterPointsGeoJSON) return;

    const mapInstance = map.current;

    const addOrUpdateWaterPointsLayer = () => {
      console.log("🔄 [MapView] Updating water points layer");
      updateWaterPointsLayer(mapInstance, waterPointsGeoJSON, (waterPointId: string) => {
        const waterPoint = waterPointsRef.current.find((wp) => wp.id === waterPointId);
        if (waterPoint) {
          setSelectedWaterPoint(waterPoint);
          setIsWaterPointPanelOpen(true);
          // Close paddock panel if open
          setIsPanelOpen(false);
          setSelectedPaddock(null);
        }
      });
    };

    if (!mapInstance.isStyleLoaded()) {
      console.log("⏳ [MapView] Map style not loaded yet, waiting for styledata event...");
      const handler = () => {
        console.log("✅ [MapView] Style loaded, adding water points layer");
        addOrUpdateWaterPointsLayer();
      };
      mapInstance.once("styledata", handler);
      return () => {
        mapInstance.off("styledata", handler);
      };
    }

    addOrUpdateWaterPointsLayer();
  }, [waterPointsGeoJSON]);

  // ============================================================================
  // MAP MODE MANAGEMENT
  // ============================================================================

  const handleModeChange = useCallback((newMode: MapMode) => {
    if (!draw.current || !map.current) return;

    setMapMode(newMode);

    if (newMode === "draw") {
      // Enter polygon drawing mode for paddocks
      draw.current.changeMode("draw_polygon");
      setIsEditingPaddock(true);
    } else if (newMode === "edit") {
      // Edit selected paddock
      if (selectedPaddock && selectedPaddock.geometry) {
        const feature = {
          type: "Feature" as const,
          id: selectedPaddock.id,
          geometry: selectedPaddock.geometry,
          properties: {},
        };

        draw.current.add(feature);
        draw.current.changeMode("direct_select", { featureId: selectedPaddock.id });
        setIsEditingPaddock(true);
      }
    } else if (newMode === "draw-water-point") {
      // Enter point drawing mode for water points - use map click
      draw.current.deleteAll();
      draw.current.changeMode("simple_select");
      setIsEditingPaddock(true);
      map.current.getCanvas().style.cursor = "crosshair";

      // Add one-time click handler for water point
      const handleMapClick = (e: maplibregl.MapMouseEvent) => {
        const { lng, lat } = e.lngLat;
        const geometry: GeoJSONPoint = {
          type: "Point",
          coordinates: [lng, lat],
        };

        setDrawnGeometry(geometry);
        setIsWaterPointFormModalOpen(true);
        map.current!.getCanvas().style.cursor = "";
        map.current!.off("click", handleMapClick);
      };

      map.current.once("click", handleMapClick);
    } else if (newMode === "edit-water-point") {
      // Edit selected water point - allow repositioning
      if (selectedWaterPoint && selectedWaterPoint.geometry) {
        draw.current.deleteAll();
        draw.current.changeMode("simple_select");
        setIsEditingPaddock(true);
        map.current.getCanvas().style.cursor = "crosshair";

        // Add one-time click handler for new position
        const handleMapClick = (e: maplibregl.MapMouseEvent) => {
          const { lng, lat } = e.lngLat;
          const geometry: GeoJSONPoint = {
            type: "Point",
            coordinates: [lng, lat],
          };

          setDrawnGeometry(geometry);
          setIsWaterPointFormModalOpen(true);
          map.current!.getCanvas().style.cursor = "";
          map.current!.off("click", handleMapClick);
        };

        map.current.once("click", handleMapClick);
      }
    } else {
      // View mode - clear drawing
      draw.current.deleteAll();
      draw.current.changeMode("simple_select");
      setIsEditingPaddock(false);
      setDrawnGeometry(null);
      map.current.getCanvas().style.cursor = "";
    }
  }, [selectedPaddock, selectedWaterPoint]);

  // ============================================================================
  // DRAWING HANDLERS
  // ============================================================================

  const handleDrawCreate = useCallback((e: DrawCreateEvent) => {
    if (e.features.length === 0) return;

    const feature = e.features[0];
    if (feature.geometry.type !== "Polygon") return;

    const geometry: GeoJSONPolygon = {
      type: "Polygon",
      coordinates: feature.geometry.coordinates,
    };

    // Calculate area in hectares
    const areaM2 = area(feature);
    const areaHa = areaM2 / 10000;

    setDrawnGeometry(geometry);
    setCalculatedArea(areaHa);
    setIsFormModalOpen(true);
  }, []);

  const handleDrawUpdate = useCallback((e: DrawUpdateEvent) => {
    if (e.features.length === 0) return;

    const feature = e.features[0];
    if (feature.geometry.type !== "Polygon") return;

    const geometry: GeoJSONPolygon = {
      type: "Polygon",
      coordinates: feature.geometry.coordinates,
    };

    setDrawnGeometry(geometry);

    // Calculate updated area
    const areaM2 = area(feature);
    const areaHa = areaM2 / 10000;
    setCalculatedArea(areaHa);
  }, []);

  // ============================================================================
  // FORM HANDLERS
  // ============================================================================

  const handleFormSubmit = async (data: PaddockFormData) => {
    if (!drawnGeometry) {
      throw new Error("No geometry available");
    }

    const currentCenter = map.current?.getCenter();
    const currentZoom = map.current?.getZoom();
    console.log("💾 [handleFormSubmit] Before save - Map state:", {
      center: currentCenter,
      zoom: currentZoom,
    });

    if (mapMode === "edit" && selectedPaddock) {
      // Update existing paddock
      console.log("✏️ [handleFormSubmit] Updating paddock:", selectedPaddock.id);
      const result = await updatePaddockAction(farmId, selectedPaddock.id, {
        name: data.name,
        description: data.description || null,
        geometry: drawnGeometry as any,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      console.log("🔄 [handleFormSubmit] Calling refetch after update...");
      // Refresh paddocks
      await refetch();

      // Close panel and reset
      setIsPanelOpen(false);
      setSelectedPaddock(null);
    } else {
      // Create new paddock
      console.log("➕ [handleFormSubmit] Creating new paddock");
      const result = await createPaddockDirectAction(farmId, {
        name: data.name,
        description: data.description || null,
        geometry: drawnGeometry as any,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      console.log("🔄 [handleFormSubmit] Calling refetch after create...");
      // Refresh paddocks
      await refetch();
    }

    const newCenter = map.current?.getCenter();
    const newZoom = map.current?.getZoom();
    console.log("💾 [handleFormSubmit] After save - Map state:", {
      center: newCenter,
      zoom: newZoom,
      centerChanged: currentCenter?.lng !== newCenter?.lng || currentCenter?.lat !== newCenter?.lat,
    });

    // Reset state
    handleCancel();
  };

  const handleSave = () => {
    // Open form modal with current geometry
    if (drawnGeometry) {
      setIsFormModalOpen(true);
    }
  };

  const handleCancel = () => {
    // Clear drawing and reset to view mode
    if (draw.current) {
      draw.current.deleteAll();
      draw.current.changeMode("simple_select");
    }

    setMapMode("view");
    setDrawnGeometry(null);
    setCalculatedArea(undefined);
    setIsEditingPaddock(false);
    setIsFormModalOpen(false);
  };

  const handleFormClose = () => {
    setIsFormModalOpen(false);
  };

  // Water Point Form Handlers
  const handleWaterPointFormSubmit = async (data: WaterPointFormData) => {
    if (!drawnGeometry || drawnGeometry.type !== "Point") {
      throw new Error("No point geometry available");
    }

    if (mapMode === "edit-water-point" && selectedWaterPoint) {
      // Update existing water point
      console.log("✏️ [handleWaterPointFormSubmit] Updating water point:", selectedWaterPoint.id);
      const result = await updateWaterPointAction(farmId, selectedWaterPoint.id, {
        name: data.name,
        type: data.type,
        geometry: drawnGeometry,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      console.log("🔄 [handleWaterPointFormSubmit] Calling refetch after update...");
      await refetch();

      // Close panel and reset
      setIsWaterPointPanelOpen(false);
      setSelectedWaterPoint(null);
    } else {
      // Create new water point
      console.log("➕ [handleWaterPointFormSubmit] Creating new water point");
      const result = await createWaterPointDirectAction(farmId, {
        name: data.name,
        type: data.type,
        geometry: drawnGeometry,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      console.log("🔄 [handleWaterPointFormSubmit] Calling refetch after create...");
      await refetch();
    }

    // Reset state
    handleCancel();
  };

  const handleWaterPointFormClose = () => {
    setIsWaterPointFormModalOpen(false);
  };

  // ============================================================================
  // PANEL HANDLERS
  // ============================================================================

  const handlePanelClose = () => {
    setIsPanelOpen(false);
    setSelectedPaddock(null);
  };

  const handleEditPaddock = (paddock?: Paddock) => {
    const paddockToEdit = paddock || selectedPaddock;
    if (paddockToEdit) {
      setSelectedPaddock(paddockToEdit);
      handleModeChange("edit");
    }
  };

  const handleDeletePaddockFromToolbar = () => {
    if (selectedPaddock) {
      setShowDeleteConfirm(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPaddock) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      const result = await deletePaddockAction(farmId, selectedPaddock.id);

      if (result.error) {
        setDeleteError(result.error);
        setIsDeleting(false);
        return;
      }

      // Refresh paddocks
      await refetch();

      // Close modals and clear selection
      setShowDeleteConfirm(false);
      setIsPanelOpen(false);
      setSelectedPaddock(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Error al eliminar");
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setDeleteError(null);
  };

  // Water Point Panel Handlers
  const handleWaterPointPanelClose = () => {
    setIsWaterPointPanelOpen(false);
    setSelectedWaterPoint(null);
  };

  const handleEditWaterPoint = (waterPoint?: WaterPoint) => {
    const waterPointToEdit = waterPoint || selectedWaterPoint;
    if (waterPointToEdit) {
      setSelectedWaterPoint(waterPointToEdit);
      handleModeChange("edit-water-point");
    }
  };

  const handleDeleteWaterPointFromToolbar = () => {
    if (selectedWaterPoint) {
      setShowDeleteConfirm(true);
    }
  };

  const handleDeleteWaterPointConfirm = async () => {
    if (!selectedWaterPoint) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      const result = await deleteWaterPointAction(farmId, selectedWaterPoint.id);

      if (result.error) {
        setDeleteError(result.error);
        setIsDeleting(false);
        return;
      }

      // Refresh water points
      await refetch();

      // Close modals and clear selection
      setShowDeleteConfirm(false);
      setIsWaterPointPanelOpen(false);
      setSelectedWaterPoint(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Error al eliminar");
      setIsDeleting(false);
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  // Show error overlay (but keep map mounted)
  const showError = error && paddocks.length === 0;

  return (
    <div className="absolute inset-0">
      {/* Map container - always mounted */}
      <div
        ref={initializeMap}
        className="absolute inset-0"
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#1a1a1a",
        }}
      />

      {/* Loading overlay - only on INITIAL load, not on refetch */}
      {isLoading && paddocks.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
          <div className="text-center">
            <div className="animate-pulse text-primary text-lg font-medium">
              Cargando mapa...
            </div>
          </div>
        </div>
      )}

      {/* Error overlay */}
      {showError && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
          <div className="text-center">
            <p className="text-error-text text-lg font-medium">Error cargando mapa</p>
            <p className="text-foreground-secondary mt-2">{error}</p>
          </div>
        </div>
      )}

      {/* Map controls - always rendered */}
      <MapToolbar
        mode={mapMode}
        onModeChange={handleModeChange}
        onSave={handleSave}
        onCancel={handleCancel}
        isEditing={isEditingPaddock}
        hasSelectedPaddock={!!selectedPaddock}
        hasSelectedWaterPoint={!!selectedWaterPoint}
        onEditPaddock={() => handleEditPaddock()}
        onDeletePaddock={handleDeletePaddockFromToolbar}
        onEditWaterPoint={() => handleEditWaterPoint()}
        onDeleteWaterPoint={handleDeleteWaterPointFromToolbar}
      />

      <PaddockDetailsPanel
        paddock={selectedPaddock}
        herdGroups={herdGroups}
        grazingEvents={grazingEvents}
        isOpen={isPanelOpen}
        onClose={handlePanelClose}
      />

      <WaterPointDetailsPanel
        waterPoint={selectedWaterPoint}
        isOpen={isWaterPointPanelOpen}
        onClose={handleWaterPointPanelClose}
      />

      <PaddockFormModal
        open={isFormModalOpen}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        geometry={drawnGeometry && drawnGeometry.type === "Polygon" ? drawnGeometry : null}
        areaHa={calculatedArea}
        initialData={
          mapMode === "edit" && selectedPaddock
            ? {
                name: selectedPaddock.name,
                description: selectedPaddock.description || "",
              }
            : undefined
        }
        mode={mapMode === "edit" ? "edit" : "create"}
      />

      <WaterPointFormModal
        open={isWaterPointFormModalOpen}
        onClose={handleWaterPointFormClose}
        onSubmit={handleWaterPointFormSubmit}
        geometry={drawnGeometry && drawnGeometry.type === "Point" ? drawnGeometry : null}
        initialData={
          mapMode === "edit-water-point" && selectedWaterPoint
            ? {
                name: selectedWaterPoint.name,
                type: selectedWaterPoint.type,
              }
            : undefined
        }
        mode={mapMode === "edit-water-point" ? "edit" : "create"}
      />

      <DeleteConfirmationModal
        open={showDeleteConfirm}
        onClose={handleDeleteCancel}
        onConfirm={selectedPaddock ? handleDeleteConfirm : handleDeleteWaterPointConfirm}
        paddock={selectedPaddock}
        isDeleting={isDeleting}
        error={deleteError}
      />
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Updates or creates paddocks layer on the map with interactions
 *
 * If layers already exist, just updates the source data.
 * If layers don't exist, creates them with all interactions.
 */
function updatePaddocksLayer(
  map: MaplibreMap,
  paddocksGeoJSON: PaddockFeatureCollection,
  onPaddockClick: (paddockId: string) => void
) {
  const sourceExists = map.getSource("paddocks");
  const layerFillExists = map.getLayer("paddocks-fill");
  const layerOutlineExists = map.getLayer("paddocks-outline");

  console.log("🔍 [updatePaddocksLayer] Checking existing layers:", {
    sourceExists: !!sourceExists,
    layerFillExists: !!layerFillExists,
    layerOutlineExists: !!layerOutlineExists,
    isStyleLoaded: map.isStyleLoaded(),
  });

  if (sourceExists) {
    // Just update the data without recreating layers
    console.log("✅ [updatePaddocksLayer] Source exists, updating data only", {
      featuresCount: paddocksGeoJSON.features.length,
    });
    const source = map.getSource("paddocks") as maplibregl.GeoJSONSource;
    source.setData(paddocksGeoJSON);
    console.log("🎯 [updatePaddocksLayer] Data updated successfully");
    return;
  }

  // First time: create source and layers
  console.log("🆕 [updatePaddocksLayer] Creating source and layers for first time");

  // Clean up any orphaned layers before creating new ones
  if (layerFillExists) {
    console.log("🧹 [updatePaddocksLayer] Removing orphaned fill layer");
    map.removeLayer("paddocks-fill");
  }
  if (layerOutlineExists) {
    console.log("🧹 [updatePaddocksLayer] Removing orphaned outline layer");
    map.removeLayer("paddocks-outline");
  }

  map.addSource("paddocks", {
    type: "geojson",
    data: paddocksGeoJSON,
  });

  // Add fill layer
  map.addLayer({
    id: "paddocks-fill",
    type: "fill",
    source: "paddocks",
    paint: PADDOCK_PAINT,
  });

  // Add outline layer
  map.addLayer({
    id: "paddocks-outline",
    type: "line",
    source: "paddocks",
    paint: PADDOCK_OUTLINE_PAINT,
  });

  // Hover effect
  let hoveredFeatureId: number | string | null = null;

  map.on("mousemove", "paddocks-fill", (e) => {
    if (e.features && e.features.length > 0) {
      const feature = e.features[0];
      if (hoveredFeatureId !== null) {
        map.setFeatureState(
          { source: "paddocks", id: hoveredFeatureId },
          { hover: false }
        );
      }
      hoveredFeatureId = feature.id as number | string;
      map.setFeatureState(
        { source: "paddocks", id: hoveredFeatureId },
        { hover: true }
      );
      map.getCanvas().style.cursor = "pointer";
    }
  });

  map.on("mouseleave", "paddocks-fill", () => {
    if (hoveredFeatureId !== null) {
      map.setFeatureState(
        { source: "paddocks", id: hoveredFeatureId },
        { hover: false }
      );
    }
    hoveredFeatureId = null;
    map.getCanvas().style.cursor = "";
  });

  // Update paint for hover state
  map.setPaintProperty("paddocks-fill", "fill-opacity", [
    "case",
    ["boolean", ["feature-state", "hover"], false],
    PADDOCK_PAINT_HOVER["fill-opacity"],
    PADDOCK_PAINT["fill-opacity"],
  ]);

  // Click handler
  map.on("click", "paddocks-fill", (e) => {
    if (e.features && e.features.length > 0) {
      const feature = e.features[0];
      const paddockId = feature.properties?.id as string;
      if (paddockId) {
        onPaddockClick(paddockId);
      }
    }
  });
}

/**
 * Updates or creates water points layer on the map
 *
 * If layers already exist, just updates the source data.
 * If layers don't exist, creates them with all interactions.
 */
function updateWaterPointsLayer(
  map: MaplibreMap,
  waterPointsGeoJSON: WaterPointFeatureCollection,
  onWaterPointClick: (waterPointId: string) => void
) {
  const sourceExists = map.getSource("water-points");
  const layerExists = map.getLayer("water-points-layer");

  console.log("🔍 [updateWaterPointsLayer] Checking existing layers:", {
    sourceExists: !!sourceExists,
    layerExists: !!layerExists,
    isStyleLoaded: map.isStyleLoaded(),
  });

  if (sourceExists) {
    // Just update the data without recreating layers
    console.log("✅ [updateWaterPointsLayer] Source exists, updating data only", {
      featuresCount: waterPointsGeoJSON.features.length,
    });
    const source = map.getSource("water-points") as maplibregl.GeoJSONSource;
    source.setData(waterPointsGeoJSON);
    console.log("🎯 [updateWaterPointsLayer] Data updated successfully");
    return;
  }

  // First time: create source and layers
  console.log("🆕 [updateWaterPointsLayer] Creating source and layers for first time");

  // Clean up any orphaned layers before creating new ones
  if (layerExists) {
    console.log("🧹 [updateWaterPointsLayer] Removing orphaned layer");
    map.removeLayer("water-points-layer");
  }

  map.addSource("water-points", {
    type: "geojson",
    data: waterPointsGeoJSON,
  });

  // Add circle layer for water points
  map.addLayer({
    id: "water-points-layer",
    type: "circle",
    source: "water-points",
    paint: WATER_POINT_PAINT,
  });

  // Hover effect
  let hoveredFeatureId: number | string | null = null;

  map.on("mousemove", "water-points-layer", (e) => {
    if (e.features && e.features.length > 0) {
      const feature = e.features[0];
      if (hoveredFeatureId !== null) {
        map.setFeatureState(
          { source: "water-points", id: hoveredFeatureId },
          { hover: false }
        );
      }
      hoveredFeatureId = feature.id as number | string;
      map.setFeatureState(
        { source: "water-points", id: hoveredFeatureId },
        { hover: true }
      );
      map.getCanvas().style.cursor = "pointer";
    }
  });

  map.on("mouseleave", "water-points-layer", () => {
    if (hoveredFeatureId !== null) {
      map.setFeatureState(
        { source: "water-points", id: hoveredFeatureId },
        { hover: false }
      );
    }
    hoveredFeatureId = null;
    map.getCanvas().style.cursor = "";
  });

  // Update paint for hover state
  map.setPaintProperty("water-points-layer", "circle-radius", [
    "case",
    ["boolean", ["feature-state", "hover"], false],
    WATER_POINT_PAINT_HOVER["circle-radius"],
    WATER_POINT_PAINT["circle-radius"],
  ]);

  // Click handler
  map.on("click", "water-points-layer", (e) => {
    if (e.features && e.features.length > 0) {
      const feature = e.features[0];
      const waterPointId = feature.properties?.id as string;
      if (waterPointId) {
        onWaterPointClick(waterPointId);
      }
    }
  });
}
