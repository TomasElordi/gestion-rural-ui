// ============================================================================
// CRUD DELETE MODAL COMPONENT
// ============================================================================
// Reusable confirmation modal for delete operations

"use client";

import type { CrudDeleteModalProps } from "./types";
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

// ============================================================================
// CONSTANTS
// ============================================================================

const MODAL_CONFIG = {
  width: "sm:max-w-[425px]",
  contentSpacing: "space-y-4",
  contentTopPadding: "pt-4",
  detailsBoxBg: "bg-gray-50",
  detailsBoxPadding: "p-4",
  detailsBoxSpacing: "space-y-2",
  buttonGap: "gap-3",
  buttonTopPadding: "pt-2",
} as const;

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * CrudDeleteModal
 *
 * Reusable delete confirmation modal with consistent styling
 *
 * @example
 * ```tsx
 * <CrudDeleteModal
 *   isOpen={isOpen}
 *   title="Eliminar Lote"
 *   entityName={item.name}
 *   details={[
 *     { label: "Categoría", value: item.category },
 *     { label: "Cantidad", value: item.count }
 *   ]}
 *   onConfirm={handleConfirm}
 *   onClose={handleClose}
 *   isDeleting={isDeleting}
 *   error={error}
 * />
 * ```
 */
export function CrudDeleteModal({
  isOpen,
  title,
  entityName,
  details,
  onConfirm,
  onClose,
  isDeleting = false,
  description = "Esta acción no se puede deshacer.",
  error,
}: CrudDeleteModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={MODAL_CONFIG.width}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className={cn(MODAL_CONFIG.contentSpacing, MODAL_CONFIG.contentTopPadding)}>
          <p className="text-sm text-foreground-secondary">
            ¿Estás seguro de que deseas eliminar{" "}
            <span className="font-semibold text-foreground">
              {entityName}
            </span>
            ?
          </p>

          {details && details.length > 0 && (
            <div
              className={cn(
                "rounded-md",
                MODAL_CONFIG.detailsBoxBg,
                MODAL_CONFIG.detailsBoxPadding,
                MODAL_CONFIG.detailsBoxSpacing
              )}
            >
              {details.map((detail, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-gray-600">{detail.label}:</span>
                  <span className="font-medium text-gray-900">
                    {detail.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className={THEME_CLASSES.message.error} role="alert">
              {error}
            </div>
          )}

          <div className={cn("flex", MODAL_CONFIG.buttonGap, MODAL_CONFIG.buttonTopPadding)}>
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
              onClick={onConfirm}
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
