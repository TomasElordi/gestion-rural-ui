// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import { FarmSelectorServer } from "./farm-selector-server";
import { NotificationsButton } from "./notifications-button";
import { RegisterMovementButton } from "@/features/grazing-events";

// ============================================================================
// CONSTANTS
// ============================================================================

const HEADER_CONFIG = {
  height: "h-16",
  padding: "px-6",
  buttonHeight: "h-10",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface HeaderProps {
  title?: string;
  notificationCount?: number;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Header Component
 *
 * Top navigation bar with:
 * - Farm selector dropdown (loads its own data from server)
 * - Page title
 * - Notifications button
 * - Register movement button
 *
 * Features:
 * - Loads farms data internally (no need to pass as props)
 * - Server-side component with client interactivity for farm selector
 * - Shared across all authenticated pages
 *
 * @param title - Page title (default: "Resumen PRV")
 * @param notificationCount - Number of unread notifications
 */
export async function Header({
  title = "Resumen PRV",
  notificationCount = 0,
}: HeaderProps) {
  return (
    <header
      className={cn(
        "bg-background-primary border-b border-border flex items-center justify-between sticky top-0 z-10",
        HEADER_CONFIG.height,
        HEADER_CONFIG.padding
      )}
    >
      <div className="flex items-center gap-6">
        <FarmSelectorServer />
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <NotificationsButton count={notificationCount} />
        <RegisterMovementButton />
      </div>
    </header>
  );
}
