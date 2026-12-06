// ============================================================================
// PUBLIC API
// ============================================================================

// Pages
export { DashboardPage } from "./presentation/pages/dashboard-page";

// Components (if needed externally)
export { StatsCards } from "./presentation/components/stats-cards";
export { StatsCardsSkeleton } from "./presentation/components/stats-cards-skeleton";
export { StatsCardsError } from "./presentation/components/stats-cards-error";
export { AlertsTable } from "./presentation/components/alerts-table";
export { PaddockStateChart } from "./presentation/components/paddock-state-chart";

// Infrastructure (if needed externally)
export { getDashboardStats } from "./infrastructure/dashboard-api-client";

// Types
export type { PaddockStateItem } from "./domain/paddock-state-summary";
export type {
  DashboardStats,
  PaddockAlert,
  PaddockAlertState,
  PaddockVisualState,
} from "./domain/types";
