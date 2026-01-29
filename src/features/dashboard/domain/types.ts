// ============================================================================
// DOMAIN TYPES
// ============================================================================

/**
 * Paddock alert state
 */
export type PaddockAlertState = "SOBREPASTOREO" | "ROTAR HOY" | "ÓPTIMO" | "EN DESCANSO";

/**
 * Paddock visual state for the state diagram
 */
export type PaddockVisualState = "RECUPERADO" | "EN DESCANSO" | "EN OCUPACIÓN";

/**
 * Critical alert for a paddock
 */
export interface PaddockAlert {
  id: string;
  paddockName: string;
  lotName: string;
  daysOccupied: number;
  state: PaddockAlertState;
}

/**
 * Dashboard statistics
 */
export interface DashboardStats {
  globalLoad: {
    value: number;
    unit: string;
    percentageChange: number;
  };
  readyPaddocks: {
    total: number;
    parcels: number;
  };
  grazingAnimals: {
    count: number;
    mainLotsDistribution: string;
  };
  averageOccupation: {
    days: number;
    targetDays: number;
  };
}

/**
 * Paddock state distribution for visualization
 */
export interface PaddockStateDistribution {
  recovered: number;
  resting: number;
  occupied: number;
}
