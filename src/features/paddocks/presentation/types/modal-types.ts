// ============================================================================
// MODAL STATE TYPES
// ============================================================================
// Type definitions for modal state management

import type { Paddock } from "../../domain/types";

// ============================================================================
// MODAL TYPES
// ============================================================================

export type ModalType = "create" | "edit" | "view" | "delete" | null;

export interface ModalState {
  type: ModalType;
  paddock: Paddock | null;
}

export interface ModalActions {
  openCreateModal: () => void;
  openEditModal: (paddock: Paddock) => void;
  openViewModal: (paddock: Paddock) => void;
  openDeleteModal: (paddock: Paddock) => void;
  closeModal: () => void;
}

export type UseModalStateReturn = ModalState & ModalActions;
