// ============================================================================
// PADDOCKS TABLE COMPONENT
// ============================================================================
// Table displaying all paddocks with CRUD actions

"use client";

import {
  ForageActionCell,
  PaddockPastureCell,
  type PaddockForageBalance,
} from "@/features/forage";
import { CrudTable } from "@/shared/presentation/components/crud";
import type { CrudTableColumn, CrudTableAction } from "@/shared/presentation/components/crud";
import { Badge } from "@/shared/presentation/components/ui/badge";
import type { Paddock } from "../../domain/types";
import { getPrvStateLabel, getPrvStateColor } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface PaddocksTableProps {
  paddocks: Paddock[];
  forageByPaddock: Record<string, PaddockForageBalance>;
  onView: (paddock: Paddock) => void;
  onEdit: (paddock: Paddock) => void;
  onDelete: (paddock: Paddock) => void;
}

// ============================================================================
// TABLE CONFIGURATION
// ============================================================================

const baseColumns: CrudTableColumn<Paddock>[] = [
  {
    header: "Nombre",
    key: "name",
  },
  {
    header: "Estado PRV",
    key: "prv",
    render: (paddock) => (
      <Badge variant={getPrvStateColor(paddock.prv.state)}>
        {getPrvStateLabel(paddock.prv.state)}
      </Badge>
    ),
  },
  {
    header: "Días Descanso",
    key: "restDays",
    className: "text-right",
    render: (paddock) =>
      paddock.prv.restDays !== null ? (
        paddock.prv.restDays.toString()
      ) : (
        <span className="text-foreground-secondary">—</span>
      ),
  },
  {
    header: "UGM/ha",
    key: "currentUgmPerHa",
    className: "text-right",
    render: (paddock) =>
      paddock.prv.currentUgmPerHa !== null ? (
        paddock.prv.currentUgmPerHa.toFixed(2)
      ) : (
        <span className="text-foreground-secondary">—</span>
      ),
  },
  {
    header: "Área (ha)",
    key: "areaHa",
    className: "text-right",
    render: (paddock) => paddock.areaHa.toFixed(2),
  },
];

/** Columnas de pasto: dependen del balance forrajero del campo. */
function forageColumns(
  forageByPaddock: Record<string, PaddockForageBalance>
): CrudTableColumn<Paddock>[] {
  return [
    {
      header: "Pasto (kg MS/ha)",
      key: "pasture",
      className: "text-right",
      render: (paddock) => {
        const forage = forageByPaddock[paddock.id];
        return forage ? (
          <PaddockPastureCell paddock={forage} />
        ) : (
          <span className="text-foreground-secondary">—</span>
        );
      },
    },
    {
      header: "Pasto: acción",
      key: "forageAction",
      render: (paddock) => <ForageActionCell paddock={forageByPaddock[paddock.id]} />,
    },
  ];
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Table component for displaying paddocks with actions
 */
export function PaddocksTable({
  paddocks,
  forageByPaddock,
  onView,
  onEdit,
  onDelete,
}: PaddocksTableProps) {
  const actions: CrudTableAction<Paddock>[] = [
    {
      label: "Ver",
      variant: "ghost",
      onClick: onView,
      title: "Ver detalle y cargar pasto",
    },
    {
      label: "Editar",
      variant: "outline",
      onClick: onEdit,
      title: "Editar potrero",
    },
    {
      label: "Eliminar",
      variant: "destructive",
      onClick: onDelete,
      title: "Eliminar potrero",
    },
  ];

  return (
    <CrudTable
      columns={[...baseColumns, ...forageColumns(forageByPaddock)]}
      data={paddocks}
      actions={actions}
      emptyMessage="No hay potreros registrados. Crea tu primer potrero usando el botón 'Crear Potrero'"
    />
  );
}
