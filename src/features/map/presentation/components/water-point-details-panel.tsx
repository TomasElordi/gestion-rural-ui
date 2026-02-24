"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { Badge } from "@/shared/presentation/components/ui/badge";
import {
  FloatingPanel,
  DetailGrid,
  SectionHeader,
} from "@/shared/presentation/components";
import type { WaterPoint } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface WaterPointDetailsPanelProps {
  waterPoint: WaterPoint | null;
  isOpen: boolean;
  onClose: () => void;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const WATER_POINT_TYPE_LABELS: Record<string, string> = {
  tanque: "Tanque",
  molino: "Molino",
  bebedero: "Bebedero",
  aguada_natural: "Aguada Natural",
};

// Use semantic badge variants instead of hardcoded colors
const WATER_POINT_TYPE_VARIANTS: Record<string, "default" | "secondary" | "outline"> = {
  tanque: "default",
  molino: "secondary",
  bebedero: "outline",
  aguada_natural: "secondary",
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Water Point Details Panel
 *
 * Floating panel displaying selected water point details:
 * - Type and status
 * - Location information
 * - Metadata (created, updated)
 *
 * Features:
 * - Uses FloatingPanel shared component
 * - Clean typography and spacing
 * - Semantic color variants
 */
export function WaterPointDetailsPanel({
  waterPoint,
  isOpen,
  onClose,
}: WaterPointDetailsPanelProps) {
  if (!isOpen || !waterPoint) return null;

  const typeLabel = WATER_POINT_TYPE_LABELS[waterPoint.type] || waterPoint.type;
  const typeVariant = WATER_POINT_TYPE_VARIANTS[waterPoint.type] || "default";

  return (
    <FloatingPanel
      isOpen={isOpen}
      onClose={onClose}
      title={waterPoint.name}
    >
      <div className="space-y-6">
        {/* Type Badge */}
        <div>
          <Badge variant={typeVariant} className="text-sm">
            {typeLabel}
          </Badge>
        </div>

        {/* Status Section */}
        <div>
          <SectionHeader title="Estado" />
          <div className="flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                waterPoint.isActive ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            <span className="text-sm font-semibold text-slate-900">
              {waterPoint.isActive ? "Activo" : "Inactivo"}
            </span>
          </div>
        </div>

        {/* Information Section */}
        <div>
          <SectionHeader title="Información" />
          <DetailGrid
            columns={2}
            items={[
              {
                label: "Creado",
                value: new Date(waterPoint.createdAt).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                }),
              },
              {
                label: "Actualizado",
                value: new Date(waterPoint.updatedAt).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                }),
              },
            ]}
          />
        </div>
      </div>
    </FloatingPanel>
  );
}
