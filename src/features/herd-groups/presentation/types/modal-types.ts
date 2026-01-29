import type { HerdGroup } from "../../domain/types";

// ============================================================================
// MODAL TYPES
// ============================================================================

export type ModalType = "create" | "edit" | "delete" | "details" | "movement" | null;

export interface ModalState {
  type: ModalType;
  herdGroup?: HerdGroup | null;
}
