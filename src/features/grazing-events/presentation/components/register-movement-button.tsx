"use client";

import { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/shared/utils/cn";
import { MovementRegistrationModal, type MovementData } from "./movement-registration-modal";
import type { HerdGroup } from "@/features/herd-groups";
import {
  getMovementRegistrationData,
  registerMovementAction,
  type MovementRegistrationData,
} from "../../application/actions";
import { getHerdGroups } from "@/features/herd-groups/application/actions";

// ============================================================================
// CONSTANTS
// ============================================================================

const BUTTON_CONFIG = {
  height: "h-10",
} as const;

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * RegisterMovementButton Component
 *
 * Client component for the "Registrar Movimiento" button in the header.
 * Opens a modal to register herd group movements between paddocks.
 *
 * Features:
 * - Fetches herd groups, paddocks, and grazing events when opened
 * - Handles three movement scenarios (A→B, None→B, A→None)
 * - Reloads page after successful registration
 */
export function RegisterMovementButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [movementData, setMovementData] = useState<MovementRegistrationData | null>(null);
  const [herdGroups, setHerdGroups] = useState<HerdGroup[]>([]);

  const handleOpenModal = useCallback(async () => {
    // Fetch all required data in parallel
    const [movementResult, herdGroupsResult] = await Promise.all([
      getMovementRegistrationData(),
      getHerdGroups(),
    ]);

    if (movementResult.error) {
      toast.error("Error al cargar datos", {
        description: movementResult.error,
      });
      return;
    }

    if (herdGroupsResult.error) {
      toast.error("Error al cargar lotes", {
        description: herdGroupsResult.error,
      });
      return;
    }

    setMovementData(movementResult.data);
    setHerdGroups(herdGroupsResult.data || []);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setMovementData(null);
    setHerdGroups([]);
  }, []);

  const handleMovementSubmit = useCallback(
    async (data: MovementData) => {
      const result = await registerMovementAction(
        data.herdGroupId,
        data.sourcePaddockId,
        data.destinationPaddockId,
        data.movementDateTime
      );

      if (result.error) {
        toast.error("Error al registrar movimiento", {
          description: result.error,
          duration: 5000,
        });
        throw new Error(result.error);
      }

      // Success - close modal and show success message
      handleCloseModal();
      toast.success("Movimiento registrado", {
        description: "El movimiento se ha registrado correctamente",
      });

      // Reload to refresh data
      setTimeout(() => {
        window.location.reload();
      }, 500);
    },
    [handleCloseModal]
  );

  return (
    <>
      <button
        onClick={handleOpenModal}
        className={cn(
          "flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold",
          "bg-primary hover:bg-emerald-600 text-white",
          "transition-all active:scale-95 shadow-lg shadow-primary/20",
          BUTTON_CONFIG.height
        )}
      >
        <Plus className="w-5 h-5" />
        <span>Registrar movimiento</span>
      </button>

      <MovementRegistrationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        herdGroups={herdGroups}
        paddocks={movementData?.paddocks || []}
        grazingEvents={movementData?.grazingEvents || []}
        onSubmit={handleMovementSubmit}
      />
    </>
  );
}
