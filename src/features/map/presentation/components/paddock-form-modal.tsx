"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/presentation/components/ui/dialog";
import { Button } from "@/shared/presentation/components/ui/button";
import { Input } from "@/shared/presentation/components/ui/input";
import { Label } from "@/shared/presentation/components/ui/label";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { GeoJSONPolygon } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface PaddockFormData {
  name: string;
  description: string;
  geometry: GeoJSONPolygon;
}

interface PaddockFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PaddockFormData) => Promise<void>;
  geometry: GeoJSONPolygon | null;
  areaHa?: number;
  initialData?: {
    name?: string;
    description?: string;
  };
  mode?: "create" | "edit";
}

// ============================================================================
// CONSTANTS
// ============================================================================

const INPUT_CONFIG = {
  height: "h-12",
  padding: "px-4",
} as const;

const TEXTAREA_CONFIG = {
  minHeight: "min-h-24",
  padding: "p-3",
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * PaddockFormModal Component
 *
 * Modal dialog for creating or editing paddock information.
 * Displays a form with name and description fields.
 * Shows calculated area if provided.
 *
 * @param open - Whether the modal is open
 * @param onClose - Callback when modal is closed
 * @param onSubmit - Callback when form is submitted
 * @param geometry - GeoJSON polygon geometry
 * @param areaHa - Calculated area in hectares (optional)
 * @param initialData - Initial form values for editing
 * @param mode - Form mode (create or edit)
 */
export function PaddockFormModal({
  open,
  onClose,
  onSubmit,
  geometry,
  areaHa,
  initialData,
  mode = "create",
}: PaddockFormModalProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset form fields when the modal opens or initialData changes
  // (e.g., when switching from create to edit mode). Adjusting state during
  // render avoids the extra render pass of a setState-in-effect.
  const resetKey = open
    ? `${initialData?.name ?? ""}\u0000${initialData?.description ?? ""}`
    : null;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    if (open) {
      setName(initialData?.name || "");
      setDescription(initialData?.description || "");
      setError(null);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!geometry) {
      setError("No geometry provided");
      return;
    }

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || "",
        geometry,
      });

      // Reset form
      setName("");
      setDescription("");
      setError(null);

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save paddock");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setName(initialData?.name || "");
      setDescription(initialData?.description || "");
      setError(null);
      onClose();
    }
  };

  const title = mode === "create" ? "Crear Nuevo Potrero" : "Editar Potrero";
  const submitLabel = mode === "create" ? "Crear Potrero" : "Guardar Cambios";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Ingresa los detalles del nuevo potrero. La geometría ha sido capturada del mapa."
              : "Actualiza la información del potrero."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Area display (if available) */}
          {areaHa !== undefined && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4">
              <p className="text-sm font-medium text-emerald-700 mb-1">
                Área Total
              </p>
              <p className="text-2xl font-bold text-emerald-900">
                {areaHa.toFixed(2)} <span className="text-lg">ha</span>
              </p>
            </div>
          )}

          {/* Name field */}
          <div className="space-y-2">
            <Label htmlFor="paddock-name" className="text-sm font-semibold text-slate-700">
              Nombre <span className="text-red-500">*</span>
            </Label>
            <Input
              id="paddock-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ej: Potrero Norte"
              className={cn(INPUT_CONFIG.height, INPUT_CONFIG.padding)}
              required
              disabled={isSubmitting}
              aria-required="true"
              autoComplete="off"
              maxLength={100}
            />
          </div>

          {/* Description field */}
          <div className="space-y-2">
            <Label htmlFor="paddock-description" className="text-sm font-semibold text-slate-700">
              Descripción
            </Label>
            <textarea
              id="paddock-description"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ej: Frente al camino principal"
              className={cn(
                TEXTAREA_CONFIG.minHeight,
                TEXTAREA_CONFIG.padding,
                "w-full rounded-md border border-slate-200 bg-white",
                "text-slate-900 placeholder:text-slate-400",
                "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "resize-y"
              )}
              disabled={isSubmitting}
              maxLength={500}
              rows={3}
            />
            <p className="text-xs text-slate-500">
              {description.length}/500 caracteres
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className={THEME_CLASSES.message.error} role="alert">
              {error}
            </div>
          )}

          {/* Footer buttons */}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              variant="outline"
              className="font-semibold"
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="bg-primary hover:bg-emerald-600 text-white font-semibold shadow-lg shadow-primary/20"
            >
              {isSubmitting ? "Guardando..." : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
