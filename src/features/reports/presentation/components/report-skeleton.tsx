// ============================================================================
// CONSTANTS
// ============================================================================

const KPI_PLACEHOLDERS = 4;
const BLOCK_CLASSES = "bg-background rounded-xl border border-border animate-pulse";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Loading placeholder for the reports content
 */
export function ReportSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: KPI_PLACEHOLDERS }, (_, i) => (
          <div key={i} className={`${BLOCK_CLASSES} h-28`} />
        ))}
      </div>
      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
        <div className={`${BLOCK_CLASSES} h-72`} />
        <div className={`${BLOCK_CLASSES} h-72`} />
      </div>
      <div className={`${BLOCK_CLASSES} h-96`} />
    </div>
  );
}
