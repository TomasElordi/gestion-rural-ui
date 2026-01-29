import { useState, useCallback } from "react";
import type { HerdGroup } from "../../domain/types";
import type { ModalType, ModalState } from "../types";

// ============================================================================
// CONSTANTS
// ============================================================================

const MODAL_TRANSITION_DELAY = 100; // ms

// ============================================================================
// HOOK
// ============================================================================

/**
 * useModalState Hook
 *
 * Manages modal state and provides handlers for opening/closing modals.
 * Encapsulates all modal logic in a single hook for better organization.
 *
 * @returns Modal state and control functions
 */
export function useModalState() {
  const [modalState, setModalState] = useState<ModalState>({ type: null });

  const openModal = useCallback((type: ModalType, herdGroup?: HerdGroup) => {
    setModalState({ type, herdGroup });
  }, []);

  const closeModal = useCallback(() => {
    setModalState({ type: null });
  }, []);

  const closeAndOpenModal = useCallback(
    (type: ModalType, herdGroup: HerdGroup) => {
      closeModal();
      setTimeout(() => openModal(type, herdGroup), MODAL_TRANSITION_DELAY);
    },
    [openModal, closeModal]
  );

  return {
    modalState,
    openModal,
    closeModal,
    closeAndOpenModal,
  };
}
