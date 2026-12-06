// ============================================================================
// IMPORTS
// ============================================================================

import { Suspense } from "react";
import { parseReportPeriod } from "../../domain/report-period";
import { PeriodSelector } from "../components/period-selector";
import { ReportContentServer } from "../components/report-content-server";
import { ReportSkeleton } from "../components/report-skeleton";

// ============================================================================
// TYPES
// ============================================================================

interface ReportsPageProps {
  searchParams?: Promise<{ dias?: string }>;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ReportsPage Server Component
 *
 * PRV report for the active farm: headline numbers, rest days per paddock,
 * paddock usage and grazing history for the period chosen with ?dias=.
 */
export async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = searchParams ? await searchParams : {};
  const periodDays = parseReportPeriod(params.dias);

  return (
    <main className="p-8 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reportes</h1>
          <p className="text-sm text-foreground-tertiary mt-1">
            Descanso, ocupación y carga animal de la finca activa.
          </p>
        </div>
        <PeriodSelector selected={periodDays} />
      </div>

      <Suspense key={periodDays} fallback={<ReportSkeleton />}>
        <ReportContentServer periodDays={periodDays} />
      </Suspense>
    </main>
  );
}
