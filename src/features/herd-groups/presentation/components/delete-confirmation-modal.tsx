"use client";

import { useState } from "react";
import { CrudDeleteModal } from "@/shared/presentation/components/crud";
import type { CrudDeleteDetail } from "@/shared/presentation/components/crud";
import type { HerdGroup } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  herdGroup: HerdGroup | null;
  onConfirm: (herdGroup: HerdGroup) => Promise<void>;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * DeleteConfirmationModal Component
 *
 * Modal to confirm deletion of a herd group.
 *
 * Features:
 * - Clear warning message
 * - Loading state during deletion
 * - Error handling
 * - Accessible dialog
 *
 * @param isOpen - Whether modal is open
 * @param onClose - Callback to close modal
 * @param herdGroup - Herd group to delete
 * @param onConfirm - Async callback to perform deletion
 */
export function DeleteConfirmationModal({
  isOpen,
  onClose,
  herdGroup,
  onConfirm,
}: DeleteConfirmationModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!herdGroup) return;

    setIsDeleting(true);
    setError(null);

    try {
      await onConfirm(herdGroup);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar el lote");
    } finally {
      setIsDeleting(false);
    }
  };

  if (!herdGroup) return null;

  const details: CrudDeleteDetail[] = [
    { label: "Categoría", value: herdGroup.category || "—" },
    { label: "Cabezas", value: herdGroup.headCount },
    { label: "Peso Vivo", value: `${herdGroup.liveWeightKg.toFixed(2)} kg` },
    { label: "UGM", value: herdGroup.ugm.toFixed(2) },
  ];

  return (
    <CrudDeleteModal
      isOpen={isOpen}
      title="Eliminar Lote"
      entityName={herdGroup.name}
      details={details}
      onConfirm={handleConfirm}
      onClose={onClose}
      isDeleting={isDeleting}
      error={error || undefined}
    />
  );
}
