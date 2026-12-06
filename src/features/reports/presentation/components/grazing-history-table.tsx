// ============================================================================
// IMPORTS
// ============================================================================

import { Badge } from "@/shared/presentation/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/presentation/components/ui/table";
import { HISTORY_LIMIT, isActiveEvent, latestEvents } from "../../domain/report-summary";
import type { TimelineEvent } from "../../domain/types";
import { EmptyRows, ReportSection } from "./report-section";
import { formatDate, formatNumber } from "./format";

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Badges for an event: running, too long, too much load
 */
function EventBadges({ event }: { event: TimelineEvent }) {
  return (
    <div className="flex flex-wrap gap-1">
      {isActiveEvent(event) && <Badge variant="outline" className="whitespace-nowrap">En curso</Badge>}
      {event.occupancyExceedsThreshold && <Badge variant="warning" className="whitespace-nowrap">Ocupación alta</Badge>}
      {event.stockingRateExceedsThreshold && <Badge variant="destructive" className="whitespace-nowrap text-primary-foreground">Carga alta</Badge>}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Latest grazing events of the period
 */
export function GrazingHistoryTable({ events }: { events: TimelineEvent[] }) {
  return (
    <ReportSection
      title="Historial de pastoreos"
      description={`Los últimos ${HISTORY_LIMIT} movimientos del período, del más reciente al más antiguo.`}
    >
      {events.length === 0 ? (
        <EmptyRows message="No hubo pastoreos en este período." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Entrada</TableHead>
              <TableHead>Salida</TableHead>
              <TableHead>Potrero</TableHead>
              <TableHead>Lote</TableHead>
              <TableHead className="text-right">Días</TableHead>
              <TableHead className="text-right">UGM/ha</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {latestEvents(events).map((event) => (
              <TableRow key={event.eventId}>
                <TableCell>{formatDate(event.startAt)}</TableCell>
                <TableCell>{formatDate(event.endAt)}</TableCell>
                <TableCell className="font-medium whitespace-nowrap">{event.paddockName}</TableCell>
                <TableCell>{event.herdGroupName}</TableCell>
                <TableCell className="text-right">{formatNumber(event.occupancyDays)}</TableCell>
                <TableCell className="text-right">{formatNumber(event.ugmPerHa, 2)}</TableCell>
                <TableCell><EventBadges event={event} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </ReportSection>
  );
}
