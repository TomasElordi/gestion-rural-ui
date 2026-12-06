"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { useCallback, useEffect, useState } from "react";
import { useMapLayers } from "../hooks/use-map-layers";
import { useMapInstance } from "../hooks/use-map-instance";
import { useMapState } from "../hooks/use-map-state";
import { useMapDrawing } from "../hooks/use-map-drawing";
import { useMapModes } from "../hooks/use-map-modes";
import { useMapActions } from "../hooks/use-map-actions";
import { useMapLayerSync } from "../hooks/use-map-layer-sync";
import {
  registerMovementAction,
  type MovementData,
} from "@/features/grazing-events";
import { farmsApiClient } from "@/features/farms/infrastructure/farms-api-client";
import type { Farm } from "@/features/farms/domain/types";
import { useSession } from "next-auth/react";
import {
  MapContainer,
  MapOverlays,
  MapPanels,
  MapModals,
  MapToolbar,
  MapSearch,
  MapGeolocationButton,
  type PaddockFormData,
  type WaterPointFormData,
} from "./index";
import type {
  GeoJSONPolygon,
  GeoJSONPoint,
  WaterPointType,
} from "../../domain/types";
import type { MapMode } from "../types/map-internal-types";
import type { GeocodingResult } from "../../domain/geocoding-types";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";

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
 * - Water point markers with interactions
 * - Drawing tools for creating/editing paddocks and water points
 * - Side panels with entity details
 * - Auto-fit to paddocks bounds on initial load
 *
 * @param farmId - The farm ID to display map layers for
 */
export function MapView({ farmId }: MapViewProps) {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const [state, actions] = useMapState();
  const [farm, setFarm] = useState<Farm | null>(null);
  const { data: session } = useSession();

  // ============================================================================
  // FETCH FARM DATA
  // ============================================================================

  useEffect(() => {
    async function loadFarm() {
      if (!farmId || !session?.accessToken) return;

      try {
        const farmData = await farmsApiClient.getFarmById(
          farmId,
          session.accessToken
        );
        setFarm(farmData);
      } catch (error) {
        console.error("❌ [MapView] Error loading farm:", error);
      }
    }

    loadFarm();
  }, [farmId, session?.accessToken]);

  // ============================================================================
  // DATA FETCHING
  // ============================================================================

  const {
    paddocksGeoJSON,
    waterPointsGeoJSON,
    paddocks,
    waterPoints,
    herdGroups,
    grazingEvents,
    isLoading,
    error,
    refetch,
  } = useMapLayers(farmId);

  // ============================================================================
  // DRAWING CALLBACKS
  // ============================================================================

  const handleGeometryDrawn = useCallback(
    (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => {
      actions.setDrawnGeometry(geometry);
      actions.setCalculatedArea(areaHa);

      if (geometry.type === "Polygon") {
        actions.setFormModalOpen(true);
      } else {
        actions.setWaterPointFormModalOpen(true);
      }
    },
    [actions]
  );

  const handleGeometryUpdated = useCallback(
    (geometry: GeoJSONPolygon | GeoJSONPoint, areaHa?: number) => {
      actions.setDrawnGeometry(geometry);
      actions.setCalculatedArea(areaHa);
    },
    [actions]
  );

  // ============================================================================
  // MAP HOOKS
  // ============================================================================

  const { handleDrawCreate, handleDrawUpdate } = useMapDrawing({
    onGeometryDrawn: handleGeometryDrawn,
    onGeometryUpdated: handleGeometryUpdated,
  });

  const {
    map,
    draw,
    initializeMap: baseInitializeMap,
  } = useMapInstance({
    onDrawCreate: handleDrawCreate,
    onDrawUpdate: handleDrawUpdate,
  });

  // Wrap initializeMap to pass farm center
  const initializeMap = useCallback(
    (container: HTMLDivElement | null) => {
      const center = farm?.center
        ? ([farm.center.lng, farm.center.lat] as [number, number])
        : undefined;
      baseInitializeMap(container, center);
    },
    [baseInitializeMap, farm, farmId]
  );

  // ============================================================================
  // MODE MANAGEMENT
  // ============================================================================

  const handleWaterPointPositionSelected = useCallback(
    (geometry: GeoJSONPoint) => {
      actions.setDrawnGeometry(geometry);
      actions.setWaterPointFormModalOpen(true);
    },
    [actions]
  );

  const { handleModeChange: handleMapModeChange } = useMapModes({
    map,
    draw,
    selectedPaddock: state.selectedPaddock,
    selectedWaterPoint: state.selectedWaterPoint,
    callbacks: {
      onWaterPointPositionSelected: handleWaterPointPositionSelected,
      setIsEditingPaddock: actions.setIsEditingPaddock,
    },
  });

  // Wrapper that updates state AND changes map mode
  const handleModeChange = useCallback(
    (mode: MapMode) => {
      actions.setMapMode(mode); // Update state first
      handleMapModeChange(mode); // Then change map drawing mode
    },
    [actions, handleMapModeChange]
  );

  // ============================================================================
  // ACTION HANDLERS
  // ============================================================================

  const {
    submitPaddockForm,
    submitWaterPointForm,
    deletePaddock,
    deleteWaterPoint,
  } = useMapActions({
    farmId,
    map,
    draw,
    callbacks: {
      onSuccess: () => {
        actions.resetDrawingState();
        actions.resetSelectionState();
      },
      onError: (error: string) => {
        actions.setDeleteError(error);
      },
      refetch,
    },
  });

  // ============================================================================
  // SELECTION HANDLERS
  // ============================================================================

  const handlePaddockClick = useCallback(
    (paddock: (typeof paddocks)[0]) => {
      actions.selectPaddock(paddock);
      actions.setPanelOpen(true);
      actions.setWaterPointPanelOpen(false);
      actions.selectWaterPoint(null);
    },
    [actions]
  );

  const handleWaterPointClick = useCallback(
    (waterPoint: (typeof waterPoints)[0]) => {
      actions.selectWaterPoint(waterPoint);
      actions.setWaterPointPanelOpen(true);
      actions.setPanelOpen(false);
      actions.selectPaddock(null);
    },
    [actions]
  );

  // ============================================================================
  // LAYER SYNCHRONIZATION
  // ============================================================================

  useMapLayerSync({
    map,
    paddocksGeoJSON,
    waterPointsGeoJSON,
    paddocks,
    waterPoints,
    onPaddockClick: handlePaddockClick,
    onWaterPointClick: handleWaterPointClick,
    farmId,
  });

  // ============================================================================
  // FORM HANDLERS
  // ============================================================================

  const handlePaddockFormSubmit = async (data: PaddockFormData) => {
    if (!state.drawnGeometry || state.drawnGeometry.type !== "Polygon") {
      throw new Error("No polygon geometry available");
    }

    await submitPaddockForm(
      data,
      state.drawnGeometry,
      state.mapMode,
      state.selectedPaddock
    );

    actions.setFormModalOpen(false);
  };

  const handleWaterPointFormSubmit = async (data: WaterPointFormData) => {
    if (!state.drawnGeometry || state.drawnGeometry.type !== "Point") {
      throw new Error("No point geometry available");
    }

    await submitWaterPointForm(
      data,
      state.drawnGeometry,
      state.mapMode,
      state.selectedWaterPoint
    );

    actions.setWaterPointFormModalOpen(false);
  };

  const handleFormCancel = () => {
    actions.resetDrawingState();
    actions.setFormModalOpen(false);
    actions.setWaterPointFormModalOpen(false);
  };

  // ============================================================================
  // DELETE HANDLERS
  // ============================================================================

  const handleDeleteRequest = () => {
    actions.setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    actions.setIsDeleting(true);
    actions.setDeleteError(null);

    try {
      if (state.selectedPaddock) {
        await deletePaddock(state.selectedPaddock);
      } else if (state.selectedWaterPoint) {
        await deleteWaterPoint(state.selectedWaterPoint);
      }

      actions.resetDeleteState();
      actions.resetSelectionState();
    } catch (error) {
      actions.setDeleteError(
        error instanceof Error ? error.message : "Error al eliminar"
      );
    } finally {
      actions.setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    actions.resetDeleteState();
  };

  // ============================================================================
  // TOOLBAR HANDLERS
  // ============================================================================

  const handleEditPaddock = () => {
    if (state.selectedPaddock) {
      handleModeChange("edit");
    }
  };

  const handleEditWaterPoint = () => {
    if (state.selectedWaterPoint) {
      handleModeChange("edit-water-point");
    }
  };

  const handleSave = () => {
    if (state.drawnGeometry) {
      if (state.drawnGeometry.type === "Polygon") {
        actions.setFormModalOpen(true);
      } else {
        actions.setWaterPointFormModalOpen(true);
      }
    }
  };

  // ============================================================================
  // PANEL HANDLERS
  // ============================================================================

  const handlePaddockPanelClose = () => {
    actions.setPanelOpen(false);
    actions.selectPaddock(null);
  };

  const handleWaterPointPanelClose = () => {
    actions.setWaterPointPanelOpen(false);
    actions.selectWaterPoint(null);
  };

  const handleRegisterMovement = () => {
    actions.setGrazingEventFormModalOpen(true);
  };

  // ============================================================================
  // MOVEMENT REGISTRATION HANDLERS
  // ============================================================================

  const handleGrazingEventFormSubmit = async (data: MovementData) => {
    try {
      const result = await registerMovementAction(
        data.herdGroupId,
        data.sourcePaddockId,
        data.destinationPaddockId,
        data.movementDateTime
      );

      if (result.error) {
        throw new Error(result.error);
      }

      // Refresh data to show new movement
      await refetch();

      // Close modal
      actions.setGrazingEventFormModalOpen(false);
    } catch (error) {
      throw error;
    }
  };

  // ============================================================================
  // SEARCH & GEOLOCATION HANDLERS
  // ============================================================================

  // Alias with a *Ref name so the React Compiler treats it as a ref
  const mapRef = map;

  const handleSearchResultSelect = useCallback(
    (result: GeocodingResult) => {
      if (!mapRef.current) return;

      if (result.bbox) {
        // Fit to bounding box with padding
        mapRef.current.fitBounds(
          [
            [result.bbox[0], result.bbox[1]], // Southwest
            [result.bbox[2], result.bbox[3]], // Northeast
          ],
          { padding: 50, maxZoom: 15 }
        );
      } else {
        // Fly to center point
        mapRef.current.flyTo({
          center: result.center,
          zoom: 14,
          duration: 1500,
        });
      }
    },
    [mapRef]
  );

  const handleGeolocationFound = useCallback(
    (coordinates: [number, number]) => {
      if (!mapRef.current) return;

      mapRef.current.flyTo({
        center: coordinates,
        zoom: 15,
        duration: 1500,
      });
    },
    [mapRef]
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="absolute inset-0">
      {/* Map Canvas */}
      <MapContainer initializeMap={initializeMap} />

      {/* Search Box - Top Right */}
      <div className="absolute top-4 right-4 z-10 w-80 pr-16">
        <MapSearch onResultSelect={handleSearchResultSelect} />
      </div>

      {/* Geolocation Button - Bottom Right */}
      <div className="absolute bottom-4 right-4 z-10 pb-8">
        <MapGeolocationButton onLocationFound={handleGeolocationFound} />
      </div>

      {/* Loading & Error Overlays */}
      <MapOverlays
        isLoading={isLoading}
        error={error}
        hasPaddocks={paddocks.length > 0}
      />

      {/* Map Toolbar */}
      <MapToolbar
        mode={state.mapMode}
        onModeChange={handleModeChange}
        onSave={handleSave}
        onCancel={handleFormCancel}
        isEditing={state.isEditingPaddock}
        hasSelectedPaddock={!!state.selectedPaddock}
        hasSelectedWaterPoint={!!state.selectedWaterPoint}
        onEditPaddock={handleEditPaddock}
        onDeletePaddock={handleDeleteRequest}
        onEditWaterPoint={handleEditWaterPoint}
        onDeleteWaterPoint={handleDeleteRequest}
      />

      {/* Detail Panels */}
      <MapPanels
        selectedPaddock={state.selectedPaddock}
        isPaddockPanelOpen={state.isPanelOpen}
        herdGroups={herdGroups}
        grazingEvents={grazingEvents}
        onPaddockPanelClose={handlePaddockPanelClose}
        onRegisterMovement={handleRegisterMovement}
        selectedWaterPoint={state.selectedWaterPoint}
        isWaterPointPanelOpen={state.isWaterPointPanelOpen}
        onWaterPointPanelClose={handleWaterPointPanelClose}
      />

      {/* Modals */}
      <MapModals
        isPaddockFormOpen={state.isFormModalOpen}
        paddockGeometry={
          state.drawnGeometry?.type === "Polygon" ? state.drawnGeometry : null
        }
        paddockAreaHa={state.calculatedArea}
        paddockInitialData={
          state.mapMode === "edit" && state.selectedPaddock
            ? {
                name: state.selectedPaddock.name,
                description: state.selectedPaddock.description || "",
              }
            : undefined
        }
        paddockMode={state.mapMode === "edit" ? "edit" : "create"}
        onPaddockFormClose={() => actions.setFormModalOpen(false)}
        onPaddockFormSubmit={handlePaddockFormSubmit}
        isWaterPointFormOpen={state.isWaterPointFormModalOpen}
        waterPointGeometry={
          state.drawnGeometry?.type === "Point" ? state.drawnGeometry : null
        }
        waterPointInitialData={
          state.mapMode === "edit-water-point" && state.selectedWaterPoint
            ? {
                name: state.selectedWaterPoint.name,
                type: state.selectedWaterPoint.type as WaterPointType,
              }
            : undefined
        }
        waterPointMode={
          state.mapMode === "edit-water-point" ? "edit" : "create"
        }
        onWaterPointFormClose={() => actions.setWaterPointFormModalOpen(false)}
        onWaterPointFormSubmit={handleWaterPointFormSubmit}
        isGrazingEventFormOpen={state.isGrazingEventFormModalOpen}
        herdGroups={herdGroups}
        paddocks={paddocks}
        grazingEvents={grazingEvents}
        selectedPaddock={state.selectedPaddock}
        onGrazingEventFormClose={() =>
          actions.setGrazingEventFormModalOpen(false)
        }
        onGrazingEventFormSubmit={handleGrazingEventFormSubmit}
        isDeleteOpen={state.showDeleteConfirm}
        isDeleting={state.isDeleting}
        deleteError={state.deleteError}
        entityToDelete={state.selectedPaddock || state.selectedWaterPoint}
        onDeleteClose={handleDeleteCancel}
        onDeleteConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
