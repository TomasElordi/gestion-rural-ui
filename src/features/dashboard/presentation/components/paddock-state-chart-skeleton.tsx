// ============================================================================
// CONSTANTS
// ============================================================================

const PLACEHOLDER_SQUARES = 16;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Loading placeholder for the paddock state chart
 */
export function PaddockStateChartSkeleton() {
  return (
    <div className="bg-background rounded-xl border border-border p-6 animate-pulse">
      <div className="h-5 w-40 bg-background-tertiary rounded mb-6" />
      <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
        {Array.from({ length: PLACEHOLDER_SQUARES }, (_, i) => (
          <div key={i} className="aspect-square rounded bg-background-tertiary" />
        ))}
      </div>
      <div className="mt-8 h-16 bg-background-tertiary rounded-xl" />
    </div>
  );
}
