// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";

// ============================================================================
// TYPES
// ============================================================================

export interface DetailItem {
  label: string;
  value: string | number | React.ReactNode;
  className?: string;
}

export interface DetailGridProps {
  items: DetailItem[];
  columns?: 1 | 2 | 3 | 4;
  className?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const COLUMN_CONFIG = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * DetailGrid Component
 *
 * Displays a grid of label-value pairs.
 * Used for showing entity details in a consistent format.
 *
 * Features:
 * - Configurable columns (2, 3, or 4)
 * - Consistent spacing and typography
 * - Responsive grid layout
 * - Custom styling per item
 *
 * @example
 * ```tsx
 * <DetailGrid
 *   columns={2}
 *   items={[
 *     { label: "Área", value: "12.5 ha" },
 *     { label: "Estado", value: "Activo" }
 *   ]}
 * />
 * ```
 */
export function DetailGrid({ items, columns = 2, className }: DetailGridProps) {
  return (
    <div
      className={cn(
        "grid gap-3 text-sm",
        COLUMN_CONFIG[columns as keyof typeof COLUMN_CONFIG],
        className
      )}
    >
      {items.map((item, index) => (
        <div key={index} className={item.className}>
          <p className="text-slate-500 text-xs mb-1">{item.label}</p>
          <p className="font-semibold text-slate-900">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
