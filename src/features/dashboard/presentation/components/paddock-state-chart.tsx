// ============================================================================
// IMPORTS
// ============================================================================

import Link from "next/link";
import { cn } from "@/shared/utils/cn";
import type { PrvState } from "@/features/paddocks/domain/types";
import {
  PRV_STATE_ORDER,
  getPaddockShortLabel,
  sortPaddocksByName,
  summarizePaddockStates,
  type PaddockStateItem,
} from "../../domain/paddock-state-summary";

// ============================================================================
// CONSTANTS
// ============================================================================

const STATE_STYLES: Record<PrvState, { fill: string; label: string }> = {
  OCCUPIED: { fill: "bg-destructive", label: "Ocupado" },
  RESTING: { fill: "bg-warning", label: "En descanso" },
  READY: { fill: "bg-success", label: "Listo" },
  NO_HISTORY: { fill: "bg-foreground-disabled", label: "Sin historial" },
};

const CARD_CLASSES =
  "bg-background rounded-xl shadow-sm border border-border p-6";

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Builds the tooltip text for one paddock square
 */
function paddockTitle({ name, state, restDays }: PaddockStateItem): string {
  const label = STATE_STYLES[state].label;
  return restDays === null ? `${name} - ${label}` : `${name} - ${label} (${restDays} días)`;
}

/**
 * One square per paddock, colored by its PRV state
 */
function PaddockSquare({ paddock }: { paddock: PaddockStateItem }) {
  return (
    <Link
      href="/paddocks"
      className={cn(
        "aspect-square rounded shadow-sm flex items-center justify-center",
        "text-[10px] font-bold text-white hover:scale-105 transition-transform",
        STATE_STYLES[paddock.state].fill
      )}
      title={paddockTitle(paddock)}
      aria-label={paddockTitle(paddock)}
    >
      {getPaddockShortLabel(paddock.name)}
    </Link>
  );
}

/**
 * Legend entry with the count of paddocks in that state
 */
function LegendItem({ state, count }: { state: PrvState; count: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("w-3 h-3 rounded-full", STATE_STYLES[state].fill)} />
      <span className="text-xs text-foreground-secondary">
        {STATE_STYLES[state].label} <strong>{count}</strong>
      </span>
    </div>
  );
}

/**
 * Stacked bar with the share of each state
 */
function StateBar({ percentages }: { percentages: Record<PrvState, number> }) {
  return (
    <div className="w-full bg-background-tertiary h-2 rounded-full overflow-hidden flex">
      {PRV_STATE_ORDER.map((state) => (
        <div
          key={state}
          className={cn("h-full", STATE_STYLES[state].fill)}
          style={{ width: `${percentages[state]}%` }}
        />
      ))}
    </div>
  );
}

/**
 * Shown when the farm has no paddocks yet
 */
function EmptyState() {
  return (
    <div className="text-center py-10 text-sm text-foreground-tertiary">
      Todavía no hay potreros en esta finca.{" "}
      <Link href="/paddocks/new" className="text-primary font-semibold">
        Crear potrero
      </Link>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * PaddockStateChart Component
 *
 * One square per paddock of the active farm, colored by the PRV state the
 * API calculates (ocupado, en descanso, listo, sin historial), plus a legend
 * with counts and a bar with the share of each state.
 */
export function PaddockStateChart({ paddocks }: { paddocks: PaddockStateItem[] }) {
  const summary = summarizePaddockStates(paddocks);
  const sorted = sortPaddocksByName(paddocks);

  return (
    <div className={CARD_CLASSES}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-foreground">Estado de Potreros</h2>
        <span className="text-xs text-foreground-tertiary">{summary.total} potreros</span>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 mb-6">
        {PRV_STATE_ORDER.map((state) => (
          <LegendItem key={state} state={state} count={summary.counts[state]} />
        ))}
      </div>

      {summary.total === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
          {sorted.map((paddock) => (
            <PaddockSquare key={paddock.id} paddock={paddock} />
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-background-secondary rounded-xl border border-border">
        <p className="text-xs text-foreground-tertiary mb-2 font-semibold uppercase tracking-wider">
          Estado general
        </p>
        <StateBar percentages={summary.percentages} />
        <div className="flex justify-between mt-2 text-[10px] font-bold text-foreground-tertiary">
          <span>{summary.percentages.READY}% LISTOS</span>
          <span>{summary.percentages.OCCUPIED}% OCUPADOS</span>
        </div>
      </div>
    </div>
  );
}
