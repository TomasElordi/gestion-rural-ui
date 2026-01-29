"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import { AlertCircle, RefreshCw } from "lucide-react";
import { THEME_CLASSES } from "@/shared/utils/theme";

// ============================================================================
// TYPES
// ============================================================================

interface StatsCardsErrorProps {
  error: Error | string;
  onRetry?: () => void;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const BUTTON_CONFIG = {
  height: "h-10",
  padding: "px-4",
  gap: "gap-2",
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * StatsCardsError Component
 *
 * Error fallback for dashboard statistics cards.
 * Displays error message with retry button.
 *
 * Features:
 * - Clear error message display
 * - Retry button to refetch data
 * - Maintains same grid layout as stats cards
 * - Uses theme system for consistent styling
 *
 * @param error - Error object or error message string
 * @param onRetry - Optional callback to retry fetching data
 */
export function StatsCardsError({ error, onRetry }: StatsCardsErrorProps) {
  const errorMessage = error instanceof Error ? error.message : error;

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="bg-background rounded-xl border border-error p-8">
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          {/* Error Icon */}
          <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-error" />
          </div>

          {/* Error Title */}
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-foreground">
              Error al cargar estadísticas
            </h3>
            <p className="text-sm text-foreground max-w-md">
              {errorMessage}
            </p>
          </div>

          {/* Retry Button */}
          {onRetry && (
            <button
              onClick={onRetry}
              className={cn(
                "flex items-center justify-center",
                BUTTON_CONFIG.height,
                BUTTON_CONFIG.padding,
                BUTTON_CONFIG.gap,
                THEME_CLASSES.button.primary,
                "transition-transform hover:scale-105"
              )}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reintentar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
