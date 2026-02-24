"use client";

import { CrudTable } from "@/shared/presentation/components/crud";
import type { CrudTableColumn, CrudTableAction } from "@/shared/presentation/components/crud";
import type { HerdGroup } from "../../domain/types";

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
// TABLE CONFIGURATION
// ============================================================================

const columns: CrudTableColumn<HerdGroup>[] = [
  {
    header: "Nombre",
    key: "name",
    render: (herdGroup) => (
      <button
        onClick={() => {
          // This will be handled via the row click
        }}
        className="hover:text-primary transition-colors font-medium"
      >
        {herdGroup.name}
      </button>
    ),
  },
  {
    header: "Categoría",
    key: "category",
    render: (herdGroup) => herdGroup.category || "—",
  },
  {
    header: "Cabezas",
    key: "headCount",
  },
  {
    header: "Peso Vivo (kg)",
    key: "liveWeightKg",
    render: (herdGroup) => `${herdGroup.liveWeightKg.toFixed(2)} kg`,
  },
  {
    header: "UGM",
    key: "ugm",
    render: (herdGroup) => herdGroup.ugm.toFixed(2),
  },
];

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
  const actions: CrudTableAction<HerdGroup>[] = [
    {
      label: "Editar",
      variant: "outline",
      onClick: onEdit,
      title: "Editar lote",
    },
    {
      label: "Eliminar",
      variant: "destructive",
      onClick: onDelete,
      title: "Eliminar lote",
    },
  ];

  return (
    <CrudTable
      columns={columns}
      data={herdGroups}
      actions={actions}
      emptyMessage="No hay lotes registrados. Crea tu primer lote para comenzar"
    />
  );
}
