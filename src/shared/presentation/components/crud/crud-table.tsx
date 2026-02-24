// ============================================================================
// CRUD TABLE COMPONENT
// ============================================================================
// Reusable table component for CRUD features with consistent styling

import type { CrudTableProps } from "./types";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const TABLE_CONFIG = {
  headerHeight: "h-12",
  rowHeight: "h-14",
  borderColor: "border-slate-100",
  headerBg: "bg-gray-50",
  rowHoverBg: "hover:bg-gray-50",
  cellPadding: "px-6",
  actionSpacing: "space-x-2",
} as const;

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * CrudTable
 *
 * Reusable table component with consistent styling based on herd-groups pattern
 *
 * @example
 * ```tsx
 * <CrudTable
 *   columns={[
 *     { header: "Nombre", key: "name" },
 *     { header: "Estado", key: "status", render: (item) => <Badge>...</Badge> }
 *   ]}
 *   data={items}
 *   actions={[
 *     { label: "Editar", variant: "outline", onClick: handleEdit },
 *     { label: "Eliminar", variant: "destructive", onClick: handleDelete }
 *   ]}
 * />
 * ```
 */
export function CrudTable<T extends { id: string }>({
  columns,
  data,
  actions,
  emptyMessage = "No hay datos para mostrar",
  isLoading = false,
}: CrudTableProps<T>) {
  // Header classes
  const headerClasses = cn(
    TABLE_CONFIG.headerHeight,
    TABLE_CONFIG.headerBg,
    "border-b",
    TABLE_CONFIG.borderColor
  );

  const headerCellClasses = cn(
    TABLE_CONFIG.cellPadding,
    "text-left text-sm font-semibold text-gray-700"
  );

  // Row classes
  const rowClasses = cn(
    TABLE_CONFIG.rowHeight,
    "border-b",
    TABLE_CONFIG.borderColor,
    TABLE_CONFIG.rowHoverBg,
    "transition-colors",
    "bg-white"
  );

  const cellClasses = cn(TABLE_CONFIG.cellPadding, "text-sm text-gray-900");

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-foreground-secondary">Cargando...</p>
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 border border-border rounded-lg bg-gray-50">
        <p className="text-foreground-secondary">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-slate-100 rounded-lg">
      <table className="w-full">
        {/* Header */}
        <thead>
          <tr className={headerClasses}>
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(headerCellClasses, column.className)}
              >
                {column.header}
              </th>
            ))}
            {actions && actions.length > 0 && (
              <th className={cn(headerCellClasses, "text-right")}>Acciones</th>
            )}
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className={rowClasses}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(cellClasses, column.className)}
                >
                  {column.render
                    ? column.render(item)
                    : String(item[column.key as keyof T] ?? "—")}
                </td>
              ))}
              {actions && actions.length > 0 && (
                <td className={cn(cellClasses, "text-right")}>
                  <div
                    className={cn(
                      "flex justify-end",
                      TABLE_CONFIG.actionSpacing
                    )}
                  >
                    {actions.map((action, index) => (
                      <Button
                        key={index}
                        variant={action.variant || "outline"}
                        size="sm"
                        onClick={() => action.onClick(item)}
                        className={THEME_CLASSES.button.sizes.sm}
                        title={action.title}
                      >
                        {action.icon}
                        {action.label}
                      </Button>
                    ))}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
