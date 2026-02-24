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
    bg: "bg-red-100",
    text: "text-red-700",
    label: "Crítico",
  },
  "ROTAR HOY": {
    bg: "bg-amber-100",
    text: "text-amber-700",
    label: "Atención",
  },
  ÓPTIMO: {
    bg: "bg-emerald-100",
    text: "text-emerald-700",
    label: "Óptimo",
  },
  "DESCANSO INSUFICIENTE": {
    bg: "bg-amber-100",
    text: "text-amber-700",
    label: "Atención",
  },
};

const TABLE_CONFIG = {
  headerPadding: "px-6 py-4",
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
    <thead className="bg-slate-50 border-b border-slate-100">
      <tr>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            "text-xs font-bold text-slate-500 uppercase tracking-wider text-left"
          )}
        >
          Potrero
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            "text-xs font-bold text-slate-500 uppercase tracking-wider text-left"
          )}
        >
          Tipo de Alerta
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            "text-xs font-bold text-slate-500 uppercase tracking-wider text-left"
          )}
        >
          Estado
        </th>
        <th
          className={cn(
            TABLE_CONFIG.headerPadding,
            "text-xs font-bold text-slate-500 uppercase tracking-wider text-left"
          )}
        >
          Días Restantes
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
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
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
  const daysRemaining = alert.state === "SOBREPASTOREO" ? 0 : Math.max(0, 3 - alert.occupancyDays);
  const daysRemainingColor = daysRemaining === 0 ? "text-red-600" : daysRemaining <= 1 ? "text-amber-600" : "text-slate-600";

  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className={cn(TABLE_CONFIG.cellPadding, "font-semibold text-slate-700")}>
        {alert.paddockName}
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding, TABLE_CONFIG.fontSize, "text-slate-600")}>
        {alert.state === "SOBREPASTOREO" ? "Riesgo de Sobrepastoreo" :
         alert.state === "ROTAR HOY" ? "Baja Disponibilidad" :
         alert.state === "DESCANSO INSUFICIENTE" ? "Recuperación Lenta" : "Normal"}
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding)}>
        <StateBadge state={alert.state} />
      </td>
      <td className={cn(TABLE_CONFIG.cellPadding, TABLE_CONFIG.fontSize, "font-bold", daysRemainingColor)}>
        {daysRemaining.toFixed(0)} {daysRemaining === 1 ? "día" : "días"}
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
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-800">Alertas Críticas (PRV)</h2>
        {hasAlerts && (
          <button className="text-sm font-semibold text-primary hover:underline">
            Ver todas
          </button>
        )}
      </div>

      {/* Table or Empty State */}
      {hasAlerts ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <TableHeader />
            <tbody className="divide-y divide-slate-50">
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
