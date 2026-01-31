// ============================================================================
// DELETE CONFIRMATION MODAL
// ============================================================================
// Confirmation dialog for deleting a paddock

"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/shared/presentation/components/ui/dialog";
import { Button } from "@/shared/presentation/components/ui/button";
import { AlertTriangle } from "lucide-react";
import type { Paddock } from "../../domain/types";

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="bg-destructive/10 p-2 rounded-full">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <DialogTitle>Eliminar Potrero</DialogTitle>
              <DialogDescription>
                Esta acción no se puede deshacer
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-muted-foreground">
            ¿Estás seguro que deseas eliminar el potrero{" "}
            <span className="font-semibold text-foreground">
              &quot;{paddock.name}&quot;
            </span>
            ?
          </p>
          <div className="mt-4 bg-muted p-3 rounded-md">
            <p className="text-xs text-muted-foreground">
              <strong>Área:</strong> {paddock.areaHa.toFixed(2)} ha
            </p>
            {paddock.description && (
              <p className="text-xs text-muted-foreground mt-1">
                <strong>Descripción:</strong> {paddock.description}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Eliminando..." : "Eliminar Potrero"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
