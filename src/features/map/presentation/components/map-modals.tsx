// ============================================================================
// MAP MODALS COMPONENT
// ============================================================================

/**
 * All modals used in map view
 * Centralizes modal rendering logic
 */

import type {
  WaterPoint,
  GeoJSONPolygon,
  GeoJSONPoint,
  HerdGroup,
  WaterPointType,
} from "../../domain/types";
import type { Paddock } from "@/features/paddocks/domain/types";
import type { GrazingEvent } from "@/features/grazing-events";
import { PaddockFormModal, type PaddockFormData } from "./paddock-form-modal";
import {
  WaterPointFormModal,
  type WaterPointFormData,
} from "./water-point-form-modal";
import {
  MovementRegistrationModal,
  type MovementData,
} from "@/features/grazing-events";
import { DeleteConfirmationModal } from "./delete-confirmation-modal";

// ============================================================================
// TYPES
// ============================================================================

interface MapModalsProps {
  // Paddock form
  isPaddockFormOpen: boolean;
  paddockGeometry: GeoJSONPolygon | null;
  paddockAreaHa: number | undefined;
  paddockInitialData?: { name: string; description: string };
  paddockMode: "create" | "edit";
  onPaddockFormClose: () => void;
  onPaddockFormSubmit: (data: PaddockFormData) => Promise<void>;

  // Water point form
  isWaterPointFormOpen: boolean;
  waterPointGeometry: GeoJSONPoint | null;
  waterPointInitialData?: { name: string; type: WaterPointType };
  waterPointMode: "create" | "edit";
  onWaterPointFormClose: () => void;
  onWaterPointFormSubmit: (data: WaterPointFormData) => Promise<void>;

  // Movement registration (grazing event) form
  isGrazingEventFormOpen: boolean;
  herdGroups: HerdGroup[];
  paddocks: Paddock[];
  grazingEvents: GrazingEvent[];
  selectedPaddock: Paddock | null;
  onGrazingEventFormClose: () => void;
  onGrazingEventFormSubmit: (data: MovementData) => Promise<void>;

  // Delete confirmation
  isDeleteOpen: boolean;
  isDeleting: boolean;
  deleteError: string | null;
  entityToDelete: Paddock | WaterPoint | null;
  onDeleteClose: () => void;
  onDeleteConfirm: () => Promise<void>;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Renders all map modals
 */
export function MapModals({
  isPaddockFormOpen,
  paddockGeometry,
  paddockAreaHa,
  paddockInitialData,
  paddockMode,
  onPaddockFormClose,
  onPaddockFormSubmit,
  isWaterPointFormOpen,
  waterPointGeometry,
  waterPointInitialData,
  waterPointMode,
  onWaterPointFormClose,
  onWaterPointFormSubmit,
  isGrazingEventFormOpen,
  herdGroups,
  paddocks,
  grazingEvents,
  selectedPaddock,
  onGrazingEventFormClose,
  onGrazingEventFormSubmit,
  isDeleteOpen,
  isDeleting,
  deleteError,
  entityToDelete,
  onDeleteClose,
  onDeleteConfirm,
}: MapModalsProps) {
  return (
    <>
      {/* Paddock Form Modal */}
      <PaddockFormModal
        open={isPaddockFormOpen}
        onClose={onPaddockFormClose}
        onSubmit={onPaddockFormSubmit}
        geometry={paddockGeometry}
        areaHa={paddockAreaHa}
        initialData={paddockInitialData}
        mode={paddockMode}
      />

      {/* Water Point Form Modal */}
      <WaterPointFormModal
        open={isWaterPointFormOpen}
        onClose={onWaterPointFormClose}
        onSubmit={onWaterPointFormSubmit}
        geometry={waterPointGeometry}
        initialData={waterPointInitialData}
        mode={waterPointMode}
      />

      {/* Movement Registration Modal (Grazing Event) */}
      <MovementRegistrationModal
        isOpen={isGrazingEventFormOpen}
        onClose={onGrazingEventFormClose}
        onSubmit={onGrazingEventFormSubmit}
        herdGroups={herdGroups}
        paddocks={paddocks}
        grazingEvents={grazingEvents}
        preselectedPaddockId={selectedPaddock?.id}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        open={isDeleteOpen}
        onClose={onDeleteClose}
        onConfirm={onDeleteConfirm}
        paddock={isPaddockEntity(entityToDelete) ? entityToDelete : null}
        isDeleting={isDeleting}
        error={deleteError}
      />
    </>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function isPaddockEntity(
  entity: Paddock | WaterPoint | null
): entity is Paddock {
  return (
    entity !== null &&
    "geometry" in entity &&
    entity.geometry?.type === "Polygon"
  );
}
