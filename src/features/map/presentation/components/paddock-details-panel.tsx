"use client";

import { Card } from "@/shared/presentation/components/ui/card";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { Paddock, HerdGroup } from "../../domain/types";
import type { GrazingEvent } from "@/features/grazing-events";

// ============================================================================
// TYPES
// ============================================================================

interface PaddockDetailsPanelProps {
  paddock: Paddock | null;
  herdGroups: HerdGroup[];
  grazingEvents: GrazingEvent[];
  isOpen: boolean;
  onClose: () => void;
  onRegisterMovement?: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Floating card displaying selected paddock details
 *
 * @param paddock - The selected paddock to display
 * @param herdGroups - All available herd groups
 * @param grazingEvents - All grazing events
 * @param isOpen - Whether the panel is visible
 * @param onClose - Callback when panel is closed
 * @param onRegisterMovement - Callback when register movement button is clicked
 */
export function PaddockDetailsPanel({
  paddock,
  herdGroups,
  grazingEvents,
  isOpen,
  onClose,
  onRegisterMovement,
}: PaddockDetailsPanelProps) {
  if (!isOpen || !paddock) return null;

  // Filter active grazing events for this paddock
  const activeGrazingEvents = grazingEvents.filter(
    (event) => event.paddockId === paddock.id && event.status === "active"
  );

  // Get herd groups that are actively grazing in this paddock
  const activeHerdGroups = herdGroups.filter((hg) =>
    activeGrazingEvents.some((event) => event.herdGroupId === hg.id)
  );

  const hasActiveHerds = activeHerdGroups.length > 0;

  return (
    <div className="absolute top-4 right-4 z-10 w-96 max-h-[calc(100vh-2rem)] overflow-auto">
      <Card className="bg-white shadow-xl border border-border">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-border">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-foreground mb-1">
                {paddock.name}
              </h2>
              <p className="text-sm text-foreground-secondary">
                {paddock.description || "Sin descripción"}
              </p>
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
          {/* Area Highlight */}
          <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
            <div className="text-sm font-medium text-foreground-secondary mb-1">
              Área Total
            </div>
            <div className="text-3xl font-bold text-primary">
              {paddock.areaHa.toFixed(2)} <span className="text-lg">ha</span>
            </div>
          </div>

          {/* Register Movement Button */}
          {onRegisterMovement && (
            <Button
              onClick={onRegisterMovement}
              className={cn(
                "w-full",
                THEME_CLASSES.button.primary,
                THEME_CLASSES.button.sizes.lg
              )}
            >
              <svg
                className="mr-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Registrar Movimiento
            </Button>
          )}

          {/* Details Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Información General
            </h3>

            <DetailRow
              label="Estado"
              value={paddock.isActive ? "Activo" : "Inactivo"}
              highlight={paddock.isActive}
            />
            <DetailRow
              label="Creado"
              value={new Date(paddock.createdAt).toLocaleDateString("es-AR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            />
            <DetailRow
              label="Actualizado"
              value={new Date(paddock.updatedAt).toLocaleDateString("es-AR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            />
          </div>

          {/* Active Herd Groups Section */}
          {hasActiveHerds ? (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                Ganado Pastoreando
              </h3>

              <div className="space-y-3">
                {activeHerdGroups.map((herdGroup) => {
                  const grazingEvent = activeGrazingEvents.find(
                    (e) => e.herdGroupId === herdGroup.id
                  );
                  return (
                    <HerdGroupCard
                      key={herdGroup.id}
                      herdGroup={herdGroup}
                      grazingEvent={grazingEvent}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4 border border-border">
              <p className="text-sm text-foreground-secondary text-center">
                No hay ganado pastoreando actualmente
              </p>
            </div>
          )}

        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface DetailRowProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function DetailRow({ label, value, highlight }: DetailRowProps) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-border/50">
      <span className="text-sm font-medium text-foreground-secondary">
        {label}
      </span>
      <span
        className={cn(
          "text-sm font-semibold",
          highlight ? "text-primary" : "text-foreground"
        )}
      >
        {value}
      </span>
    </div>
  );
}

interface HerdGroupCardProps {
  herdGroup: HerdGroup;
  grazingEvent?: GrazingEvent;
}

function HerdGroupCard({ herdGroup, grazingEvent }: HerdGroupCardProps) {
  const daysGrazing = grazingEvent
    ? Math.floor(
        (new Date().getTime() - new Date(grazingEvent.startAt).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-border space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-foreground">{herdGroup.name}</h4>
          <p className="text-xs text-foreground-secondary mt-1">
            {herdGroup.category}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-primary">
            {herdGroup.headCount}
          </div>
          <div className="text-xs text-foreground-secondary">cabezas</div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/50">
        <StatItem
          label="Peso Vivo"
          value={`${(herdGroup.liveWeightKg / 1000).toFixed(1)} ton`}
        />
        <StatItem label="UGM" value={herdGroup.ugm.toFixed(2)} />
        <StatItem
          label="Carga Animal"
          value={`${(herdGroup.headCount / 10).toFixed(1)} cab/ha`}
        />
        {grazingEvent && (
          <StatItem
            label="Días Pastoreando"
            value={daysGrazing.toString()}
            highlight
          />
        )}
      </div>

      {/* Notes */}
      {grazingEvent?.notes && (
        <div className="pt-2 border-t border-border/50">
          <p className="text-xs text-foreground-secondary italic">
            {grazingEvent.notes}
          </p>
        </div>
      )}
    </div>
  );
}

interface StatItemProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function StatItem({ label, value, highlight }: StatItemProps) {
  return (
    <div>
      <div className="text-xs text-foreground-secondary">{label}</div>
      <div
        className={cn(
          "text-sm font-semibold",
          highlight ? "text-primary" : "text-foreground"
        )}
      >
        {value}
      </div>
    </div>
  );
}
