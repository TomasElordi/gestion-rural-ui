// ============================================================================
// PADDOCKS FEATURE - PUBLIC API
// ============================================================================
// Centralized exports for the paddocks feature
// Only exports what should be accessible from outside the feature

// ============================================================================
// PAGES
// ============================================================================

export { PaddocksPage } from "./presentation/pages/paddocks-page";
export { PaddockEditorPage } from "./presentation/pages/paddock-editor-page";

// ============================================================================
// TYPES
// ============================================================================

export type {
  Paddock,
  CreatePaddockDto,
  UpdatePaddockDto,
  GeoJSONGeometry,
  PaddockFormData,
} from "./domain/types";

// ============================================================================
// ACTIONS
// ============================================================================

export {
  getPaddocksAction,
  getPaddockByIdAction,
  createPaddockAction,
  updatePaddockAction,
  deletePaddockAction,
} from "./application/actions";

// ============================================================================
// API CLIENT (if needed externally)
// ============================================================================

export { PaddocksApiClient } from "./infrastructure/paddocks-api-client";
