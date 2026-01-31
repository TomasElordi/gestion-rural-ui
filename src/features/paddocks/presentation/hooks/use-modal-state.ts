// ============================================================================
// USE MODAL STATE HOOK
// ============================================================================
// Custom hook for managing modal state (create, edit, view, delete)

"use client";

import { useState } from "react";
import type { Paddock } from "../../domain/types";
import type { ModalType, UseModalStateReturn } from "../types/modal-types";

// ============================================================================
// HOOK
// ============================================================================

/**
 * Hook for managing modal state across the paddocks feature
 */
export function useModalState(): UseModalStateReturn {
  const [type, setType] = useState<ModalType>(null);
  const [paddock, setPaddock] = useState<Paddock | null>(null);

  const openCreateModal = () => {
    setType("create");
    setPaddock(null);
  };

  const openEditModal = (selectedPaddock: Paddock) => {
    setType("edit");
    setPaddock(selectedPaddock);
  };

  const openViewModal = (selectedPaddock: Paddock) => {
    setType("view");
    setPaddock(selectedPaddock);
  };

  const openDeleteModal = (selectedPaddock: Paddock) => {
    setType("delete");
    setPaddock(selectedPaddock);
  };

  const closeModal = () => {
    setType(null);
    setPaddock(null);
  };

  return {
    type,
    paddock,
    openCreateModal,
    openEditModal,
    openViewModal,
    openDeleteModal,
    closeModal,
  };
}
