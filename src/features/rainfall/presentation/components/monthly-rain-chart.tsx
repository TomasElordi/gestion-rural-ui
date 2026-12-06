import { formatMm, formatMonth } from "../../domain/format";
import type { RainSummary } from "../../domain/types";

const BAR_AREA_PX = 140;

/**
 * MonthlyRainChart
 *
 * Barras simples con los milímetros de los últimos 12 meses.
 */
export function MonthlyRainChart({ monthly }: { monthly: RainSummary["monthly"] }) {
  const max = Math.max(...monthly.map((m) => m.mm), 1);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">
        Lluvia por mes
      </h2>
      <div className="flex items-end gap-2" style={{ height: BAR_AREA_PX + 40 }}>
        {monthly.map((m) => {
          const height = Math.round((m.mm / max) * BAR_AREA_PX);
          return (
            <div
              key={m.month}
              className="flex-1 flex flex-col items-center justify-end gap-1"
              title={`${formatMonth(m.month)} ${m.month.slice(0, 4)}: ${formatMm(m.mm)}`}
            >
              <span className="text-[10px] text-slate-500">
                {m.mm > 0 ? Math.round(m.mm) : ""}
              </span>
              <div
                className="w-full rounded-t bg-sky-500/80"
                style={{ height: Math.max(height, m.mm > 0 ? 2 : 0) }}
              />
              <span className="text-[11px] text-slate-500">
                {formatMonth(m.month)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
