// ============================================================================
// DELETE CONFIRMATION MODAL
// ============================================================================
// Confirmation dialog for deleting a paddock

"use client";

import { useState } from "react";
import { CrudDeleteModal } from "@/shared/presentation/components/crud";
import type { CrudDeleteDetail } from "@/shared/presentation/components/crud";
import type { Paddock } from "@/features/paddocks/domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  paddock: Paddock | null;
  onConfirm: (paddock: Paddock) => Promise<void>;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Confirmation modal for deleting a paddock
 */
export function DeleteConfirmationModal({
  isOpen,
  onClose,
  paddock,
  onConfirm,
}: DeleteConfirmationModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!paddock) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(paddock);
      onClose();
    } catch (error) {
      console.error("Error deleting paddock:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const details: CrudDeleteDetail[] = [
    { label: "Área", value: `${paddock.areaHa.toFixed(2)} ha` },
  ];

  if (paddock.description) {
    details.push({ label: "Descripción", value: paddock.description });
  }

  return (
    <CrudDeleteModal
      isOpen={isOpen}
      title="Eliminar Potrero"
      entityName={paddock.name}
      details={details}
      onConfirm={handleConfirm}
      onClose={onClose}
      isDeleting={isDeleting}
    />
  );
}
