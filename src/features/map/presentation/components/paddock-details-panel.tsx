"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { Button } from "@/shared/presentation/components/ui/button";
import { Badge } from "@/shared/presentation/components/ui/badge";
import {
  FloatingPanel,
  DetailGrid,
  StatCard,
  SectionHeader,
} from "@/shared/presentation/components";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Plus } from "lucide-react";
import type { Paddock, HerdGroup } from "../../domain/types";
import type { GrazingEvent } from "@/features/grazing-events";
import { getPrvStateLabel, getPrvStateColor } from "@/features/paddocks/domain/types";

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
// SUB-COMPONENTS
// ============================================================================

/**
 * Herd Group Card Component
 * Displays herd group information with grazing stats
 */
function HerdGroupCard({ herdGroup, grazingEvent }: {
  herdGroup: HerdGroup;
  grazingEvent?: GrazingEvent;
}) {
  const daysGrazing = grazingEvent
    ? Math.floor(
        (new Date().getTime() - new Date(grazingEvent.startAt).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  return (
    <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-slate-900">{herdGroup.name}</h4>
          <p className="text-xs text-slate-500 mt-1">
            {herdGroup.animalCount} {herdGroup.animalCount === 1 ? "animal" : "animales"} •{" "}
            {herdGroup.totalUgm.toFixed(1)} UGM
          </p>
        </div>
        {grazingEvent && (
          <Badge variant="secondary" className="text-xs">
            {daysGrazing} {daysGrazing === 1 ? "día" : "días"}
          </Badge>
        )}
      </div>

      {/* Stats Grid */}
      <DetailGrid
        columns={4}
        items={[
          {
            label: "Vacas",
            value: herdGroup.animalCountPerCategory?.["Vaca"] || 0,
          },
          {
            label: "Terneros",
            value: herdGroup.animalCountPerCategory?.["Ternero"] || 0,
          },
          {
            label: "Novillos",
            value: herdGroup.animalCountPerCategory?.["Novillo"] || 0,
          },
          {
            label: "Otros",
            value: herdGroup.animalCountPerCategory?.["Otro"] || 0,
          },
        ]}
      />

      {/* Notes */}
      {herdGroup.notes && (
        <p className="text-xs text-slate-600 italic border-t border-slate-200 pt-3">
          {herdGroup.notes}
        </p>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Paddock Details Panel
 *
 * Floating panel displaying selected paddock details:
 * - Area and PRV state
 * - Grazing statistics
 * - Active herd groups
 * - General information
 *
 * Features:
 * - Uses FloatingPanel shared component
 * - Displays PRV state with badges
 * - Shows active grazing information
 * - Register movement action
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
    <FloatingPanel
      isOpen={isOpen}
      onClose={onClose}
      title={paddock.name}
      subtitle={paddock.description || "Sin descripción"}
    >
      <div className="space-y-6">
        {/* Area Highlight */}
        <StatCard
          label="Área Total"
          value={paddock.areaHa.toFixed(2)}
          unit="ha"
          variant="primary"
        />

        {/* PRV State Section */}
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
          <SectionHeader title="Estado PRV" />

          <div className="space-y-3">
            {/* PRV State Badge */}
            <div className="flex items-center gap-2">
              <Badge variant={getPrvStateColor(paddock.prv.state)} className="text-sm">
                {getPrvStateLabel(paddock.prv.state)}
              </Badge>
            </div>

            {/* PRV Details */}
            <DetailGrid
              columns={2}
              items={[
                paddock.prv.lastGrazedAt && {
                  label: "Último Pastoreo",
                  value: format(new Date(paddock.prv.lastGrazedAt), "dd/MM/yyyy", {
                    locale: es,
                  }),
                },
                paddock.prv.restDays !== null && {
                  label: "Días de Descanso",
                  value: `${paddock.prv.restDays} días`,
                },
                paddock.prv.currentUgmPerHa !== null && {
                  label: "Carga Actual",
                  value: `${paddock.prv.currentUgmPerHa.toFixed(2)} UGM/ha`,
                },
              ].filter(Boolean) as any}
            />

            {/* No history message */}
            {paddock.prv.state === "NO_HISTORY" && (
              <p className="text-sm text-slate-500 italic">
                Este potrero aún no tiene historial de pastoreo
              </p>
            )}
          </div>
        </div>

        {/* Register Movement Button */}
        {onRegisterMovement && (
          <Button
            onClick={onRegisterMovement}
            className="w-full bg-primary hover:bg-emerald-600 text-white font-semibold shadow-lg shadow-primary/20"
          >
            <Plus className="mr-2 h-5 w-5" />
            Registrar Movimiento
          </Button>
        )}

        {/* Details Section */}
        <div>
          <SectionHeader title="Información General" />
          <DetailGrid
            columns={2}
            items={[
              {
                label: "Estado",
                value: paddock.isActive ? "Activo" : "Inactivo",
                className: paddock.isActive ? "text-primary" : undefined,
              },
              {
                label: "Creado",
                value: new Date(paddock.createdAt).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                }),
              },
              {
                label: "Actualizado",
                value: new Date(paddock.updatedAt).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                }),
              },
            ]}
          />
        </div>

        {/* Active Herd Groups Section */}
        <div>
          <SectionHeader title="Ganado Pastoreando" />
          {hasActiveHerds ? (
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
          ) : (
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
              <p className="text-sm text-slate-500 text-center">
                No hay ganado pastoreando actualmente
              </p>
            </div>
          )}
        </div>
      </div>
    </FloatingPanel>
  );
}
