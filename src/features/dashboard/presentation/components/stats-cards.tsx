"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import { TrendingUp, Grid3x3, PawPrint, Clock } from "lucide-react";
import type { DashboardStats } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const CARD_CONFIG = {
  padding: "p-6",
  iconSize: "w-6 h-6",
  iconContainerSize: "w-10 h-10",
  gap: "gap-4",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Stat card for Global Load (Carga Global)
 */
function GlobalLoadCard({ value, unit, percentageChange }: DashboardStats["globalLoad"]) {
  const isPositive = percentageChange > 0;

  return (
    <div className={cn("bg-background rounded-xl border border-border", CARD_CONFIG.padding)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-foreground-tertiary font-medium mb-1">
            CARGA GLOBAL
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">{value}</span>
            <span className="text-lg text-foreground">{unit}</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <TrendingUp className={cn(CARD_CONFIG.iconSize, "text-primary")} />
        </div>
      </div>

      <div className="flex items-center gap-1">
        <TrendingUp className={cn("w-4 h-4", isPositive ? "text-success" : "text-error")} />
        <span className={cn("text-sm font-medium", isPositive ? "text-success" : "text-error")}>
          {isPositive ? "+" : ""}{percentageChange}%
        </span>
        <span className="text-sm text-foreground">vs mes anterior</span>
      </div>
    </div>
  );
}

/**
 * Stat card for Ready Paddocks (Potreros Listos)
 */
function ReadyPaddocksCard({ total, parcels }: DashboardStats["readyPaddocks"]) {
  const percentage = parcels > 0 ? Math.round((total / parcels) * 100) : 0;

  return (
    <div className={cn("bg-background rounded-xl border border-border", CARD_CONFIG.padding)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-foreground-tertiary font-medium mb-1">
            POTREROS LISTOS
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">{total}</span>
            <span className="text-lg text-foreground">parcelas</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
          <Grid3x3 className={cn(CARD_CONFIG.iconSize, "text-success")} />
        </div>
      </div>

      <div className="w-full bg-background-secondary rounded-full h-2">
        <div
          className="bg-success h-2 rounded-full transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Stat card for Grazing Animals (Animales en Pastoreo)
 */
function GrazingAnimalsCard({ count, mainLotsDistribution }: DashboardStats["grazingAnimals"]) {
  return (
    <div className={cn("bg-background rounded-xl border border-border", CARD_CONFIG.padding)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-foreground-tertiary font-medium mb-1">
            ANIMALES EN PASTOREO
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">{count}</span>
            <span className="text-lg text-foreground">UGM</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
          <PawPrint className={cn(CARD_CONFIG.iconSize, "text-info")} />
        </div>
      </div>

      <p className="text-sm text-foreground">
        {mainLotsDistribution}
      </p>
    </div>
  );
}

/**
 * Stat card for Average Occupation (Ocupación Promedio)
 */
function AverageOccupationCard({ days, targetDays }: DashboardStats["averageOccupation"]) {
  const isOnTarget = days <= targetDays;
  const difference = Math.abs(days - targetDays);

  return (
    <div className={cn("bg-background rounded-xl border border-border", CARD_CONFIG.padding)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-foreground-tertiary font-medium mb-1">
            OCUPACIÓN PROMEDIO
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">{days.toFixed(2)}</span>
            <span className="text-lg text-foreground">días</span>
          </div>
        </div>
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          isOnTarget ? "bg-success/10" : "bg-warning/10"
        )}>
          <Clock className={cn(CARD_CONFIG.iconSize, isOnTarget ? "text-success" : "text-warning")} />
        </div>
      </div>

      <div className="flex items-center gap-1">
        <div className={cn(
          "w-2 h-2 rounded-full",
          isOnTarget ? "bg-success" : "bg-warning"
        )} />
        <span className="text-sm text-foreground">
          {isOnTarget ? "Dentro de meta" : `Meta PRV: ${targetDays} días`}
          {!isOnTarget && ` • ${difference.toFixed(2)} días ${days > targetDays ? "sobre" : "bajo"}`}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * StatsCards Component
 *
 * Displays dashboard statistics in card format:
 * - Global Load with trend indicator
 * - Ready Paddocks with progress bar
 * - Grazing Animals with distribution info
 * - Average Occupation with target comparison
 */
export function StatsCards({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <GlobalLoadCard {...stats.globalLoad} />
      <ReadyPaddocksCard {...stats.readyPaddocks} />
      <GrazingAnimalsCard {...stats.grazingAnimals} />
      <AverageOccupationCard {...stats.averageOccupation} />
    </div>
  );
}
