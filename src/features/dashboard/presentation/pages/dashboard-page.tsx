// ============================================================================
// IMPORTS
// ============================================================================

import { Suspense } from "react";
import { getLastDaysRange } from "@/shared/utils/date-helpers";
import {
  StatsCardsServer,
  StatsCardsSkeleton,
  CriticalAlertsServer,
  CriticalAlertsSkeleton,
  PaddockStateChartServer,
  PaddockStateChartSkeleton,
} from "../components";
import { WeatherCardServer, WeatherCardSkeleton } from "@/features/rainfall";
import { ForageCardServer, ForageCardSkeleton } from "@/features/forage";

// ============================================================================
// TYPES
// ============================================================================

interface DashboardPageProps {
  searchParams?: Promise<{
    from?: string;
    to?: string;
  }>;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Gets date range from search params or uses default (last 5 years)
 */
async function getDateRange(
  searchParams?: Promise<{ from?: string; to?: string }>
): Promise<{ from: string; to: string }> {
  const params = searchParams ? await searchParams : {};

  if (params.from && params.to) {
    return { from: params.from, to: params.to };
  }

  return getLastDaysRange(365 * 5);
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * DashboardPage Server Component
 *
 * Fully server-side rendered dashboard page with streaming.
 * Uses Suspense boundaries for progressive loading of data.
 *
 * Features:
 * - Completely server-side (no client component)
 * - Suspense boundaries for stats and alerts
 * - Each section fetches its own data independently
 * - Progressive loading with skeletons
 * - Date range from search params
 *
 * Data flow:
 * 1. Page reads date range from search params
 * 2. Each section (stats, alerts) fetches its own data in parallel
 * 3. Suspense shows skeletons while data loads
 * 4. Components stream in as data becomes available
 *
 * Note: Authentication check done in middleware
 * Note: Sidebar and Header rendered by (authenticated)/layout.tsx
 *
 * @param searchParams - URL search params for date range filtering
 */
export async function DashboardPage({ searchParams }: DashboardPageProps) {
  // Get date range from search params
  const dateRange = await getDateRange(searchParams);

  return (
    <main className="p-8 max-w-7xl mx-auto w-full">
      {/* Stats Cards - Suspense boundary for independent loading */}
      <Suspense fallback={<StatsCardsSkeleton />}>
        <StatsCardsServer from={dateRange.from} to={dateRange.to} />
      </Suspense>

      {/* Balance forrajero: qué potreros hay que mover */}
      <div className="mt-8">
        <Suspense fallback={<ForageCardSkeleton />}>
          <ForageCardServer />
        </Suspense>
      </div>

      {/* Clima del campo (Open-Meteo) */}
      <div className="mt-8">
        <Suspense fallback={<WeatherCardSkeleton />}>
          <WeatherCardServer />
        </Suspense>
      </div>

      {/* Alerts and State Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        {/* Alerts Table - Takes 7 columns - Suspense boundary */}
        <div className="lg:col-span-7">
          <Suspense fallback={<CriticalAlertsSkeleton />}>
            <CriticalAlertsServer from={dateRange.from} to={dateRange.to} />
          </Suspense>
        </div>

        {/* Paddock State Chart - Takes 5 columns - Suspense boundary */}
        <div className="lg:col-span-5">
          <Suspense fallback={<PaddockStateChartSkeleton />}>
            <PaddockStateChartServer />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
