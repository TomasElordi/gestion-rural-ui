// ============================================================================
// IMPORTS
// ============================================================================

import { auth } from "@/features/authentication";
import { Sidebar, Header } from "@/shared/presentation/components/layout";

// ============================================================================
// TYPES
// ============================================================================

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * AuthenticatedLayout
 *
 * Shared layout for all authenticated pages.
 * Renders Sidebar and Header once, wrapping all authenticated routes.
 *
 * Features:
 * - Gets session for user info (authentication check done in middleware)
 * - Renders Sidebar with user info (determines active item internally)
 * - Renders Header with farm selector (loads farms data internally)
 * - Provides consistent layout structure
 *
 * Note: Authentication is enforced by middleware, so no redirect needed here
 * Protected routes: All routes in (authenticated) group
 */
export default async function AuthenticatedLayout({
  children,
}: AuthenticatedLayoutProps) {
  // Get session for user info (auth check already done in middleware)
  const session = await auth();

  return (
    <div className="flex min-h-screen bg-background-primary">
      {/* Sidebar - Fixed on left */}
      <Sidebar
        userName={session?.user?.name}
        userRole={session?.user?.role}
      />
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header - Sticky at top */}
        <Header />

        {/* Page Content */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
