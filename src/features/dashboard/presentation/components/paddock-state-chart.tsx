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
    fill: "bg-success",
    border: "border-success",
    text: "text-success",
    label: "Recuperado / Listo",
  },
  resting: {
    fill: "bg-warning",
    border: "border-warning",
    text: "text-warning",
    label: "En descanso",
  },
  occupied: {
    fill: "bg-error",
    border: "border-error",
    text: "text-error",
    label: "En ocupación",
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
  label,
}: {
  state: keyof typeof STATE_COLORS;
  label: string;
}) {
  const colors = STATE_COLORS[state];

  return (
    <div
      className={cn(
        "relative flex-1 aspect-square rounded-lg transition-transform hover:scale-105",
        colors.fill,
        colors.border,
        CHART_CONFIG.lotBorder
      )}
      title={`${label} - ${colors.label}`}
    >
      <span className="absolute top-2 left-2 text-xs font-semibold text-white/80">
        {label}
      </span>
    </div>
  );
}

/**
 * Legend item component
 */
function LegendItem({
  state,
  percentage,
}: {
  state: keyof typeof STATE_COLORS;
  percentage: number;
}) {
  const colors = STATE_COLORS[state];

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={cn("w-3 h-3 rounded-full", colors.fill)} />
        <span className="text-sm text-foreground">{colors.label}</span>
      </div>
      <span className="text-sm font-semibold text-foreground">{percentage}%</span>
    </div>
  );
}

/**
 * Chart visualization component
 */
function ChartVisualization({ distribution }: { distribution: PaddockStateDistribution }) {
  const total = distribution.recovered + distribution.resting + distribution.occupied;

  // Calculate how many lots to show for each state (simplified 4-lot grid)
  const recoveredCount = Math.round((distribution.recovered / 100) * 4);
  const restingCount = Math.round((distribution.resting / 100) * 4);
  const occupiedCount = 4 - recoveredCount - restingCount;

  // Create lot array
  const lots: Array<{ state: keyof typeof STATE_COLORS; label: string }> = [];

  // Add recovered lots (top-left, bottom-right)
  for (let i = 0; i < recoveredCount; i++) {
    lots.push({ state: "recovered", label: `Lote: ${i === 0 ? "Engorde" : "Reserva"}` });
  }

  // Add resting lots (bottom-left)
  for (let i = 0; i < restingCount; i++) {
    lots.push({ state: "resting", label: "Lote: -" });
  }

  // Add occupied lots (top-right)
  for (let i = 0; i < occupiedCount; i++) {
    lots.push({ state: "occupied", label: "Lote: -" });
  }

  // Arrange in 2x2 grid
  const grid = [
    [lots[0] || { state: "recovered" as const, label: "Lote: Engorde" }, lots[2] || { state: "occupied" as const, label: "Lote: -" }],
    [lots[1] || { state: "resting" as const, label: "Lote: -" }, lots[3] || { state: "recovered" as const, label: "Lote: -" }],
  ];

  return (
    <div className={cn("mx-auto", CHART_CONFIG.containerSize)}>
      <div className="flex flex-col gap-2 h-full">
        {grid.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-2 flex-1">
            {row.map((lot, colIndex) => (
              <LotSquare key={`${rowIndex}-${colIndex}`} {...lot} />
            ))}
          </div>
        ))}
      </div>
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
    <div className="bg-background rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Estado de Potreros</h2>
        <IconButton
          icon={Maximize2}
          ariaLabel="Expandir"
          size="sm"
        />
      </div>

      {/* Chart */}
      <div className="p-6">
        <ChartVisualization distribution={distribution} />

        {/* Legend */}
        <div className="mt-6 space-y-3">
          <LegendItem state="recovered" percentage={distribution.recovered} />
          <LegendItem state="resting" percentage={distribution.resting} />
          <LegendItem state="occupied" percentage={distribution.occupied} />
        </div>
      </div>
    </div>
  );
}
