import { ageLabel, formatKgPerHa, measurementStatusLabel } from "../../domain/format";
import type { PaddockForageBalance } from "../../domain/types";

/** kg MS/ha de la última medición y su antigüedad (o por qué no sirve). */
export function PaddockPastureCell({ paddock }: { paddock: PaddockForageBalance }) {
  if (!paddock.measurement) {
    return <span className="text-slate-400">Sin medir</span>;
  }
  const status =
    paddock.measurementStatus === "OK"
      ? ageLabel(paddock.measurement.ageDays)
      : measurementStatusLabel(paddock.measurementStatus);
  return (
    <span>
      <span className="font-semibold text-slate-900">
        {formatKgPerHa(paddock.measurement.kgDmPerHa)}
      </span>
      <span
        className={
          paddock.measurementStatus === "OK" ? "block text-xs text-slate-500" : "block text-xs text-amber-600"
        }
      >
        {status}
      </span>
    </span>
  );
}
