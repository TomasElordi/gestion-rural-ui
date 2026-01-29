"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import Link from "next/link";
import { cn } from "@/shared/utils/cn";
import { IconButton } from "@/shared/presentation/components";
import { AlertTriangle, MoreVertical } from "lucide-react";
import type { CriticalAlert } from "../../domain/insights-types";

// ============================================================================
// CONSTANTS
// ============================================================================

const STATE_STYLES: Record<
  CriticalAlert["state"],
  { bg: string; text: string; label: string }
> = {
  SOBREPASTOREO: {
    bg: "bg-error/10",
    text: "text-error",
    label: "SOBREPASTOREO",
  },
  "ROTAR HOY": {
    bg: "bg-warning/10",
    text: "text-warning",
    label: "ROTAR HOY",
  },
  ÓPTIMO: {
    bg: "bg-success/10",
    text: "text-success",
    label: "ÓPTIMO",
  },
  "DESCANSO INSUFICIENTE": {
    bg: "bg-info/10",
    text: "text-info",
    label: "DESCANSO INSUFICIENTE",
  },
};

const TABLE_CONFIG = {
  headerPadding: "px-6 py-3",
  cellPadding: "px-6 py-4",
  fontSize: "text-sm",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Table header component
 */
function TableHeader() {
  return (
    <thead className="bg-background-primary">
      <tr>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Potrero
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Lote Actual
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Días Ocupación
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Estado
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            TABLE_CONFIG.fontSize,
            "text-left font-semibold text-foreground-tertiary uppercase tracking-wider"
          )}
        >
          Acción
        </th>
      </tr>
    </thead>
  );
}

/**
 * State badge component
 */
function StateBadge({ state }: { state: CriticalAlert["state"] }) {
  const style = STATE_STYLES[state];

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold",
        style.bg,
        style.text
      )}
    >
      {style.label}
    </span>
  );
}

/**
 * Table row component
 */
function AlertRow({ alert }: { alert: CriticalAlert }) {
  return (
    <tr className="border-t border-border hover:bg-primary/5 transition-colors">
      <td
        className={cn(
          TABLE_CONFIG.cellPadding,
          TABLE_CONFIG.fontSize,
          "font-medium text-foreground"
        )}
      >
        {alert.paddockName}
      </td>
      <td
        className={cn(
          TABLE_CONFIG.cellPadding,
          TABLE_CONFIG.fontSize,
          "text-foreground"
        )}
      >
        {alert.herdGroupName}
      </td>
      <td
        className={cn(
          TABLE_CONFIG.cellPadding,
          TABLE_CONFIG.fontSize,
          "text-foreground"
        )}
      >
        {alert.occupancyDays.toFixed(1)} días
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <StateBadge state={alert.state} />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <IconButton
          icon={MoreVertical}
          ariaLabel="Ver opciones"
          size="sm"
          variant="ghost"
        />
      </td>
    </tr>
  );
}

/**
 * Empty state component
 */
function EmptyState() {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
        <AlertTriangle className="w-8 h-8 text-success" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        No hay alertas críticas
      </h3>
      <p className="text-sm text-foreground-secondary">
        Todos los potreros están en estado óptimo
      </p>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * CriticalAlertsTable Component
 *
 * Displays critical alerts for paddocks with real data:
 * - Paddocks at risk of overgrazing or needing rotation
 * - Current herd group and days of occupation
 * - State badge with color coding based on severity
 * - Action menu for each alert
 * - Link to view all alerts
 *
 * States:
 * - SOBREPASTOREO: occupancyDays > maxOccupancyDays (critical)
 * - ROTAR HOY: occupancyDays >= 2.5 && <= maxOccupancyDays (warning)
 * - ÓPTIMO: occupancyDays < 2.5 (success)
 * - DESCANSO INSUFICIENTE: restDays < minRestDays (info)
 *
 * @param alerts - Array of critical alerts from useCriticalAlerts hook
 */
export function CriticalAlertsTable({ alerts }: { alerts: CriticalAlert[] }) {
  const hasAlerts = alerts.length > 0;

  return (
    <div className="bg-background rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Alertas Críticas
          </h2>
          <p className="text-sm text-foreground-tertiary mt-1">
            Potreros con riesgo de sobrepastoreo o descanso insuficiente
          </p>
        </div>
        {hasAlerts && (
          <Link
            href="/alerts"
            className="text-sm font-medium text-primary hover:text-primary-hover transition-colors"
          >
            Ver todo
          </Link>
        )}
      </div>

      {/* Table or Empty State */}
      {hasAlerts ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <TableHeader />
            <tbody>
              {alerts.map((alert) => (
                <AlertRow key={alert.id} alert={alert} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
