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
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        {/* Icon placeholder */}
        <div className="w-10 h-10 rounded-lg bg-slate-100 animate-pulse" />
        {/* Badge placeholder */}
        <div className="h-5 w-12 bg-slate-100 rounded animate-pulse" />
      </div>

      {/* Title placeholder */}
      <div className="h-4 w-32 bg-slate-100 rounded animate-pulse mb-2" />

      {/* Value placeholder */}
      <div className="h-8 w-20 bg-slate-100 rounded animate-pulse mt-1" />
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
