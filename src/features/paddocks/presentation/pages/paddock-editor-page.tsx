// ============================================================================
// PADDOCK EDITOR PAGE
// ============================================================================
// Full-page component for creating/editing paddocks with map editor

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/presentation/components/ui/button";
import { Input } from "@/shared/presentation/components/ui/input";
import { Label } from "@/shared/presentation/components/ui/label";
import { Textarea } from "@/shared/presentation/components/ui/textarea";
import { PaddockMapEditor } from "../components/paddock-map-editor";
import { createPaddockAction, updatePaddockAction } from "../../application/actions";
import { getPaddockByIdAction } from "../../application/actions";
import type { GeoJSONGeometry, Paddock } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface PaddockEditorPageProps {
  mode: "create" | "edit";
  paddockId?: string;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function SubmitButton({ mode }: { mode: "create" | "edit" }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} size="lg">
      {pending ? "Guardando..." : mode === "create" ? "Crear Potrero" : "Guardar Cambios"}
    </Button>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Full-page editor for creating/editing paddocks with embedded map
 */
export function PaddockEditorPage({ mode, paddockId }: PaddockEditorPageProps) {
  const router = useRouter();
  const [paddock, setPaddock] = useState<Paddock | null>(null);
  const [geometry, setGeometry] = useState<GeoJSONGeometry | null>(null);
  const [areaHa, setAreaHa] = useState<number>(0);
  // Id of the last paddock whose load finished; while it differs from the
  // requested paddockId we are loading (derived, no setState in effect)
  const [loadedPaddockId, setLoadedPaddockId] = useState<string | null>(null);
  const isLoadingPaddock =
    mode === "edit" && !!paddockId && loadedPaddockId !== paddockId;

  // Create action binding
  const [createState, createFormAction] = useActionState(
    createPaddockAction,
    null
  );

  // Update action binding with paddock ID
  const updateActionWithId = paddockId
    ? updatePaddockAction.bind(null, paddockId)
    : updatePaddockAction.bind(null, "");
  const [updateState, updateFormAction] = useActionState(
    updateActionWithId,
    null
  );

  const formAction = mode === "create" ? createFormAction : updateFormAction;
  const state = mode === "create" ? createState : updateState;

  // Load paddock data in edit mode
  useEffect(() => {
    if (mode === "edit" && paddockId) {
      getPaddockByIdAction(paddockId)
        .then((result) => {
          if (result.data) {
            setPaddock(result.data);
            setGeometry(result.data.geometry);
            setAreaHa(result.data.areaHa);
          } else if (result.error) {
            console.error("Error loading paddock:", result.error);
          }
        })
        .finally(() => {
          setLoadedPaddockId(paddockId);
        });
    }
  }, [mode, paddockId]);

  // Redirect on success
  useEffect(() => {
    if (state?.success) {
      router.push("/paddocks");
    }
  }, [state?.success, router]);

  // Handle geometry change from map
  const handleGeometryChange = (newGeometry: GeoJSONGeometry | null) => {
    setGeometry(newGeometry);
  };

  const handleAreaChange = (newAreaHa: number) => {
    setAreaHa(newAreaHa);
  };

  const handleCancel = () => {
    router.push("/paddocks");
  };

  if (isLoadingPaddock) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted-foreground">Cargando potrero...</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-background px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {mode === "create" ? "Crear Nuevo Potrero" : "Editar Potrero"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {mode === "create"
                ? "Completa la información y dibuja el polígono del potrero en el mapa"
                : "Modifica la información y ajusta el polígono en el mapa"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content: Split View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Form */}
        <div className="w-96 border-r bg-background p-6 overflow-y-auto">
          <form action={formAction} className="space-y-6">
            {/* Error Message */}
            {state?.error && (
              <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-md text-sm">
                {state.error}
              </div>
            )}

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

            {/* Hidden Geometry Field */}
            <input
              type="hidden"
              name="geometry"
              value={geometry ? JSON.stringify(geometry) : ""}
            />

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1"
              >
                Cancelar
              </Button>
              <SubmitButton mode={mode} />
            </div>
          </form>
        </div>

        {/* Right Panel: Map */}
        <div className="flex-1 relative">
          <PaddockMapEditor
            initialGeometry={paddock?.geometry || null}
            onGeometryChange={handleGeometryChange}
            onAreaChange={handleAreaChange}
            height="100%"
            enableDrawing={true}
          />
        </div>
      </div>
    </div>
  );
}
