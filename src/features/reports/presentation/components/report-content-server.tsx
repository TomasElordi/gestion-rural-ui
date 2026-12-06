// ============================================================================
// IMPORTS
// ============================================================================

import { getActiveFarmId } from "@/features/dashboard/application/actions";
import { getLastDaysRange } from "@/shared/utils/date-helpers";
import {
  buildPaddockRestRows,
  buildPaddockUsage,
  buildReportKpis,
} from "../../domain/report-summary";
import type { ReportPeriodDays } from "../../domain/report-period";
import type { ReportData } from "../../domain/types";
import { getReportData } from "../../infrastructure/reports-api-client";
import { ReportKpiCards } from "./report-kpis";
import { RestDaysTable } from "./rest-days-table";
import { PaddockUsageTable } from "./paddock-usage-table";
import { GrazingHistoryTable } from "./grazing-history-table";

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Fetches the report data, logging and returning null on API errors
 */
async function loadReportData(farmId: string, periodDays: ReportPeriodDays): Promise<ReportData | null> {
  try {
    return await getReportData(farmId, getLastDaysRange(periodDays));
  } catch (error) {
    console.error("[ReportContentServer] Error loading reports:", error);
    return null;
  }
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Message card for the no-farm and error cases
 */
function ReportMessage({ message }: { message: string }) {
  return (
    <div className="bg-background rounded-xl border border-border p-10 text-center text-foreground-tertiary">
      {message}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ReportContentServer Component
 *
 * Loads the timeline (period) and rest days (today) of the active farm from
 * the API insights endpoints and renders the KPIs and tables.
 */
export async function ReportContentServer({ periodDays }: { periodDays: ReportPeriodDays }) {
  const farmId = await getActiveFarmId();
  if (!farmId) return <ReportMessage message="Seleccioná una finca para ver los reportes" />;

  const data = await loadReportData(farmId, periodDays);
  if (!data) {
    return <ReportMessage message="No se pudieron cargar los reportes. Probá de nuevo en unos minutos." />;
  }

  const { timeline, restDays, paddocks } = data;
  const threshold = timeline.occupancyThresholdDays;
  const restRows = buildPaddockRestRows(restDays.paddocks, paddocks);

  return (
    <div className="space-y-6">
      <ReportKpiCards
        kpis={buildReportKpis(timeline.events, restRows)}
        occupancyThresholdDays={threshold}
      />
      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
        <RestDaysTable paddocks={restRows} />
        <PaddockUsageTable usage={buildPaddockUsage(timeline.events)} occupancyThresholdDays={threshold} />
      </div>
      <GrazingHistoryTable events={timeline.events} />
    </div>
  );
}
