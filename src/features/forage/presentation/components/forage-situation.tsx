import { formatDays } from "../../domain/format";
import type { PaddockForageBalance } from "../../domain/types";

/** Rodeos que se nombran por potrero libre antes de resumir ("y N más"). */
const MAX_HERDS_LISTED = 2;

/**
 * ForageSituation
 *
 * Ocupado: qué rodeo está y cuántos días le quedan. Libre: para cuántos días
 * le daría a cada rodeo.
 */
export function ForageSituation({ paddock }: { paddock: PaddockForageBalance }) {
  if (paddock.occupied) {
    return (
      <span>
        <span className="font-medium text-slate-900">{paddock.occupied.herdGroupName}</span>
        {paddock.occupied.daysLeft !== null && (
          <span className="text-slate-500"> · quedan {formatDays(paddock.occupied.daysLeft)}</span>
        )}
      </span>
    );
  }

  const herds = paddock.forageDaysByHerd.filter((h) => h.days !== null);
  if (herds.length === 0) return <span className="text-slate-400">Libre</span>;

  const extra = herds.length - MAX_HERDS_LISTED;
  return (
    <span className="text-slate-600">
      Libre · da {herds
        .slice(0, MAX_HERDS_LISTED)
        .map((h) => `${formatDays(h.days)} a ${h.herdGroupName}`)
        .join(", ")}
      {extra > 0 && ` y ${extra} más`}
    </span>
  );
}
