// ============================================================================
// CRUD PAGE LAYOUT COMPONENT
// ============================================================================
// Reusable page layout for CRUD features with consistent spacing

import type { CrudPageLayoutProps } from "./types";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const DEFAULT_CONFIG = {
  maxWidth: "max-w-7xl",
  padding: "px-6 py-8",
} as const;

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * CrudPageLayout
 *
 * Consistent page layout for CRUD features
 *
 * @example
 * ```tsx
 * <CrudPageLayout>
 *   <CrudPageHeader ... />
 *   <CrudTable ... />
 * </CrudPageLayout>
 * ```
 */
export function CrudPageLayout({
  children,
  maxWidth = DEFAULT_CONFIG.maxWidth,
  padding = DEFAULT_CONFIG.padding,
}: CrudPageLayoutProps) {
  return (
    <div className={cn(maxWidth, "mx-auto", padding)}>
      {children}
    </div>
  );
}
