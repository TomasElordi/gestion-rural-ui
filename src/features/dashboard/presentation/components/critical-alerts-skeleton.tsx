// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const TABLE_CONFIG = {
  headerPadding: "px-6 py-3",
  cellPadding: "px-6 py-4",
  fontSize: "text-sm",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Skeleton row component
 */
function SkeletonRow() {
  return (
    <tr className="border-t border-border">
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-4 bg-background-tertiary rounded w-32 animate-pulse" />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-4 bg-background-tertiary rounded w-28 animate-pulse" />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-4 bg-background-tertiary rounded w-16 animate-pulse" />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-6 bg-background-tertiary rounded-full w-24 animate-pulse" />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-8 w-8 bg-background-tertiary rounded animate-pulse" />
      </td>
    </tr>
  );
}

/**
 * Table header component
 */
function TableHeader() {
  return (
    <thead className="bg-background-primary">
      <tr>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Potrero
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Lote Actual
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Días Ocupación
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Estado
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Acción
        </th>
      </tr>
    </thead>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * CriticalAlertsSkeleton Component
 *
 * Loading skeleton for the critical alerts table.
 * Shows animated placeholders while data is being fetched.
 *
 * @param rowCount - Number of skeleton rows to display (default: 3)
 */
export function CriticalAlertsSkeleton({ rowCount = 3 }: { rowCount?: number }) {
  return (
    <div className="bg-background rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <div>
          <div className="h-6 bg-background-tertiary rounded w-40 mb-2 animate-pulse" />
          <div className="h-4 bg-background-tertiary rounded w-64 animate-pulse" />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <TableHeader />
          <tbody>
            {Array.from({ length: rowCount }).map((_, index) => (
              <SkeletonRow key={index} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
