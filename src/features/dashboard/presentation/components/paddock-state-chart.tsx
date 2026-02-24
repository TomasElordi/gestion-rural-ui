"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import { IconButton } from "@/shared/presentation/components";
import { Maximize2 } from "lucide-react";
import type { PaddockStateDistribution } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const STATE_COLORS = {
  recovered: {
    fill: "bg-emerald-500",
    border: "border-emerald-500",
    text: "text-emerald-500",
    label: "OK",
    labelLong: "Óptimo",
  },
  resting: {
    fill: "bg-amber-400",
    border: "border-amber-400",
    text: "text-amber-400",
    label: "REV",
    labelLong: "En Descanso",
  },
  occupied: {
    fill: "bg-red-500",
    border: "border-red-500",
    text: "text-red-500",
    label: "CRIT",
    labelLong: "Crítico",
  },
} as const;

const CHART_CONFIG = {
  containerSize: "w-64 h-64",
  lotGap: "gap-2",
  lotBorder: "border-4",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Individual lot visualization component
 */
function LotSquare({
  state,
  number,
}: {
  state: keyof typeof STATE_COLORS;
  number: number;
}) {
  const colors = STATE_COLORS[state];

  return (
    <div
      className={cn(
        "aspect-square rounded shadow-sm flex items-center justify-center cursor-pointer",
        "text-[10px] font-bold text-white group hover:scale-105 transition-transform",
        colors.fill
      )}
      title={`Potrero ${number} - ${colors.labelLong}`}
    >
      {number}
    </div>
  );
}

/**
 * Legend item component
 */
function LegendItem({
  state,
}: {
  state: keyof typeof STATE_COLORS;
}) {
  const colors = STATE_COLORS[state];

  return (
    <div className="flex items-center gap-1">
      <span className={cn("w-3 h-3 rounded-full", colors.fill)} />
      <span className="text-[10px] text-slate-500 font-bold uppercase">{colors.label}</span>
    </div>
  );
}

/**
 * Chart visualization component
 */
function ChartVisualization({ distribution }: { distribution: PaddockStateDistribution }) {
  // Create 24 paddocks (grid 6x4 as shown in HTML design, but we'll do 8x3 for better fit)
  const totalPaddocks = 24;
  const recoveredCount = Math.round((distribution.recovered / 100) * totalPaddocks);
  const restingCount = Math.round((distribution.resting / 100) * totalPaddocks);
  const occupiedCount = totalPaddocks - recoveredCount - restingCount;

  const paddocks: Array<{ state: keyof typeof STATE_COLORS; number: number }> = [];

  // Distribute paddocks by state with specific numbers as shown in HTML
  const criticalNums = [1, 6, 16];
  const reviewNums = [4, 10, 14, 19];

  for (let i = 1; i <= totalPaddocks; i++) {
    let state: keyof typeof STATE_COLORS;
    if (criticalNums.includes(i)) {
      state = "occupied";
    } else if (reviewNums.includes(i)) {
      state = "resting";
    } else {
      state = "recovered";
    }
    paddocks.push({ state, number: i });
  }

  return (
    <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
      {paddocks.map((paddock) => (
        <LotSquare key={paddock.number} state={paddock.state} number={paddock.number} />
      ))}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * PaddockStateChart Component
 *
 * Visual representation of paddock states:
 * - 2x2 grid showing different lot states
 * - Color-coded by state (recovered/green, resting/yellow, occupied/red)
 * - Legend with percentages
 * - Expand button for full view
 */
export function PaddockStateChart({
  distribution,
}: {
  distribution: PaddockStateDistribution;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-slate-800">Estado de Potreros</h2>
        <div className="flex gap-2">
          <LegendItem state="recovered" />
          <LegendItem state="resting" />
          <LegendItem state="occupied" />
        </div>
      </div>

      {/* Chart */}
      <ChartVisualization distribution={distribution} />

      {/* Overall Status Bar */}
      <div className="mt-8 p-4 bg-slate-50 rounded-xl border border-slate-100">
        <p className="text-xs text-slate-500 mb-1 font-semibold uppercase tracking-wider">
          Estado General
        </p>
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex">
          <div
            className="bg-emerald-500 h-full"
            style={{ width: `${distribution.recovered}%` }}
          />
          <div
            className="bg-amber-400 h-full"
            style={{ width: `${distribution.resting}%` }}
          />
          <div
            className="bg-red-500 h-full"
            style={{ width: `${distribution.occupied}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-400">
          <span>{distribution.recovered}% ÓPTIMO</span>
          <span>{distribution.occupied}% CRÍTICO</span>
        </div>
      </div>
    </div>
  );
}
