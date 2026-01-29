"use client";

import { useState } from "react";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { HerdGroup } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const TABLE_CONFIG = {
  headerHeight: "h-12",
  rowHeight: "h-14",
  borderColor: "border-border",
  headerBg: "bg-gray-50",
  rowHoverBg: "hover:bg-gray-50",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface HerdGroupsTableProps {
  herdGroups: HerdGroup[];
  onEdit: (herdGroup: HerdGroup) => void;
  onDelete: (herdGroup: HerdGroup) => void;
  onViewDetails: (herdGroup: HerdGroup) => void;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * TableHeader Component
 *
 * Renders the table header with column names.
 */
function TableHeader() {
  const headerClasses = cn(
    TABLE_CONFIG.headerHeight,
    TABLE_CONFIG.headerBg,
    "border-b",
    TABLE_CONFIG.borderColor
  );

  const cellClasses = "px-6 text-left text-sm font-semibold text-gray-700";

  return (
    <thead>
      <tr className={headerClasses}>
        <th className={cellClasses}>Nombre</th>
        <th className={cellClasses}>Categoría</th>
        <th className={cellClasses}>Cabezas</th>
        <th className={cellClasses}>Peso Vivo (kg)</th>
        <th className={cellClasses}>UGM</th>
        <th className={cn(cellClasses, "text-right")}>Acciones</th>
      </tr>
    </thead>
  );
}

/**
 * TableRow Component
 *
 * Renders a single herd group row with actions.
 */
function TableRow({
  herdGroup,
  onEdit,
  onDelete,
  onViewDetails,
}: {
  herdGroup: HerdGroup;
  onEdit: () => void;
  onDelete: () => void;
  onViewDetails: () => void;
}) {
  const rowClasses = cn(
    TABLE_CONFIG.rowHeight,
    "border-b",
    TABLE_CONFIG.borderColor,
    TABLE_CONFIG.rowHoverBg,
    "transition-colors",
    "bg-white"
  );

  const cellClasses = "px-6 text-sm text-gray-900";

  return (
    <tr className={rowClasses}>
      <td className={cn(cellClasses, "font-medium")}>
        <button
          onClick={onViewDetails}
          className="hover:text-primary transition-colors"
        >
          {herdGroup.name}
        </button>
      </td>
      <td className={cellClasses}>{herdGroup.category || "—"}</td>
      <td className={cellClasses}>{herdGroup.headCount}</td>
      <td className={cellClasses}>{herdGroup.liveWeightKg.toFixed(2)} kg</td>
      <td className={cellClasses}>{herdGroup.ugm.toFixed(2)}</td>
      <td className={cn(cellClasses, "text-right space-x-2")}>
        <Button
          variant="outline"
          size="sm"
          onClick={onEdit}
          className={THEME_CLASSES.button.sizes.sm}
        >
          Editar
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={onDelete}
          className={THEME_CLASSES.button.sizes.sm}
        >
          Eliminar
        </Button>
      </td>
    </tr>
  );
}

/**
 * EmptyState Component
 *
 * Shown when there are no herd groups.
 */
function EmptyState() {
  return (
    <tr>
      <td colSpan={6} className="px-6 py-12 text-center">
        <div className="space-y-2">
          <p className="text-foreground-secondary text-sm">
            No hay lotes registrados
          </p>
          <p className="text-foreground-tertiary text-xs">
            Crea tu primer lote para comenzar
          </p>
        </div>
      </td>
    </tr>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * HerdGroupsTable Component
 *
 * Displays all herd groups in a table format with actions.
 *
 * Features:
 * - Responsive table layout
 * - Edit/delete actions per row
 * - Click on name to view details
 * - Empty state when no data
 *
 * @param herdGroups - Array of herd groups to display
 * @param onEdit - Callback when edit button clicked
 * @param onDelete - Callback when delete button clicked
 * @param onViewDetails - Callback when name clicked
 */
export function HerdGroupsTable({
  herdGroups,
  onEdit,
  onDelete,
  onViewDetails,
}: HerdGroupsTableProps) {
  return (
    <div className="border border-border rounded-lg overflow-hidden bg-white">
      <table className="w-full">
        <TableHeader />
        <tbody>
          {herdGroups.length === 0 ? (
            <EmptyState />
          ) : (
            herdGroups.map((herdGroup) => (
              <TableRow
                key={herdGroup.id}
                herdGroup={herdGroup}
                onEdit={() => onEdit(herdGroup)}
                onDelete={() => onDelete(herdGroup)}
                onViewDetails={() => onViewDetails(herdGroup)}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
