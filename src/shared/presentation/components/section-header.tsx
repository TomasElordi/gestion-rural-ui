// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";

// ============================================================================
// TYPES
// ============================================================================

export interface SectionHeaderProps {
  title: string;
  action?: React.ReactNode;
  className?: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * SectionHeader Component
 *
 * A consistent header for sections within panels and cards.
 * Used to organize content into logical groups.
 *
 * Features:
 * - Uppercase tracking for visual hierarchy
 * - Optional action button/element on the right
 * - Consistent typography and spacing
 *
 * @example
 * ```tsx
 * <SectionHeader title="Información General" />
 *
 * <SectionHeader
 *   title="Lotes Actuales"
 *   action={<Button size="sm">Ver todos</Button>}
 * />
 * ```
 */
export function SectionHeader({ title, action, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
        {title}
      </h3>
      {action && <div>{action}</div>}
    </div>
  );
}
