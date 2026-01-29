"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/presentation/components/ui/dialog";
import { Input } from "@/shared/presentation/components/ui/input";
import { Label } from "@/shared/presentation/components/ui/label";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { HerdGroup } from "../../domain/types";
import type { FormState } from "../../application/actions";

// ============================================================================
// CONSTANTS
// ============================================================================

const INPUT_CONFIG = {
  height: "h-12",
  padding: "px-4",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface HerdGroupFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  herdGroup?: HerdGroup | null;
  mode: "create" | "edit";
  onSubmit: (
    prevState: FormState | null,
    formData: FormData
  ) => Promise<FormState>;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * FormField Component
 *
 * Reusable form field with label, input, and error display.
 */
function FormField({
  name,
  label,
  type = "text",
  required = false,
  defaultValue,
  hasError,
  errorMessage,
  placeholder,
  min,
  step,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  defaultValue?: string | number;
  hasError?: boolean;
  errorMessage?: string;
  placeholder?: string;
  min?: number;
  step?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name} className={THEME_CLASSES.label.default}>
        {label} {required && <span className="text-error">*</span>}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        min={min}
        step={step}
        className={cn(
          INPUT_CONFIG.height,
          INPUT_CONFIG.padding,
          hasError && THEME_CLASSES.input.error
        )}
        required={required}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${name}-error` : undefined}
      />
      {errorMessage && (
        <p
          id={`${name}-error`}
          className="text-sm text-error-text"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

/**
 * TextAreaField Component
 *
 * Reusable textarea field for notes.
 */
function TextAreaField({
  name,
  label,
  defaultValue,
  hasError,
  errorMessage,
  placeholder,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  hasError?: boolean;
  errorMessage?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name} className={THEME_CLASSES.label.default}>
        {label}
      </Label>
      <textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        rows={3}
        className={cn(
          "w-full rounded-md border border-border bg-background px-4 py-3 text-sm",
          "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
          "resize-none",
          hasError && "border-error focus:ring-error"
        )}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${name}-error` : undefined}
      />
      {errorMessage && (
        <p
          id={`${name}-error`}
          className="text-sm text-error-text"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

/**
 * SubmitButton Component
 *
 * Submit button with loading state.
 */
function SubmitButton({ mode }: { mode: "create" | "edit" }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className={cn("w-full", THEME_CLASSES.button.primary)}
      disabled={pending}
    >
      {pending
        ? "Guardando..."
        : mode === "create"
          ? "Crear Lote"
          : "Actualizar Lote"}
    </Button>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * HerdGroupFormModal Component
 *
 * Modal form for creating or editing a herd group.
 *
 * Features:
 * - Create/edit mode
 * - Server-side validation
 * - Field-level error display
 * - Auto-close on success
 * - Loading states
 *
 * @param isOpen - Whether modal is open
 * @param onClose - Callback to close modal
 * @param herdGroup - Herd group to edit (null for create mode)
 * @param mode - "create" or "edit"
 * @param onSubmit - Server Action to submit form
 */
export function HerdGroupFormModal({
  isOpen,
  onClose,
  herdGroup,
  mode,
  onSubmit,
}: HerdGroupFormModalProps) {
  const [state, formAction] = useActionState(onSubmit, null);

  // Close modal on successful submission
  useEffect(() => {
    if (state?.success) {
      onClose();
    }
  }, [state?.success, onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Crear Nuevo Lote" : "Editar Lote"}
          </DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-4 mt-4">
          <FormField
            name="name"
            label="Nombre del Lote"
            required
            defaultValue={herdGroup?.name}
            hasError={Boolean(state?.fieldErrors?.name)}
            errorMessage={state?.fieldErrors?.name?.[0]}
            placeholder="Ej: Terneros 2024"
          />

          <FormField
            name="category"
            label="Categoría"
            defaultValue={herdGroup?.category || ""}
            hasError={Boolean(state?.fieldErrors?.category)}
            errorMessage={state?.fieldErrors?.category?.[0]}
            placeholder="Ej: Terneros, Vaquillonas, Novillos"
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              name="headCount"
              label="Cantidad de Cabezas"
              type="number"
              required
              min={1}
              defaultValue={herdGroup?.headCount}
              hasError={Boolean(state?.fieldErrors?.headCount)}
              errorMessage={state?.fieldErrors?.headCount?.[0]}
              placeholder="Ej: 25"
            />

            <FormField
              name="liveWeightKg"
              label="Peso Vivo Total (kg)"
              type="number"
              required
              min={0}
              step="0.01"
              defaultValue={herdGroup?.liveWeightKg}
              hasError={Boolean(state?.fieldErrors?.liveWeightKg)}
              errorMessage={state?.fieldErrors?.liveWeightKg?.[0]}
              placeholder="Ej: 4500.5"
            />
          </div>

          <TextAreaField
            name="notes"
            label="Notas"
            defaultValue={herdGroup?.notes || ""}
            hasError={Boolean(state?.fieldErrors?.notes)}
            errorMessage={state?.fieldErrors?.notes?.[0]}
            placeholder="Información adicional..."
          />

          {state?.error && !state.fieldErrors && (
            <div className={THEME_CLASSES.message.error} role="alert">
              {state.error}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancelar
            </Button>
            <div className="flex-1">
              <SubmitButton mode={mode} />
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
