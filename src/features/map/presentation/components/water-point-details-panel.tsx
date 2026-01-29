"use client";

import { Card } from "@/shared/presentation/components/ui/card";
import { cn } from "@/shared/utils/cn";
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

const WATER_POINT_TYPE_COLORS: Record<string, string> = {
  tanque: "bg-blue-100 text-blue-800",
  molino: "bg-cyan-100 text-cyan-800",
  bebedero: "bg-indigo-100 text-indigo-800",
  aguada_natural: "bg-teal-100 text-teal-800",
};

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Floating card displaying selected water point details
 *
 * @param waterPoint - The selected water point to display
 * @param isOpen - Whether the panel is visible
 * @param onClose - Callback when panel is closed
 */
export function WaterPointDetailsPanel({
  waterPoint,
  isOpen,
  onClose,
}: WaterPointDetailsPanelProps) {
  if (!isOpen || !waterPoint) return null;

  const typeLabel = WATER_POINT_TYPE_LABELS[waterPoint.type] || waterPoint.type;
  const typeColorClass = WATER_POINT_TYPE_COLORS[waterPoint.type] || "bg-gray-100 text-gray-800";

  return (
    <div className="absolute top-4 right-4 z-10 w-96 max-h-[calc(100vh-2rem)] overflow-auto">
      <Card className="bg-white shadow-xl border border-border">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-border">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {waterPoint.name}
              </h2>
              <span
                className={cn(
                  "inline-block px-3 py-1 rounded-full text-sm font-medium",
                  typeColorClass
                )}
              >
                {typeLabel}
              </span>
            </div>
            <button
              onClick={onClose}
              className="ml-4 text-foreground-secondary hover:text-foreground transition-colors"
              aria-label="Cerrar"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M15 5L5 15M5 5l10 10" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status */}
          <div>
            <h3 className="text-sm font-semibold text-foreground-secondary uppercase tracking-wide mb-3">
              Estado
            </h3>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-3 h-3 rounded-full",
                  waterPoint.isActive ? "bg-success" : "bg-error"
                )}
              />
              <span className="text-sm font-medium text-foreground">
                {waterPoint.isActive ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>

          {/* Metadata */}
          <div>
            <h3 className="text-sm font-semibold text-foreground-secondary uppercase tracking-wide mb-3">
              Información
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-foreground-secondary">Creado</span>
                <span className="text-sm font-medium text-foreground">
                  {new Date(waterPoint.createdAt).toLocaleDateString("es-AR")}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-foreground-secondary">Actualizado</span>
                <span className="text-sm font-medium text-foreground">
                  {new Date(waterPoint.updatedAt).toLocaleDateString("es-AR")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
