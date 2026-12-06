// ============================================================================
// IMPORTS
// ============================================================================

import { CloudRain, Droplets, MapPinOff, Thermometer, Wind } from "lucide-react";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { formatMm, formatWeekday } from "../../domain/format";
import type { FarmWeather, WeatherDay } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const CARD_CLASSES = "bg-white p-6 rounded-xl shadow-sm border border-slate-100";

const round = (n: number | null) => (n === null ? "–" : Math.round(n).toString());

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function ForecastDay({ day }: { day: WeatherDay }) {
  const rainy = (day.precipitationMm ?? 0) >= 1;
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1 rounded-lg px-2 py-3 text-center",
        rainy ? "bg-sky-50" : "bg-slate-50"
      )}
      title={day.description ?? undefined}
    >
      <span className="text-xs font-medium text-slate-500">
        {formatWeekday(day.date)}
      </span>
      <span
        className={cn(
          "text-sm font-bold",
          rainy ? "text-sky-700" : "text-slate-400"
        )}
      >
        {formatMm(day.precipitationMm)}
      </span>
      {day.precipitationProbability !== null && (
        <span className="text-[11px] text-slate-500">
          {day.precipitationProbability}%
        </span>
      )}
      <span className="text-xs text-slate-600">
        {round(day.tempMaxC)}° / {round(day.tempMinC)}°
      </span>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * WeatherCard
 *
 * Clima del campo (Open-Meteo): ahora, lluvia de la última semana y
 * pronóstico de 7 días. Componente de presentación puro.
 */
export function WeatherCard({ weather }: { weather: FarmWeather }) {
  if (!weather.location) {
    return (
      <div className={CARD_CLASSES}>
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Clima</h2>
        <div className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.warning, "flex gap-2")}>
          <MapPinOff className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{weather.message}</span>
        </div>
      </div>
    );
  }

  const forecast = weather.days.filter((d) => d.isForecast);
  const { current, totals } = weather;

  return (
    <div className={CARD_CLASSES}>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Clima</h2>
          {current && (
            <p className="text-sm text-slate-500 mt-1">
              Ahora: <span className="font-semibold text-slate-900">{round(current.temperatureC)}°C</span>
              {current.description ? ` · ${current.description}` : ""}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-1 text-slate-600">
            <CloudRain className="w-4 h-4 text-sky-600" />
            Próx. 7 días: <strong className="text-slate-900">{formatMm(totals.next7DaysMm)}</strong>
          </span>
          <span className="flex items-center gap-1 text-slate-600">
            <Droplets className="w-4 h-4 text-sky-600" />
            Últ. 7 días: <strong className="text-slate-900">{formatMm(totals.past7DaysMm)}</strong>
          </span>
          {current?.relativeHumidity !== null && current?.relativeHumidity !== undefined && (
            <span className="flex items-center gap-1 text-slate-600">
              <Thermometer className="w-4 h-4 text-slate-400" />
              Humedad {round(current.relativeHumidity)}%
            </span>
          )}
          {current?.windSpeedKmh !== null && current?.windSpeedKmh !== undefined && (
            <span className="flex items-center gap-1 text-slate-600">
              <Wind className="w-4 h-4 text-slate-400" />
              {round(current.windSpeedKmh)} km/h
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {forecast.slice(0, 7).map((day) => (
          <ForecastDay key={day.date} day={day} />
        ))}
      </div>

      <p className="text-[11px] text-slate-400 mt-3">
        Pronóstico de Open-Meteo para la ubicación{" "}
        {weather.location.source === "farm" ? "del campo" : "de los potreros"}.
      </p>
    </div>
  );
}
