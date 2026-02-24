// ============================================================================
// SHARED PRESENTATION COMPONENTS - PUBLIC API
// ============================================================================

/**
 * Export shared UI components for use across features
 */

// Basic components
export { IconButton } from "./icon-button";
export type { IconButtonProps } from "./icon-button";

export { UserInfo } from "./user-info";
export { OrgContextGate } from "./org-context-gate";
export { Providers } from "./providers";

// Layout components
export * from "./layout";

// Detail display components
export { DetailGrid } from "./detail-grid";
export type { DetailGridProps, DetailItem } from "./detail-grid";

export { StatCard } from "./stat-card";
export type { StatCardProps } from "./stat-card";

export { FloatingPanel } from "./floating-panel";
export type { FloatingPanelProps } from "./floating-panel";

export { SectionHeader } from "./section-header";
export type { SectionHeaderProps } from "./section-header";
