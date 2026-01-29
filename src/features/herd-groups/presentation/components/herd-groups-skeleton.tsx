import { Skeleton } from "@/shared/presentation/components/ui/skeleton";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const TABLE_CONFIG = {
  headerHeight: "h-12",
  rowHeight: "h-14",
  borderColor: "border-border",
  headerBg: "bg-gray-50",
  columns: 6, // Number of columns in the table
  visibleRows: 5, // Number of skeleton rows to show
} as const;

const PAGE_CONFIG = {
  spacing: "space-y-6",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * HeaderSkeleton Component
 *
 * Skeleton for the page header with title and button.
 */
function HeaderSkeleton() {
  return (
    <div className="flex justify-between items-center">
      <div className="space-y-3">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-80" />
      </div>
      <Skeleton className="h-10 w-32" />
    </div>
  );
}

/**
 * TableHeaderSkeleton Component
 *
 * Skeleton for table header row.
 */
function TableHeaderSkeleton() {
  const headerClasses = cn(
    TABLE_CONFIG.headerHeight,
    TABLE_CONFIG.headerBg,
    "border-b",
    TABLE_CONFIG.borderColor
  );

  return (
    <thead>
      <tr className={headerClasses}>
        <th className="px-6">
          <Skeleton className="h-4 w-20" />
        </th>
        <th className="px-6">
          <Skeleton className="h-4 w-20" />
        </th>
        <th className="px-6">
          <Skeleton className="h-4 w-16" />
        </th>
        <th className="px-6">
          <Skeleton className="h-4 w-24" />
        </th>
        <th className="px-6">
          <Skeleton className="h-4 w-12" />
        </th>
        <th className="px-6 text-right">
          <Skeleton className="h-4 w-20 ml-auto" />
        </th>
      </tr>
    </thead>
  );
}

/**
 * TableRowSkeleton Component
 *
 * Skeleton for a single table row.
 */
function TableRowSkeleton() {
  const rowClasses = cn(
    TABLE_CONFIG.rowHeight,
    "border-b",
    TABLE_CONFIG.borderColor,
    "bg-white"
  );

  return (
    <tr className={rowClasses}>
      <td className="px-6">
        <Skeleton className="h-4 w-32" />
      </td>
      <td className="px-6">
        <Skeleton className="h-4 w-24" />
      </td>
      <td className="px-6">
        <Skeleton className="h-4 w-12" />
      </td>
      <td className="px-6">
        <Skeleton className="h-4 w-20" />
      </td>
      <td className="px-6">
        <Skeleton className="h-4 w-16" />
      </td>
      <td className="px-6">
        <div className="flex justify-end gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-16" />
        </div>
      </td>
    </tr>
  );
}

/**
 * TableSkeleton Component
 *
 * Complete table skeleton with header and rows.
 */
function TableSkeleton() {
  return (
    <div className="border border-border rounded-lg overflow-hidden bg-white">
      <table className="w-full">
        <TableHeaderSkeleton />
        <tbody>
          {Array.from({ length: TABLE_CONFIG.visibleRows }).map((_, index) => (
            <TableRowSkeleton key={index} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * HerdGroupsSkeleton Component
 *
 * Loading skeleton for the herd groups page.
 * Displays placeholder UI while data is being fetched.
 *
 * Features:
 * - Matches actual page layout
 * - Header with title and button placeholders
 * - Table with header and multiple rows
 * - Smooth loading experience
 *
 * Usage:
 * Wrap the page component with Suspense and use this as fallback.
 */
export function HerdGroupsSkeleton() {
  return (
    <div className={PAGE_CONFIG.spacing}>
      <HeaderSkeleton />
      <TableSkeleton />
    </div>
  );
}
