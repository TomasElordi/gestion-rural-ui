"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useOrg } from "@/shared/hooks/use-org";
import { Card } from "@/shared/presentation/components/ui/card";
import { Skeleton } from "@/shared/presentation/components/ui/skeleton";
import { Alert, AlertDescription } from "@/shared/presentation/components/ui/alert";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { ApiError } from "@/shared/infrastructure/http/api-client";

// ============================================================================
// TYPES
// ============================================================================

interface OrgContextGateProps {
  children: React.ReactNode;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Loading skeleton displayed while fetching organization data
 */
function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </Card>
    </div>
  );
}

/**
 * Empty state when user has no organization
 */
function NoOrganizationState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 space-y-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">
            No hay organización
          </h2>
          <p className="text-foreground-secondary">
            No perteneces a ninguna organización todavía.
          </p>
        </div>
        <Alert>
          <AlertDescription>
            La funcionalidad de crear organizaciones estará disponible próximamente.
          </AlertDescription>
        </Alert>
        <Button onClick={onRetry} className={cn(THEME_CLASSES.button.secondary)}>
          Reintentar
        </Button>
      </Card>
    </div>
  );
}

/**
 * Error state with retry option
 */
function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  const isConnectionError = error.includes("fetch") || error.includes("conexión");

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 space-y-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-error-text">
            {isConnectionError ? "Error de conexión" : "Error al cargar"}
          </h2>
          <p className="text-foreground-secondary">{error}</p>

          {isConnectionError && (
            <div className="mt-4 p-3 bg-warning-bg border border-warning-border rounded-lg">
              <p className="text-sm text-warning-text">
                <strong>Verifica que:</strong>
              </p>
              <ul className="text-sm text-warning-text list-disc list-inside mt-2 space-y-1">
                <li>El backend esté corriendo en {process.env.NEXT_PUBLIC_API_URL}</li>
                <li>El endpoint GET /organizations/me exista</li>
                <li>CORS esté configurado correctamente</li>
              </ul>
            </div>
          )}
        </div>
        <Button onClick={onRetry} className={cn(THEME_CLASSES.button.primary)}>
          Reintentar
        </Button>
      </Card>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * OrgContextGate Component
 *
 * Ensures organization context is loaded before rendering children.
 * Handles loading, error, and empty states automatically.
 *
 * Features:
 * - Auto-fetches organization data on mount
 * - Redirects to /login on 401 errors
 * - Shows empty state on 404 (no organization)
 * - Prevents re-fetching if already loaded
 *
 * @param children - Components to render after org context is loaded
 */
export function OrgContextGate({ children }: OrgContextGateProps) {
  const router = useRouter();
  const { loaded, error, refreshOrg, sessionStatus } = useOrg();

  useEffect(() => {
    // Wait for session to load first
    if (sessionStatus === "loading") {
      return;
    }

    // Only fetch if not already loaded
    if (!loaded) {
      refreshOrg().catch((err) => {
        // Handle 401 - redirect to login
        if (ApiError.isUnauthorized(err)) {
          router.push("/login");
        }
      });
    }
  }, [loaded, refreshOrg, router, sessionStatus]);

  // Loading state (session or org data)
  if (sessionStatus === "loading" || (!loaded && !error)) {
    return <LoadingSkeleton />;
  }

  // Error state - check if 404 (no organization)
  if (error) {
    const is404 = error.includes("404") || error.includes("not found");

    if (is404) {
      return <NoOrganizationState onRetry={refreshOrg} />;
    }

    return <ErrorState error={error} onRetry={refreshOrg} />;
  }

  // Success - render children
  return <>{children}</>;
}
