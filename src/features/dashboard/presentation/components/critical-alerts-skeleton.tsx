// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const TABLE_CONFIG = {
  headerPadding: "px-6 py-4",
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
    <tr className="hover:bg-slate-50">
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-4 bg-slate-100 rounded w-32 animate-pulse" />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-4 bg-slate-100 rounded w-40 animate-pulse" />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-6 bg-slate-100 rounded-full w-20 animate-pulse" />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <div className="h-4 bg-slate-100 rounded w-16 animate-pulse" />
      </td>
    </tr>
  );
}

/**
 * Table header component
 */
function TableHeader() {
  return (
    <thead className="bg-slate-50 border-b border-slate-100">
      <tr>
        <th className={cn(TABLE_CONFIG.headerPadding, "text-xs font-bold text-slate-500 uppercase tracking-wider text-left")}>
          Potrero
        </th>
        <th className={cn(TABLE_CONFIG.headerPadding, "text-xs font-bold text-slate-500 uppercase tracking-wider text-left")}>
          Tipo de Alerta
        </th>
        <th className={cn(TABLE_CONFIG.headerPadding, "text-xs font-bold text-slate-500 uppercase tracking-wider text-left")}>
          Estado
        </th>
        <th className={cn(TABLE_CONFIG.headerPadding, "text-xs font-bold text-slate-500 uppercase tracking-wider text-left")}>
          Días Restantes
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
export function CriticalAlertsSkeleton({ rowCount = 4 }: { rowCount?: number }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <div className="h-6 bg-slate-100 rounded w-48 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded w-20 animate-pulse" />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <TableHeader />
          <tbody className="divide-y divide-slate-50">
            {Array.from({ length: rowCount }).map((_, index) => (
              <SkeletonRow key={index} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
