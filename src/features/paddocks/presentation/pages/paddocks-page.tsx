// ============================================================================
// PADDOCKS PAGE (SERVER COMPONENT)
// ============================================================================
// Main page component for the paddocks feature
// Fetches initial data server-side and renders client component

import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { getPaddocksAction } from "../../application/actions";
import { PaddocksClient } from "../components/paddocks-client";
import { CrudPageLayout } from "@/shared/presentation/components/crud";

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Paddocks page - Server Component
 * Fetches initial paddocks data and renders client component
 */
export async function PaddocksPage() {
  // Get active farm ID
  const farmId = await getActiveFarmId();

  // No active farm - show error state
  if (!farmId) {
    return (
      <CrudPageLayout>
        <div className="bg-warning/10 border border-warning text-warning-foreground px-6 py-4 rounded-lg">
          <h2 className="text-lg font-semibold">No hay campo activo</h2>
          <p className="text-sm mt-1">
            Selecciona un campo desde el selector para gestionar sus potreros
          </p>
        </div>
      </CrudPageLayout>
    );
  }

  // Fetch paddocks
  const result = await getPaddocksAction();

  // Error state
  if (result.error) {
    return (
      <CrudPageLayout>
        <div className="bg-destructive/10 border border-destructive text-destructive-foreground px-6 py-4 rounded-lg">
          <h2 className="text-lg font-semibold">Error al cargar potreros</h2>
          <p className="text-sm mt-1">{result.error}</p>
        </div>
      </CrudPageLayout>
    );
  }

  // Success - render client component with data
  return (
    <CrudPageLayout>
      <PaddocksClient initialPaddocks={result.data || []} />
    </CrudPageLayout>
  );
}
