// ============================================================================
// USE MAP ACTIONS HOOK
// ============================================================================

/**
 * Handles CRUD operations for paddocks and water points
 * Manages form submission, deletion, and data refresh
 */

import { useCallback } from "react";
import type { Map as MaplibreMap } from "maplibre-gl";
import type MapboxDraw from "@mapbox/mapbox-gl-draw";
import type { PaddockFormData, WaterPointFormData } from "../components";
import type {
  WaterPoint,
  GeoJSONPolygon,
  GeoJSONPoint,
} from "../../domain/types";
import type { Paddock } from "@/features/paddocks/domain/types";
import type { MapMode } from "../types/map-internal-types";
import {
  createPaddockDirectAction,
  updatePaddockAction,
  deletePaddockAction,
  createWaterPointDirectAction,
  updateWaterPointAction,
  deleteWaterPointAction,
} from "../../application/actions";

// ============================================================================
// TYPES
// ============================================================================

interface MapActionsCallbacks {
  onSuccess: () => void;
  onError: (error: string) => void;
  refetch: () => Promise<void>;
}

interface UseMapActionsParams {
  farmId: string;
  map: React.MutableRefObject<MaplibreMap | null>;
  draw: React.MutableRefObject<MapboxDraw | null>;
  callbacks: MapActionsCallbacks;
}

export interface UseMapActionsReturn {
  submitPaddockForm: (
    data: PaddockFormData,
    geometry: GeoJSONPolygon,
    mode: MapMode,
    selectedPaddock: Paddock | null
  ) => Promise<void>;
  submitWaterPointForm: (
    data: WaterPointFormData,
    geometry: GeoJSONPoint,
    mode: MapMode,
    selectedWaterPoint: WaterPoint | null
  ) => Promise<void>;
  deletePaddock: (paddock: Paddock) => Promise<void>;
  deleteWaterPoint: (waterPoint: WaterPoint) => Promise<void>;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Provides CRUD action handlers for map entities
 */
export function useMapActions({
  farmId,
  map,
  draw,
  callbacks,
}: UseMapActionsParams): UseMapActionsReturn {
  const submitPaddockForm = useCallback(
    async (
      data: PaddockFormData,
      geometry: GeoJSONPolygon,
      mode: MapMode,
      selectedPaddock: Paddock | null
    ) => {
      try {
        if (mode === "edit" && selectedPaddock) {
          await updatePaddockHandler(
            farmId,
            selectedPaddock.id,
            data,
            geometry
          );
        } else {
          await createPaddockHandler(farmId, data, geometry);
        }

        await callbacks.refetch();
        cleanupDrawing(draw.current);
        callbacks.onSuccess();
      } catch (error) {
        callbacks.onError(
          error instanceof Error ? error.message : "Error al guardar"
        );
      }
    },
    [farmId, callbacks, draw]
  );

  const submitWaterPointForm = useCallback(
    async (
      data: WaterPointFormData,
      geometry: GeoJSONPoint,
      mode: MapMode,
      selectedWaterPoint: WaterPoint | null
    ) => {
      try {
        if (mode === "edit-water-point" && selectedWaterPoint) {
          await updateWaterPointHandler(
            farmId,
            selectedWaterPoint.id,
            data,
            geometry
          );
        } else {
          await createWaterPointHandler(farmId, data, geometry);
        }

        await callbacks.refetch();
        cleanupDrawing(draw.current);
        callbacks.onSuccess();
      } catch (error) {
        callbacks.onError(
          error instanceof Error ? error.message : "Error al guardar"
        );
      }
    },
    [farmId, callbacks, draw]
  );

  const deletePaddock = useCallback(
    async (paddock: Paddock) => {
      try {
        await deletePaddockHandler(farmId, paddock.id);
        await callbacks.refetch();
        callbacks.onSuccess();
      } catch (error) {
        callbacks.onError(
          error instanceof Error ? error.message : "Error al eliminar"
        );
      }
    },
    [farmId, callbacks]
  );

  const deleteWaterPoint = useCallback(
    async (waterPoint: WaterPoint) => {
      try {
        await deleteWaterPointHandler(farmId, waterPoint.id);
        await callbacks.refetch();
        callbacks.onSuccess();
      } catch (error) {
        callbacks.onError(
          error instanceof Error ? error.message : "Error al eliminar"
        );
      }
    },
    [farmId, callbacks]
  );

  return {
    submitPaddockForm,
    submitWaterPointForm,
    deletePaddock,
    deleteWaterPoint,
  };
}

// ============================================================================
// PADDOCK HANDLERS
// ============================================================================

async function createPaddockHandler(
  farmId: string,
  data: PaddockFormData,
  geometry: GeoJSONPolygon
): Promise<void> {
  console.log("➕ [createPaddockHandler] Creating new paddock");

  const result = await createPaddockDirectAction(farmId, {
    name: data.name,
    description: data.description || null,
    geometry: geometry as any,
  });

  if (result.error) {
    throw new Error(result.error);
  }

  console.log("✅ [createPaddockHandler] Paddock created successfully");
}

async function updatePaddockHandler(
  farmId: string,
  paddockId: string,
  data: PaddockFormData,
  geometry: GeoJSONPolygon
): Promise<void> {
  console.log("✏️ [updatePaddockHandler] Updating paddock:", paddockId);

  const result = await updatePaddockAction(farmId, paddockId, {
    name: data.name,
    description: data.description || null,
    geometry: geometry as any,
  });

  if (result.error) {
    throw new Error(result.error);
  }

  console.log("✅ [updatePaddockHandler] Paddock updated successfully");
}

async function deletePaddockHandler(
  farmId: string,
  paddockId: string
): Promise<void> {
  console.log("🗑️ [deletePaddockHandler] Deleting paddock:", paddockId);

  const result = await deletePaddockAction(farmId, paddockId);

  if (result.error) {
    throw new Error(result.error);
  }

  console.log("✅ [deletePaddockHandler] Paddock deleted successfully");
}

// ============================================================================
// WATER POINT HANDLERS
// ============================================================================

async function createWaterPointHandler(
  farmId: string,
  data: WaterPointFormData,
  geometry: GeoJSONPoint
): Promise<void> {
  console.log("➕ [createWaterPointHandler] Creating new water point");

  const result = await createWaterPointDirectAction(farmId, {
    name: data.name,
    type: data.type,
    geometry: geometry,
  });

  if (result.error) {
    throw new Error(result.error);
  }

  console.log("✅ [createWaterPointHandler] Water point created successfully");
}

async function updateWaterPointHandler(
  farmId: string,
  waterPointId: string,
  data: WaterPointFormData,
  geometry: GeoJSONPoint
): Promise<void> {
  console.log(
    "✏️ [updateWaterPointHandler] Updating water point:",
    waterPointId
  );

  const result = await updateWaterPointAction(farmId, waterPointId, {
    name: data.name,
    type: data.type,
    geometry: geometry,
  });

  if (result.error) {
    throw new Error(result.error);
  }

  console.log("✅ [updateWaterPointHandler] Water point updated successfully");
}

async function deleteWaterPointHandler(
  farmId: string,
  waterPointId: string
): Promise<void> {
  console.log(
    "🗑️ [deleteWaterPointHandler] Deleting water point:",
    waterPointId
  );

  const result = await deleteWaterPointAction(farmId, waterPointId);

  if (result.error) {
    throw new Error(result.error);
  }

  console.log("✅ [deleteWaterPointHandler] Water point deleted successfully");
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function cleanupDrawing(draw: MapboxDraw | null): void {
  if (draw) {
    draw.deleteAll();
    draw.changeMode("simple_select");
  }
}
