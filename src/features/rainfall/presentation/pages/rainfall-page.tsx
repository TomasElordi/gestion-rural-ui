import { Suspense } from "react";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { CrudPageHeader, CrudPageLayout } from "@/shared/presentation/components/crud";
import { getRainfallData } from "../../application/actions";
import {
  MonthlyRainChart,
  RainfallClient,
  RainSummaryCards,
  WeatherCardServer,
  WeatherCardSkeleton,
} from "../components";

/**
 * RainfallPage (Server Component)
 *
 * Lluvias del campo activo: totales, carga rápida, historial y clima.
 */
export async function RainfallPage() {
  const farmId = await getActiveFarmId();

  if (!farmId) {
    return (
      <CrudPageLayout>
        <div className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.warning)}>
          <p className="font-semibold">No hay campo activo</p>
          <p className="text-sm mt-1">
            Elegí un campo desde el selector en la barra superior.
          </p>
        </div>
      </CrudPageLayout>
    );
  }

  const result = await getRainfallData();

  return (
    <CrudPageLayout>
      <div className="space-y-6">
        <CrudPageHeader
          title="Lluvias"
          description="Registro de lluvias del campo y pronóstico del clima"
        />

        {result.error !== null ? (
          <div className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.error)} role="alert">
            <p className="font-semibold">Error al cargar las lluvias</p>
            <p className="text-sm mt-1">{result.error}</p>
          </div>
        ) : (
          <>
            <RainSummaryCards summary={result.data.summary} />
            <RainfallClient records={result.data.records} gauges={result.data.gauges} />
            <MonthlyRainChart monthly={result.data.summary.monthly} />
          </>
        )}

        <Suspense fallback={<WeatherCardSkeleton />}>
          <WeatherCardServer />
        </Suspense>
      </div>
    </CrudPageLayout>
  );
}
