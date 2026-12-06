// ============================================================================
// IMPORTS
// ============================================================================

import Link from "next/link";
import { cn } from "@/shared/utils/cn";
import {
  REPORT_PERIOD_OPTIONS,
  type ReportPeriodDays,
} from "../../domain/report-period";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Period tabs; each one is a link that sets ?dias= so the page stays server-rendered
 */
export function PeriodSelector({ selected }: { selected: ReportPeriodDays }) {
  return (
    <nav aria-label="Período del reporte" className="inline-flex rounded-lg border border-border bg-background p-1">
      {REPORT_PERIOD_OPTIONS.map((days) => (
        <Link
          key={days}
          href={`/reportes?dias=${days}`}
          aria-current={days === selected ? "page" : undefined}
          className={cn(
            "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
            days === selected
              ? "bg-primary text-primary-foreground"
              : "text-foreground-secondary hover:bg-background-secondary"
          )}
        >
          {days} días
        </Link>
      ))}
    </nav>
  );
}
