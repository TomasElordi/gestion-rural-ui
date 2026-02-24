// ============================================================================
// USE MAP STATE HOOK
// ============================================================================

/**
 * Centralized state management for map component
 * Manages all state and provides update functions
 */

import { useState } from "react";
import type {
  WaterPoint,
  GeoJSONPolygon,
  GeoJSONPoint,
} from "../../domain/types";
import type { MapMode } from "../types/map-internal-types";
import type { Paddock } from "@/features/paddocks/domain/types";
// ============================================================================
// TYPES
// ============================================================================

export interface MapState {
  // Selection
  selectedPaddock: Paddock | null;
  selectedWaterPoint: WaterPoint | null;
  isPanelOpen: boolean;
  isWaterPointPanelOpen: boolean;

  // Drawing
  mapMode: MapMode;
  drawnGeometry: GeoJSONPolygon | GeoJSONPoint | null;
  calculatedArea: number | undefined;
  isEditingPaddock: boolean;

  // Forms
  isFormModalOpen: boolean;
  isWaterPointFormModalOpen: boolean;
  isGrazingEventFormModalOpen: boolean;

  // Delete
  showDeleteConfirm: boolean;
  isDeleting: boolean;
  deleteError: string | null;
}

export interface MapStateActions {
  // Selection actions
  selectPaddock: (paddock: Paddock | null) => void;
  selectWaterPoint: (waterPoint: WaterPoint | null) => void;
  setPanelOpen: (open: boolean) => void;
  setWaterPointPanelOpen: (open: boolean) => void;

  // Drawing actions
  setMapMode: (mode: MapMode) => void;
  setDrawnGeometry: (geometry: GeoJSONPolygon | GeoJSONPoint | null) => void;
  setCalculatedArea: (area: number | undefined) => void;
  setIsEditingPaddock: (editing: boolean) => void;

  // Form actions
  setFormModalOpen: (open: boolean) => void;
  setWaterPointFormModalOpen: (open: boolean) => void;
  setGrazingEventFormModalOpen: (open: boolean) => void;

  // Delete actions
  setShowDeleteConfirm: (show: boolean) => void;
  setIsDeleting: (deleting: boolean) => void;
  setDeleteError: (error: string | null) => void;

  // Combined actions
  resetDrawingState: () => void;
  resetSelectionState: () => void;
  resetDeleteState: () => void;
}

export type UseMapStateReturn = [MapState, MapStateActions];

// ============================================================================
// INITIAL STATE
// ============================================================================

const INITIAL_STATE: MapState = {
  // Selection
  selectedPaddock: null,
  selectedWaterPoint: null,
  isPanelOpen: false,
  isWaterPointPanelOpen: false,

  // Drawing
  mapMode: "view",
  drawnGeometry: null,
  calculatedArea: undefined,
  isEditingPaddock: false,

  // Forms
  isFormModalOpen: false,
  isWaterPointFormModalOpen: false,
  isGrazingEventFormModalOpen: false,

  // Delete
  showDeleteConfirm: false,
  isDeleting: false,
  deleteError: null,
};

// ============================================================================
// HOOK
// ============================================================================

/**
 * Manages all map state with organized actions
 */
export function useMapState(): UseMapStateReturn {
  // Selection state
  const [selectedPaddock, setSelectedPaddock] = useState<Paddock | null>(null);
  const [selectedWaterPoint, setSelectedWaterPoint] =
    useState<WaterPoint | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isWaterPointPanelOpen, setIsWaterPointPanelOpen] = useState(false);

  // Drawing state
  const [mapMode, setMapMode] = useState<MapMode>("view");
  const [drawnGeometry, setDrawnGeometry] = useState<
    GeoJSONPolygon | GeoJSONPoint | null
  >(null);
  const [calculatedArea, setCalculatedArea] = useState<number | undefined>(
    undefined
  );
  const [isEditingPaddock, setIsEditingPaddock] = useState(false);

  // Form state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isWaterPointFormModalOpen, setIsWaterPointFormModalOpen] =
    useState(false);
  const [isGrazingEventFormModalOpen, setIsGrazingEventFormModalOpen] =
    useState(false);

  // Delete state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Combined state
  const state: MapState = {
    selectedPaddock,
    selectedWaterPoint,
    isPanelOpen,
    isWaterPointPanelOpen,
    mapMode,
    drawnGeometry,
    calculatedArea,
    isEditingPaddock,
    isFormModalOpen,
    isWaterPointFormModalOpen,
    isGrazingEventFormModalOpen,
    showDeleteConfirm,
    isDeleting,
    deleteError,
  };

  // Combined actions
  const actions: MapStateActions = {
    // Selection
    selectPaddock: setSelectedPaddock,
    selectWaterPoint: setSelectedWaterPoint,
    setPanelOpen: setIsPanelOpen,
    setWaterPointPanelOpen: setIsWaterPointPanelOpen,

    // Drawing
    setMapMode,
    setDrawnGeometry,
    setCalculatedArea,
    setIsEditingPaddock,

    // Forms
    setFormModalOpen: setIsFormModalOpen,
    setWaterPointFormModalOpen: setIsWaterPointFormModalOpen,
    setGrazingEventFormModalOpen: setIsGrazingEventFormModalOpen,

    // Delete
    setShowDeleteConfirm,
    setIsDeleting,
    setDeleteError,

    // Combined reset actions
    resetDrawingState: () => {
      setDrawnGeometry(null);
      setCalculatedArea(undefined);
      setIsEditingPaddock(false);
      setMapMode("view");
    },

    resetSelectionState: () => {
      setSelectedPaddock(null);
      setSelectedWaterPoint(null);
      setIsPanelOpen(false);
      setIsWaterPointPanelOpen(false);
    },

    resetDeleteState: () => {
      setShowDeleteConfirm(false);
      setIsDeleting(false);
      setDeleteError(null);
    },
  };

  return [state, actions];
}
