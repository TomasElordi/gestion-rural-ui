import { CalendarClock, Ruler, Scale, Wheat } from "lucide-react";
import { formatDays, formatKg } from "../../domain/format";
import type { ForageBalance } from "../../domain/types";
import { CARD } from "./styles";

interface TotalCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  detail: string;
}

function TotalCard({ icon: Icon, label, value, detail }: TotalCardProps) {
  return (
    <div className={`${CARD} p-5`}>
      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-slate-500 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
      <p className="text-xs text-slate-500 mt-1">{detail}</p>
    </div>
  );
}

/**
 * ForageTotalsCards
 *
 * Resumen del campo: cuántos días de pasto hay para toda la hacienda.
 */
export function ForageTotalsCards({ totals }: { totals: ForageBalance["totals"] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <TotalCard
        icon={CalendarClock}
        label="Días de pasto"
        value={formatDays(totals.forageDays)}
        detail="Para toda la hacienda, con lo medido"
      />
      <TotalCard
        icon={Wheat}
        label="Pasto aprovechable"
        value={formatKg(totals.totalAvailableKgDm)}
        detail="Materia seca sobre el remanente"
      />
      <TotalCard
        icon={Scale}
        label="Consumo diario"
        value={formatKg(totals.totalDailyDemandKgDm)}
        detail="De todos los rodeos"
      />
      <TotalCard
        icon={Ruler}
        label="Potreros medidos"
        value={`${totals.measuredPaddockCount} de ${totals.paddockCount}`}
        detail="Con medición al día"
      />
    </div>
  );
}
