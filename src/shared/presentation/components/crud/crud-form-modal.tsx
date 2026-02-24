// ============================================================================
// CRUD FORM MODAL COMPONENT
// ============================================================================
// Reusable form modal for create/edit operations

"use client";

import type { CrudFormModalProps } from "./types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/presentation/components/ui/dialog";
import { Button } from "@/shared/presentation/components/ui/button";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const MODAL_CONFIG = {
  defaultWidth: "sm:max-w-[500px]",
  formSpacing: "space-y-4",
  formTopMargin: "mt-4",
  buttonGap: "gap-3",
  buttonTopPadding: "pt-4",
} as const;

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * CrudFormModal
 *
 * Reusable form modal with consistent styling
 *
 * @example
 * ```tsx
 * <CrudFormModal
 *   isOpen={isOpen}
 *   mode="create"
 *   title="Crear Nuevo Item"
 *   onSubmit={handleSubmit}
 *   onClose={handleClose}
 * >
 *   <FormField name="name" label="Nombre" />
 *   <FormField name="description" label="Descripción" />
 * </CrudFormModal>
 * ```
 */
export function CrudFormModal({
  isOpen,
  mode,
  title,
  children,
  onSubmit,
  onClose,
  width = MODAL_CONFIG.defaultWidth,
  description,
  submitLabel,
  cancelLabel = "Cancelar",
}: CrudFormModalProps) {
  const defaultSubmitLabel = mode === "create" ? "Crear" : "Guardar";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={width}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <form
          action={onSubmit}
          className={cn(MODAL_CONFIG.formSpacing, MODAL_CONFIG.formTopMargin)}
        >
          {children}

          <div className={cn("flex", MODAL_CONFIG.buttonGap, MODAL_CONFIG.buttonTopPadding)}>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              {cancelLabel}
            </Button>
            <Button type="submit" className="flex-1">
              {submitLabel || defaultSubmitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
