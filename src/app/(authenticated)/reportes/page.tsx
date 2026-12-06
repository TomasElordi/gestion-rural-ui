import { ReportsPage } from "@/features/reports";

interface ReportesRouteProps {
  searchParams?: Promise<{ dias?: string }>;
}

/**
 * /reportes route - thin wrapper over the reports feature page
 */
export default function ReportesRoute({ searchParams }: ReportesRouteProps) {
  return <ReportsPage searchParams={searchParams} />;
}
