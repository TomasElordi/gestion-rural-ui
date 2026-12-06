import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { getFarmWeather } from "../../application/actions";
import { WeatherCard } from "./weather-card";

/**
 * WeatherCardServer
 *
 * Carga el clima del campo activo en el servidor. Usar dentro de Suspense
 * con <WeatherCardSkeleton />.
 */
export async function WeatherCardServer() {
  const result = await getFarmWeather();

  if (result.error !== null) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Clima</h2>
        <p className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.error)}>
          {result.error}
        </p>
      </div>
    );
  }

  return <WeatherCard weather={result.data} />;
}

export function WeatherCardSkeleton() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <div className="h-6 w-24 bg-slate-100 rounded animate-pulse mb-4" />
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-24 bg-slate-100 rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  );
}
