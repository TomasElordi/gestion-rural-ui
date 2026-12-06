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
import type { GeoJSONPoint, WaterPointType } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface WaterPointFormData {
  name: string;
  type: WaterPointType;
  geometry: GeoJSONPoint;
}

interface WaterPointFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: WaterPointFormData) => Promise<void>;
  geometry: GeoJSONPoint | null;
  initialData?: {
    name?: string;
    type?: WaterPointType;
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

const WATER_POINT_TYPES: { value: WaterPointType; label: string }[] = [
  { value: "tanque", label: "Tanque" },
  { value: "molino", label: "Molino" },
  { value: "bebedero", label: "Bebedero" },
  { value: "aguada_natural", label: "Aguada Natural" },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * WaterPointFormModal Component
 *
 * Modal dialog for creating or editing water point information.
 * Displays a form with name and type fields.
 * Shows coordinates if provided.
 *
 * @param open - Whether the modal is open
 * @param onClose - Callback when modal is closed
 * @param onSubmit - Callback when form is submitted
 * @param geometry - GeoJSON point geometry
 * @param initialData - Initial form values for editing
 * @param mode - Form mode (create or edit)
 */
export function WaterPointFormModal({
  open,
  onClose,
  onSubmit,
  geometry,
  initialData,
  mode = "create",
}: WaterPointFormModalProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [type, setType] = useState<WaterPointType>(initialData?.type || "tanque");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset form fields when the modal opens or initialData changes.
  // Adjusting state during render avoids a setState-in-effect.
  const resetKey = open
    ? `${initialData?.name ?? ""}\u0000${initialData?.type ?? ""}`
    : null;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    if (open) {
      setName(initialData?.name || "");
      setType(initialData?.type || "tanque");
      setError(null);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!geometry) {
      setError("Geometry is required");
      return;
    }

    if (!name.trim()) {
      setError("El nombre es requerido");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        name: name.trim(),
        type,
        geometry,
      });

      // Reset form on success
      setName("");
      setType("tanque");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setName("");
      setType("tanque");
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "edit" ? "Editar Punto de Agua" : "Nuevo Punto de Agua"}
            </DialogTitle>
            <DialogDescription>
              {mode === "edit"
                ? "Modifica la información del punto de agua"
                : "Completa la información del nuevo punto de agua"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Name field */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-slate-700">
                Nombre <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ej: Tanque Principal"
                className={cn(INPUT_CONFIG.height, INPUT_CONFIG.padding)}
                required
                disabled={isSubmitting}
                autoFocus
              />
            </div>

            {/* Type field */}
            <div className="space-y-2">
              <Label htmlFor="type" className="text-sm font-semibold text-slate-700">
                Tipo <span className="text-red-500">*</span>
              </Label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value as WaterPointType)}
                disabled={isSubmitting}
                className={cn(
                  INPUT_CONFIG.height,
                  INPUT_CONFIG.padding,
                  "w-full rounded-md border border-slate-200 bg-white text-slate-900",
                  "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                )}
                required
              >
                {WATER_POINT_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Error message */}
            {error && (
              <div className={THEME_CLASSES.message.error} role="alert">
                {error}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="font-semibold"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary hover:bg-emerald-600 text-white font-semibold shadow-lg shadow-primary/20"
            >
              {isSubmitting ? "Guardando..." : mode === "edit" ? "Guardar Cambios" : "Crear"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
