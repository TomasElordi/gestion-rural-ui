// ============================================================================
// IMPORTS
// ============================================================================

import type { ComponentProps } from "react";
import { Badge } from "@/shared/presentation/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/presentation/components/ui/table";
import { cn } from "@/shared/utils/cn";
import { MIN_REST_DAYS, sortByRestDays } from "../../domain/report-summary";
import type { PaddockPrvState, PaddockRestRow } from "../../domain/types";
import { EmptyRows, ReportSection } from "./report-section";
import { formatDate, formatNumber } from "./format";

// ============================================================================
// TYPES
// ============================================================================

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>["variant"]>;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

const STATE_BADGES: Record<PaddockPrvState, { label: string; variant: BadgeVariant; className: string }> = {
  OCCUPIED: { label: "Ocupado", variant: "destructive", className: "text-primary-foreground" },
  RESTING: { label: "En descanso", variant: "warning", className: "" },
  READY: { label: "Listo", variant: "success", className: "" },
  NO_HISTORY: { label: "Sin historial", variant: "outline", className: "" },
};

/**
 * Badge with the paddock's PRV state
 */
function StateBadge({ state }: { state: PaddockPrvState }) {
  const { label, variant, className } = STATE_BADGES[state];
  return <Badge variant={variant} className={cn("whitespace-nowrap", className)}>{label}</Badge>;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Rest days of every paddock today
 */
export function RestDaysTable({ paddocks }: { paddocks: PaddockRestRow[] }) {
  return (
    <ReportSection
      title="Descanso por potrero"
      description={`Días desde el último pastoreo. Un potrero está listo después de ${MIN_REST_DAYS} días.`}
    >
      {paddocks.length === 0 ? (
        <EmptyRows message="No hay potreros cargados." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Potrero</TableHead>
              <TableHead className="text-right">Superficie (ha)</TableHead>
              <TableHead className="text-right">Días de descanso</TableHead>
              <TableHead>Último pastoreo</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortByRestDays(paddocks).map((paddock) => (
              <TableRow key={paddock.paddockId}>
                <TableCell className="font-medium whitespace-nowrap">{paddock.paddockName}</TableCell>
                <TableCell className="text-right">{formatNumber(paddock.areaHa)}</TableCell>
                <TableCell className="text-right">{formatNumber(paddock.restDays, 0)}</TableCell>
                <TableCell>{formatDate(paddock.lastGrazingEndDate)}</TableCell>
                <TableCell><StateBadge state={paddock.state} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </ReportSection>
  );
}
