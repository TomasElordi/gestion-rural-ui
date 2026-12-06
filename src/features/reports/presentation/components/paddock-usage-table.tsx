// ============================================================================
// IMPORTS
// ============================================================================

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/presentation/components/ui/table";
import { cn } from "@/shared/utils/cn";
import type { PaddockUsage } from "../../domain/report-summary";
import { EmptyRows, ReportSection } from "./report-section";
import { formatNumber } from "./format";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * How much each paddock was used in the period
 */
export function PaddockUsageTable({
  usage,
  occupancyThresholdDays,
}: {
  usage: PaddockUsage[];
  occupancyThresholdDays: number;
}) {
  return (
    <ReportSection
      title="Uso por potrero"
      description={`Pastoreos, días de ocupación y carga animal en el período. Excesos: ocupaciones de más de ${occupancyThresholdDays} días.`}
    >
      {usage.length === 0 ? (
        <EmptyRows message="No hubo pastoreos en este período." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Potrero</TableHead>
              <TableHead className="text-right">Pastoreos</TableHead>
              <TableHead className="text-right">Días ocupado</TableHead>
              <TableHead className="text-right">UGM/ha prom.</TableHead>
              <TableHead className="text-right">Excesos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usage.map((row) => (
              <TableRow key={row.paddockId}>
                <TableCell className="font-medium whitespace-nowrap">{row.paddockName}</TableCell>
                <TableCell className="text-right">{row.events}</TableCell>
                <TableCell className="text-right">{formatNumber(row.totalOccupancyDays)}</TableCell>
                <TableCell className="text-right">{formatNumber(row.averageUgmPerHa, 2)}</TableCell>
                <TableCell className={cn("text-right", row.occupancyExceeded > 0 && "text-warning font-semibold")}>
                  {row.occupancyExceeded}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </ReportSection>
  );
}
