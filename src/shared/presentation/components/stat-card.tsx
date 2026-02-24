// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";

// ============================================================================
// TYPES
// ============================================================================

export interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  variant?: "default" | "primary" | "success" | "warning" | "error";
  className?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const VARIANT_STYLES = {
  default: {
    container: "bg-slate-50 border-slate-100",
    label: "text-slate-500",
    value: "text-slate-900",
  },
  primary: {
    container: "bg-emerald-50 border-emerald-200",
    label: "text-emerald-700",
    value: "text-emerald-900",
  },
  success: {
    container: "bg-blue-50 border-blue-200",
    label: "text-blue-700",
    value: "text-blue-900",
  },
  warning: {
    container: "bg-amber-50 border-amber-200",
    label: "text-amber-700",
    value: "text-amber-900",
  },
  error: {
    container: "bg-red-50 border-red-200",
    label: "text-red-700",
    value: "text-red-900",
  },
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * StatCard Component
 *
 * Displays a highlighted statistic with label and value.
 * Used for emphasizing important metrics.
 *
 * Features:
 * - Multiple color variants
 * - Optional unit display
 * - Consistent spacing
 * - Clean typography
 *
 * @example
 * ```tsx
 * <StatCard
 *   label="Área Total"
 *   value="12.5"
 *   unit="ha"
 *   variant="primary"
 * />
 * ```
 */
export function StatCard({
  label,
  value,
  unit,
  variant = "default",
  className,
}: StatCardProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <div
      className={cn(
        "rounded-lg p-4 border",
        styles.container,
        className
      )}
    >
      <p className={cn("text-sm font-medium mb-1", styles.label)}>
        {label}
      </p>
      <div className="flex items-baseline gap-1">
        <span className={cn("text-3xl font-bold", styles.value)}>
          {value}
        </span>
        {unit && (
          <span className={cn("text-lg", styles.label)}>
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
