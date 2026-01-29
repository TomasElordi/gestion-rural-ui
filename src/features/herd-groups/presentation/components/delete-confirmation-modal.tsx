"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/presentation/components/ui/dialog";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Eliminar Lote</DialogTitle>
          <DialogDescription>
            Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <p className="text-sm text-foreground-secondary">
            ¿Estás seguro de que deseas eliminar el lote{" "}
            <span className="font-semibold text-foreground">
              {herdGroup?.name}
            </span>
            ?
          </p>

          {herdGroup && (
            <div className="bg-gray-50 rounded-md p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Categoría:</span>
                <span className="font-medium text-gray-900">
                  {herdGroup.category || "—"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Cabezas:</span>
                <span className="font-medium text-gray-900">
                  {herdGroup.headCount}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Peso Vivo:</span>
                <span className="font-medium text-gray-900">
                  {herdGroup.liveWeightKg.toFixed(2)} kg
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">UGM:</span>
                <span className="font-medium text-gray-900">
                  {herdGroup.ugm.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className={THEME_CLASSES.message.error} role="alert">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isDeleting}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirm}
              disabled={isDeleting}
              className="flex-1"
            >
              {isDeleting ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
