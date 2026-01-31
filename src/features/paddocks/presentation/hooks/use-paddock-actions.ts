// ============================================================================
// USE PADDOCK ACTIONS HOOK
// ============================================================================
// Custom hook for handling paddock CRUD actions with toasts

"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deletePaddockAction } from "../../application/actions";
import type { Paddock } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface UsePaddockActionsProps {
  onActionComplete?: () => void;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Hook for handling paddock CRUD actions
 */
export function usePaddockActions({ onActionComplete }: UsePaddockActionsProps = {}) {
  const router = useRouter();

  /**
   * Handle paddock deletion
   */
  const handleDelete = async (paddock: Paddock) => {
    try {
      const result = await deletePaddockAction(paddock.id);

      if (result.error) {
        toast.error("Error al eliminar", {
          description: result.error,
        });
        return;
      }

      toast.success("Potrero eliminado", {
        description: `El potrero "${paddock.name}" ha sido eliminado correctamente`,
      });

      // Refresh the page data
      router.refresh();

      // Call completion callback if provided
      onActionComplete?.();
    } catch (error) {
      console.error("Error deleting paddock:", error);
      toast.error("Error inesperado", {
        description: "No se pudo eliminar el potrero",
      });
    }
  };

  /**
   * Handle successful create/update
   * (Called from modal after successful form submission)
   */
  const handleSuccess = (action: "create" | "update", paddockName: string) => {
    const message =
      action === "create"
        ? `Potrero "${paddockName}" creado correctamente`
        : `Potrero "${paddockName}" actualizado correctamente`;

    toast.success(action === "create" ? "Potrero creado" : "Potrero actualizado", {
      description: message,
    });

    router.refresh();
    onActionComplete?.();
  };

  return {
    handleDelete,
    handleSuccess,
  };
}
