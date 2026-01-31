// ============================================================================
// PADDOCK FORM MODAL
// ============================================================================
// Modal for creating and editing paddocks with embedded map editor

"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/presentation/components/ui/dialog";
import { Input } from "@/shared/presentation/components/ui/input";
import { Label } from "@/shared/presentation/components/ui/label";
import { Textarea } from "@/shared/presentation/components/ui/textarea";
import { Button } from "@/shared/presentation/components/ui/button";
import { PaddockMapEditor } from "./paddock-map-editor";
import { createPaddockAction, updatePaddockAction } from "../../application/actions";
import type { Paddock, GeoJSONGeometry } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface PaddockFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "create" | "edit";
  paddock?: Paddock | null;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function SubmitButton({ mode }: { mode: "create" | "edit" }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Guardando..." : mode === "create" ? "Crear Potrero" : "Guardar Cambios"}
    </Button>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Modal form for creating/editing paddocks with embedded map
 */
export function PaddockFormModal({
  isOpen,
  onClose,
  mode,
  paddock = null,
}: PaddockFormModalProps) {
  const [geometry, setGeometry] = useState<GeoJSONGeometry | null>(
    paddock?.geometry || null
  );
  const [areaHa, setAreaHa] = useState<number>(paddock?.areaHa || 0);

  // Create action binding
  const [createState, createFormAction] = useActionState(
    createPaddockAction,
    null
  );

  // Update action binding with paddock ID
  const updateActionWithId = updatePaddockAction.bind(null, paddock?.id || "");
  const [updateState, updateFormAction] = useActionState(
    updateActionWithId,
    null
  );

  const formAction = mode === "create" ? createFormAction : updateFormAction;
  const state = mode === "create" ? createState : updateState;

  // Reset geometry when paddock changes
  useEffect(() => {
    if (paddock) {
      setGeometry(paddock.geometry);
      setAreaHa(paddock.areaHa);
    } else {
      setGeometry(null);
      setAreaHa(0);
    }
  }, [paddock]);

  // Close modal on success
  useEffect(() => {
    if (state?.success) {
      onClose();
    }
  }, [state?.success, onClose]);

  // Handle geometry change from map
  const handleGeometryChange = (newGeometry: GeoJSONGeometry | null) => {
    setGeometry(newGeometry);
  };

  const handleAreaChange = (newAreaHa: number) => {
    setAreaHa(newAreaHa);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Crear Nuevo Potrero" : "Editar Potrero"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Completa la información y dibuja el polígono del potrero en el mapa"
              : "Modifica la información y ajusta el polígono en el mapa"}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-6">
          {/* Error Message */}
          {state?.error && (
            <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-md text-sm">
              {state.error}
            </div>
          )}

          {/* Form Grid: Left = Form, Right = Map */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Form Fields */}
            <div className="space-y-4">
              {/* Name Field */}
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Potrero *</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Ej: Potrero Norte"
                  defaultValue={paddock?.name || ""}
                  required
                />
                {state?.fieldErrors?.name && (
                  <p className="text-sm text-destructive">
                    {state.fieldErrors.name[0]}
                  </p>
                )}
              </div>

              {/* Description Field */}
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Ej: Frente al camino principal"
                  rows={4}
                  defaultValue={paddock?.description || ""}
                />
                {state?.fieldErrors?.description && (
                  <p className="text-sm text-destructive">
                    {state.fieldErrors.description[0]}
                  </p>
                )}
              </div>

              {/* Area Display */}
              {areaHa > 0 && (
                <div className="bg-muted px-4 py-3 rounded-md">
                  <p className="text-sm font-medium">Área Calculada</p>
                  <p className="text-2xl font-bold text-primary">
                    {areaHa.toFixed(2)} ha
                  </p>
                </div>
              )}

              {/* Geometry Validation */}
              {!geometry && mode === "create" && (
                <div className="bg-warning/10 text-warning px-4 py-3 rounded-md text-sm">
                  Dibuja el polígono del potrero en el mapa
                </div>
              )}
            </div>

            {/* Right Column: Map Editor */}
            <div className="space-y-2">
              <Label>Ubicación del Potrero *</Label>
              <PaddockMapEditor
                initialGeometry={paddock?.geometry || null}
                onGeometryChange={handleGeometryChange}
                onAreaChange={handleAreaChange}
                height="450px"
                enableDrawing={true}
              />
            </div>
          </div>

          {/* Hidden Geometry Field */}
          <input
            type="hidden"
            name="geometry"
            value={geometry ? JSON.stringify(geometry) : ""}
          />

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <SubmitButton mode={mode} />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
