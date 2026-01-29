"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/presentation/components/ui/sheet";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { HerdGroup } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const PANEL_CONFIG = {
  width: "w-full md:max-w-md",
  spacing: "space-y-6",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface HerdGroupDetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  herdGroup: HerdGroup | null;
  onEdit: (herdGroup: HerdGroup) => void;
  onDelete: (herdGroup: HerdGroup) => void;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * DetailRow Component
 *
 * Displays a single detail row with label and value.
 */
function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="flex justify-between py-3 border-b border-border">
      <span className="text-sm text-foreground-secondary">{label}</span>
      <span className="text-sm font-medium text-foreground">
        {value ?? "—"}
      </span>
    </div>
  );
}

/**
 * SectionTitle Component
 *
 * Section title for grouping details.
 */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
      {children}
    </h3>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * HerdGroupDetailsPanel Component
 *
 * Side panel displaying detailed information about a herd group.
 *
 * Features:
 * - Comprehensive herd group information
 * - Edit/delete actions
 * - Formatted dates
 * - Responsive layout
 *
 * @param isOpen - Whether panel is open
 * @param onClose - Callback to close panel
 * @param herdGroup - Herd group to display
 * @param onEdit - Callback when edit button clicked
 * @param onDelete - Callback when delete button clicked
 */
export function HerdGroupDetailsPanel({
  isOpen,
  onClose,
  herdGroup,
  onEdit,
  onDelete,
}: HerdGroupDetailsPanelProps) {
  if (!herdGroup) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className={PANEL_CONFIG.width}>
        <SheetHeader>
          <SheetTitle>{herdGroup.name}</SheetTitle>
        </SheetHeader>

        <div className={cn(PANEL_CONFIG.spacing, "mt-6")}>
          {/* Basic Information */}
          <div>
            <SectionTitle>Información Básica</SectionTitle>
            <div className="mt-2">
              <DetailRow label="Nombre" value={herdGroup.name} />
              <DetailRow label="Categoría" value={herdGroup.category} />
              <DetailRow
                label="Cantidad de Cabezas"
                value={herdGroup.headCount}
              />
              <DetailRow
                label="Peso Vivo Total"
                value={`${herdGroup.liveWeightKg.toFixed(2)} kg`}
              />
              <DetailRow
                label="Peso Promedio por Cabeza"
                value={`${(herdGroup.liveWeightKg / herdGroup.headCount).toFixed(2)} kg`}
              />
              <DetailRow
                label="UGM (Unidad Ganadera Mayor)"
                value={herdGroup.ugm.toFixed(2)}
              />
            </div>
          </div>

          {/* Notes */}
          {herdGroup.notes && (
            <div>
              <SectionTitle>Notas</SectionTitle>
              <p className="mt-2 text-sm text-foreground-secondary whitespace-pre-wrap">
                {herdGroup.notes}
              </p>
            </div>
          )}

          {/* Metadata */}
          <div>
            <SectionTitle>Información del Sistema</SectionTitle>
            <div className="mt-2">
              <DetailRow label="ID" value={herdGroup.id} />
              <DetailRow label="ID de Campo" value={herdGroup.farmId} />
              <DetailRow
                label="Creado"
                value={new Date(herdGroup.createdAt).toLocaleDateString(
                  "es-AR",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
              />
              <DetailRow
                label="Actualizado"
                value={new Date(herdGroup.updatedAt).toLocaleDateString(
                  "es-AR",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onEdit(herdGroup)}
              className="flex-1"
            >
              Editar
            </Button>
            <Button
              variant="destructive"
              onClick={() => onDelete(herdGroup)}
              className="flex-1"
            >
              Eliminar
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
