// ============================================================================
// PADDOCKS CLIENT COMPONENT
// ============================================================================
// Client-side orchestrator for the paddocks page
// Manages modal state, table interactions, and CRUD operations

"use client";

import { CrudPageHeader } from "@/shared/presentation/components/crud";
import { PaddocksTable } from "./paddocks-table";
import { PaddockFormModal } from "./paddock-form-modal";
import { PaddockDetailsPanel } from "./paddock-details-panel";
import { DeleteConfirmationModal } from "./delete-confirmation-modal";
import { useModalState } from "../hooks/use-modal-state";
import { usePaddockActions } from "../hooks/use-paddock-actions";
import type { PaddockForageBalance } from "@/features/forage";
import type { Paddock } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const PAGE_CONFIG = {
  spacing: "space-y-6",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface PaddocksClientProps {
  initialPaddocks: Paddock[];
  /** Balance forrajero por id de potrero (vacío si no se pudo cargar). */
  forageByPaddock: Record<string, PaddockForageBalance>;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Client component orchestrating the paddocks page
 */
export function PaddocksClient({ initialPaddocks, forageByPaddock }: PaddocksClientProps) {
  // Modal state management
  const {
    type,
    paddock,
    openCreateModal,
    openEditModal,
    openViewModal,
    openDeleteModal,
    closeModal,
  } = useModalState();

  // Action handlers
  const { handleDelete } = usePaddockActions({
    onActionComplete: closeModal,
  });

  // Handle edit from details panel
  const handleEditFromDetails = (selectedPaddock: Paddock) => {
    openEditModal(selectedPaddock);
  };

  return (
    <div className={PAGE_CONFIG.spacing}>
      {/* Page Header */}
      <CrudPageHeader
        title="Potreros"
        description="Gestiona los potreros de tu campo"
        createButtonLabel="Crear Potrero"
        onCreateClick={openCreateModal}
      />

      {/* Paddocks Table */}
      <PaddocksTable
        paddocks={initialPaddocks}
        forageByPaddock={forageByPaddock}
        onView={openViewModal}
        onEdit={openEditModal}
        onDelete={openDeleteModal}
      />

      {/* Create/Edit Modal */}
      <PaddockFormModal
        isOpen={type === "create" || type === "edit"}
        onClose={closeModal}
        mode={type === "create" ? "create" : "edit"}
        paddock={paddock}
      />

      {/* Details Panel */}
      <PaddockDetailsPanel
        isOpen={type === "view"}
        onClose={closeModal}
        paddock={paddock}
        forage={paddock ? forageByPaddock[paddock.id] : undefined}
        onEdit={handleEditFromDetails}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={type === "delete"}
        onClose={closeModal}
        paddock={paddock}
        onConfirm={handleDelete}
      />
    </div>
  );
}
