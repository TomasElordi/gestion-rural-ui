// ============================================================================
// IMPORTS
// ============================================================================

import { redirect } from "next/navigation";
import { auth } from "@/features/authentication";
import { farmsApiClient } from "@/features/farms/infrastructure/farms-api-client";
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
 * - Redirects to onboarding if user has no farms
 *
 * Note: Authentication is handled by middleware
 * Note: Layout (Sidebar/Header) is handled by (authenticated)/layout.tsx
 */
export default async function HomePage({ searchParams }: HomePageProps) {
  // Get current session
  const session = await auth();

  // Check if user has farms, redirect to onboarding if not
  if (session?.accessToken) {
    try {
      const farms = await farmsApiClient.getFarms(session.accessToken);

      // If no farms, redirect to onboarding
      if (!farms || farms.length === 0) {
        redirect("/onboarding");
      }
    } catch (error) {
      // If farms fetch fails (e.g., 404), redirect to onboarding
      console.error("[HomePage] Error checking farms:", error);
      redirect("/onboarding");
    }
  }

  return <DashboardPage searchParams={searchParams} />;
}
