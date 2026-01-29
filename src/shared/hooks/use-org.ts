// ============================================================================
// IMPORTS
// ============================================================================

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useOrgStore } from "@/shared/stores/org-store";
import { apiFetch } from "@/shared/infrastructure/http/api-client";

// ============================================================================
// TYPES
// ============================================================================

interface OrganizationMeResponse {
  organization: {
    id: string;
    name: string;
  };
  membership: {
    role: string;
  };
}

// ============================================================================
// HOOK
// ============================================================================

export function useOrg() {
  const { data: session, status } = useSession();
  const {
    organizationId,
    organizationName,
    role,
    loaded,
    error,
    setOrganization,
    setError,
    setLoaded,
    reset,
  } = useOrgStore();

  const refreshOrg = useCallback(async () => {
    // Wait for session to load
    if (status === "loading") {
      return;
    }

    if (!session?.accessToken) {
      setError("No access token available");
      return;
    }

    try {
      setLoaded(false);
      setError(null);

      console.log("[useOrg] Fetching organization data...");
      console.log("[useOrg] API URL:", process.env.NEXT_PUBLIC_API_URL);
      console.log("[useOrg] Has token:", !!session.accessToken);

      const data = await apiFetch<OrganizationMeResponse>(
        "/organizations/me",
        {
          token: session.accessToken,
        }
      );

      console.log("[useOrg] Organization data loaded:", data);

      setOrganization({
        organizationId: data.organization.id,
        organizationName: data.organization.name,
        role: data.membership.role,
      });
    } catch (err) {
      console.error("[useOrg] Error loading organization:", err);

      let errorMessage = "Failed to load organization";

      if (err instanceof Error) {
        errorMessage = err.message;
      }

      // Add more context for common errors
      if (errorMessage.includes("fetch")) {
        errorMessage = `Error de conexión: No se puede conectar al backend (${process.env.NEXT_PUBLIC_API_URL})`;
      }

      setError(errorMessage);
      throw err;
    }
  }, [session, status, setOrganization, setError, setLoaded]);

  return {
    organizationId,
    organizationName,
    role,
    loaded,
    error,
    refreshOrg,
    reset,
    sessionStatus: status,
  };
}
