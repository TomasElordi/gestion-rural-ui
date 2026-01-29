// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const CARD_CONFIG = {
  padding: "p-6",
  iconSize: "w-10 h-10",
  gap: "gap-4",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Single card skeleton
 */
function CardSkeleton() {
  return (
    <div className={cn("bg-background rounded-xl border border-border", CARD_CONFIG.padding)}>
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-2 flex-1">
          {/* Title placeholder */}
          <div className="h-4 w-32 bg-background-secondary rounded animate-pulse" />

          {/* Value placeholder */}
          <div className="flex items-baseline gap-2">
            <div className="h-9 w-20 bg-background-secondary rounded animate-pulse" />
            <div className="h-6 w-16 bg-background-secondary rounded animate-pulse" />
          </div>
        </div>

        {/* Icon placeholder */}
        <div className={cn(
          CARD_CONFIG.iconSize,
          "rounded-lg bg-background-secondary animate-pulse"
        )} />
      </div>

      {/* Footer placeholder */}
      <div className="h-4 w-48 bg-background-secondary rounded animate-pulse" />
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * StatsCardsSkeleton Component
 *
 * Loading skeleton for dashboard statistics cards.
 * Displays 4 placeholder cards with shimmer animation while data is loading.
 *
 * Maintains the same layout as StatsCards component:
 * - 1 column on mobile
 * - 2 columns on tablet
 * - 4 columns on desktop
 */
export function StatsCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}
