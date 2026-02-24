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
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-primary flex items-center justify-center">
          <TrendingUp className="w-5 h-5" />
        </div>
        <span className={cn(
          "text-xs font-bold px-2 py-1 rounded",
          isPositive ? "text-emerald-600 bg-emerald-50" : "text-red-600 bg-red-50"
        )}>
          {isPositive ? "+" : ""}{percentageChange}%
        </span>
      </div>
      <p className="text-slate-500 text-sm font-medium">Carga Global ({unit})</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
    </div>
  );
}

/**
 * Stat card for Ready Paddocks (Potreros Listos)
 */
function ReadyPaddocksCard({ total, parcels }: DashboardStats["readyPaddocks"]) {
  const percentage = parcels > 0 ? Math.round((total / parcels) * 100) : 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center">
          <Grid3x3 className="w-5 h-5" />
        </div>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
          {total}/{parcels}
        </span>
      </div>
      <p className="text-slate-500 text-sm font-medium">Potreros Listos</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{percentage}%</h3>
    </div>
  );
}

/**
 * Stat card for Grazing Animals (Animales en Pastoreo)
 */
function GrazingAnimalsCard({ count, mainLotsDistribution }: DashboardStats["grazingAnimals"]) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-500 flex items-center justify-center">
          <PawPrint className="w-5 h-5" />
        </div>
      </div>
      <p className="text-slate-500 text-sm font-medium">Animales en Pastoreo</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{count}</h3>
    </div>
  );
}

/**
 * Stat card for Average Occupation (Ocupación Promedio)
 */
function AverageOccupationCard({ days, targetDays }: DashboardStats["averageOccupation"]) {
  const isOnTarget = days <= targetDays;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center">
          <Clock className="w-5 h-5" />
        </div>
        <span className="text-xs font-bold text-slate-400">Promedio</span>
      </div>
      <p className="text-slate-500 text-sm font-medium">Días de Ocupación</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{days.toFixed(1)}</h3>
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
