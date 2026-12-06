import { Badge } from "@/shared/presentation/components/ui/badge";
import { recommendationBadge } from "../../domain/format";
import type { ForageRecommendation } from "../../domain/types";

/** "Mover hoy", "Mover mañana", "Medir pasto"… con su color. */
export function RecommendationBadge({ value }: { value: ForageRecommendation }) {
  const { label, variant } = recommendationBadge(value);
  return (
    <Badge variant={variant} className="whitespace-nowrap">
      {label}
    </Badge>
  );
}
