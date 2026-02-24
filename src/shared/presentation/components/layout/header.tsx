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
  height: "h-20",
  padding: "px-8",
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
        "bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-40",
        HEADER_CONFIG.height,
        HEADER_CONFIG.padding
      )}
    >
      <div className="flex items-center gap-4">
        <FarmSelectorServer />
      </div>

      <div className="flex items-center gap-6">
        <NotificationsButton count={notificationCount} />
        <RegisterMovementButton />
      </div>
    </header>
  );
}
