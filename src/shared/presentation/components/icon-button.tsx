"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import type { LucideIcon } from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

export interface IconButtonProps {
  /**
   * Lucide icon component to render
   */
  icon: LucideIcon;

  /**
   * Accessible label for screen readers
   */
  ariaLabel: string;

  /**
   * Click handler
   */
  onClick?: () => void;

  /**
   * Button variant
   * - default: Hover with primary color
   * - secondary: Hover with secondary color
   * - ghost: Minimal hover effect
   * - danger: Hover with error color
   */
  variant?: "default" | "secondary" | "ghost" | "danger";

  /**
   * Button size
   */
  size?: "sm" | "md" | "lg";

  /**
   * Optional additional className
   */
  className?: string;

  /**
   * Disabled state
   */
  disabled?: boolean;

  /**
   * Optional badge count (e.g., notification count)
   */
  badge?: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const SIZE_CONFIG = {
  sm: {
    button: "p-1.5",
    icon: "w-4 h-4",
  },
  md: {
    button: "p-2",
    icon: "w-5 h-5",
  },
  lg: {
    button: "p-3",
    icon: "w-6 h-6",
  },
} as const;

const VARIANT_CONFIG = {
  default: {
    base: "",
    icon: "text-slate-400 hover:text-slate-600",
  },
  secondary: {
    base: "hover:bg-secondary/10",
    icon: "text-foreground group-hover:text-secondary",
  },
  ghost: {
    base: "hover:bg-background-secondary",
    icon: "text-foreground-tertiary group-hover:text-foreground",
  },
  danger: {
    base: "hover:bg-error/10",
    icon: "text-foreground group-hover:text-error",
  },
} as const;

const BADGE_CONFIG = {
  size: "w-2 h-2",
  position: "absolute top-2 right-2",
  color: "bg-red-500 border-2 border-white",
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * IconButton Component
 *
 * A reusable icon button component with consistent styling and behavior.
 * Supports multiple variants, sizes, and optional badge indicator.
 *
 * Features:
 * - Consistent hover states across the application
 * - Accessible with proper ARIA labels
 * - Multiple variants (default, secondary, ghost, danger)
 * - Three sizes (sm, md, lg)
 * - Optional badge indicator for notifications
 * - Smooth transitions
 * - Disabled state support
 *
 * @example
 * ```tsx
 * import { IconButton } from "@/shared/presentation/components/icon-button"
 * import { Settings, Bell, Trash2 } from "lucide-react"
 *
 * // Default icon button
 * <IconButton icon={Settings} ariaLabel="Settings" onClick={handleSettings} />
 *
 * // With badge
 * <IconButton icon={Bell} ariaLabel="Notifications" badge={3} />
 *
 * // Danger variant
 * <IconButton icon={Trash2} ariaLabel="Delete" variant="danger" onClick={handleDelete} />
 *
 * // Small size
 * <IconButton icon={Settings} ariaLabel="Settings" size="sm" />
 * ```
 */
export function IconButton({
  icon: Icon,
  ariaLabel,
  onClick,
  variant = "default",
  size = "md",
  className,
  disabled = false,
  badge,
}: IconButtonProps) {
  const sizeStyles = SIZE_CONFIG[size];
  const variantStyles = VARIANT_CONFIG[variant];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "relative rounded-lg transition-colors group",
        sizeStyles.button,
        variantStyles.base,
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <Icon className={cn(sizeStyles.icon, variantStyles.icon, "transition-colors")} />

      {/* Badge indicator */}
      {badge !== undefined && badge > 0 && (
        <span
          className={cn(
            "rounded-full",
            BADGE_CONFIG.size,
            BADGE_CONFIG.position,
            BADGE_CONFIG.color
          )}
          aria-label={`${badge} notifications`}
        />
      )}
    </button>
  );
}
