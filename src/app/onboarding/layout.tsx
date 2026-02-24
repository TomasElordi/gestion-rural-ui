// ============================================================================
// IMPORTS
// ============================================================================

import type { ReactNode } from "react";

// ============================================================================
// TYPES
// ============================================================================

interface OnboardingLayoutProps {
  children: ReactNode;
}

// ============================================================================
// LAYOUT COMPONENT
// ============================================================================

/**
 * Onboarding Layout
 *
 * Clean layout without sidebar/header for onboarding flow
 * Full viewport with no scroll
 */
export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
  return (
    <div className="h-screen w-full overflow-hidden">
      {children}
    </div>
  );
}
