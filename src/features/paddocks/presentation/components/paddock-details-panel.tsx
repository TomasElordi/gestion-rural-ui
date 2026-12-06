// ============================================================================
// PADDOCK DETAILS PANEL
// ============================================================================
// Side panel for viewing paddock details with read-only map

"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/presentation/components/ui/dialog";
import { Badge } from "@/shared/presentation/components/ui/badge";
import { Button } from "@/shared/presentation/components/ui/button";
import { PaddockForageSection, type PaddockForageBalance } from "@/features/forage";
import { PaddockMapEditor } from "./paddock-map-editor";
import { Pencil, X } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Paddock } from "../../domain/types";
import { getPrvStateLabel, getPrvStateColor } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface PaddockDetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  paddock: Paddock | null;
  /** Balance forrajero del potrero, si se pudo cargar. */
  forage?: PaddockForageBalance;
  onEdit?: (paddock: Paddock) => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Panel displaying paddock details with read-only map
 */
export function PaddockDetailsPanel({
  isOpen,
  onClose,
  paddock,
  forage,
  onEdit,
}: PaddockDetailsPanelProps) {
  if (!paddock) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl">{paddock.name}</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                {paddock.isActive ? (
                  <Badge variant="default" className="bg-success text-success-foreground">
                    Activo
                  </Badge>
                ) : (
                  <Badge variant="secondary">Inactivo</Badge>
                )}
                <span className="text-sm text-muted-foreground">
                  ID: {paddock.id.slice(0, 8)}...
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Área Total</p>
              <p className="text-2xl font-bold text-primary">
                {paddock.areaHa.toFixed(2)} ha
              </p>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Estado</p>
              <p className="text-2xl font-bold">
                {paddock.isActive ? "Activo" : "Inactivo"}
              </p>
            </div>
          </div>

          {/* PRV State Section */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <h3 className="text-sm font-semibold mb-3">Estado PRV (Pastoreo Racional Voisin)</h3>

            <div className="space-y-3">
              {/* PRV State Badge */}
              <div className="flex items-center gap-2">
                <Badge variant={getPrvStateColor(paddock.prv.state)} className="text-sm">
                  {getPrvStateLabel(paddock.prv.state)}
                </Badge>
              </div>

              {/* PRV Details Grid */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                {paddock.prv.lastGrazedAt && (
                  <div>
                    <p className="text-muted-foreground">Último Pastoreo</p>
                    <p className="font-medium">
                      {format(new Date(paddock.prv.lastGrazedAt), "PPP", { locale: es })}
                    </p>
                  </div>
                )}

                {paddock.prv.restDays !== null && (
                  <div>
                    <p className="text-muted-foreground">Días de Descanso</p>
                    <p className="font-medium text-lg">
                      {paddock.prv.restDays} días
                    </p>
                  </div>
                )}

                {paddock.prv.currentUgmPerHa !== null && (
                  <div>
                    <p className="text-muted-foreground">Carga Animal Actual</p>
                    <p className="font-medium text-lg">
                      {paddock.prv.currentUgmPerHa.toFixed(2)} UGM/ha
                    </p>
                  </div>
                )}

                {paddock.prv.activeEventId && (
                  <div>
                    <p className="text-muted-foreground">Evento Activo</p>
                    <p className="font-mono text-xs">
                      {paddock.prv.activeEventId.slice(0, 8)}...
                    </p>
                  </div>
                )}
              </div>

              {/* No history message */}
              {paddock.prv.state === "NO_HISTORY" && (
                <p className="text-sm text-muted-foreground italic">
                  Este potrero aún no tiene historial de pastoreo
                </p>
              )}
            </div>
          </div>

          {/* Pasto (balance forrajero) */}
          <PaddockForageSection paddockId={paddock.id} forage={forage} />

          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Descripción</h3>
            <p className="text-sm text-muted-foreground">
              {paddock.description || (
                <span className="italic">Sin descripción</span>
              )}
            </p>
          </div>

          {/* Map View */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Ubicación</h3>
            <PaddockMapEditor
              initialGeometry={paddock.geometry}
              height="350px"
              enableDrawing={false}
            />
          </div>

          {/* Metadata */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold mb-3">Información del Sistema</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Fecha de Creación</p>
                <p className="font-medium">
                  {format(new Date(paddock.createdAt), "PPP", { locale: es })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Última Modificación</p>
                <p className="font-medium">
                  {format(new Date(paddock.updatedAt), "PPP", { locale: es })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">ID del Campo</p>
                <p className="font-mono text-xs">{paddock.farmId}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
            {onEdit && (
              <Button onClick={() => onEdit(paddock)}>
                <Pencil className="h-4 w-4 mr-2" />
                Editar Potrero
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
