"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/presentation/components/ui/dialog";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { Paddock } from "@/features/paddocks/domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface DeleteConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  paddock: Paddock | null;
  isDeleting: boolean;
  error: string | null;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * DeleteConfirmationModal Component
 *
 * Modal dialog for confirming paddock deletion.
 * Shows a warning message with paddock details.
 *
 * @param open - Whether the modal is open
 * @param onClose - Callback when modal is closed
 * @param onConfirm - Callback when deletion is confirmed
 * @param paddock - The paddock to delete
 * @param isDeleting - Whether deletion is in progress
 * @param error - Error message if deletion failed
 */
export function DeleteConfirmationModal({
  open,
  onClose,
  onConfirm,
  paddock,
  isDeleting,
  error,
}: DeleteConfirmationModalProps) {
  const handleClose = () => {
    if (!isDeleting) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Eliminar Potrero</DialogTitle>
          <DialogDescription>
            Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Warning message */}
          <div className="bg-error-bg rounded-lg p-4 border border-error-border">
            <p className="text-sm text-error-text font-medium mb-2">
              ¿Estás seguro de eliminar este potrero?
            </p>
            {paddock && (
              <p className="text-xs text-error-text/80">
                El potrero{" "}
                <span className="font-semibold">&ldquo;{paddock.name}&rdquo;</span> será
                eliminado permanentemente.
              </p>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className={THEME_CLASSES.message.error} role="alert">
              {error}
            </div>
          )}
        </div>

        {/* Footer buttons */}
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className={cn(
              THEME_CLASSES.button.secondary,
              THEME_CLASSES.button.sizes.md
            )}
          >
            Cancelar
          </Button>

          <Button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className={cn(
              "bg-error text-white hover:bg-error-hover",
              THEME_CLASSES.button.sizes.md
            )}
          >
            {isDeleting ? "Eliminando..." : "Confirmar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
