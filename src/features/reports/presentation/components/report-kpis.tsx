// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import { MIN_REST_DAYS, type ReportKpis } from "../../domain/report-summary";
import { formatNumber } from "./format";

// ============================================================================
// TYPES
// ============================================================================

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warning";
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * "1 ocupado" / "3 ocupados"
 */
function countLabel(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * One headline number
 */
function KpiCard({ label, value, hint, tone = "default" }: KpiCardProps) {
  return (
    <div className="bg-background p-5 rounded-xl shadow-sm border border-border">
      <p className="text-sm font-medium text-foreground-tertiary">{label}</p>
      <p className={cn("text-2xl font-bold mt-1", tone === "warning" ? "text-warning" : "text-foreground")}>
        {value}
      </p>
      {hint && <p className="text-xs text-foreground-tertiary mt-1">{hint}</p>}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Headline numbers of the report
 */
export function ReportKpiCards({
  kpis,
  occupancyThresholdDays,
}: {
  kpis: ReportKpis;
  occupancyThresholdDays: number;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        label="Pastoreos en el período"
        value={String(kpis.totalEvents)}
        hint={`${kpis.activeEvents} en curso`}
      />
      <KpiCard
        label="Ocupación promedio"
        value={`${formatNumber(kpis.averageOccupancyDays)} días`}
        hint={`${kpis.occupancyExceeded} superaron ${occupancyThresholdDays} días`}
        tone={kpis.occupancyExceeded > 0 ? "warning" : "default"}
      />
      <KpiCard
        label="Carga animal promedio"
        value={`${formatNumber(kpis.averageUgmPerHa, 2)} UGM/ha`}
      />
      <KpiCard
        label="Descanso promedio"
        value={`${formatNumber(kpis.averageRestDays, 0)} días`}
        hint={`${kpis.paddocksBelowMinRest} con menos de ${MIN_REST_DAYS} días · ${countLabel(kpis.paddocksOccupied, "ocupado")} · ${kpis.paddocksNeverGrazed} sin historial`}
        tone={kpis.paddocksBelowMinRest > 0 ? "warning" : "default"}
      />
    </div>
  );
}
