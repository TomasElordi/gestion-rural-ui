import { THEME_CLASSES } from "@/shared/utils/theme";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { HerdGroupsClient } from "../components";
import { getHerdGroups } from "../../application/actions";
import { CrudPageLayout } from "@/shared/presentation/components/crud";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * HerdGroupsPage Component
 *
 * Main page for managing herd groups (lotes/rebaños).
 *
 * This is a SERVER COMPONENT that:
 * - Fetches data on the server
 * - Gets active farm from cookie
 * - Passes data to client component for interactions
 *
 * Features:
 * - Server-side data fetching with authentication
 * - Uses getActiveFarmId() from cookies
 * - Error and loading states
 * - Delegates client interactions to HerdGroupsClient
 */
export async function HerdGroupsPage() {
  // Get active farm ID from cookie (server-side)
  const farmId = await getActiveFarmId();

  // Check if farm is selected
  if (!farmId) {
    return (
      <CrudPageLayout>
        <div className={THEME_CLASSES.message.warning}>
          <p className="font-semibold">No hay campo activo</p>
          <p className="text-sm mt-1">
            Por favor, selecciona un campo desde el selector en la barra superior.
          </p>
        </div>
      </CrudPageLayout>
    );
  }

  // Fetch herd groups on the server
  const result = await getHerdGroups();

  // Handle error state
  if (result.error) {
    return (
      <CrudPageLayout>
        <div className={THEME_CLASSES.message.error} role="alert">
          <p className="font-semibold">Error al cargar los lotes</p>
          <p className="text-sm mt-1">{result.error}</p>
        </div>
      </CrudPageLayout>
    );
  }

  // Render client component with server-fetched data
  return (
    <CrudPageLayout>
      <HerdGroupsClient initialHerdGroups={result.data || []} />
    </CrudPageLayout>
  );
}
