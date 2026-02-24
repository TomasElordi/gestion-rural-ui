// ============================================================================
// IMPORTS
// ============================================================================

import { redirect } from "next/navigation";
import { auth } from "@/features/authentication";
import { farmsApiClient } from "@/features/farms/infrastructure/farms-api-client";
import { OnboardingFlow } from "@/features/onboarding";

// ============================================================================
// METADATA
// ============================================================================

export const metadata = {
  title: "Configuración Inicial | Gestión Rural",
  description: "Configura tu establecimiento por primera vez",
};

// ============================================================================
// PAGE COMPONENT
// ============================================================================

/**
 * Onboarding Page
 *
 * First-time setup for new users
 * - Create first farm
 * - Set farm location
 * - Optionally add paddocks
 *
 * If user already has a farm, redirect to dashboard
 */
export default async function OnboardingPage() {
  // Get current session
  const session = await auth();

  // Redirect to login if not authenticated
  if (!session?.accessToken) {
    redirect("/login");
  }

  // Check if user already has farms
  try {
    const farms = await farmsApiClient.getFarms(session.accessToken);

    // If user already has farms, redirect to dashboard
    if (farms && farms.length > 0) {
      redirect("/");
    }
  } catch (error) {
    // If farms fetch fails, continue with onboarding
    // (API might return 404 if no farms exist)
    console.error("[OnboardingPage] Error checking farms:", error);
  }

  return <OnboardingFlow />;
}
