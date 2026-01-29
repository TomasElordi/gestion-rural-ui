"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { IconButton } from "@/shared/presentation/components";
import { Bell } from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

interface NotificationsButtonProps {
  count?: number;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * NotificationsButton Component
 *
 * Client component for notifications button.
 * Extracted to avoid passing React components from Server to Client.
 *
 * @param count - Number of unread notifications
 */
export function NotificationsButton({ count = 0 }: NotificationsButtonProps) {
  return (
    <IconButton
      icon={Bell}
      ariaLabel="Notificaciones"
      badge={count}
      size="md"
    />
  );
}
