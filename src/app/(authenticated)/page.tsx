// ============================================================================
// IMPORTS
// ============================================================================

import { DashboardPage } from "@/features/dashboard";

// ============================================================================
// TYPES
// ============================================================================

interface HomePageProps {
  searchParams?: Promise<{
    from?: string;
    to?: string;
  }>;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Home Page (Dashboard)
 *
 * Main landing page for authenticated users.
 * Displays the dashboard with PRV (Pastoreo Racional Voisin) summary.
 *
 * Features:
 * - Completely server-side rendered
 * - Supports date range filtering via search params
 * - Uses Suspense for progressive loading
 *
 * Note: Authentication is handled by middleware
 * Note: Layout (Sidebar/Header) is handled by (authenticated)/layout.tsx
 */
export default function HomePage({ searchParams }: HomePageProps) {
  return <DashboardPage searchParams={searchParams} />;
}
