"use client";

import { useCallback } from "react";
import { CrudPageHeader } from "@/shared/presentation/components/crud";
import { HerdGroupsTable, HerdGroupsModals } from ".";
import { useModalState, useHerdGroupActions } from "../hooks";
import type { HerdGroup } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const PAGE_CONFIG = {
  spacing: "space-y-6",
} as const;

const HEADER_CONFIG = {
  title: "Lotes",
  description: "Gestiona los lotes de tu campo",
  createButtonLabel: "Crear Lote",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface HerdGroupsClientProps {
  initialHerdGroups: HerdGroup[];
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * HerdGroupsClient Component
 *
 * Client component for managing herd groups interactions.
 * Handles all modal states and user interactions.
 *
 * This component receives server-fetched data as props and manages
 * client-side UI state. All mutations use Server Actions.
 *
 * Clean Code organization:
 * - Hooks in /hooks directory (useModalState, useHerdGroupActions)
 * - Sub-components in separate files (PageHeader, HerdGroupsModals)
 * - Types in /types directory (ModalState, ModalType)
 * - Single Responsibility Principle throughout
 *
 * @param initialHerdGroups - Server-fetched herd groups
 */
export function HerdGroupsClient({
  initialHerdGroups,
}: HerdGroupsClientProps) {
  // Modal state management
  const { modalState, openModal, closeModal, closeAndOpenModal } =
    useModalState();

  // Server Actions handlers
  const { handleCreate, handleUpdate, handleDelete } =
    useHerdGroupActions(closeModal);

  // Modal opening handlers
  const openCreateModal = useCallback(() => openModal("create"), [openModal]);

  const openEditModal = useCallback(
    (herdGroup: HerdGroup) => openModal("edit", herdGroup),
    [openModal]
  );

  const openDeleteModal = useCallback(
    (herdGroup: HerdGroup) => openModal("delete", herdGroup),
    [openModal]
  );

  const openDetailsPanel = useCallback(
    (herdGroup: HerdGroup) => openModal("details", herdGroup),
    [openModal]
  );

  // Handlers for transitioning between modals
  const handleEditFromDetails = useCallback(
    (herdGroup: HerdGroup) => closeAndOpenModal("edit", herdGroup),
    [closeAndOpenModal]
  );

  const handleDeleteFromDetails = useCallback(
    (herdGroup: HerdGroup) => closeAndOpenModal("delete", herdGroup),
    [closeAndOpenModal]
  );

  return (
    <div className={PAGE_CONFIG.spacing}>
      <CrudPageHeader
        title={HEADER_CONFIG.title}
        description={HEADER_CONFIG.description}
        createButtonLabel={HEADER_CONFIG.createButtonLabel}
        onCreateClick={openCreateModal}
      />

      <HerdGroupsTable
        herdGroups={initialHerdGroups}
        onEdit={openEditModal}
        onDelete={openDeleteModal}
        onViewDetails={openDetailsPanel}
      />

      <HerdGroupsModals
        modalState={modalState}
        onClose={closeModal}
        onEdit={handleEditFromDetails}
        onDelete={handleDeleteFromDetails}
        handleCreate={handleCreate}
        handleUpdate={handleUpdate}
        handleDelete={handleDelete}
      />
    </div>
  );
}
