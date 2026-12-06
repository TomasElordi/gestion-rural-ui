import { formatDays } from "../../domain/format";
import type { PaddockForageBalance } from "../../domain/types";
import { RecommendationBadge } from "./recommendation-badge";

/** Recomendación del balance y, si hay rodeo adentro, los días que quedan. */
export function ForageActionCell({ paddock }: { paddock: PaddockForageBalance | undefined }) {
  if (!paddock) return <span className="text-slate-400">—</span>;
  const daysLeft = paddock.occupied?.daysLeft;
  return (
    <span className="inline-flex items-center gap-2">
      <RecommendationBadge value={paddock.recommendation} />
      {daysLeft !== undefined && daysLeft !== null && (
        <span className="text-xs text-slate-500">quedan {formatDays(daysLeft)}</span>
      )}
    </span>
  );
}
