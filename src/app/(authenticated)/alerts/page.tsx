// ============================================================================
// IMPORTS
// ============================================================================

import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { THEME_CLASSES } from "@/shared/utils/theme";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Alerts Page (Placeholder)
 *
 * Placeholder page for the full alerts view.
 * Users are redirected here when clicking "Ver todo" from the dashboard.
 *
 * Future implementation will include:
 * - Complete list of all alerts (not just critical/warning)
 * - Filtering and sorting capabilities
 * - Alert history
 * - Bulk actions
 * - Detailed alert information
 *
 * Note: Sidebar and Header are rendered by (authenticated)/layout.tsx
 */
export default function AlertsPage() {
  return (
    <div className="flex items-center justify-center p-6 min-h-full">
      <div className="max-w-2xl w-full">
        <div className="bg-background rounded-xl border border-border p-12 text-center">
          {/* Icon */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-warning/10 flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-warning" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Página de Alertas
          </h1>

          {/* Description */}
          <p className="text-lg text-foreground-secondary mb-8 leading-relaxed">
            Esta página mostrará la lista completa de alertas críticas con
            capacidades de filtrado, ordenamiento e historial.
          </p>

          {/* Coming Soon Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-info/10 text-info rounded-full text-sm font-semibold mb-8">
            Próximamente
          </div>

          {/* Back Button */}
          <Link
            href="/"
            className={cn(
              THEME_CLASSES.button.base,
              THEME_CLASSES.button.primary,
              THEME_CLASSES.button.sizes.lg,
              "inline-flex items-center gap-2"
            )}
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al Dashboard
          </Link>

          {/* Future Features */}
          <div className="mt-12 pt-8 border-t border-border">
            <h2 className="text-sm font-semibold text-foreground-tertiary uppercase tracking-wider mb-4">
              Funcionalidades Planificadas
            </h2>
            <ul className="text-left space-y-3 max-w-md mx-auto">
              <li className="flex items-start gap-3">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                <span className="text-sm text-foreground-secondary">
                  Lista completa de todas las alertas (críticas, advertencias, informativas)
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                <span className="text-sm text-foreground-secondary">
                  Filtrado por severidad, potrero y estado
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                <span className="text-sm text-foreground-secondary">
                  Ordenamiento por fecha, días de ocupación y prioridad
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                <span className="text-sm text-foreground-secondary">
                  Historial de alertas resueltas
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                <span className="text-sm text-foreground-secondary">
                  Acciones en masa (marcar como resueltas, posponer)
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
