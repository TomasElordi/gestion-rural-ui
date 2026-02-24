"use client";

import {
  CrudDetailsPanel,
  DetailRow,
  SectionTitle,
} from "@/shared/presentation/components/crud";
import type { HerdGroup } from "../../domain/types";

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
    <CrudDetailsPanel
      isOpen={isOpen}
      title={herdGroup.name}
      onClose={onClose}
      onEdit={() => onEdit(herdGroup)}
      onDelete={() => onDelete(herdGroup)}
    >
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
    </CrudDetailsPanel>
  );
}
