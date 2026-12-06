import { CalendarDays, CloudRain, Droplets, Sprout } from "lucide-react";
import { daysSinceLabel, formatDay, formatMm } from "../../domain/format";
import type { RainSummary } from "../../domain/types";

interface SummaryCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  detail?: string;
}

function SummaryCard({ icon: Icon, label, value, detail }: SummaryCardProps) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
      <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-slate-500 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
      {detail && <p className="text-xs text-slate-500 mt-1">{detail}</p>}
    </div>
  );
}

/**
 * RainSummaryCards
 *
 * Totales del campo. Si hay varios pluviómetros, cada día cuenta el promedio.
 */
export function RainSummaryCards({ summary }: { summary: RainSummary }) {
  const campaignYear = summary.campaignStart.slice(0, 4);
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <SummaryCard
        icon={CloudRain}
        label="Última lluvia"
        value={summary.lastRain ? formatMm(summary.lastRain.mm) : "–"}
        detail={
          summary.lastRain
            ? `${daysSinceLabel(summary.daysSinceLastRain)} (${formatDay(summary.lastRain.date)})`
            : daysSinceLabel(null)
        }
      />
      <SummaryCard
        icon={Droplets}
        label="Últimos 30 días"
        value={formatMm(summary.last30DaysMm)}
        detail={`Últimos 7 días: ${formatMm(summary.last7DaysMm)}`}
      />
      <SummaryCard
        icon={CalendarDays}
        label="Este mes"
        value={formatMm(summary.monthToDateMm)}
        detail={`En el año: ${formatMm(summary.yearToDateMm)}`}
      />
      <SummaryCard
        icon={Sprout}
        label={`Campaña ${campaignYear}/${String(Number(campaignYear) + 1).slice(2)}`}
        value={formatMm(summary.campaignToDateMm)}
        detail="Desde el 1 de julio"
      />
    </div>
  );
}
