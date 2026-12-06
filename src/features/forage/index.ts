// ============================================================================
// PUBLIC API - FORAGE FEATURE (balance forrajero / pasto)
// ============================================================================

export { ForagePage } from "./presentation/pages/forage-page";
export {
  ForageCardServer,
  ForageCardSkeleton,
} from "./presentation/components/forage-card-server";
export { PaddockForageSection } from "./presentation/components/paddock-forage-section";
export { ForageActionCell } from "./presentation/components/forage-action-cell";
export { PaddockPastureCell } from "./presentation/components/paddock-pasture-cell";
export { getForageBalance } from "./application/actions";
export type {
  ForageBalance,
  PaddockForageBalance,
  PastureMeasurement,
} from "./domain/types";
