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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/presentation/components/ui/tabs";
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
    <Button type="submit" disabled={pending} className="min-w-[140px]">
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

  // Reset geometry when paddock changes (adjusting state during render
  // instead of in an effect)
  const [prevPaddock, setPrevPaddock] = useState(paddock);
  if (paddock !== prevPaddock) {
    setPrevPaddock(paddock);
    setGeometry(paddock?.geometry || null);
    setAreaHa(paddock?.areaHa || 0);
  }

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
      <DialogContent className="!w-[95vw] !max-w-[1400px] max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>
            {mode === "create" ? "Crear Nuevo Potrero" : "Editar Potrero"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Completa la información y dibuja el polígono del potrero en el mapa"
              : "Modifica la información y ajusta el polígono en el mapa"}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general" className="w-full">
          <div className="px-6">
            <TabsList variant="line">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="history" disabled>Historial</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="general" className="p-0 m-0">
            <form action={formAction} className="flex flex-col h-full">
              {/* Error Message */}
              {state?.error && (
                <div className="mx-6 mt-4 bg-destructive/10 text-destructive px-4 py-3 rounded-md text-sm">
                  {state.error}
                </div>
              )}

              {/* Two Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 py-4 flex-1 overflow-y-auto min-h-[500px]">
                {/* LEFT COLUMN - Form */}
                <div className="space-y-6">
                  {/* Area Display */}
                  {areaHa > 0 && (
                    <div className="bg-muted/50 border border-border rounded-lg p-4">
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        Área Calculada
                      </p>
                      <div className="flex items-baseline gap-1">
                        <p className="text-3xl font-bold text-primary">
                          {areaHa.toFixed(2)}
                        </p>
                        <p className="text-lg text-muted-foreground">ha</p>
                      </div>
                    </div>
                  )}

                  {/* Name Field */}
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Nombre del Potrero <span className="text-destructive">*</span>
                    </Label>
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

                  {/* Geometry Validation */}
                  {!geometry && mode === "create" && (
                    <div className="bg-warning/10 text-warning px-4 py-3 rounded-md text-sm">
                      Dibuja el polígono del potrero en el mapa
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN - Map */}
                <div className="space-y-2">
                  <Label>Ubicación del Potrero *</Label>
                  <div className="relative h-[calc(100%-2rem)]">
                    <PaddockMapEditor
                      initialGeometry={paddock?.geometry || null}
                      onGeometryChange={handleGeometryChange}
                      onAreaChange={handleAreaChange}
                      height="100%"
                      enableDrawing={true}
                    />
                  </div>
                  {mode === "edit" && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Haz clic en el mapa para ajustar los vértices del polígono
                    </p>
                  )}
                </div>
              </div>

              {/* Hidden Geometry Field */}
              <input
                type="hidden"
                name="geometry"
                value={geometry ? JSON.stringify(geometry) : ""}
              />

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 px-6 py-4 border-t bg-muted/30">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                <SubmitButton mode={mode} />
              </div>
            </form>
          </TabsContent>

          <TabsContent value="history" className="p-6">
            <div className="text-center text-muted-foreground py-12">
              <p className="text-lg font-medium mb-2">Historial de Cambios</p>
              <p className="text-sm">Esta funcionalidad estará disponible próximamente</p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
