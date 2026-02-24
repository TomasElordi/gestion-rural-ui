// ============================================================================
// MAP INTERNAL TYPES
// ============================================================================

/**
 * Internal types for map component state management
 * These types are not exported from the feature domain
 */

import type {
  WaterPoint,
  GeoJSONPolygon,
  GeoJSONPoint,
} from "../../domain/types";
import type { Paddock } from "@/features/paddocks/domain/types";

// ============================================================================
// MAP MODE
// ============================================================================

export type MapMode =
  | "view"
  | "draw"
  | "edit"
  | "draw-water-point"
  | "edit-water-point";

// ============================================================================
// SELECTION STATE
// ============================================================================

export interface SelectionState {
  selectedPaddock: Paddock | null;
  selectedWaterPoint: WaterPoint | null;
  isPanelOpen: boolean;
  isWaterPointPanelOpen: boolean;
}

// ============================================================================
// DRAWING STATE
// ============================================================================

export interface DrawingState {
  drawnGeometry: GeoJSONPolygon | GeoJSONPoint | null;
  calculatedArea: number | undefined;
  isEditingPaddock: boolean;
}

// ============================================================================
// FORM STATE
// ============================================================================

export interface FormState {
  isFormModalOpen: boolean;
  isWaterPointFormModalOpen: boolean;
}

// ============================================================================
// DELETE STATE
// ============================================================================

export interface DeleteState {
  showDeleteConfirm: boolean;
  isDeleting: boolean;
  deleteError: string | null;
}

// ============================================================================
// MAP STATE (Combined)
// ============================================================================

export interface MapState
  extends SelectionState,
    DrawingState,
    FormState,
    DeleteState {
  mapMode: MapMode;
}
