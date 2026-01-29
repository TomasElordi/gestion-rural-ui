// ============================================================================
// IMPORTS
// ============================================================================

import { AlertTriangle, RefreshCw } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { THEME_CLASSES } from "@/shared/utils/theme";

// ============================================================================
// TYPES
// ============================================================================

interface CriticalAlertsErrorProps {
  error: string;
  onRetry?: () => void;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * CriticalAlertsError Component
 *
 * Error fallback for the critical alerts table.
 * Displays error message and optional retry button.
 *
 * @param error - Error message to display
 * @param onRetry - Optional callback to retry fetching data
 */
export function CriticalAlertsError({
  error,
  onRetry,
}: CriticalAlertsErrorProps) {
  return (
    <div className="bg-background rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">
          Alertas Críticas
        </h2>
        <p className="text-sm text-foreground-tertiary mt-1">
          Potreros con riesgo de sobrepastoreo o descanso insuficiente
        </p>
      </div>

      {/* Error Content */}
      <div className="text-center py-12 px-6">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-error/10 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-error" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Error al cargar alertas
        </h3>
        <p className="text-sm text-foreground-secondary mb-6 max-w-md mx-auto">
          {error}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className={cn(
              THEME_CLASSES.button.base,
              THEME_CLASSES.button.secondary,
              THEME_CLASSES.button.sizes.md,
              "inline-flex items-center gap-2"
            )}
          >
            <RefreshCw className="w-4 h-4" />
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}
