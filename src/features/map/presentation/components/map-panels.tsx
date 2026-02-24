// ============================================================================
// MAP PANELS COMPONENT
// ============================================================================

/**
 * Side panels for paddock and water point details
 */

import type { WaterPoint, HerdGroup } from "../../domain/types";
import type { Paddock } from "@/features/paddocks";
import type { GrazingEvent } from "@/features/grazing-events";
import { PaddockDetailsPanel } from "./paddock-details-panel";
import { WaterPointDetailsPanel } from "./water-point-details-panel";

// ============================================================================
// TYPES
// ============================================================================

interface MapPanelsProps {
  // Paddock panel
  selectedPaddock: Paddock | null;
  isPaddockPanelOpen: boolean;
  herdGroups: HerdGroup[];
  grazingEvents: GrazingEvent[];
  onPaddockPanelClose: () => void;
  onRegisterMovement?: () => void;

  // Water point panel
  selectedWaterPoint: WaterPoint | null;
  isWaterPointPanelOpen: boolean;
  onWaterPointPanelClose: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Renders detail panels for map entities
 */
export function MapPanels({
  selectedPaddock,
  isPaddockPanelOpen,
  herdGroups,
  grazingEvents,
  onPaddockPanelClose,
  onRegisterMovement,
  selectedWaterPoint,
  isWaterPointPanelOpen,
  onWaterPointPanelClose,
}: MapPanelsProps) {
  return (
    <>
      {/* Paddock Details Panel */}
      <PaddockDetailsPanel
        paddock={selectedPaddock}
        herdGroups={herdGroups}
        grazingEvents={grazingEvents}
        isOpen={isPaddockPanelOpen}
        onClose={onPaddockPanelClose}
        onRegisterMovement={onRegisterMovement}
      />

      {/* Water Point Details Panel */}
      <WaterPointDetailsPanel
        waterPoint={selectedWaterPoint}
        isOpen={isWaterPointPanelOpen}
        onClose={onWaterPointPanelClose}
      />
    </>
  );
}
